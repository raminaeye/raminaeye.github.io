#!/usr/bin/env python3
"""Raise unreadable tiny SVG text font-sizes across all modular tutorial figures.

For any non-icon figure SVG (viewBox width > 120) whose <text>/<tspan> font-size
scales below `min_phone_px` (default 7.5px) at 326px phone content width, lifts
the font-size to `ceil(min_phone_px * vb_w / 326)` capped at `max_desktop_px`
(default 15.5px effective on desktop so DIAG-14 <= 16px is always respected).
Skips tiny subscript/superscript tspans carrying `dy` or `font-size <= 5`.

Usage:
  python3 skills/tutorial-studio/tools/fix_svg_min_font.py [--repo .] [--apply]
"""
from __future__ import annotations

import argparse
import re
from pathlib import Path

VB_RE = re.compile(r'viewBox\s*=\s*["\']\s*[\d.-]+[\s,]+[\d.-]+[\s,]+([\d.]+)[\s,]+([\d.]+)\s*["\']', re.I)
TAG_RE = re.compile(r"<(g|text|tspan)\b([^>]*)>", re.I)
FS_ATTR_RE = re.compile(r'(font-size\s*=\s*["\'])([\d.]+)(px)?(["\'])', re.I)
FS_STYLE_RE = re.compile(r"(font-size\s*:\s*)([\d.]+)(px)?", re.I)


def fix_svg_text(svg: str, min_phone_px: float = 7.6, max_desktop_px: float = 15.5) -> tuple[str, int]:
    if 'aria-hidden="true"' in svg:
        return svg, 0
    m_vb = VB_RE.search(svg)
    if not m_vb:
        return svg, 0
    vb_w = float(m_vb.group(1))
    if vb_w <= 120.0:
        return svg, 0
    scale_phone = 326.0 / vb_w
    scale_desk = min(640.0, vb_w) / vb_w
    floor_raw = min_phone_px / scale_phone
    ceil_raw = max_desktop_px / max(0.01, scale_desk)
    target_floor = round(min(floor_raw, ceil_raw), 1)
    if target_floor <= 10.0:
        return svg, 0

    changed = 0

    def _repl_tag(m: re.Match) -> str:
        nonlocal changed
        tag, attrs = m.group(1), m.group(2)
        if tag.lower() == "tspan" and re.search(r"\bdy\s*=", attrs, re.I):
            return m.group(0)

        def _bump(val_str: str) -> str | None:
            fs = float(val_str)
            if fs <= 5.0:
                return None
            if fs * scale_phone < min_phone_px - 0.05 and target_floor > fs + 0.1:
                return f"{target_floor:g}"
            return None

        new_attrs = attrs
        m_a = FS_ATTR_RE.search(new_attrs)
        if m_a:
            bumped = _bump(m_a.group(2))
            if bumped:
                new_attrs = new_attrs[: m_a.start(2)] + bumped + new_attrs[m_a.end(2) :]
                changed += 1
        m_s = FS_STYLE_RE.search(new_attrs)
        if m_s:
            bumped = _bump(m_s.group(2))
            if bumped:
                new_attrs = new_attrs[: m_s.start(2)] + bumped + new_attrs[m_s.end(2) :]
                changed += 1
        return f"<{tag}{new_attrs}>"

    out = TAG_RE.sub(_repl_tag, svg)
    return out, changed


def main() -> None:
    ap = argparse.ArgumentParser(description="Raise tiny SVG font-sizes across all modular tutorial figures.")
    ap.add_argument("--repo", default=".", help="Repo root")
    ap.add_argument("--apply", action="store_true", help="Write changes to disk")
    args = ap.parse_args()

    repo = Path(args.repo).resolve()
    files_changed = 0
    nodes_changed = 0
    for p in sorted(repo.glob("tutorials/*/*/figures/*.svg")):
        raw = p.read_text(encoding="utf-8", errors="ignore")
        new_svg, n = fix_svg_text(raw)
        if n > 0:
            files_changed += 1
            nodes_changed += n
            if args.apply:
                p.write_text(new_svg, encoding="utf-8")
    mode = "APPLIED" if args.apply else "DRY-RUN"
    print(f"[{mode}] files_changed={files_changed}, text_nodes_raised={nodes_changed}")


if __name__ == "__main__":
    main()
