#!/usr/bin/env python3
"""Generic walkthrough sidecar & anchor compiler.

Replaces every hand-written per-slug build-<slug>-sidecar.py script.
Takes:
  - A tagged transcript/script JSON (with [[part:ID]], [[term:KEY]], [[line:N]], [[step:N]], and "about")
  - Measured word timings JSON (optional; falls back to proportional estimate, explicitly flagged)
  - Existing sidecar (optional, to preserve measured segment startSeconds/durationSeconds/audioFingerprint/paragraphs)
Produces:
  - A complete sidecar JSON with deterministic partAnchors, termAnchors, lineAnchors,
    sentenceAnchors, topicAnchor, speaker ("student" preserved), and timing rules enforced
    (monotonic, >=0.25s spacing, clamped inside segment duration).

Usage:
  python3 build_sidecar.py <slug> --script <tagged.json> [--timings <words.json>] [--base-sidecar <old.json>] --out <out.json>
"""
import argparse
import hashlib
import json
import os
import re
import sys
from typing import Dict, List, Optional

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from align_words import align_words_to_timings, extract_tagged_words, strip_tags

SENT_SPLIT_RE = re.compile(r"(?<=[.!?])\s+(?=[A-Z0-9\"'(])")


def _enforce_spacing(anchors: List[Dict], duration: float, min_gap: float = 0.25) -> List[Dict]:
    if not anchors:
        return anchors
    out = []
    last_t = -min_gap
    cap = max(0.05, duration - 0.1)
    for a in sorted(anchors, key=lambda x: x["t"]):
        t = max(0.05, min(cap, float(a["t"])))
        if t < last_t + min_gap:
            t = min(cap, round(last_t + min_gap, 2))
        item = dict(a)
        item["t"] = round(t, 2)
        out.append(item)
        last_t = item["t"]
    return out


def _parse_about(about) -> Optional[Dict]:
    if not about:
        return None
    if isinstance(about, dict):
        return about
    if isinstance(about, str) and ":" in about:
        k, v = about.split(":", 1)
        k, v = k.strip(), v.strip()
        if k == "term":
            return {"kind": "term", "term": v}
        if k == "part":
            return {"kind": "part", "part": v}
        if k == "card":
            return {"kind": "card", "card": v}
        if k == "line":
            return {"kind": "line", "line": int(v)}
        if k == "band":
            return {"kind": "band", "band": int(v)}
        if k == "sentence":
            return {"kind": "sentence", "sentence": int(v)}
    return None


def _flatten_units(script: dict) -> List[Dict]:
    if "sections" in script:
        out = []
        for s in script["sections"]:
            out.extend(s.get("units", []))
        return out
    return script.get("units", [])


