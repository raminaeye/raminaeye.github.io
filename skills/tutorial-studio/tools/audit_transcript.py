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


BARE_ACK_RE = re.compile(
    r"^(?:yeah|yes|yep|right|sure|okay|ok|got\s+it)[,.\s!]*(?:that\s+)?(?:makes?\s+sense|got\s+it|i\s+see)?[.!?]*$",
    re.I,
)
CHECKIN_RE = re.compile(r"\b(?:does\s+that\s+make\s+sense|make\s+sense\s+so\s+far|are\s+you\s+with\s+me)\b", re.I)
JARGON_RE = re.compile(r"\b(?:corrected\s+to|setup\s+unit|code\s+listing|code\s+snippet|equation\s+card)\b", re.I)
UI_BUTTON_RE = re.compile(r"\b(?:click|press|tap|hit)\s+(?:the\s+)?(?:prev|previous|next|reset|play|pause)\s+(?:step\s+)?button\b", re.I)
BROKEN_SWAP_RE = re.compile(
    r"\b(?:in\s+example\s+units|example\s+rather\s+than\s+measured|are\s+example(?=[.,:;?!\s]*$|[,.:;?!])|is\s+examples\b|example:\.)",
    re.I,
)


def audit_transcript(script_path: str, repo_root: str = "", slug: str = ""):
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

    html_loaded = False
    max_fig = 0
    max_tbl = 0
    if repo_root and slug:
        try:
            from build_page import load_page_html
            html_raw = load_page_html(repo_root, slug)
            if html_raw:
                html_loaded = True
                fig_nums = [int(n) for n in re.findall(r"class=[\"']fignum[\"'][^>]*>\s*Figure\s+(\d+)", html_raw, re.I)]
                tbl_nums = [int(n) for n in re.findall(r"Table\s+(\d+)\.", html_raw, re.I)]
                max_fig = max([len(re.findall(r"<figure\b", html_raw, re.I))] + fig_nums)
                max_tbl = max([len(re.findall(r"<table\b", html_raw, re.I))] + tbl_nums)
        except Exception:
            pass

    prev_kind = ""
    prev_words = set()
    prev_clean = ""
    lily_turns = 0
    string_eref_count = 0
    tr8_counts = {"underscore_char": 0, "underscore_word": 0, "bracket_key": 0}

    for idx, u in enumerate(units):
        spoken = u.get("spoken") or u.get("text") or ""
        clean = strip_tags(spoken)
        wlist = clean.split()
        kind = u.get("kind", "")
        speaker = u.get("speaker", "narrator")

        if isinstance(u.get("element_ref"), str):
            string_eref_count += 1

        if len(wlist) > 200:
            errors.append(f"TR-1 unit {idx}: {len(wlist)} words (>200 limit). Fix: split into two units before load.")
        if "\u2014" in clean or "\u2013" in clean:
            errors.append(f"TR-2 unit {idx}: contains em/en dash. Fix: replace with comma or period.")
        if "\\(" in clean or "\\frac" in clean or "\\sum" in clean:
            errors.append(f"TR-2 unit {idx}: contains raw TeX in spoken text. Fix: spell math in plain spoken words.")
        if re.search(r"\b(my repo|my repository|my github|my banana collector|udacity|salesforce blip repository)\b", clean, re.I):
            errors.append(f"TR-PERS unit {idx}: possessive/external repo or course reference is banned. Teach concepts only.")
        if CHECKIN_RE.search(clean):
            errors.append(f"LY-2 unit {idx} ({speaker}): bare check-in ('{clean[:80]}') is banned across all speakers.")
        if JARGON_RE.search(clean):
            warnings.append(f"TR-JARGON unit {idx}: production/editorial phrasing ('{JARGON_RE.search(clean).group(0)}') in spoken text.")
        if UI_BUTTON_RE.search(clean):
            warnings.append(f"TR-UI unit {idx}: narrates UI chrome button ('{UI_BUTTON_RE.search(clean).group(0)}'); teach the concept instead.")
        if BROKEN_SWAP_RE.search(clean):
            errors.append(f"TR-SWAP unit {idx}: broken mechanical word swap ('{BROKEN_SWAP_RE.search(clean).group(0)}'); rewrite sentence naturally (e.g. 'are examples').")
        if re.search(r"\b[a-zA-Z0-9]+_[a-zA-Z0-9_]+\b|__[a-zA-Z0-9]+__", clean):
            tr8_counts["underscore_char"] += 1
            warnings.append(f"TR-8a unit {idx}: raw underscore/dunder identifier in spoken text; speak identifiers as plain words.")
        if re.search(r"\bunderscore\b", clean, re.I):
            tr8_counts["underscore_word"] += 1
            warnings.append(f"TR-8b unit {idx}: spoken word 'underscore' in narration; speak identifiers as plain words.")
        if re.search(r"\[['\"][^'\"\]]+['\"]\]", clean):
            tr8_counts["bracket_key"] += 1
            warnings.append(f"TR-8c unit {idx}: bracket-quoted dictionary key in spoken text; speak the key name in plain words.")

        if html_loaded:
            for fm in re.finditer(r"\bFigure\s+(\d+)\b", clean):
                if int(fm.group(1)) > max_fig:
                    errors.append(f"TR-REF unit {idx}: speaks 'Figure {fm.group(1)}' but page only has {max_fig} <figure> element(s).")
            for tm in re.finditer(r"\bTable\s+(\d+)\b", clean):
                if int(tm.group(1)) > max_tbl:
                    errors.append(f"TR-REF unit {idx}: speaks 'Table {tm.group(1)}' but page only has {max_tbl} <table> element(s).")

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

        if speaker in ("questioner", "student", "lily"):
            lily_turns += 1
            if BARE_ACK_RE.match(clean.strip()):
                errors.append(f"LY-2 unit {idx}: bare yes/no agreement ('{clean}') is banned.")
            if not (u.get("about") or u.get("topicAnchor")):
                errors.append(f"LY-1 unit {idx}: Lily turn missing 'about' target for purple topic-box marker (MK-12).")

        prev_kind = kind
        prev_words = cw
        prev_clean = clean

    if len(units) >= 15 and lily_turns == 0:
        warnings.append(f"LY-0 script has {len(units)} units and 0 Lily (questioner) turns — add genuine student questions.")
    if string_eref_count:
        warnings.append(f"TR-SCHEMA {string_eref_count} unit(s) use string 'element_ref' instead of canonical 'elementRef' dict.")

    if any(tr8_counts.values()):
        warnings.append(
            f"TR-8-SUMMARY underscore_char={tr8_counts['underscore_char']}, "
            f"underscore_word={tr8_counts['underscore_word']}, bracket_key={tr8_counts['bracket_key']}"
        )
    return errors, warnings


