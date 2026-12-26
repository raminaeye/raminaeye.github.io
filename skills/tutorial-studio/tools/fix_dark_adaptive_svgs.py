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

# Map dark hardcoded hex fills on <text>/<tspan> to adaptive semantic tokens
DARK_TEXT_TO_TOKEN = {
    "#000": "var(--fig-ink)",
    "#000000": "var(--fig-ink)",
    "#111": "var(--fig-ink)",
    "#111111": "var(--fig-ink)",
    "#222": "var(--fig-ink)",
    "#222222": "var(--fig-ink)",
    "#333": "var(--fig-ink)",
    "#333333": "var(--fig-ink)",
    "#2c3e50": "var(--fig-ink)",
    "#1e293b": "var(--fig-ink)",
    "#334155": "var(--fig-ink)",
    "#444": "var(--fig-muted)",
    "#444444": "var(--fig-muted)",
    "#555": "var(--fig-muted)",
    "#555555": "var(--fig-muted)",
    "#666": "var(--fig-muted)",
    "#666666": "var(--fig-muted)",
    "#475569": "var(--fig-muted)",
    "#5d6d7e": "var(--fig-muted)",
    "#1f618d": "var(--fig-blue)",
    "#2471a3": "var(--fig-blue)",
    "#1d4e89": "var(--fig-blue)",
    "#1a5276": "var(--fig-blue)",
    "#0e6b59": "var(--fig-teal)",
    "#0e6655": "var(--fig-teal)",
    "#0f766e": "var(--fig-teal)",
    "#1a6b3c": "var(--fig-teal)",
    "#a04000": "var(--fig-amber)",
    "#7e5109": "var(--fig-amber)",
    "#b45309": "var(--fig-amber)",
    "#ca6f1e": "var(--fig-amber)",
    "#7b1e2b": "var(--fig-rose)",
    "#922b21": "var(--fig-rose)",
    "#c0392b": "var(--fig-rose)",
    "#991b1b": "var(--fig-rose)",
    "#b91c1c": "var(--fig-rose)",
    "#8e44ad": "var(--fig-violet)",
    "#7d3c98": "var(--fig-violet)",
    "#6c3483": "var(--fig-violet)",
}

# Match fill:#hex or fill="#hex" (case-insensitive)
_FILL_RE = re.compile(
    r"(fill\s*[:=]\s*['\"]?)(#(?:[0-9a-f]{6}|[0-9a-f]{3})|white)\b",
    re.IGNORECASE,
)
_TEXT_TAG_RE = re.compile(r"<(?:text|tspan)\b[^>]*>", re.IGNORECASE)
_DARK_TEXT_FILL_RE = re.compile(
    r"(fill\s*[:=]\s*['\"]?)(#(?:[0-9a-f]{6}|[0-9a-f]{3}))\b",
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

    def _repl_text_fill(m: re.Match[str]) -> str:
        nonlocal count
        prefix, val = m.group(1), m.group(2)
        low = val.lower()
        if low in DARK_TEXT_TO_TOKEN:
            count += 1
            return prefix + DARK_TEXT_TO_TOKEN[low]
        return m.group(0)

    def _repl_text_tag(m: re.Match[str]) -> str:
        return _DARK_TEXT_FILL_RE.sub(_repl_text_fill, m.group(0))

    new_svg = _FILL_RE.sub(_repl, svg)
    new_svg = _TEXT_TAG_RE.sub(_repl_text_tag, new_svg)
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