def compile_sidecar(
    repo: str,
    slug: str,
    script: dict,
    timings_map: Optional[Dict[int, List[Dict]]] = None,
    base_sidecar: Optional[dict] = None,
    targets: Optional[dict] = None,
) -> dict:
    try:
        from build_page import load_page_html
        source_fp = hashlib.sha256(load_page_html(repo, slug).encode("utf-8")).hexdigest()
    except Exception:
        source_fp = ""
    units = _flatten_units(script)
    base_segs = (base_sidecar or {}).get("segments", [])
    target_paras = (targets or {}).get("paragraphs", {})

    segments = []
    cursor = 0.0
    interpolated_total = 0
    timing_sources = set()

    for idx, u in enumerate(units):
        spoken = u.get("spoken") or u.get("text") or ""
        clean_words, events = extract_tagged_words(spoken)
        bseg = base_segs[idx] if idx < len(base_segs) else {}

        start_s = float(bseg.get("startSeconds", cursor))
        dur_s = float(bseg.get("durationSeconds", max(1.5, len(clean_words) / (175.0 / 60.0))))
        cursor = start_s + dur_s

        measured = timings_map.get(idx) if timings_map else None
        base_was_measured = "measured" in (((base_sidecar or {}).get("compilerMeta") or {}).get("timingSources") or [])
        ev_parts = [int(e["id"]) if e["kind"] == "step" else e["id"] for e in events if e["kind"] in ("part", "step")]
        ev_terms = [e["id"] for e in events if e["kind"] == "term"]
        ev_lines = [int(e["id"]) for e in events if e["kind"] == "line"]
        b_parts = [a.get("part") for a in (bseg.get("partAnchors") or [])]
        b_terms = [a.get("term") for a in (bseg.get("termAnchors") or [])]
        b_lines = [a.get("line") for a in (bseg.get("lineAnchors") or [])]
        preserve_base_measured = (
            measured is None
            and bool(bseg)
            and base_was_measured
            and ev_parts == b_parts
            and ev_terms == b_terms
            and ev_lines == b_lines
        )
        if preserve_base_measured:
            starts, interp, tsrc = [], [], "measured"
        else:
            starts, interp, tsrc = align_words_to_timings(clean_words, measured, dur_s)
        timing_sources.add(tsrc)
        interpolated_total += len(interp)

        seg: Dict = {
            "sectionIndex": u.get("section_index", u.get("sectionIndex", bseg.get("sectionIndex", 0))),
            "unitIndex": bseg.get("unitIndex", idx),
            "kind": u.get("kind", bseg.get("kind", "prose")),
            "startSeconds": round(start_s, 3),
            "durationSeconds": round(dur_s, 3),
        }

        pid = u.get("paragraph_id") if "paragraph_id" in u else u.get("paragraphId", bseg.get("paragraphId"))
        if pid is not None:
            seg["paragraphId"] = pid
        if u.get("element") or bseg.get("element"):
            seg["element"] = u.get("element") or bseg.get("element")
        if bseg.get("domId") or u.get("domId") or u.get("element"):
            seg["domId"] = bseg.get("domId") or u.get("domId") or u.get("element")
        if "ordinal" in bseg:
            seg["ordinal"] = bseg["ordinal"]
        if u.get("elementRef") or bseg.get("elementRef"):
            seg["elementRef"] = u.get("elementRef") or bseg.get("elementRef")
        if u.get("groupTalk") or bseg.get("groupTalk"):
            seg["groupTalk"] = True

        # Preserve second narrator speaker reliably (never drop it!)
        spk = u.get("speaker") or bseg.get("speaker")
        if spk in ("questioner", "student"):
            seg["speaker"] = "student"

        # Topic anchor (purple ring)
        topic = _parse_about(u.get("about") or u.get("topicAnchor") or bseg.get("topicAnchor"))
        if topic:
            seg["topicAnchor"] = topic

        if preserve_base_measured:
            for ak in ("partAnchors", "termAnchors", "lineAnchors", "sentenceAnchors", "punctAnchors"):
                if bseg.get(ak):
                    seg[ak] = bseg[ak]
            segments.append(seg)
            continue

        # Compile inline [[...]] tags into anchor arrays
        part_a, term_a, line_a = [], [], []
        for ev in events:
            wi = min(ev["word_index"], len(starts) - 1) if starts else 0
            t = starts[wi] if starts else 0.1
            ek, eid = ev["kind"], ev["id"]
            if ek == "part":
                part_a.append({"t": t, "part": eid})
            elif ek == "step":
                part_a.append({"t": t, "part": int(eid)})
            elif ek == "term":
                term_a.append({"t": t, "term": eid})
            elif ek == "line":
                line_a.append({"t": t, "line": int(eid)})

        if part_a:
            seg["partAnchors"] = _enforce_spacing(part_a, dur_s)
        if term_a:
            seg["termAnchors"] = _enforce_spacing(term_a, dur_s)
        if line_a:
            seg["lineAnchors"] = _enforce_spacing(line_a, dur_s)

        # Auto-compile sentenceAnchors + exact punctAnchors (commas, semicolons, colons) for verbatim prose
        if seg["kind"] == "prose" and not part_a and not term_a and clean_words:
            clean_text = strip_tags(spoken)
            sents = [s.strip() for s in SENT_SPLIT_RE.split(clean_text) if s.strip()]
            page_sents = target_paras.get(pid, {}).get("sentences") if pid else None
            if len(sents) > 1 and (page_sents is None or len(sents) == page_sents):
                sent_a = []
                punct_a = []
                w_off = 0
                for si, stxt in enumerate(sents, 1):
                    t = starts[min(w_off, len(starts) - 1)]
                    sent_a.append({"t": t, "sentence": si})
                    s_words = stxt.split()
                    p_ord = 0
                    for wi_s, sw in enumerate(s_words):
                        if any(ch in sw for ch in (",", ";", ":")):
                            p_ord += 1
                            pt = starts[min(w_off + wi_s, len(starts) - 1)]
                            punct_a.append({"sentence": si, "punct": p_ord, "t": round(pt, 2)})
                    w_off += len(s_words)
                seg["sentenceAnchors"] = _enforce_spacing(sent_a, dur_s)
                if punct_a:
                    seg["punctAnchors"] = punct_a
            elif bseg.get("sentenceAnchors"):
                # Preserve existing verified sentenceAnchors instead of silently dropping them
                seg["sentenceAnchors"] = bseg["sentenceAnchors"]
                if bseg.get("punctAnchors"):
                    seg["punctAnchors"] = bseg["punctAnchors"]
        elif not part_a and not term_a and not line_a and bseg.get("sentenceAnchors"):
            seg["sentenceAnchors"] = bseg["sentenceAnchors"]
            if bseg.get("punctAnchors"):
                seg["punctAnchors"] = bseg["punctAnchors"]

        segments.append(seg)

    out = dict(base_sidecar or {})
    out.update({
        "formatVersion": 1,
        "page": f"{slug}.html",
        "sourceFingerprint": source_fp or out.get("sourceFingerprint", ""),
        "segments": segments,
        "totalSeconds": round(cursor, 3) if not base_sidecar else base_sidecar.get("totalSeconds", round(cursor, 3)),
        "compilerMeta": {
            "timingSources": sorted(timing_sources),
            "interpolatedWords": interpolated_total,
        },
    })
    return out


