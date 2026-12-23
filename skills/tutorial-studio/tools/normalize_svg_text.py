#!/usr/bin/env python3
"""Normalize SVG <text>/<tspan> font-weight and effective desktop font-size across all tutorials.

Enforces DIAG-14:
  - Figure text is NEVER bold (font-weight 600/700/bold -> 400 on <text>/<tspan>).
  - Figure text is NEVER huge: effective desktop rendered size
      eff_px = raw_font_size * cumulative_g_scale * (rendered_w / viewBox_w)
    is clamped to <= 13.5px for body labels and <= 14.0px for titles/headings,
    and narrow viewBoxes (< 480) without max-width receive max-width:<vb_w>px so
    they never blow up 2x-4x across a 640px column.
  - Preserves 100% of SVG part IDs, geometry, paths, markers, and text content.

Usage:
  python3 skills/tutorial-studio/tools/normalize_svg_text.py [--repo <dir>] [--apply]
"""
from __future__ import annotations

import argparse
import glob
import math
import os
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

BOLD_WEIGHTS = {"bold", "bolder", "600", "700", "800", "900"}
SCALE_RE = re.compile(r"scale\(\s*([+-]?\d*\.?\d+)(?:\s*[,\s]\s*([+-]?\d*\.?\d+))?\s*\)")
MAXW_RE = re.compile(r"max-width\s*:\s*([0-9.]+)\s*px", re.I)
STYLE_FS_RE = re.compile(r"(font-size\s*:\s*)([0-9.]+)(\s*(?:px)?)", re.I)
STYLE_FW_RE = re.compile(r"(font-weight\s*:\s*)([^;\"']+)", re.I)


def _parse_scale(transform: str) -> float:
    if not transform:
        return 1.0
    s = 1.0
    for m in SCALE_RE.finditer(transform):
        sx = float(m.group(1))
        sy = float(m.group(2)) if m.group(2) else sx
        s *= max(abs(sx), abs(sy))
    return s


def _viewbox_width(svg_tag: str) -> float:
    m = re.search(r'viewBox=["\']([^"\']+)["\']', svg_tag)
    if not m:
        wm = re.search(r'\bwidth=["\']([0-9.]+)', svg_tag)
        return max(1.0, float(wm.group(1))) if wm else 640.0
    parts = re.split(r"[\s,]+", m.group(1).strip())
    if len(parts) == 4:
        try:
            return max(1.0, float(parts[2]))
        except ValueError:
            return 640.0
    return 640.0


def _rendered_desktop_width(svg_tag: str, vb_w: float) -> float:
    sm = re.search(r'style=["\']([^"\']*)["\']', svg_tag)
    if sm:
        mw = MAXW_RE.search(sm.group(1))
        if mw:
            return min(640.0, float(mw.group(1)))
    wm = re.search(r'\bwidth=["\']([0-9.]+)(?:px)?["\']', svg_tag)
    if wm:
        return min(640.0, float(wm.group(1)))
    return 640.0


def _clamp_size(raw_fs: float, eff_scale: float, cap_eff: float = 14.0) -> float:
    eff = raw_fs * eff_scale
    if eff <= cap_eff:
        return raw_fs
    # Map oversized labels cleanly into 12.5-14.0 effective px
    target_eff = 13.5 if eff >= 18.0 else cap_eff
    new_raw = target_eff / max(eff_scale, 0.01)
    return round(max(8.0, new_raw), 2)


