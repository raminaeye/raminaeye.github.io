#!/usr/bin/env python3
"""Join split single-line equation continuation rows back onto their parent .eq-line.

Handles two exact split shapes inside .eq-drop blocks:
  1. Consecutive .eq-line rows sharing the same printed <span class="eq-ln">N</span>
     (e.g., Dyna Eq. 4 split into two rows both numbered 4).
  2. Consecutive .eq-line rows whose LaTeX begins with \\quad or \\qquad continuation
     indentation immediately after a previous .eq-line.

Usage:
  python3 skills/tutorial-studio/tools/join_split_equations.py [--repo .] [--apply]
"""
from __future__ import annotations

import argparse
import re
from pathlib import Path

EQ_LINE_RE = re.compile(
    r'(<div class="eq-line[^"]*"[^>]*>)'
    r'(.*?)'
    r'</div>',
    re.S,
)
EQ_LN_RE = re.compile(r'<span class="eq-ln">([^<]+)</span>')
TEX_RE = re.compile(r'\\\(\\displaystyle\s*(.*?)\\\)', re.S)


def join_consecutive_lines(html: str) -> tuple[str, int]:
    """Join duplicate eq-ln or leading \\quad/\\qquad continuation lines inside .eq-drop."""
    joins = 0

    def process_block(m: re.Match[str]) -> str:
        nonlocal joins
        block = m.group(0)
        matches = list(EQ_LINE_RE.finditer(block))
        if len(matches) < 2:
            return block
        # Only join when lines are directly adjacent (whitespace only between them)
        pieces: list[str] = []
        cursor = 0
        i = 0
        while i < len(matches):
            cur = matches[i]
            cur_inner = cur.group(2)
            cur_ln_m = EQ_LN_RE.search(cur_inner)
            cur_ln = cur_ln_m.group(1).strip() if cur_ln_m else None
            cur_tex_m = TEX_RE.search(cur_inner)
            if not cur_tex_m:
                pieces.append(block[cursor:cur.end()])
                cursor = cur.end()
                i += 1
                continue
            merged_tex = cur_tex_m.group(1).rstrip()
            j = i + 1
            while j < len(matches):
                prev_end = matches[j - 1].end()
                nxt = matches[j]
                between = block[prev_end:nxt.start()]
                if between.strip() != "":
                    break
                nxt_inner = nxt.group(2)
                nxt_ln_m = EQ_LN_RE.search(nxt_inner)
                nxt_ln = nxt_ln_m.group(1).strip() if nxt_ln_m else None
                nxt_tex_m = TEX_RE.search(nxt_inner)
                if not nxt_tex_m:
                    break
                nxt_tex = nxt_tex_m.group(1).lstrip()
                same_ln = (cur_ln is not None and nxt_ln == cur_ln)
                is_quad = bool(re.match(r'^\\q?quad\b', nxt_tex))
                if not (same_ln or is_quad):
                    break
                clean_nxt = re.sub(r'^\\q?quad\s*', '', nxt_tex)
                merged_tex = merged_tex + " \\; " + clean_nxt
                joins += 1
                j += 1
            if j > i + 1:
                new_inner = cur_inner[:cur_tex_m.start(1)] + merged_tex + cur_inner[cur_tex_m.end(1):]
                pieces.append(block[cursor:cur.start()])
                pieces.append(cur.group(1) + new_inner + "</div>")
                cursor = matches[j - 1].end()
                i = j
            else:
                pieces.append(block[cursor:cur.end()])
                cursor = cur.end()
                i += 1
        pieces.append(block[cursor:])
        return "".join(pieces)

    drop_re = re.compile(r'<div class="eq-drop"[^>]*>.*?<button\b', re.S)
    new_html = drop_re.sub(process_block, html)
    return new_html, joins


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--repo", default=".")
    ap.add_argument("--apply", action="store_true")
    args = ap.parse_args()
    repo = Path(args.repo).resolve()
    total_joins = 0
    touched_files = 0
    for f in sorted(repo.glob("tutorials/*/*/sections/*.html")):
        txt = f.read_text(encoding="utf-8", errors="replace")
        if 'class="eq-line' not in txt:
            continue
        new_txt, j = join_consecutive_lines(txt)
        if j > 0:
            total_joins += j
            touched_files += 1
            print(f"  {j} join(s): {f.relative_to(repo)}")
            if args.apply:
                f.write_text(new_txt, encoding="utf-8")
    mode = "APPLIED" if args.apply else "DRY-RUN"
    print(f"[{mode}] total_joins={total_joins} files={touched_files}")


if __name__ == "__main__":
    main()
