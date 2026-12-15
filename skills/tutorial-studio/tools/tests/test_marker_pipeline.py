#!/usr/bin/env python3
"""Automated proof suite for the tutorial-studio marker pipeline.

1. Gold-page replay on rl-policy-gradients:
   - Maps existing live sidecar partAnchors / termAnchors / lineAnchors back into inline [[...]] tags
     on the transcript words at their measured word times.
   - Runs build_sidecar.py with those measured word timings.
   - Asserts every compiled anchor timestamp matches the live sidecar within <= 0.15s.
   - Asserts 100% of Lily turns ("student") and topicAnchors are preserved.
   - Runs check_markers.py --post in headless Chrome against the compiled sidecar.
2. Known-bad page proof on actor-critic:
   - Asserts check_markers.py --pre exits non-zero and catches EQ-2, TOOL-1, FIG-3, LY-1.
"""
import copy
import json
import os
import subprocess
import sys
import tempfile

TOOLS_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REPO_ROOT = os.path.abspath(os.path.join(TOOLS_DIR, "..", "..", ".."))
sys.path.insert(0, TOOLS_DIR)

from build_sidecar import compile_sidecar
from serve_and_check import run_wtcheck


def test_gold_replay():
    live_sc = json.load(open(os.path.join(REPO_ROOT, "podcasts/rl-policy-gradients-walkthrough-sidecar.json"), encoding="utf-8"))
    live_sp = json.load(open(os.path.join(REPO_ROOT, "podcasts/rl-policy-gradients-walkthrough-script.json"), encoding="utf-8"))

    tagged = copy.deepcopy(live_sp)
    units = []
    for s in tagged["sections"]:
        units.extend(s.get("units", []))

    timings_map = {}
    live_segs = live_sc["segments"]
    assert len(units) == len(live_segs), f"unit/seg mismatch: {len(units)} vs {len(live_segs)}"

    for idx, (u, seg) in enumerate(zip(units, live_segs)):
        spoken = u.get("spoken", "")
        words = spoken.split()
        if not words:
            continue
        dur = float(seg.get("durationSeconds", 5.0))
        # Build synthetic measured word timings spaced across dur
        step = dur / max(1, len(words))
        mw = [{"word": w, "start": round(i * step, 2), "end": round((i + 1) * step, 2)} for i, w in enumerate(words)]

        # Inject tags at the word index closest to each live anchor timestamp and pin that word's measured start
        tags_by_wi = {}
        for kind, key_field, arr_name in [
            ("part", "part", "partAnchors"),
            ("term", "term", "termAnchors"),
            ("line", "line", "lineAnchors"),
        ]:
            for a in seg.get(arr_name) or []:
                t = float(a["t"])
                wi = min(len(words) - 1, max(0, int(round(t / max(0.01, step)))))
                mw[wi]["start"] = round(t, 2)
                tags_by_wi.setdefault(wi, []).append(f"[[{kind}:{a[key_field]}]]")

        if tags_by_wi:
            rebuilt = []
            for wi, w in enumerate(words):
                prefix = "".join(tags_by_wi.get(wi, []))
                rebuilt.append(prefix + w)
            u["spoken"] = " ".join(rebuilt)
        if seg.get("topicAnchor"):
            u["topicAnchor"] = seg["topicAnchor"]
        if seg.get("groupTalk"):
            u["groupTalk"] = True
        timings_map[idx] = mw

    targets = run_wtcheck(REPO_ROOT, "rl-policy-gradients.html", "wtcheck=targets")
    compiled = compile_sidecar(REPO_ROOT, "rl-policy-gradients", tagged, timings_map, live_sc, targets)

    # 1. Verify anchor timestamps match within <= 0.15s
    compared = 0
    max_err = 0.0
    for idx, (lseg, cseg) in enumerate(zip(live_segs, compiled["segments"])):
        for arr_name, kfield in [("partAnchors", "part"), ("termAnchors", "term"), ("lineAnchors", "line")]:
            la = lseg.get(arr_name) or []
            ca = cseg.get(arr_name) or []
            assert len(la) == len(ca), f"seg {idx} {arr_name} len mismatch: live={len(la)} compiled={len(ca)}"
            for x, y in zip(la, ca):
                assert x[kfield] == y[kfield], f"seg {idx} {arr_name} key mismatch: {x} vs {y}"
                err = abs(float(x["t"]) - float(y["t"]))
                max_err = max(max_err, err)
                compared += 1
        if lseg.get("speaker") == "student":
            assert cseg.get("speaker") == "student", f"seg {idx} dropped speaker=student"
        if lseg.get("topicAnchor"):
            assert cseg.get("topicAnchor") == lseg["topicAnchor"], f"seg {idx} topicAnchor mismatch"

    print(f"GOLD REPLAY PASS: {compared} anchors recompiled, max timestamp delta={max_err:.3f}s (limit 0.15s)")
    assert max_err <= 0.15, f"max_err {max_err} > 0.15s"

    # 2. Verify compiled sidecar through live player ?wtcheck=anchors in headless Chrome
    tmp_path = os.path.join(REPO_ROOT, "podcasts", "_tmp_gold_replay_sidecar.json")
    try:
        with open(tmp_path, "w", encoding="utf-8") as f:
            json.dump(compiled, f)
        res = subprocess.run(
            [sys.executable, os.path.join(TOOLS_DIR, "check_markers.py"), "--post", "rl-policy-gradients", "--repo", REPO_ROOT, "--sidecar", tmp_path],
            capture_output=True, text=True, timeout=60,
        )
        print("POST CHECK OUTPUT:\n" + res.stdout.strip())
        assert res.returncode == 0, f"Post check exited {res.returncode}:\n{res.stdout}\n{res.stderr}"
    finally:
        if os.path.exists(tmp_path):
            os.remove(tmp_path)


def test_actor_critic_known_bad():
    res = subprocess.run(
        [sys.executable, os.path.join(TOOLS_DIR, "check_markers.py"), "--pre", "actor-critic", "--repo", REPO_ROOT],
        capture_output=True, text=True, timeout=60,
    )
    assert res.returncode != 0, "Expected actor-critic --pre to fail"
    for code in ("EQ-2", "TOOL-1", "FIG-3", "LY-1"):
        assert code in res.stdout, f"Expected {code} in actor-critic --pre output:\n{res.stdout}"
    print("KNOWN-BAD PASS: actor-critic --pre caught EQ-2, TOOL-1, FIG-3, LY-1")


if __name__ == "__main__":
    test_gold_replay()
    test_actor_critic_known_bad()
    print("ALL MARKER PIPELINE PROOFS PASSED")