def _count_all_anchors(sidecar: dict) -> int:
    total = 0
    for s in sidecar.get("segments", []):
        for k in ("partAnchors", "termAnchors", "lineAnchors", "sentenceAnchors"):
            total += len(s.get(k) or [])
    return total


def check_anchor_regression(
    base_sidecar: Optional[dict],
    compiled: dict,
    allow_estimated: bool = False,
) -> Optional[str]:
    if not base_sidecar:
        return None
    prev_src = (base_sidecar.get("compilerMeta") or {}).get("timingSources") or []
    new_src = (compiled.get("compilerMeta") or {}).get("timingSources") or []
    if not allow_estimated and prev_src == ["measured"] and "estimated" in new_src:
        return (
            f"TIMING PROVENANCE GUARD: sidecar degraded from {prev_src} to {new_src} "
            "(supply measured timings for changed units or pass --allow-estimated)."
        )
    old_sa = sum(len(s.get("sentenceAnchors") or []) for s in base_sidecar.get("segments", []))
    new_sa = sum(len(s.get("sentenceAnchors") or []) for s in compiled.get("segments", []))
    if old_sa >= 20 and (old_sa - new_sa) > max(10, int(0.2 * old_sa)):
        return f"ANCHOR REGRESSION GUARD: sentenceAnchors collapsed from {old_sa} to {new_sa} (pass --allow-anchor-drop to override)."
    old_all = _count_all_anchors(base_sidecar)
    new_all = _count_all_anchors(compiled)
    if old_all >= 20 and (old_all - new_all) > max(10, int(0.15 * old_all)):
        return f"ANCHOR REGRESSION GUARD: total anchors dropped from {old_all} to {new_all} (pass --allow-anchor-drop to override)."
    return None


