#!/usr/bin/env python3
"""Generic, ID-preserving SVG dark-native migration & verification tool.

Converts legacy light-mode tutorial SVGs into dark-native adaptive SVGs using the
canonical --fig-* CSS custom property palette shared by tutorial-nav.js and
tutorial-base.css, while guaranteeing 100% preservation of all id="..." and
data-*-part="..." attributes (audio/marker safe).

Usage:
  python3 skills/tutorial-studio/tools/migrate_svg_dark.py <slug_or_svg>          # dry-run preview
  python3 skills/tutorial-studio/tools/migrate_svg_dark.py <slug_or_svg> --apply  # migrate in place
  python3 skills/tutorial-studio/tools/migrate_svg_dark.py <slug_or_svg> --check  # exit 1 if not dark-native
"""
from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[3]

# Canonical light-mode hex -> --fig-* token map (exact match with tutorial-nav.js & tutorial-base.css)
HEX_TO_TOKEN: dict[str, str] = {
    # Surfaces & canvas
    "#f8fafc": "var(--fig-bg)",
    "#fbfcfd": "var(--fig-bg)",
    "#fafbfc": "var(--fig-bg)",
    "#f4f6f8": "var(--fig-bg)",
    "#f1f5f9": "var(--fig-bg)",
    "#f4f6f7": "var(--fig-bg)",
    "#eef2f7": "var(--fig-bg)",
    "#ffffff": "var(--fig-panel)",
    "#fdfefe": "var(--fig-panel)",
    "#fff": "var(--fig-panel)",
    # Borders & grids
    "#d5dde6": "var(--fig-border)",
    "#d5dbe0": "var(--fig-border)",
    "#cbd5e1": "var(--fig-border)",
    "#94a3b8": "var(--fig-border)",
    "#bdc3c7": "var(--fig-border)",
    "#e2e8f0": "var(--fig-grid)",
    "#e5e7eb": "var(--fig-grid)",
    "#e5e8e8": "var(--fig-grid)",
    "#eef1f4": "var(--fig-grid)",
    # Primary & muted inks
    "#1e293b": "var(--fig-ink)",
    "#2c3e50": "var(--fig-ink)",
    "#34495e": "var(--fig-ink)",
    "#0f172a": "var(--fig-ink)",
    "#111827": "var(--fig-ink)",
    "#334155": "var(--fig-ink)",
    "#374151": "var(--fig-ink)",
    "#1a1a1a": "var(--fig-ink)",
    "#475569": "var(--fig-muted)",
    "#4b5563": "var(--fig-muted)",
    "#4d5656": "var(--fig-muted)",
    "#616a6b": "var(--fig-muted)",
    "#64748b": "var(--fig-muted)",
    "#7f8c8d": "var(--fig-muted)",
    "#85929e": "var(--fig-muted)",
    "#95a5a6": "var(--fig-muted)",
    "#6b7280": "var(--fig-muted)",
    "#555555": "var(--fig-muted)",
    "#555": "var(--fig-muted)",
    "#666666": "var(--fig-muted)",
    "#666": "var(--fig-muted)",
    # Blue semantic accent
    "#1f618d": "var(--fig-blue)",
    "#2471a3": "var(--fig-blue)",
    "#1f6fa8": "var(--fig-blue)",
    "#2563eb": "var(--fig-blue)",
    "#1d4ed8": "var(--fig-blue)",
    "#3b82f6": "var(--fig-blue)",
    "#0ea5e9": "var(--fig-blue)",
    "#1d4e89": "var(--fig-blue)",
    "#0056b3": "var(--fig-blue)",
    "#2980b9": "var(--fig-blue)",
    "#3498db": "var(--fig-blue)",
    "#eef5fb": "var(--fig-blue-fill)",
    "#eaf2f8": "var(--fig-blue-fill)",
    "#d6eaf8": "var(--fig-blue-fill)",
    "#eff6ff": "var(--fig-blue-fill)",
    "#e7f1ff": "var(--fig-blue-fill)",
    "#dbeafe": "var(--fig-blue-fill)",
    "#eaf2f8": "var(--fig-blue-fill)",
    "#d6e4ee": "var(--fig-blue-fill)",
    "#5d6d7e": "var(--fig-muted)",
    # Amber / orange semantic accent
    "#b45309": "var(--fig-amber)",
    "#b3541e": "var(--fig-amber)",
    "#9a3412": "var(--fig-amber)",
    "#8e6e3e": "var(--fig-amber)",
    "#d4ac6e": "var(--fig-amber)",
    "#bfae7a": "var(--fig-amber)",
    "#d5c79a": "var(--fig-amber)",
    "#f4d03f": "var(--fig-amber)",
    "#d97706": "var(--fig-amber)",
    "#f59e0b": "var(--fig-amber)",
    "#e67e22": "var(--fig-amber)",
    "#ca6f1e": "var(--fig-amber)",
    "#a84300": "var(--fig-amber)",
    "#a3520f": "var(--fig-amber)",
    "#fdf6ee": "var(--fig-amber-fill)",
    "#fffbeb": "var(--fig-amber-fill)",
    "#fef3c7": "var(--fig-amber-fill)",
    "#f9e79f": "var(--fig-amber-fill)",
    "#ffedd5": "var(--fig-amber-fill)",
    "#fdf0dc": "var(--fig-amber-fill)",
    "#fef9e7": "var(--fig-amber-fill)",
    # Teal / green semantic accent
    "#0f766e": "var(--fig-teal)",
    "#117864": "var(--fig-teal)",
    "#27ae60": "var(--fig-teal)",
    "#148f77": "var(--fig-teal)",
    "#1a6b3c": "var(--fig-teal)",
    "#196f3d": "var(--fig-teal)",
    "#1e8449": "var(--fig-teal)",
    "#047857": "var(--fig-teal)",
    "#16a34a": "var(--fig-teal)",
    "#10b981": "var(--fig-teal)",
    "#f0fdfa": "var(--fig-teal-fill)",
    "#e8f6f3": "var(--fig-teal-fill)",
    "#e9f7ef": "var(--fig-teal-fill)",
    "#edf7f4": "var(--fig-teal-fill)",
    "#ecfdf5": "var(--fig-teal-fill)",
    "#d1fae5": "var(--fig-teal-fill)",
    "#eafaf1": "var(--fig-teal-fill)",
    # Violet / purple semantic accent
    "#6d28d9": "var(--fig-violet)",
    "#6c3483": "var(--fig-violet)",
    "#7d3c98": "var(--fig-violet)",
    "#7c3aed": "var(--fig-violet)",
    "#8b5cf6": "var(--fig-violet)",
    "#8e44ad": "var(--fig-violet)",
    "#f5f3ff": "var(--fig-violet-fill)",
    "#f5f0fa": "var(--fig-violet-fill)",
    "#f4ecf7": "var(--fig-violet-fill)",
    "#ede9fe": "var(--fig-violet-fill)",
    # Rose / red semantic accent
    "#be123c": "var(--fig-rose)",
    "#b91c1c": "var(--fig-rose)",
    "#991b1b": "var(--fig-rose)",
    "#a93226": "var(--fig-rose)",
    "#c0392b": "var(--fig-rose)",
    "#e74c3c": "var(--fig-rose)",
    "#dc2626": "var(--fig-rose)",
    "#ef4444": "var(--fig-rose)",
    "#fff1f2": "var(--fig-rose-fill)",
    "#fdf2f2": "var(--fig-rose-fill)",
    "#fee2e2": "var(--fig-rose-fill)",
}

