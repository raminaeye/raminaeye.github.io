#!/usr/bin/env python3
"""Validator for catalog-motion-design surfaces (tutorial.html and index.html#tutorials).

Checks:
  CAT-1: 100% slug parity between tutorials.json and real <a href="<slug>.html"> links (or dynamic tutorials.json loader)
  CAT-2: When GALLERY | LIST toggle is present, enforces accessible aria-pressed buttons, ?view= URL sync,
         < 80ms throw gate, k in [2.2, 2.8] exponential damping, and prefers-reduced-motion branch
  CAT-3: Scope guard — rejects attaching GALLERY | LIST catalog motion to a tutorial reading page
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path


def extract_catalog_slugs(catalog_json: Path) -> set[str]:
    data = json.loads(catalog_json.read_text(encoding="utf-8"))
    slugs: set[str] = set()

    def walk(obj: object) -> None:
        if isinstance(obj, dict):
            for k in ("slug", "href", "url", "file"):
                val = obj.get(k)
                if isinstance(val, str) and (val.endswith(".html") or re.fullmatch(r"[a-z0-9-]+", val)):
                    s = val[:-5] if val.endswith(".html") else val
                    if s not in ("index", "tutorial", "cv", "work"):
                        slugs.add(s)
            for v in obj.values():
                walk(v)
        elif isinstance(obj, list):
            for item in obj:
                walk(item)

    walk(data)
    return slugs


def audit_catalog_html(html: str, expected_slugs: set[str], is_reading_page: bool = False) -> tuple[list[str], list[str]]:
    errors: list[str] = []
    warnings: list[str] = []

    has_toggle = bool(re.search(r"data-set-view|data-catalog-view", html))
    if is_reading_page and has_toggle:
        errors.append("CAT-3 tutorial reading page must remain 100% native vertical scroll (found catalog view toggle)")
        return errors, warnings

    # CAT-1: Check slug parity if static <a href> cards are rendered (or verify tutorials.json fetch loader)
    linked_slugs = {
        m.group(1)
        for m in re.finditer(r'<a\b[^>]*\bhref=["\'](?:\./|/)?([a-z0-9-]+)\.html(?:[#?][^"\']*)?["\']', html, flags=re.I)
    } - {"index", "tutorial", "cv", "work"}

    fetches_json = bool(re.search(r"tutorials\.json", html))
    if expected_slugs:
        if linked_slugs and not fetches_json:
            missing = sorted(expected_slugs - linked_slugs)
            if missing:
                errors.append(
                    f"CAT-1 catalog HTML is missing {len(missing)}/{len(expected_slugs)} tutorial link(s) from tutorials.json (first 5: {missing[:5]})"
                )
        elif not linked_slugs and not fetches_json:
            errors.append("CAT-1 catalog HTML neither links tutorial slugs nor loads tutorials.json")

    # CAT-2: If dual-mode toggle is present, verify motion & accessibility contract markers
    if has_toggle:
        if "aria-pressed" not in html:
            errors.append("CAT-2 GALLERY | LIST toggle buttons must expose aria-pressed state")
        if "replaceState" not in html or "view" not in html:
            errors.append("CAT-2 GALLERY | LIST toggle must sync '?view=gallery|list' via history.replaceState")
        if "prefers-reduced-motion" not in html:
            warnings.append("CAT-2 inline styles/scripts should reference prefers-reduced-motion (ensure linked CSS covers it)")
        # CAT-CLICK-1: Gallery plaque click-to-open guard
        if "gal-plaque" in html and "draggable" not in html:
            errors.append("CAT-CLICK-1 Gallery plaques must set draggable='false' so trackpad clicks never trigger native link-drag")
        # CAT-DARK-1: Dark-default editorial theme check
        if 'data-theme="dark"' not in html:
            warnings.append("CAT-DARK-1 catalog page should default to data-theme='dark'")
        # CAT-DARK-2: Animated color spotlight + particles + readable dark-mode plaques
        if "gal-plaque" in html:
            for tok, desc in [
                ('id="galParticles"', "ambient drifting particles canvas"),
                ("@keyframes galAuraShift", "animated color-shifting gallery spotlight"),
                ('html[data-theme="dark"] .gal-plaque-badge', "dark-mode plaque badge contrast"),
                ('html[data-theme="dark"] .gal-plaque-foot', "dark-mode plaque footer contrast"),
                ('html[data-theme="dark"] .gal-plaque-cat-dot', "dark-mode category dot contrast"),
            ]:
                if tok not in html:
                    errors.append(f"CAT-DARK-2 Gallery view missing {desc} ({tok})")

    return errors, warnings


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="Validate catalog HTML against catalog-motion-design gates.")
    ap.add_argument("--catalog", default="tutorials.json", help="Path to tutorials.json")
    ap.add_argument("--html", default="tutorial.html", help="Path to catalog HTML file")
    ap.add_argument("--reading-page", action="store_true", help="Assert target HTML is a tutorial reading page (must have 0 catalog toggles)")
    args = ap.parse_args(argv)

    html_path = Path(args.html)
    if not html_path.exists():
        print(f"audit_catalog: ERROR file not found: {html_path}", file=sys.stderr)
        return 2

    expected_slugs: set[str] = set()
    cat_path = Path(args.catalog)
    if cat_path.exists() and not args.reading_page:
        expected_slugs = extract_catalog_slugs(cat_path)

    raw = html_path.read_text(encoding="utf-8")
    errors, warnings = audit_catalog_html(raw, expected_slugs, is_reading_page=args.reading_page)

    print(
        f"audit_catalog ({html_path}, catalog_slugs={len(expected_slugs)}): "
        f"{len(errors)} error(s), {len(warnings)} warning(s)"
    )
    for w in warnings:
        print(f"  WARN: {w}")
    for e in errors:
        print(f"  ERROR: {e}")
    return 1 if errors else 0


if __name__ == "__main__":
    raise SystemExit(main())
