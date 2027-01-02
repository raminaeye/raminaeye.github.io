#!/usr/bin/env python3
r"""Automated dark-mode contrast, font-color, and button-padding validator for all 208 tutorials.

Checks:
  DARK-1: tutorial-nav.js covers all major light-background containers (.demo, .diagram, .eq-card,
          .worked-example, .warning, .stat-card, .cap-card, .reflist, :not(pre)>code) in dark mode.
  DARK-2: tutorial-nav.js includes runtime inline color/background contrast remapping
          (fixDarkModeInlineColors) for KaTeX \htmlStyle{color:#...} and inline dark text.
  DARK-3: tutorial-base.css & tutorial-nav.js render var/.mvar/var.num/var.term with colored font
          and transparent background (ZERO highlight boxes).
  DARK-4: nav.tut-seq a (Next/Previous) and tutorial buttons have generous padding (>= 8px 16px,
          overflow: visible) so text never touches rounded pill borders.
  DARK-5: Scans target tutorial(s) (or --all 208 modular tutorials) for any unmapped light-slab
          containers or hardcoded white backgrounds in non-SVG markup.

Usage:
  python3 skills/tutorial-studio/tools/audit_dark_mode.py
  python3 skills/tutorial-studio/tools/audit_dark_mode.py --all
"""
from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[3]