FORBIDDEN_UNMIGRATED_HEX = {"#ffffff", "#fff", "#f8fafc", "#fbfcfd", "#1e293b", "#2c3e50", "#0f172a", "#334155", "#eafaf1", "#fdf0dc", "#fef9e7", "#eaf2f8"}


def extract_ids(svg_text: str) -> set[str]:
    return set(re.findall(r'\bid="([^"]+)"', svg_text))


def extract_part_attrs(svg_text: str) -> set[tuple[str, str]]:
    return set(re.findall(r'\b(data-[a-z0-9-]+)="([^"]+)"', svg_text))


def migrate_svg_text(svg_text: str) -> tuple[str, int, list[str]]:
    """Return (migrated_svg, replacement_count, unmapped_hex_list)."""
    old_ids = extract_ids(svg_text)
    old_parts = extract_part_attrs(svg_text)
    out = svg_text
    count = 0

    # 1. Ensure data-theme-svg="adaptive" on root <svg ...>
    if 'data-theme-svg="adaptive"' not in out:
        out, n = re.subn(r"<svg\b", '<svg data-theme-svg="adaptive"', out, count=1)
        count += n

    # 2. Replace hex colors inside style="..." attributes
    def repl_style_hex(m: re.Match) -> str:
        nonlocal count
        prop, hx = m.group(1), m.group(2)
        tok = HEX_TO_TOKEN.get(hx.lower())
        if tok:
            count += 1
            return f"{prop}:{tok}"
        return m.group(0)

    out = re.sub(r"\b(fill|stroke|stop-color|color)\s*:\s*(#[0-9a-fA-F]{3,6})\b", repl_style_hex, out)

    # 3. Convert presentation attributes fill="#HEX" / stroke="#HEX" into CSS var tokens
    def repl_attr_hex(m: re.Match) -> str:
        nonlocal count
        attr, hx = m.group(1), m.group(2)
        tok = HEX_TO_TOKEN.get(hx.lower())
        if tok:
            count += 1
            return f'{attr}="{tok}"'
        return m.group(0)

    out = re.sub(r'\b(fill|stroke|stop-color)="(#[0-9a-fA-F]{3,6})"', repl_attr_hex, out)

    # Safety invariant: never lose a single ID or data-*-part attribute
    new_ids = extract_ids(out)
    missing_ids = old_ids - new_ids
    if missing_ids:
        raise RuntimeError(f"ID preservation guard tripped! Missing IDs: {sorted(missing_ids)}")
    new_parts = extract_part_attrs(out)
    missing_parts = {p for p in old_parts if p[0] != "data-theme-svg"} - new_parts
    if missing_parts:
        raise RuntimeError(f"Part-attr preservation guard tripped! Missing: {sorted(missing_parts)}")

    unmapped = sorted({h.lower() for h in re.findall(r"#[0-9a-fA-F]{3,6}\b", out)})
    return out, count, unmapped