def main():
    ap = argparse.ArgumentParser(description="Compile tagged transcript + word timings into a sidecar JSON.")
    ap.add_argument("slug", help="Tutorial slug (e.g. rl-policy-gradients)")
    ap.add_argument("--repo", default=os.getcwd(), help="Repo root")
    ap.add_argument("--script", required=True, help="Tagged transcript/script JSON")
    ap.add_argument("--timings", default="", help="Optional per-segment word timings JSON")
    ap.add_argument("--segments", default="", help="Optional segments.json from stitch_audio.py stitch")
    ap.add_argument("--base-sidecar", default="", help="Optional existing sidecar to preserve audio/paragraph metadata")
    ap.add_argument("--targets", default="", help="Optional targets.json from wt_targets.py for fail-closed sentenceAnchors")
    ap.add_argument("--allow-anchor-drop", action="store_true", help="Override anchor-collapse regression guard")
    ap.add_argument("--allow-estimated", action="store_true", help="Allow overwriting a measured sidecar without --timings")
    ap.add_argument("--out", required=True, help="Output sidecar JSON path")
    args = ap.parse_args()

    repo = os.path.abspath(args.repo)
    slug = args.slug[:-5] if args.slug.endswith(".html") else args.slug
    script = json.load(open(args.script, encoding="utf-8"))
    base = json.load(open(args.base_sidecar, encoding="utf-8")) if args.base_sidecar else None
    if args.segments:
        stitched = json.load(open(args.segments, encoding="utf-8"))
        base = dict(base or {})
        base["segments"] = stitched.get("segments", base.get("segments", []))
        if "totalSeconds" in stitched:
            base["totalSeconds"] = stitched["totalSeconds"]
    if base and not args.timings and not args.allow_estimated:
        prev_src = (base.get("compilerMeta") or {}).get("timingSources") or []
        if "measured" in prev_src:
            print("ERROR: Refusing to overwrite a measured sidecar without --timings (pass --allow-estimated to override).", file=sys.stderr)
            sys.exit(2)
    targets = json.load(open(args.targets, encoding="utf-8")) if args.targets else None
    tmap = None
    if args.timings:
        raw = json.load(open(args.timings, encoding="utf-8"))
        if isinstance(raw, dict):
            tmap = {int(k): v for k, v in raw.items()}
        elif isinstance(raw, list) and base:
            # Flat global word-timestamp list (e.g. raw faster-whisper output):
            # slice automatically into per-segment relative timestamps!
            tmap = {}
            for si, bseg in enumerate(base.get("segments", [])):
                s0 = float(bseg.get("startSeconds", 0.0))
                s1 = s0 + float(bseg.get("durationSeconds", 0.0))
                seg_words = []
                for w in raw:
                    ws = float(w.get("start", -1))
                    if s0 - 0.15 <= ws <= s1 + 0.15:
                        seg_words.append({
                            "word": w.get("word", ""),
                            "start": round(max(0.0, ws - s0), 3),
                            "end": round(max(0.0, float(w.get("end", ws)) - s0), 3),
                        })
                if seg_words:
                    tmap[si] = seg_words

    sc = compile_sidecar(repo, slug, script, tmap, base, targets)
    if not args.allow_anchor_drop:
        err = check_anchor_regression(base, sc, allow_estimated=args.allow_estimated)
        if err:
            print(f"ERROR: {err}", file=sys.stderr)
            sys.exit(2)
    os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
    with open(args.out, "w", encoding="utf-8") as f:
        json.dump(sc, f, indent=2)
    meta = sc["compilerMeta"]
    print(
        f"Compiled {args.out}: {len(sc['segments'])} segments, "
        f"timingSources={meta['timingSources']}, interpolatedWords={meta['interpolatedWords']}"
    )


if __name__ == "__main__":
    main()
