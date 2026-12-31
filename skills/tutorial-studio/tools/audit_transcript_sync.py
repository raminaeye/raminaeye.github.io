#!/usr/bin/env python3
"""Audit and repair walkthrough transcript drift against cleaned tutorial text.

Detects spoken disclaimer phrases (illustrative / made-up / not measured / no cited source /
invented values) in podcasts/*-walkthrough-script.json outside [[...]] marker tags, cleanly
updates the transcript text when --apply is passed, and emits feedback/SPLICE-QUEUE.json so
audio can be updated via part-only splice (stitch_audio.py splice) instead of full re-synthesis.

Usage:
  python3 skills/tutorial-studio/tools/audit_transcript_sync.py [--apply] [--queue feedback/SPLICE-QUEUE.json] [--repo .]
"""
from __future__ import annotations

import argparse
import glob
import json
import re
from pathlib import Path

DISC_RE = re.compile(r"\b(?:illustrative|made-up|not measured|no cited source|invented values)\b", re.I)
TAG_RE = re.compile(r"\[\[[^\]]+\]\]")


def _mask_tags(text: str) -> tuple[str, list[str]]:
    tags: list[str] = []

    def _sub(m: re.Match) -> str:
        idx = len(tags)
        tags.append(m.group(0))
        return f"__WTTAG{idx}__"

    return TAG_RE.sub(_sub, text), tags


def _unmask_tags(text: str, tags: list[str]) -> str:
    for i, t in enumerate(tags):
        text = text.replace(f"__WTTAG{i}__", t)
    return text


def has_spoken_disclaimer(text: str) -> bool:
    masked, _ = _mask_tags(text)
    return bool(DISC_RE.search(masked))


def clean_spoken_disclaimer(text: str) -> str:
    """Remove or rewrite spoken disclaimer clauses outside [[...]] tags into natural English."""
    s, tags = _mask_tags(text)

    # 1. Trailing disclaimer clauses inside sentences (run BEFORE standalone "Illustrative." removal!)
    s = re.sub(r",?\s*and the caption calls it (?:an )?illustrative(?: simulation| example| chart| plot)?", "", s, flags=re.I)
    s = re.sub(r",?\s*and (?:the result|it) is illustrative", "", s, flags=re.I)
    s = re.sub(r",?\s*not measured(?: results| amounts| values| numbers| from a real model)?", "", s, flags=re.I)
    s = re.sub(r",?\s*rather than (?:a )?measured(?: result| results| values| numbers)?", "", s, flags=re.I)
    s = re.sub(r",?\s*no cited source[^.]*", "", s, flags=re.I)
    s = re.sub(r"[;,]\s*illustrative\b", "", s, flags=re.I)
    s = re.sub(r"\s*\(\s*illustrative\s*\)", "", s, flags=re.I)

    # 2. Whole standalone disclaimer sentences
    s = re.sub(r"(?:^|\s+)(?:It is illustrative|The note says:\s*Illustrative[^.]*|These (?:numbers|values|curves|weights) are illustrative[^.]*)\.", "", s, flags=re.I)
    s = re.sub(r"(?:^|(?<=[.?!]\s))Illustrative\.", "", s)

    # 3. Leading clause followed by colon/comma/but -> keep the real teaching clause capitalized
    def _cap_after(m: re.Match) -> str:
        nxt = m.group(1)
        return nxt.upper()

    s = re.sub(r"\bThe values are illustrative:\s*([a-z])", _cap_after, s, flags=re.I)
    s = re.sub(r"\bThe (?:weights|numbers|curves|bars|values) shown are illustrative rather than measured,\s*but\s+([a-z])", _cap_after, s, flags=re.I)
    s = re.sub(r"\bPositions are schematic,\s*not measured amounts,\s*so\s+([a-z])", _cap_after, s, flags=re.I)
    s = re.sub(r"\b(?:These|The) (?:bars|curves|numbers|values|scores|weights) are (?:illustrative|not measured)[^.;:]*[;:,]\s*([a-z])", _cap_after, s, flags=re.I)

    # 4. Inline adjective replacements where removing the word would leave a gap
    s = re.sub(r"\ban illustrative\b", "an example", s, flags=re.I)
    s = re.sub(r"\billustrative\b", "example", s, flags=re.I)
    s = re.sub(r"\bmade-up\b", "synthetic", s, flags=re.I)
    s = re.sub(r"\binvented values\b", "example values", s, flags=re.I)
    s = re.sub(r"\bnot measured\b", "example", s, flags=re.I)

    # 5. Clean spacing & punctuation artifacts
    s = re.sub(r"\s+([,.;:?!])", r"\1", s)
    s = re.sub(r"([.?!])\s*([,.;:])", r"\1", s)
    s = re.sub(r"\s{2,}", " ", s).strip()
    return _unmask_tags(s, tags)