def check_svg_text(svg_text: str) -> list[str]:
    errs: list[str] = []
    if 'data-theme-svg="adaptive"' not in svg_text:
        errs.append('missing data-theme-svg="adaptive" on <svg>')
    found_bad = sorted({
        h.lower()
        for h in re.findall(r"#[0-9a-fA-F]{3,6}\b", svg_text)
        if h.lower() in FORBIDDEN_UNMIGRATED_HEX
    })
    if found_bad:
        errs.append(f"hardcoded light/dark hex still present: {', '.join(found_bad)}")
    has_static_shapes = bool(re.search(r"<(?:rect|circle|ellipse|path|line|polyline|polygon|text)\b", svg_text))
    has_colors = bool(re.search(r"(?:fill|stroke)\s*[:=]\s*['\"]?(?!none\b|transparent\b|currentColor\b)", svg_text, re.I))
    uses_mtd_classes = bool(re.search(r'\bclass="[^"]*\bmtd-svg\b', svg_text))
    if has_static_shapes and has_colors and "var(--fig-" not in svg_text and not uses_mtd_classes:
        errs.append("no --fig-* CSS tokens used in colored static SVG")
    return errs


def resolve_targets(target: str | None, all_tutorials: bool = False, category: str | None = None, repo_root: Path = REPO_ROOT) -> list[Path]:
    if all_tutorials:
        return sorted((repo_root / "tutorials").glob("*/*/figures/*.svg"))
    if category:
        matches = sorted((repo_root / "tutorials" / category).glob("*/figures/*.svg"))
        if matches:
            return matches
        raise FileNotFoundError(f"No tutorial figures found under category: {category}")
    if not target:
        raise ValueError("Provide a target slug/path, --category <cat>, --all, or --check-adaptive-only")
    p = Path(target)
    if p.is_file():
        return [p]
    if p.is_dir():
        return sorted(p.rglob("*.svg"))
    # Treat as tutorial slug
    matches = sorted((repo_root / "tutorials").glob(f"*/{target}/figures/*.svg"))
    if matches:
        return matches
    raise FileNotFoundError(f"No SVG file or tutorial slug figures found for: {target}")


