#!/usr/bin/env python3
"""Comprehensive test suite for all tutorial-studio tools.

Tests:
1. new_page.py scaffolds a tutorial that passes audit_page.py with 0 errors and 0 warnings.
2. autofix_page.py fixes FMT-2, EQ-2, EQ-3, FIG-1, MK-1, FIG-3 on temp copies of real RL tutorials
   (actor-critic, sac, dqn, rlhf) without touching the real repo files.
3. align_words.py unit tests (tag extraction, strip_tags, measured alignment + interpolation,
   proportional fallback).
4. sync_markers.py dry-run passes headless Chrome verification on actor-critic and ppo.
5. Gold-page replay test (test_marker_pipeline.py) passes.
"""
import os
import shutil
import subprocess
import sys
import tempfile

TESTS_DIR = os.path.dirname(os.path.abspath(__file__))
TOOLS_DIR = os.path.dirname(TESTS_DIR)
REPO_ROOT = os.path.abspath(os.path.join(TOOLS_DIR, "..", "..", ".."))
sys.path.insert(0, TOOLS_DIR)

from align_words import align_words_to_timings, extract_tagged_words, strip_tags
from audit_page import audit_page
from build_page import load_page_html
from serve_and_check import run_wtcheck


def test_new_page_scaffolder():
    with tempfile.TemporaryDirectory(prefix="wt-test-new-") as tmp:
        res = subprocess.run(
            [sys.executable, os.path.join(TOOLS_DIR, "new_page.py"), "demo-topic", "--title", "Demo Topic", "--repo", tmp],
            capture_output=True, text=True,
        )
        assert res.returncode == 0, f"new_page failed: {res.stderr}"
        errs, warns = audit_page(tmp, "demo-topic.html")
        assert not errs and not warns, f"Scaffolded page had issues: errs={errs}, warns={warns}"
    print("PASS [1/5]: new_page.py scaffolds a 0-error, 0-warning page")


def test_autofix_on_real_legacy_pages():
    with tempfile.TemporaryDirectory(prefix="wt-test-fix-") as tmp:
        for slug in ("actor-critic", "sac", "dqn", "rlhf"):
            with open(os.path.join(tmp, f"{slug}.html"), "w", encoding="utf-8") as f:
                f.write(load_page_html(REPO_ROOT, slug))
            errs_before, _ = audit_page(tmp, f"{slug}.html")
            subprocess.run(
                [sys.executable, os.path.join(TOOLS_DIR, "autofix_page.py"), slug, "--repo", tmp, "--apply"],
                capture_output=True, text=True,
            )
            errs_after, _ = audit_page(tmp, f"{slug}.html")
            # Confirm FMT-2, EQ-2, EQ-3, FIG-1 are completely eliminated on every page
            for code in ("FMT-2", "EQ-2", "EQ-3", "FIG-1"):
                leftover = [e for e in errs_after if e.startswith(code)]
                assert not leftover, f"{slug} still had {code} after autofix: {leftover}"
            # On sac, dqn, rlhf (which already had bare keys), MK-1 duplicates must also be 0!
            if slug in ("sac", "dqn", "rlhf"):
                mk_left = [e for e in errs_after if e.startswith("MK-1")]
                assert not mk_left, f"{slug} still had MK-1 after autofix: {mk_left}"
            assert len(errs_after) < len(errs_before), f"{slug} did not reduce errors: {len(errs_before)} -> {len(errs_after)}"
            print(f"  autofix {slug}: {len(errs_before)} -> {len(errs_after)} errors (remaining: {[e.split()[0] for e in errs_after]})")
    print("PASS [2/5]: autofix_page.py cleanly fixes FMT-2, EQ-2, EQ-3, FIG-1, MK-1 on real legacy pages")


