#!/usr/bin/env python3
"""Clean visible made-up / made up for / illustrative / not measured / no cited source /
invented values disclaimers across modular tutorial HTML, SVG, and inline JS files.

Never touches HTML id="...", data-k="...", class="...", or src/href attributes.

Usage:
  python3 skills/tutorial-studio/tools/clean_visible_disclaimers.py [--apply] [--repo .]
"""
from __future__ import annotations

import argparse
import glob
import re
from pathlib import Path

DISC_RE = re.compile(r"\b(?:made-up|made up for|illustrative|not measured|no cited source|invented values)\b", re.I)

# Attributes whose values contain visible prose (safe to clean)
PROSE_ATTR_RE = re.compile(r'\b(aria-label|alt|title)=("|\')(.*?)\2', re.S)


def clean_prose_text(s: str) -> str:
    if not DISC_RE.search(s):
        return s
    # Standalone disclaimer sentences or clauses
    s = re.sub(r",?\s*a made-up drawing with no measured values", "", s, flags=re.I)
    s = re.sub(r"\bThe bar is a made-up drawing with no measured values\.?", "", s, flags=re.I)
    s = re.sub(r"\bMade-up drawing of ", "", s)
    s = re.sub(r"\bmade-up drawing of ", "", s)
    s = re.sub(r"\bmade up for the tool\.?", "", s, flags=re.I)
    s = re.sub(r"\bmade up for this tool\.?", "", s, flags=re.I)
    s = re.sub(r"\bmade up for\b", "built for", s, flags=re.I)
    s = re.sub(r"\bThe (?:values|numbers|curves|bars|weights|scores) are (?:illustrative|not measured|made-up|invented)\b[^.;]*[.;]?", "", s, flags=re.I)
    s = re.sub(r"\bThese (?:values|numbers|curves|bars|weights|scores) are (?:illustrative|not measured|made-up|invented)\b[^.;]*[.;]?", "", s, flags=re.I)
    s = re.sub(r"\bNo cited source[^.;]*[.;]?", "", s, flags=re.I)
    s = re.sub(r",?\s*\binvented values(?:,\s*not measured)?\b", "", s, flags=re.I)
    s = re.sub(r",?\s*\bnot measured(?: results| values| numbers| amounts| from a real model)?\b", "", s, flags=re.I)
    s = re.sub(r"[;,]\s*illustrative\b\.?", "", s, flags=re.I)
    s = re.sub(r"\s*\(\s*illustrative[^)]*\)", "", s, flags=re.I)
    s = re.sub(r"(?:^|(?<=[.?!]\s))Illustrative(?:\s+only|\s+example|\s+values|\s+curve|\s+numbers)?\.\s*", "", s)
    s = re.sub(r"\s+Illustrative\.$", ".", s)
    # Inline adjectives
    s = re.sub(r"\ban illustrative\b", "an example", s, flags=re.I)
    s = re.sub(r"\billustrative\b", "example", s, flags=re.I)
    s = re.sub(r"\bmade-up\b", "example", s, flags=re.I)
    # Clean punctuation & spacing artifacts
    s = re.sub(r"\s+([,.;:?!])", r"\1", s)
    s = re.sub(r"([.?!])\s*([,.;:])", r"\1", s)
    s = re.sub(r"\s{2,}", " ", s)
    s = re.sub(r"\s+$", "", s) if s.endswith("  ") else s
    return s


def _clean_markup(txt: str) -> str:
    """Clean visible text nodes and aria-label/alt/title attributes without touching id/class/data-k/src/href."""
    # Split into <tag> and text tokens; protect <script> and <style> inside HTML sections
    parts = re.split(r"(<script\b[^>]*>.*?</script>|<style\b[^>]*>.*?</style>|<[^>]+>)", txt, flags=re.S | re.I)
    out = []
    for p in parts:
        if not p:
            continue
        if p.startswith("<"):
            lo = p.lower()
            if lo.startswith("<script") or lo.startswith("<style"):
                out.append(p)
            else:
                # Only clean prose attributes (aria-label, alt, title)
                out.append(PROSE_ATTR_RE.sub(lambda m: f'{m.group(1)}={m.group(2)}{clean_prose_text(m.group(3))}{m.group(2)}', p))
        else:
            out.append(clean_prose_text(p))
    return "".join(out)


def _clean_js(txt: str) -> str:
    """Clean string literals and // comments in inline JS files (never touching identifiers)."""
    def _sub_str(m: re.Match) -> str:
        q, body = m.group(1), m.group(2)
        if not DISC_RE.search(body):
            return m.group(0)
        return q + clean_prose_text(body) + q

    txt = re.sub(r"(')((?:\\.|[^'\\\n])*)'", _sub_str, txt)
    txt = re.sub(r'(")((?:\\.|[^"\\\n])*)"', _sub_str, txt)
    txt = re.sub(r"(//[^\n]*)", lambda m: clean_prose_text(m.group(1)) if DISC_RE.search(m.group(1)) else m.group(1), txt)
    return txt


def clean_file(path: Path) -> tuple[int, int]:
    """Return (before_hits, after_hits) for visible prose in a file."""
    orig = path.read_text(encoding="utf-8", errors="ignore")
    before = len(DISC_RE.findall(orig))
    if before == 0:
        return 0, 0
    if path.suffix == ".js":
        upd = _clean_js(orig)
    else:
        upd = _clean_markup(orig)
    after = len(DISC_RE.findall(upd))
    if upd != orig:
        path.write_text(upd, encoding="utf-8")
    return before, after


def main() -> int:
    ap = argparse.ArgumentParser(description="Clean visible disclaimers across modular tutorials.")
    ap.add_argument("--apply", action="store_true", help="Write changes to disk")
    ap.add_argument("--repo", default=".", help="Repository root")
    args = ap.parse_args()
    repo = Path(args.repo).resolve()
    tot_before = 0
    tot_after = 0
    changed_files = 0
    for mp in sorted(glob.glob(str(repo / "tutorials/*/*/manifest.json"))):
        d = Path(mp).parent
        for f in sorted(list(d.glob("sections/*.html")) + list(d.glob("figures/*.svg")) + list(d.glob("scripts/*.js"))):
            orig = f.read_text(encoding="utf-8", errors="ignore")
            b = len(DISC_RE.findall(orig))
            if not b:
                continue
            upd = _clean_js(orig) if f.suffix == ".js" else _clean_markup(orig)
            a = len(DISC_RE.findall(upd))
            tot_before += b
            tot_after += a
            if upd != orig:
                changed_files += 1
                if args.apply:
                    f.write_text(upd, encoding="utf-8")
    mode = "APPLIED" if args.apply else "DRY-RUN"
    print(f"clean_visible_disclaimers ({mode}): before={tot_before} after={tot_after} files={changed_files}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