REQUIRED_DARK_NAV_PATTERNS = [
    (r'html\[data-theme="dark"\]\s+body\{background:#08090C!important', "DARK-1 missing dark body ground #08090C"),
    (r'html\[data-theme="dark"\]\s+:not\(pre\)>code\{background:transparent!important', "DARK-1 missing transparent dark inline code rule (fixes numpy.linalg white box)"),
    (r'var,\.mvar,var\.num,var\.term\{background:transparent!important', "DARK-3 missing transparent colored-font variable rule (no highlight boxes)"),
    (r'nav\.tut-seq\s+a\{[^}]*display:inline-flex!important[^}]*padding:11px\s+22px!important[^}]*overflow:visible!important', "DARK-4 missing generous inline-flex padding (11px 22px) on Next/Previous pill buttons"),
    (r'\.tbtn,\.seg button,\.demo-btn[^}]*padding:10px\s+18px!important', "DARK-4 missing generous padding (10px 18px) on interactive .tbtn/.seg/demo buttons"),
    (r'\.reflist', "DARK-1 missing dark-mode .reflist reference contrast rule"),
    (r'\.worked-example', "DARK-1 missing dark-mode .worked-example surface rule"),
    (r'\.diagram', "DARK-1 missing dark-mode .diagram surface rule"),
    (r'\.demo-stats', "DARK-1 missing dark-mode .demo-stats text rule"),
    (r'function\s+fixDarkModeInlineColors\s*\(', "DARK-2 missing runtime KaTeX/inline dark-color remapper"),
    (r'html\[data-theme="dark"\]\s+\.pc-row\{[^}]*background:#141922!important', "DARK-1 missing dark-mode .pc-row play bar rule"),
    (r'html\[data-theme="dark"\]\s+\.pc-btn,html\[data-theme="dark"\]\s+\.wt-music-mute', "DARK-1 missing dark-mode .wt-music-mute button rule"),
    (r'html\[data-theme="dark"\]\s+\.wt-bar\{[^}]*background:rgba\(16,21,31', "DARK-1 missing dark-mode .wt-bar sticky player rule"),
    (r'--fig-panel:#161D29', "DARK-1 tutorial-nav.js --fig-* tokens must match tutorial-base.css (--fig-panel)"),
    (r'\.canvas-wrap:has\(svg\[data-theme-svg="adaptive"\]\)', "DARK-1 adaptive SVG inside .canvas-wrap must not sit on a white mat"),
    (r'svg\[data-theme-svg="adaptive"\]\s+\.mtd-barbg', "DARK-1 tutorial-nav.js must override legacy .mtd-box/.mtd-barbg classes for dark-native SVGs"),
    (r'svg\[data-theme-svg="adaptive"\]\s+text', "DARK-1 tutorial-nav.js must default adaptive SVG <text> fill to var(--fig-ink)"),
    (r'site-theme-change', "TOGGLE-1 tutorial-nav.js must dispatch site-theme-change CustomEvent on theme toggle"),
    (r"el\.hasAttribute\('data-orig-color'\)\s*\|\|\s*el\.style\.color", "TOGGLE-1 fixDarkModeInlineColors must guard data-orig-color to prevent dark->light color poisoning"),
    (r'html\[data-theme="dark"\]\s+figure canvas:not\(\[data-theme-canvas="adaptive"\]\)', "DARK-8 tutorial-nav.js must cover non-adaptive figure canvas in dark mode"),
    (r'html\[data-theme="dark"\]\s+a\.xref', "DARK-8 tutorial-nav.js must cover a.xref cross-reference pills in dark mode"),
    (r'\[class\*="legend"\]', "DARK-8 tutorial-nav.js must cover figure/demo legend contrast in dark mode"),
    (r'\.code-band', "DARK-7 tutorial-nav.js must cover page-local .code-band panels in dark mode"),
    (r'figure svg:not\(\[data-theme-svg="adaptive"\]\)[^}]*background:transparent!important', "DARK-6 inverted non-adaptive SVG/canvas must have transparent background (no dark mat before invert)"),
    (r'function\s+enhanceRefDrops\s*\(', "REF-DROP-1 tutorial-nav.js must auto-collapse References sections into .ref-drop dropdowns on all pages"),
    (r'function\s+enhanceDropStructure\s*\(', "DROP-STYLE-1 tutorial-nav.js must structure and color-badge .eq-why-part dropdown bodies"),
    (r'html\[data-theme="dark"\]\s+\.eq-drop-head,html\[data-theme="dark"\]\s+\.fig-drop-head,html\[data-theme="dark"\]\s+\.code-drop-head,html\[data-theme="dark"\]\s+\.ref-drop-head', "REF-DROP-1 tutorial-nav.js must style .ref-drop-head in dark mode"),
    (r'html\[data-theme="dark"\]\s+figure\b', "DARK-9 tutorial-nav.js must keep dark figure panels dark site-wide"),
    (r'html\[data-theme="dark"\]\s+figure img\[src\$="\.png"\]:not\(\[data-theme-img="photo"\]\)', "DARK-10 tutorial-nav.js must invert white-background paper diagram PNGs (.png only, never .jpg/.gif photos) inside <figure>/.demo/.diagram in dark mode"),
    (r'\.mask-cell:not\(\.lit\)', "DARK-9 tutorial-nav.js must scope .mask-cell with :not(.lit) so .mask-cell.lit works in dark mode"),
    (r'highlight\.min\.js', "CODE-HL-1 tutorial-nav.js must load vendored local highlight.min.js for syntax highlighting"),
    (r'IBM Plex Mono', "CODE-HL-1 tutorial-nav.js must load IBM Plex Mono for code listings"),
    (r"classList\.remove\('open'\)", "PREREQ-1 tutorial-nav.js must minimize .prereq/.tab-strip dropdowns by default"),
    (r'ratio\(fg,\s*bg\)\s*>=\s*4\.5', "DARK-11 tutorial-nav.js must lift computed text contrast to >= 4.5:1 against composited background (covers stylesheet class colors, not only inline styles)"),
    (r'\.term-auto\{font-weight:400;background:transparent\}', "TERM-COLOR-1 tutorial-nav.js must ship non-bold runtime category-colored technical terms (.term-auto)"),
    (r'p strong,li strong,td strong', "TERM-COLOR-2 tutorial-nav.js must color prose <strong> non-bold across body (never <main>/<article> which 0 tutorials use)"),
    (r'td\[data-label\]::before', "TBL-1 tutorial-nav.js must enforce readable contrast on td[data-label]::before pseudo-labels"),
    (r'function\s+enhanceTblDrops\s*\(', "TBL-1 tutorial-nav.js must support collapsible .tbl-drop table notes dropdowns"),
    (r'function\s+colorUncoloredEquations\s*\(', "EQ-COLOR-1 tutorial-nav.js must color uncolored KaTeX equations consistently per card"),
    (r'@media\s*\(max-width:480px\)\{pre code\{font-size:11px!important\}\}', "CODE-FIT-1 tutorial-nav.js must step down pre code font-size at phone width (<=480px)"),
    (r'pre code\.hljs,pre\.cs code\{padding:0!important;box-sizing:border-box!important\}', "CODE-FIT-2 tutorial-nav.js must reset highlight.js 1em padding and box-sizing on pre code"),
    (r'\.demo-btnrow\{flex-wrap:wrap!important;max-width:100%!important\}', "MOB-WRAP-1 tutorial-nav.js must wrap .demo-btnrow so interactive button rows never overflow 390px"),
    (r"el\.closest\('svg,\s*\.canvas-wrap,\s*canvas,\s*\.cs-n,\s*\.cs-g,\s*\.topnav'\)", "DARK-14 fixDarkModeInlineColors() must skip .topnav so white .nav-toggle hamburger bars stay bright in dark mode"),
    (r'hljs-variable', "CODE-HL-2 runHighlight() zero-span fallback must cover pure-assignment identifier blocks"),
    (r'li:nth-child\(2\)\s+\.cs-n\{background:#B45309!important', "DARK-13 .cs-n badge 2 must use WCAG >=4.5:1 #B45309"),
    (r'li:nth-child\(3\)\s+\.cs-n\{background:#047857!important', "DARK-13 .cs-n badge 3 must use WCAG >=4.5:1 #047857"),
    (r'nav\.tut-seq-bottom\s+\.seq-t\{display:inline!important', "PREVNEXT-1 tutorial-nav.js must keep bottom nav.tut-seq .seq-t titles visible (display:inline!important) at 390px"),
    (r'#C4B5FD', "VAR-COLOR-1 tutorial-nav.js must color inline math variables violet (#C4B5FD dark / #6D28D9 light)"),
    (r'Light-mode equation contrast guard', "EQ-LIGHT-1 tutorial-nav.js must darken pastel dark-first equation hexes to >= 5:1 in light mode"),
    (r'html \.eq-card\.eq-stepped \.eq-line', "EQ-VIS-1 tutorial-nav.js must keep .eq-line visible inside stepped .eq-card/.eq-drop"),
    (r'\.demo \.play-btn,\.demo \.qw-btn', "TOOL-STYLE-1 tutorial-nav.js must style tool controls compact and non-bold with circular 26px step dots"),
    (r'figcaption,\.caption,\.demo-read,\.step-outcome', "FIG-CAP-1 tutorial-nav.js must keep diagram captions/readouts delicate and non-bold"),
    (r'\.demo strong\+span,\.figure strong\+span', "TOOL-SPACE-1 tutorial-nav.js must separate bold labels from values in tool boxes"),
    (r'function\s+enhanceIconTransportButtons\s*\(', "ICON-CTRL-1 tutorial-nav.js must replace verbose demo transport buttons (Prev/Next/Back/Step/Play/Pause/Reset) with circular SVG icon buttons"),
    (r'button\.wt-icon-btn\{', "ICON-CTRL-1 tutorial-nav.js must style .wt-icon-btn as compact circular icon-only buttons"),
    (r'var\s+SEQ_PREV_SVG\s*=', "ICON-CTRL-1 tutorial-nav.js must use crisp SVG arrow icons in nav.tut-seq without redundant Previous/Next text"),
]

