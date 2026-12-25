#!/usr/bin/env python3
"""Generic Python AST equivalence & HTML-unescaped code line-width / reflow checker (CODE-5).

Solves code-shortening verification mechanically so cheap/small LLMs never hand-count
line widths, never count '&lt;' as 4 chars, and never break Python semantics when wrapping
code listings for phone width.

Usage:
  python3 skills/tutorial-studio/tools/check_code_reflow.py --old before.py --new after.py [--max-cols 44]
  python3 skills/tutorial-studio/tools/check_code_reflow.py --html page.html [--max-cols 44]
"""
from __future__ import annotations

import argparse
import ast
import html as html_lib
import re
import sys
from pathlib import Path


def _normalize_ast(source: str) -> str:
    tree = ast.parse(source)
    return ast.dump(tree, include_attributes=False)


def check_ast_equivalence(old_src: str, new_src: str) -> tuple[bool, str]:
    try:
        a = _normalize_ast(old_src)
        b = _normalize_ast(new_src)
    except SyntaxError as exc:
        return False, f"SyntaxError: {exc}"
    if a == b:
        return True, "AST identical"
    return False, "AST differs (semantic change or statement split)"


def measure_listing(raw_code: str, max_cols: int = 44) -> dict:
    unescaped = html_lib.unescape(raw_code)
    lines = unescaped.splitlines()
    lengths = [len(ln) for ln in lines]
    over = [(i + 1, len(ln), ln) for i, ln in enumerate(lines) if len(ln) > max_cols]
    return {
        "line_count": len(lines),
        "max_len": max(lengths) if lengths else 0,
        "over_cap": over,
    }


def check_html_code_blocks(html_text: str, max_cols: int = 44) -> list[str]:
    errors: list[str] = []
    for idx, m in enumerate(re.finditer(r"<pre\b[^>]*class=\"[^\"]*(?<![-\w])cs(?![-\w])[^\"]*\"[^>]*><code[^>]*>(.*?)</code></pre>", html_text, flags=re.S), start=1):
        code_raw = re.sub(r"<[^>]+>", "", m.group(1))
        info = measure_listing(code_raw, max_cols=max_cols)
        if info["over_cap"]:
            sample = ", ".join(f"L{ln}({w}ch)" for ln, w, _ in info["over_cap"][:5])
            errors.append(
                f"CODE-5 listing #{idx}: max_len={info['max_len']} > {max_cols} ({len(info['over_cap'])} line(s) over: {sample})"
            )
    return errors


def main() -> int:
    ap = argparse.ArgumentParser(description="Verify Python AST equivalence and HTML-unescaped code line widths.")
    ap.add_argument("--old", default=None, help="Original Python snippet file")
    ap.add_argument("--new", default=None, help="Wrapped Python snippet file")
    ap.add_argument("--html", default=None, help="Tutorial HTML file to check <pre class='cs'> line widths")
    ap.add_argument("--max-cols", type=int, default=44, help="Max character width per line (default 44 for 390px phone fit)")
    args = ap.parse_args()

    if args.old and args.new:
        old_s = Path(args.old).read_text(encoding="utf-8")
        new_s = Path(args.new).read_text(encoding="utf-8")
        ok, msg = check_ast_equivalence(old_s, new_s)
        old_m = measure_listing(old_s, args.max_cols)
        new_m = measure_listing(new_s, args.max_cols)
        ratio = new_m["line_count"] / max(1, old_m["line_count"])
        print(f"AST: {msg} | lines: {old_m['line_count']} -> {new_m['line_count']} (ratio {ratio:.2f}x) | max_cols: {old_m['max_len']} -> {new_m['max_len']}")
        if not ok or new_m["over_cap"]:
            if new_m["over_cap"]:
                print(f"ERROR CODE-5 {len(new_m['over_cap'])} line(s) still exceed {args.max_cols} chars")
            return 1
        return 0

    if args.html:
        errs = check_html_code_blocks(Path(args.html).read_text(encoding="utf-8"), max_cols=args.max_cols)
        if errs:
            for e in errs:
                print(f"ERROR {e}")
            return 1
        print(f"OK {args.html}: all <pre class='cs'> lines <= {args.max_cols} chars")
        return 0

    ap.print_help()
    return 2


if __name__ == "__main__":
    raise SystemExit(main())