def main() -> int:
    ap = argparse.ArgumentParser(description="Generic, scalable dark-native adaptive SVG migrator & validator.")
    ap.add_argument("target", nargs="?", default=None, help="Tutorial slug, directory, or .svg file path")
    ap.add_argument("--all", action="store_true", help="Target all tutorial figures across tutorials/*/*/figures/*.svg")
    ap.add_argument("--category", default=None, help="Target all tutorial figures in a category (e.g. self-supervised)")
    ap.add_argument("--check-adaptive-only", action="store_true", help="Verify every SVG already tagged data-theme-svg='adaptive' across the repo")
    ap.add_argument("--fix-adaptive-only", action="store_true", help="Migrate any failing SVG already tagged data-theme-svg='adaptive' across the repo")
    ap.add_argument("--apply", action="store_true", help="Write migrated SVGs in place")
    ap.add_argument("--check", action="store_true", help="Verify SVGs are dark-native (exit 1 on failure)")
    args = ap.parse_args()

    if args.check_adaptive_only or args.fix_adaptive_only:
        all_svgs = resolve_targets(None, all_tutorials=True)
        adaptive = [f for f in all_svgs if 'data-theme-svg="adaptive"' in f.read_text(encoding="utf-8", errors="ignore")]
        failures = 0
        fixed = 0
        for f in adaptive:
            txt = f.read_text(encoding="utf-8")
            errs = check_svg_text(txt)
            if errs and args.fix_adaptive_only:
                out, n, _ = migrate_svg_text(txt)
                if n > 0:
                    f.write_text(out, encoding="utf-8")
                    fixed += 1
                    errs = check_svg_text(out)
            if errs:
                failures += 1
                print(f"FAIL {f.relative_to(REPO_ROOT)}: {'; '.join(errs)}")
        if args.fix_adaptive_only:
            print(f"migrate_svg_dark: fixed {fixed} adaptive SVG(s); {len(adaptive)} checked, {failures} remaining failure(s)")
        else:
            print(f"migrate_svg_dark: checked {len(adaptive)} adaptive SVG(s) across repo, {failures} failure(s)")
        return 1 if failures else 0

    files = resolve_targets(args.target, all_tutorials=args.all, category=args.category)
    if args.check:
        failures = 0
        for f in files:
            errs = check_svg_text(f.read_text(encoding="utf-8"))
            if errs:
                failures += 1
                print(f"FAIL {f.relative_to(REPO_ROOT) if f.is_relative_to(REPO_ROOT) else f}: {'; '.join(errs)}")
            else:
                print(f"OK   {f.relative_to(REPO_ROOT) if f.is_relative_to(REPO_ROOT) else f}")
        return 1 if failures else 0

    for f in files:
        src = f.read_text(encoding="utf-8")
        out, n, unmapped = migrate_svg_text(src)
        rel = f.relative_to(REPO_ROOT) if f.is_relative_to(REPO_ROOT) else f
        if args.apply:
            f.write_text(out, encoding="utf-8")
            print(f"MIGRATED {rel} ({n} replacements; unmapped hex: {unmapped or 'none'})")
        else:
            print(f"DRY-RUN  {rel} ({n} replacements; unmapped hex: {unmapped or 'none'})")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