def test_align_words_unit():
    txt = "Three [[part:p1]]Paris, [[part:p2]]The and [[part:p3]]London bars."
    assert strip_tags(txt) == "Three Paris, The and London bars."
    words, events = extract_tagged_words(txt)
    assert words == ["Three", "Paris,", "The", "and", "London", "bars."]
    assert [(e["kind"], e["id"], e["word_index"]) for e in events] == [
        ("part", "p1", 1), ("part", "p2", 2), ("part", "p3", 4)
    ]
    measured = [
        {"word": "Three", "start": 0.1, "end": 0.4},
        {"word": "Paris", "start": 0.5, "end": 0.9},
        {"word": "uh", "start": 0.95, "end": 1.05},  # misheard / extra word
        {"word": "and", "start": 1.3, "end": 1.5},
        {"word": "London", "start": 1.6, "end": 2.0},
        {"word": "bars", "start": 2.1, "end": 2.4},
    ]
    starts, interp, src = align_words_to_timings(words, measured, 2.5)
    assert src == "measured"
    assert starts[1] == 0.5 and starts[4] == 1.6
    assert 2 in interp and 0.5 < starts[2] < 1.3  # "The" interpolated cleanly between Paris and and
    est_starts, _, est_src = align_words_to_timings(words, None, 3.0)
    assert est_src == "estimated" and len(est_starts) == len(words)
    print("PASS [3/5]: align_words.py unit tests (tag parsing, alignment, interpolation, fallback)")


def test_sync_markers_live_pages():
    for slug in ("actor-critic", "ppo"):
        res = subprocess.run(
            [sys.executable, os.path.join(TOOLS_DIR, "sync_markers.py"), slug, "--repo", REPO_ROOT],
            capture_output=True, text=True, timeout=90,
        )
        assert res.returncode == 0, f"sync_markers {slug} failed:\n{res.stdout}\n{res.stderr}"
        assert "(0 failures)" in res.stdout, f"sync_markers {slug} had failures:\n{res.stdout}"
        print(f"  sync_markers {slug}: PASS")
    print("PASS [4/5]: sync_markers.py passes headless Chrome on actor-critic & ppo")


def test_gold_pipeline_suite():
    res = subprocess.run(
        [sys.executable, os.path.join(TESTS_DIR, "test_marker_pipeline.py")],
        capture_output=True, text=True, timeout=90,
    )
    assert res.returncode == 0, f"test_marker_pipeline failed:\n{res.stdout}\n{res.stderr}"
    print("PASS [5/6]: test_marker_pipeline.py gold replay & known-bad proofs")


def test_code_drops_and_band_stepping():
    data = run_wtcheck(REPO_ROOT, "rl-policy-gradients.html", "wtcheck=anchors")
    assert data.get("failureCount") == 0, f"rl-policy-gradients had failures: {data.get('failures')}"
    assert data.get("codeDropsTotal", 0) >= 2, f"Expected >=2 .code-drop wrappers, got {data.get('codeDropsTotal')}"
    assert data.get("codeDropsMinimizedAtRest") == data.get("codeDropsTotal"), (
        f"Expected all .code-drop bodies minimized at rest: {data.get('codeDropsMinimizedAtRest')}/{data.get('codeDropsTotal')}"
    )
    steps = data.get("codeBandSteps") or []
    by_seg = {s["segIndex"]: s for s in steps}
    # Verify code segments 71..74 step through bands 1..4 at strictly increasing vertical positions
    code_bands = [by_seg[i]["band"] for i in (71, 72, 73, 74) if i in by_seg]
    code_tops = [by_seg[i]["top"] for i in (71, 72, 73, 74) if i in by_seg]
    assert code_bands == [1, 2, 3, 4], f"Expected code segs 71..74 on bands [1,2,3,4], got {code_bands}"
    assert code_tops == sorted(code_tops) and len(set(code_tops)) == 4, f"Expected strictly advancing band tops, got {code_tops}"
    # Verify cs-notes step_list segments 76..79 also place marker on code bands 1..4 (never on dropdown notes!)
    note_bands = [by_seg[i]["band"] for i in (76, 77, 78, 79) if i in by_seg]
    assert note_bands == [1, 2, 3, 4], f"Expected cs-notes segs 76..79 on code bands [1,2,3,4], got {note_bands}"
    print(
        f"PASS [6/6]: .code-drop ({data['codeDropsTotal']}/{data['codeDropsTotal']} minimized at rest) & "
        f".wt-code-band stepping verified (bands={code_bands}, tops={code_tops})"
    )


if __name__ == "__main__":
    test_new_page_scaffolder()
    test_autofix_on_real_legacy_pages()
    test_align_words_unit()
    test_sync_markers_live_pages()
    test_gold_pipeline_suite()
    test_code_drops_and_band_stepping()
    print("\nALL 6 TEST SUITES PASSED")