def normalize_svg_string(raw: str) -> tuple[str, int, int]:
    """Return (new_svg, bold_fixes, size_fixes). Preserves XML formatting via targeted tag edits."""
    m_svg = re.search(r"<svg\b[^>]*>", raw, flags=re.S | re.I)
    if not m_svg:
        return raw, 0, 0

    svg_open = m_svg.group(0)
    vb_w = _viewbox_width(svg_open)
    bold_fixes = 0
    size_fixes = 0

    # If viewBox is narrow (< 480) and svg has no max-width or explicit pixel width, cap max-width to vb_w
    ren_w = _rendered_desktop_width(svg_open, vb_w)
    new_svg_open = svg_open
    if vb_w < 480.0 and ren_w > vb_w * 1.15:
        cap_w = int(math.ceil(vb_w))
        if re.search(r'\bstyle=["\']', new_svg_open, re.I):
            if MAXW_RE.search(new_svg_open):
                new_svg_open = MAXW_RE.sub(f"max-width:{cap_w}px", new_svg_open, count=1)
            else:
                new_svg_open = re.sub(
                    r'(\bstyle=["\'])',
                    rf"\1max-width:{cap_w}px;",
                    new_svg_open,
                    count=1,
                    flags=re.I,
                )
        else:
            new_svg_open = new_svg_open[:-1] + f' style="max-width:{cap_w}px;width:100%;height:auto">'
        ren_w = min(640.0, float(cap_w))
        size_fixes += 1

    base_scale = ren_w / vb_w

    # Walk tags in order to track cumulative <g transform="scale(...)"> nesting
    out_parts: list[str] = []
    pos = 0
    if new_svg_open != svg_open:
        out_parts.append(raw[: m_svg.start()])
        out_parts.append(new_svg_open)
        pos = m_svg.end()

    scale_stack: list[float] = [1.0]
    tag_re = re.compile(r"<(/?)([a-zA-Z0-9:_-]+)([^>]*?)(/?)>", re.S)

    for m in tag_re.finditer(raw, pos):
        out_parts.append(raw[pos : m.start()])
        is_close, tag_name, attrs, self_close = m.group(1), m.group(2).lower(), m.group(3), m.group(4)
        tag_str = m.group(0)

        if tag_name == "g":
            if is_close:
                if len(scale_stack) > 1:
                    scale_stack.pop()
            elif not self_close:
                tm = re.search(r'\btransform=["\']([^"\']*)["\']', attrs, re.I)
                s = _parse_scale(tm.group(1)) if tm else 1.0
                scale_stack.append(scale_stack[-1] * s)
            out_parts.append(tag_str)
            pos = m.end()
            continue

        if not is_close and tag_name in ("text", "tspan"):
            tm = re.search(r'\btransform=["\']([^"\']*)["\']', attrs, re.I)
            local_scale = scale_stack[-1] * (_parse_scale(tm.group(1)) if tm else 1.0)
            eff_scale = base_scale * local_scale
            new_tag = tag_str

            # 1. Strip bold font-weight attribute -> 400
            def _fix_fw_attr(fm: re.Match) -> str:
                nonlocal bold_fixes
                val = fm.group(2).strip().lower()
                if val in BOLD_WEIGHTS:
                    bold_fixes += 1
                    return f'{fm.group(1)}400{fm.group(3)}'
                return fm.group(0)

            new_tag = re.sub(r'(\bfont-weight\s*=\s*["\'])([^"\']+)(["\'])', _fix_fw_attr, new_tag, flags=re.I)

            # 2. Strip bold font-weight inside inline style="..."
            def _fix_style(sm: re.Match) -> str:
                nonlocal bold_fixes, size_fixes
                style_val = sm.group(2)

                def _fw_sub(fwm: re.Match) -> str:
                    nonlocal bold_fixes
                    if fwm.group(2).strip().lower() in BOLD_WEIGHTS:
                        bold_fixes += 1
                        return f"{fwm.group(1)}400"
                    return fwm.group(0)

                style_val = STYLE_FW_RE.sub(_fw_sub, style_val)

                def _fs_sub(fsm: re.Match) -> str:
                    nonlocal size_fixes
                    val = float(fsm.group(2))
                    clamped = _clamp_size(val, eff_scale)
                    if clamped != val:
                        size_fixes += 1
                        return f"{fsm.group(1)}{clamped:g}{fsm.group(3)}"
                    return fsm.group(0)

                style_val = STYLE_FS_RE.sub(_fs_sub, style_val)
                return f"{sm.group(1)}{style_val}{sm.group(3)}"

            new_tag = re.sub(r'(\bstyle\s*=\s*["\'])([^"\']*)(["\'])', _fix_style, new_tag, flags=re.I)

            # 3. Clamp font-size attribute
            def _fix_fs_attr(fsm: re.Match) -> str:
                nonlocal size_fixes
                val = float(fsm.group(2))
                clamped = _clamp_size(val, eff_scale)
                if clamped != val:
                    size_fixes += 1
                    return f"{fsm.group(1)}{clamped:g}{fsm.group(3)}"
                return fsm.group(0)

            new_tag = re.sub(r'(\bfont-size\s*=\s*["\'])([0-9.]+)(?:px)?(["\'])', _fix_fs_attr, new_tag, flags=re.I)
            out_parts.append(new_tag)
            pos = m.end()
            continue

        out_parts.append(tag_str)
        pos = m.end()

    out_parts.append(raw[pos:])
    return "".join(out_parts), bold_fixes, size_fixes


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="Normalize bold and oversized SVG text across tutorials.")
    ap.add_argument("--repo", default=os.getcwd(), help="Repo root")
    ap.add_argument("--slug", default="", help="Optional single slug to normalize")
    ap.add_argument("--apply", action="store_true", help="Write changes to disk")
    args = ap.parse_args(argv)

    repo = Path(args.repo).resolve()
    pattern = f"tutorials/*/{args.slug}/figures/*.svg" if args.slug else "tutorials/*/*/figures/*.svg"
    files = sorted(glob.glob(str(repo / pattern)))

    changed_files = 0
    total_bold = 0
    total_size = 0
    changed_slugs: set[str] = set()

    for fp in files:
        raw = Path(fp).read_text(encoding="utf-8")
        new_svg, bf, sf = normalize_svg_string(raw)
        if new_svg != raw:
            changed_files += 1
            total_bold += bf
            total_size += sf
            slug = Path(fp).parent.parent.name
            changed_slugs.add(slug)
            if args.apply:
                Path(fp).write_text(new_svg, encoding="utf-8")

    mode = "APPLIED" if args.apply else "DRY-RUN"
    print(
        f"normalize_svg_text ({mode}): {len(files)} SVGs scanned, {changed_files} SVGs updated "
        f"across {len(changed_slugs)} tutorials ({total_bold} bold weights -> 400, {total_size} oversized/scale clamps)"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
