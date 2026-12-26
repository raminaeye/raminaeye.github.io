#!/usr/bin/env python3
"""Replace hardcoded light fills inside <svg data-theme-svg="adaptive"> with semantic --fig-* tokens.

Ensures adaptive SVGs render cleanly in dark mode without white/cream/pale-pink boxes.
Report-only by default; pass --apply to write files in place.
"""
from __future__ import annotations

import argparse
import glob
import os
import re
import sys

# Map light hardcoded hex fills to adaptive semantic tokens
LIGHT_TO_TOKEN = {
    "#ffffff": "var(--fig-panel)",
    "#fff": "var(--fig-panel)",
    "white": "var(--fig-panel)",
    "#fefefe": "var(--fig-panel)",
    "#fbfcfd": "var(--fig-panel)",
    "#f7f9fb": "var(--fig-panel)",
    "#f8fafc": "var(--fig-bg)",
    "#f5f0e6": "var(--fig-panel)",
    "#fdf2e9": "var(--fig-amber-fill)",
    "#fdf0e6": "var(--fig-amber-fill)",
    "#fae5d3": "var(--fig-amber-fill)",
    "#f5cba7": "var(--fig-amber-fill)",
    "#f5c99b": "var(--fig-amber-fill)",
    "#fbf6e0": "var(--fig-amber-fill)",
    "#fdedec": "var(--fig-rose-fill)",
    "#fbeaea": "var(--fig-rose-fill)",
    "#fadbd8": "var(--fig-rose-fill)",
    "#f0927e": "var(--fig-rose)",
    "#f3e626": "var(--fig-amber)",
}

# Match fill:#hex or fill="#hex" (case-insensitive)
_FILL_RE = re.compile(
    r"(fill\s*[:=]\s*['\"]?)(#(?:[0-9a-f]{6}|[0-9a-f]{3})|white)\b",
    re.IGNORECASE,
)


def _is_light_hex(hx: str) -> bool:
    if hx.lower() == "white":
        return True
    h = hx.lstrip("#")
    if len(h) == 3:
        h = "".join(c * 2 for c in h)
    r, g, b = int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)
    # Relative luminance proxy (sRGB rough): very bright colors (>0.78)
    lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255.0
    return lum >= 0.78


def fix_svg_text(svg: str) -> tuple[str, int]:
    if 'data-theme-svg="adaptive"' not in svg:
        return svg, 0
    count = 0

    def _repl(m: re.Match[str]) -> str:
        nonlocal count
        prefix, val = m.group(1), m.group(2)
        low = val.lower()
        if low in LIGHT_TO_TOKEN:
            count += 1
            return prefix + LIGHT_TO_TOKEN[low]
        if _is_light_hex(low):
            count += 1
            return prefix + "var(--fig-panel)"
        return m.group(0)

    new_svg = _FILL_RE.sub(_repl, svg)
    return new_svg, count


def process_repo(repo_root: str, apply: bool = False) -> tuple[int, int]:
    files_changed = 0
    total = 0
    for fp in sorted(glob.glob(os.path.join(repo_root, "tutorials", "*", "*", "figures", "*.svg"))):
        with open(fp, "r", encoding="utf-8") as fh:
            orig = fh.read()
        new_svg, n = fix_svg_text(orig)
        if n > 0 and new_svg != orig:
            files_changed += 1
            total += n
            rel = os.path.relpath(fp, repo_root)
            print(f"{'FIXED' if apply else 'WOULD FIX'} {rel}: {n} light fill(s)")
            if apply:
                with open(fp, "w", encoding="utf-8") as fh:
                    fh.write(new_svg)
    print(f"fix_dark_adaptive_svgs: {total} light fill(s) across {files_changed} file(s)")
    return files_changed, total


def main() -> int:
    ap = argparse.ArgumentParser(description="Convert hardcoded light fills in adaptive SVGs to --fig-* tokens.")
    ap.add_argument("--repo", default=os.getcwd())
    ap.add_argument("--apply", action="store_true")
    args = ap.parse_args()
    process_repo(args.repo, apply=args.apply)
    return 0


if __name__ == "__main__":
    sys.exit(main())