FORBIDDEN_DARK_NAV_PATTERNS = [
    (r'svg:not\(\[data-theme-svg="adaptive"\]\)\s+text\{fill:#2C3E50!important\}', "DARK-12 blanket non-adaptive SVG text #2C3E50!important breaks 303 white-on-dark labels across 114 SVGs"),
    (r'@media\s*\(max-width:480px\)\{figure svg,\.figure svg\{[^}]*(?<![a-z-])width:100%!important', "DIAG-14 @media(max-width:480px) must not force width:100%!important on narrow max-width SVGs (blows up sac Fig 6)"),
    (r"nh\.textContent\s*=\s*['\"]Explanation['\"]", "EQ-6 splitEqDrops() must not emit literal 'Explanation' text in .eq-drop-head"),
    (r"'standard deviation','mean','median'", "TERM-COLOR-3 CATS.math must not include bare 'mean' (paints plain English verb 'means')"),
    (r"btn\.textContent\s*=\s*'Menu \\u25be'", "ICON-CTRL-1 .wt-nav-restore must be a compact circular SVG icon button, not 'Menu ▾' text"),
]


def audit_shared_chrome(repo_root: Path = REPO_ROOT) -> list[str]:
    errors: list[str] = []
    nav_js = (repo_root / "tutorial-nav.js").read_text(encoding="utf-8")
    base_css = (repo_root / "skills/tutorial-studio/components/tutorial-base.css").read_text(encoding="utf-8")
    sw_js = (repo_root / "wt-sw.js").read_text(encoding="utf-8")

    for pat, msg in REQUIRED_DARK_NAV_PATTERNS:
        if not re.search(pat, nav_js):
            errors.append(msg)
    for pat, msg in FORBIDDEN_DARK_NAV_PATTERNS:
        if re.search(pat, nav_js):
            errors.append(msg)

    if "#edf3fa" in base_css:
        errors.append("DARK-3 tutorial-base.css still has #edf3fa highlight background on var/var.num/var.term (use background: transparent)")

    if "cache: 'no-cache'" not in sw_js:
        errors.append("DARK-1 wt-sw.js handleStatic must use cache: 'no-cache' so updated tutorial-nav.js takes effect immediately")

    # CACHE-1: Verify wt-sw.js cache names match walkthrough-player.js offline download cache names
    wp_path = repo_root / "walkthrough-player.js"
    if wp_path.exists():
        wp_txt = wp_path.read_text(encoding="utf-8")
        for sw_var, wp_var in [
            ("AUDIO_CACHE", "DL_AUDIO_CACHE"),
            ("STATIC_CACHE", "DL_STATIC_CACHE"),
            ("MUSIC_CACHE", "DL_MUSIC_CACHE"),
        ]:
            m_sw = re.search(rf"var\s+{sw_var}\s*=\s*'([^']+)'", sw_js)
            m_wp = re.search(rf"var\s+{wp_var}\s*=\s*'([^']+)'", wp_txt)
            if m_sw and m_wp and m_sw.group(1) != m_wp.group(1):
                errors.append(
                    f"CACHE-1 cache mismatch: wt-sw.js {sw_var}='{m_sw.group(1)}' != walkthrough-player.js {wp_var}='{m_wp.group(1)}'"
                )

    # NAV-MOB-1: Verify tutorial.html mobile topnav compacts brand + controls inside 390px
    tut_html_path = repo_root / "tutorial.html"
    if tut_html_path.exists():
        tut_html = tut_html_path.read_text(encoding="utf-8")
        if "calc(100vw - 16px)" not in tut_html or ".nav-toggle { width: 34px !important;" not in tut_html:
            errors.append("NAV-MOB-1 tutorial.html must compact mobile topnav (@media max-width:600px) so GALLERY|LIST, theme icon, and Menu fit inside 390px")

    # ICON-CTRL-1: Verify all top-level site pages use icon-only SVG theme toggles (zero 'Light'/'Dark' text labels)
    for page_name in ("index.html", "pubs.html", "cv.html", "tutorial.html"):
        p_path = repo_root / page_name
        if not p_path.exists():
            continue
        p_txt = p_path.read_text(encoding="utf-8")
        if re.search(r'id="(?:siteThemeToggle|localThemeToggle|themeToggle)"[^>]*>\s*(?:Light|Dark)\s*</button>', p_txt, re.I):
            errors.append(f"ICON-CTRL-1 {page_name} theme toggle must be an icon-only SVG button (zero literal Light/Dark text)")
        if re.search(r"(?:themeBtn|btn)\.textContent\s*=\s*cur\s*===\s*'dark'\s*\?\s*'Light'\s*:\s*'Dark'", p_txt):
            errors.append(f"ICON-CTRL-1 {page_name} script must render Sun/Moon SVG icons on theme toggle (zero Light/Dark text swap)")

    return errors