def audit_and_fix_scripts(repo: Path, apply: bool = False) -> tuple[list[dict], list[str]]:
    queue: list[dict] = []
    remaining: list[str] = []

    for sp in sorted(glob.glob(str(repo / "podcasts/*-walkthrough-script.json"))):
        p = Path(sp)
        slug = p.name.replace("-walkthrough-script.json", "")
        data = json.loads(p.read_text(encoding="utf-8"))
        changed = False

        def _walk(obj, loc: str = ""):
            nonlocal changed
            if isinstance(obj, dict):
                speaker = obj.get("speaker") or obj.get("voice") or ""
                for k in ("text", "say", "line", "spoken", "narration"):
                    v = obj.get(k)
                    if isinstance(v, str) and has_spoken_disclaimer(v):
                        new_v = clean_spoken_disclaimer(v)
                        queue.append({
                            "slug": slug,
                            "script": f"podcasts/{p.name}",
                            "loc": f"{loc}.{k}" if loc else k,
                            "speaker": speaker,
                            "old_text": v,
                            "new_text": new_v,
                        })
                        if has_spoken_disclaimer(new_v):
                            remaining.append(f"TRANS-DISC-1 {slug} {loc}: still contains disclaimer after clean")
                        if apply and new_v != v:
                            obj[k] = new_v
                            changed = True
                for k, v in obj.items():
                    if isinstance(v, (list, dict)):
                        _walk(v, f"{loc}.{k}" if loc else k)
            elif isinstance(obj, list):
                for i, v in enumerate(obj):
                    _walk(v, f"{loc}[{i}]")

        _walk(data)
        if apply and changed:
            p.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    return queue, remaining


def check_splice_queue(queue_path: Path) -> list[str]:
    """Verify SPLICE-QUEUE.json header totals and slugs list match the units array."""
    if not queue_path.is_file():
        return [f"QUEUE-0: splice queue file not found: {queue_path}"]
    try:
        data = json.loads(queue_path.read_text(encoding="utf-8"))
    except ValueError as exc:
        return [f"QUEUE-0: invalid JSON in {queue_path} ({exc})"]
    units = data.get("units")
    if not isinstance(units, list):
        return ["QUEUE-1: missing 'units' list in splice queue JSON."]
    errs: list[str] = []
    if data.get("total_units") != len(units):
        errs.append(f"QUEUE-2: header total_units={data.get('total_units')} != len(units)={len(units)}.")
    real_slugs = sorted({str(u.get("slug", "")).strip() for u in units if isinstance(u, dict) and u.get("slug")})
    header_slugs = sorted(str(s).strip() for s in (data.get("slugs") or []))
    if header_slugs != real_slugs:
        missing = sorted(set(real_slugs) - set(header_slugs))
        extra = sorted(set(header_slugs) - set(real_slugs))
        errs.append(
            f"QUEUE-3: header slugs ({len(header_slugs)}) != real entry slugs ({len(real_slugs)}); "
            f"missing={missing[:5]}, extra={extra[:5]}."
        )
    return errs


def main() -> int:
    ap = argparse.ArgumentParser(description="Audit and repair walkthrough transcript disclaimer drift.")
    ap.add_argument("--apply", action="store_true", help="Rewrite affected scripts in place")
    ap.add_argument("--queue", default="", help="Optional JSON path to write Muse part-splice queue")
    ap.add_argument("--check-queue", default="", help="Verify an existing SPLICE-QUEUE.json header matches its units array")
    ap.add_argument("--repo", default=".", help="Repository root")
    args = ap.parse_args()
    repo = Path(args.repo).resolve()
    if args.check_queue:
        qp = repo / args.check_queue if not Path(args.check_queue).is_absolute() else Path(args.check_queue)
        qerrs = check_splice_queue(qp)
        if qerrs:
            print(f"audit_transcript_sync (--check-queue): FAIL ({len(qerrs)} error(s))")
            for e in qerrs:
                print(f"  - {e}")
            return 1
        print(f"audit_transcript_sync (--check-queue): PASS ({qp.name} header matches units)")
        return 0
    queue, remaining = audit_and_fix_scripts(repo, apply=args.apply)
    if args.queue:
        qp = repo / args.queue if not Path(args.queue).is_absolute() else Path(args.queue)
        qp.parent.mkdir(parents=True, exist_ok=True)
        qp.write_text(json.dumps({
            "note": "Part-only audio splice queue for Muse (stitch_audio.py splice). Never full re-synthesis.",
            "total_units": len(queue),
            "slugs": sorted({q["slug"] for q in queue}),
            "units": queue,
        }, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    mode = "APPLIED" if args.apply else "AUDIT"
    print(f"audit_transcript_sync ({mode}): {len(queue)} unit(s) across {len({q['slug'] for q in queue})} script(s), {len(remaining)} remaining")
    if not args.apply and queue:
        return 1
    return 1 if remaining else 0


if __name__ == "__main__":
    raise SystemExit(main())
