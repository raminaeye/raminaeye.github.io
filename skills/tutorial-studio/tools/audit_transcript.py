#!/usr/bin/env python3
"""Audit a walkthrough transcript/script JSON against narration-contract.md.

Catches:
- TR-1: Units over 200 words
- TR-2: Banned em-dashes / raw TeX / structural labels
- TR-3: Figure -> immediately following prose high word overlap (>= 70%)
- TR-4: Adjacent verbatim duplicate units (e.g. reinforce term -> math copy bug)
- TR-5: Legacy camelCase schema drift (paragraphId / sectionIndex)
- LY-1 / LY-2: Missing 'about' or bare yes/no check-in on Lily turns

Usage:
  python3 audit_transcript.py <slug> [--repo <dir>] [--script <path>]
"""
import argparse
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from align_words import strip_tags

STOPWORDS = {"the", "a", "an", "is", "are", "of", "to", "in", "on", "for", "and", "or", "that", "this", "it", "with", "as", "by", "at", "from", "be"}


def _content_words(text: str):
    return {w for w in re.findall(r"[a-z]{3,}", text.lower()) if w not in STOPWORDS}


def audit_transcript(script_path: str):
    if not os.path.isfile(script_path):
        return [f"FILE-1 {script_path} not found"], []
    data = json.load(open(script_path, encoding="utf-8"))
    units = []
    if "sections" in data:
        for s in data["sections"]:
            units.extend(s.get("units", []))
    else:
        units = data.get("units", [])

    errors = []
    warnings = []

    if units and ("paragraphId" in units[0] or "sectionIndex" in units[0]):
        warnings.append("TR-5 script uses legacy camelCase keys (paragraphId/sectionIndex); standard is snake_case (paragraph_id/section_index).")

    prev_kind = ""
    prev_words = set()
    prev_clean = ""

    for idx, u in enumerate(units):
        spoken = u.get("spoken") or u.get("text") or ""
        clean = strip_tags(spoken)
        wlist = clean.split()
        kind = u.get("kind", "")
        speaker = u.get("speaker", "narrator")

        if len(wlist) > 200:
            errors.append(f"TR-1 unit {idx}: {len(wlist)} words (>200 limit). Fix: split into two units before load.")
        if "\u2014" in clean or "\u2013" in clean:
            errors.append(f"TR-2 unit {idx}: contains em/en dash. Fix: replace with comma or period.")
        if "\\(" in clean or "\\frac" in clean or "\\sum" in clean:
            errors.append(f"TR-2 unit {idx}: contains raw TeX in spoken text. Fix: spell math in plain spoken words.")
        if re.search(r"\b(my repo|my repository|my github|my banana collector|udacity|salesforce blip repository)\b", clean, re.I):
            errors.append(f"TR-PERS unit {idx}: possessive/external repo or course reference is banned. Teach concepts only.")

        cw = _content_words(clean)
        if prev_kind == "figure" and kind == "prose" and cw and prev_words:
            overlap = len(cw & prev_words) / float(min(len(cw), len(prev_words)))
            if overlap >= 0.70:
                warnings.append(
                    f"TR-3 unit {idx - 1} (figure) -> unit {idx} (prose): {int(overlap * 100)}% content-word overlap. "
                    f"Trim duplicate figure re-description."
                )
        if prev_clean and len(clean) > 60 and clean == prev_clean:
            errors.append(f"TR-4 unit {idx}: verbatim duplicate of previous unit {idx - 1}.")

        if speaker in ("questioner", "student"):
            q = clean.lower().strip(" ?!.")
            if q in ("yeah", "yes", "yep", "got it", "makes sense", "ok", "okay") or "does that make sense" in q:
                errors.append(f"LY-2 unit {idx}: bare yes/no check-in ('{clean}') is banned.")
            if not (u.get("about") or u.get("topicAnchor")):
                warnings.append(f"LY-1 unit {idx}: Lily turn missing 'about' target for red-ring marker.")

        prev_kind = kind
        prev_words = cw
        prev_clean = clean

    return errors, warnings


def main():
    ap = argparse.ArgumentParser(description="Audit a tutorial walkthrough transcript.")
    ap.add_argument("slug", help="Tutorial slug (e.g. actor-critic)")
    ap.add_argument("--repo", default=os.getcwd(), help="Repo root")
    ap.add_argument("--script", default="", help="Override script JSON path")
    args = ap.parse_args()

    slug = args.slug[:-5] if args.slug.endswith(".html") else args.slug
    sp = args.script or os.path.join(os.path.abspath(args.repo), "podcasts", f"{slug}-walkthrough-script.json")
    errors, warnings = audit_transcript(sp)
    print(f"audit_transcript {slug}: {len(errors)} errors, {len(warnings)} warnings")
    for e in errors[:40]:
        print(f"  ERROR: {e}")
    for w in warnings[:25]:
        print(f"  WARN:  {w}")
    sys.exit(1 if errors else 0)


if __name__ == "__main__":
    main()