def build_transcript_skeleton(repo_root: str, slug: str) -> dict:
    """Build a valid snake_case walkthrough transcript skeleton from the live tutorial's real DOM IDs."""
    from build_page import load_page_html

    raw = load_page_html(repo_root, slug)
    fig_ids = re.findall(r"<figure\b[^>]*\bid=[\"']([^\"']+)[\"']", raw, re.I)
    card_ids = re.findall(r"<div\b[^>]*class=[\"'][^\"']*\beq-card\b[^\"']*[\"'][^>]*\bid=[\"']([^\"']+)[\"']", raw, re.I)
    card_ids += re.findall(r"<div\b[^>]*\bid=[\"']([^\"']+)[\"'][^>]*class=[\"'][^\"']*\beq-card\b", raw, re.I)
    card_ids = list(dict.fromkeys(card_ids))
    term_keys = list(dict.fromkeys(re.findall(r"\\htmlData\{k=([a-zA-Z0-9_-]+)\}", raw)))
    part_ids = list(dict.fromkeys(re.findall(r"<(?:g|path|rect|text)\b[^>]*\bid=[\"']([a-zA-Z0-9_-]+)[\"']", raw)))
    first_fig = fig_ids[0] if fig_ids else "fig-1"
    first_card = card_ids[0] if card_ids else "eq-1"
    first_term = term_keys[0] if term_keys else f"{first_card}-t1"
    first_part = part_ids[0] if part_ids else "part-1"
    return {
        "slug": slug,
        "format_notes": "Keep snake_case keys (paragraph_id, section_index), <=200 words/unit, plain spoken math (zero raw TeX or em-dashes), and explicit 'about' on every Lily questioner turn.",
        "available_dom_ids": {
            "figures": fig_ids[:12],
            "eq_cards": card_ids[:12],
            "sample_terms": term_keys[:12],
            "sample_parts": part_ids[:12],
        },
        "units": [
            {
                "section_index": 0,
                "paragraph_id": "s0-title",
                "speaker": "narrator",
                "kind": "section_title",
                "spoken": f"Welcome to the walkthrough of {slug.replace('-', ' ')}.",
            },
            {
                "section_index": 1,
                "paragraph_id": "s1-p1",
                "speaker": "narrator",
                "kind": "prose",
                "spoken": "Replace with concise concept teaching in plain spoken English, keeping each unit under two hundred words.",
            },
            {
                "section_index": 1,
                "speaker": "narrator",
                "kind": "figure",
                "element": first_fig,
                "spoken": f"Looking at the diagram, [[part:{first_part}]] this component shows how the main mechanism works step by step.",
            },
            {
                "section_index": 1,
                "speaker": "questioner",
                "kind": "prose",
                "about": f"term:{first_term}",
                "spoken": "Wait, why does this term matter instead of keeping a fixed constant throughout training?",
            },
            {
                "section_index": 1,
                "speaker": "narrator",
                "kind": "equation",
                "element": first_card,
                "elementRef": {"card": first_card},
                "spoken": f"Because [[term:{first_term}]] adapts directly to the scale of the inputs, keeping updates balanced.",
            },
        ],
    }


def main():
    ap = argparse.ArgumentParser(description="Audit a tutorial walkthrough transcript or emit a ready-to-fill --skeleton.")
    ap.add_argument("slug", help="Tutorial slug (e.g. actor-critic)")
    ap.add_argument("--repo", default=os.getcwd(), help="Repo root")
    ap.add_argument("--script", default="", help="Override script JSON path")
    ap.add_argument("--skeleton", action="store_true", help="Print a valid snake_case transcript skeleton using live DOM IDs")
    args = ap.parse_args()

    slug = args.slug[:-5] if args.slug.endswith(".html") else args.slug
    repo = os.path.abspath(args.repo)
    if args.skeleton:
        print(json.dumps(build_transcript_skeleton(repo, slug), indent=2))
        sys.exit(0)
    sp = args.script or os.path.join(repo, "podcasts", f"{slug}-walkthrough-script.json")
    errors, warnings = audit_transcript(sp, repo_root=repo, slug=slug)
    print(f"audit_transcript {slug}: {len(errors)} errors, {len(warnings)} warnings")
    for e in errors[:40]:
        print(f"  ERROR: {e}")
    for w in warnings[:25]:
        print(f"  WARN:  {w}")
    sys.exit(1 if errors else 0)


if __name__ == "__main__":
    main()