def audit_tutorial_sections(slug_dir: Path) -> list[str]:
    warnings: list[str] = []
    for sec in sorted((slug_dir / "sections").glob("*.html")):
        txt = sec.read_text(encoding="utf-8", errors="ignore")
        # Strip <svg> blocks (SVGs sit on light #F8FAFC mats in dark mode)
        no_svg = re.sub(r"<svg\b[^>]*>.*?</svg>", "", txt, flags=re.S | re.I)
        # Flag inline yellow/white highlight backgrounds on prose tags
        for m in re.finditer(r'style="[^"]*background(?:-color)?\s*:\s*(#(?:fff|f[0-9a-f]{5}|e[0-9a-f]{5}|fef[0-9a-f]{3})|white|yellow)[^"]*"', no_svg, flags=re.I):
            warnings.append(f"DARK-5 {slug_dir.name}/{sec.name}: inline light background ({m.group(1)}) in prose")
    return warnings


def main() -> int:
    ap = argparse.ArgumentParser(description="Audit dark-mode contrast, font-color variables, and button padding across tutorials.")
    ap.add_argument("--all", action="store_true", help="Scan all modular tutorials under tutorials/ for inline light-slab warnings")
    ap.add_argument("--slug", help="Scan a single tutorial slug")
    args = ap.parse_args()

    errors = audit_shared_chrome(REPO_ROOT)
    warnings: list[str] = []

    if args.slug:
        matches = list((REPO_ROOT / "tutorials").glob(f"*/{args.slug}"))
        for d in matches:
            warnings.extend(audit_tutorial_sections(d))
    elif args.all:
        for d in sorted((REPO_ROOT / "tutorials").glob("*/*")):
            if (d / "sections").is_dir():
                warnings.extend(audit_tutorial_sections(d))

    print(f"audit_dark_mode: {len(errors)} error(s), {len(warnings)} inline-style warning(s)")
    for e in errors:
        print(f"  ERROR: {e}")
    for w in warnings[:20]:
        print(f"  WARN:  {w}")
    if len(warnings) > 20:
        print(f"  ... and {len(warnings) - 20} more inline-style warning(s) (handled at runtime by fixDarkModeInlineColors)")
    return 1 if errors else 0


if __name__ == "__main__":
    raise SystemExit(main())
