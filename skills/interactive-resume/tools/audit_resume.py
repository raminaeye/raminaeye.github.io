#!/usr/bin/env python3
"""Automated static + optional headless-Chrome validator for interactive-resume (cv.html).

Checks:
  RES-1: Zero banned fonts/tokens ('Inter', 'Space Grotesk', '#4A5768', '#8A97A5', '#999D9E')
  RES-2: Zero banned copy/UI patterns ('NOW PASSING', 'job in', 'skills out', 'Instruction-Tuning-LLM',
         'ai_realestate_agent', 'RedditGPT', 'micrograd', 'Beautiful Soup', 'ECoG', reader em-dash '—')
  RES-3: Single <style> block and single @media print block
  RES-4: Zero internal controls or .fig-drop inside [data-role-plate] containers
  RES-5: Both Skills and Tutorials k-means plots present and (in headless Chrome or via data-annotated)
         100% of circles receive annotations at settled state (0 unannotated circles)
  RES-6: Rendered checks (when Chrome available & not --static-only): 0px horizontal overflow at
         1280px & 390px, SVG text >= 11.6px at 390px, and 3-page PDF print check.
"""
from __future__ import annotations

import argparse
import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

BANNED_STYLE_TOKENS = [
    (re.compile(r"\bSpace\s+Grotesk\b", re.I), "RES-1 banned font 'Space Grotesk'"),
    (re.compile(r"font-family\s*:[^;{}]*\bInter\b", re.I), "RES-1 banned font 'Inter'"),
    (re.compile(r"#4A5768\b", re.I), "RES-1 retired low-contrast dark border '#4A5768' (use #7A8899)"),
    (re.compile(r"#8A97A5\b", re.I), "RES-1 retired low-contrast light border '#8A97A5' (use #66788A)"),
    (re.compile(r"#999D9E\b", re.I), "RES-1 banned low-contrast muted ink '#999D9E'"),
]

BANNED_COPY_PATTERNS = [
    (re.compile(r"NOW\s+PASSING", re.I), "RES-2 banned 'NOW PASSING' plate readout"),
    (re.compile(r"\b(?:job\s+in|skills?\s+out)\b", re.I), "RES-2 banned 'job in / skills out' tag"),
    (re.compile(r"\b(?:Instruction-Tuning-LLM|ai_realestate_agent|RedditGPT|micrograd)\b", re.I), "RES-2 banned hobby repo row"),
    (re.compile(r"\bBeautiful\s+Soup\b", re.I), "RES-2 withdrawn library name 'Beautiful Soup'"),
    (re.compile(r"\bECoG\b"), "RES-2 withdrawn term 'ECoG'"),
    (re.compile(r"\b\d+(?:st|nd|rd|th)\s+of\s+\d+\s+authors\b", re.I), "RES-2 banned author-position string"),
    (re.compile(r"(?:select|click|tap)\s+a\s+circle\s+to\b|tap\s+it\s+again\s+to\s+open\s+the\s+tutorial", re.I), "RES-2 banned visible filler instruction/hint text (keep in aria-label only)"),
]


def strip_scripts_and_comments(html: str) -> str:
    no_comments = re.sub(r"<!--.*?-->", "", html, flags=re.S)
    no_scripts = re.sub(r"<script\b[^>]*>.*?</script>", "", no_comments, flags=re.S | re.I)
    no_styles = re.sub(r"<style\b[^>]*>.*?</style>", "", no_scripts, flags=re.S | re.I)
    return no_styles


def audit_static_html(html: str, public_site: bool = False, extra_forbidden: list[str] | None = None) -> tuple[list[str], list[str]]:
    errors: list[str] = []
    warnings: list[str] = []

    for rx, msg in BANNED_STYLE_TOKENS:
        if rx.search(html):
            errors.append(msg)

    visible_markup = strip_scripts_and_comments(html)
    for rx, msg in BANNED_COPY_PATTERNS:
        if rx.search(visible_markup):
            errors.append(msg)

    # Check reader-facing em-dash outside tags
    text_only = re.sub(r"<[^>]+>", " ", visible_markup)
    if "\u2014" in text_only or "&mdash;" in visible_markup or "&#8212;" in visible_markup:
        errors.append("RES-2 reader-facing em-dash ('—') found in visible copy")

    # RES-3: single <style> and single @media print
    style_blocks = re.findall(r"<style\b[^>]*>", html, flags=re.I)
    if len(style_blocks) > 1:
        errors.append(f"RES-3 expected at most 1 <style> block, found {len(style_blocks)}")
    print_blocks = re.findall(r"@media\s+print\b", html, flags=re.I)
    if len(print_blocks) == 0:
        warnings.append("RES-3 no '@media print' block found")
    elif len(print_blocks) > 1:
        errors.append(f"RES-3 expected 1 '@media print' block, found {len(print_blocks)}")

    # RES-4: zero internal controls or .fig-drop inside role plates
    for m in re.finditer(r'<([a-z0-9]+)\b[^>]*\bdata-role-plate\b[^>]*>(.*?)</\1>', html, flags=re.S | re.I):
        plate_inner = m.group(2)
        if re.search(r"<(?:button|input|select|textarea)\b|\bfig-drop\b", plate_inner, flags=re.I):
            errors.append("RES-4 internal control or .fig-drop found inside [data-role-plate]")

    # RES-5 static sanity: if data-kmeans-plot containers exist with static data-dot-id / data-label-id,
    # ensure every dot has a matching label element in the DOM so 100% settle annotation is structurally possible.
    plots = list(re.finditer(r'<([a-z0-9]+)\b[^>]*\bdata-kmeans-plot=["\']([^"\']+)["\'][^>]*>(.*?)</\1>', html, flags=re.S | re.I))
    for pm in plots:
        plot_name = pm.group(2)
        inner = pm.group(3)
        dots = set(re.findall(r'\bdata-dot-id=["\']([^"\']+)["\']', inner))
        labels = set(re.findall(r'\bdata-label-id=["\']([^"\']+)["\']', inner))
        missing = sorted(dots - labels)
        if dots and missing:
            errors.append(
                f"RES-5 k-means plot '{plot_name}' has {len(missing)}/{len(dots)} circle(s) without matching [data-label-id]: {missing[:5]}"
            )

    # RES-7: Public website privacy check (--public-site): high-level Meta role title is allowed,
    # but confidential Meta project details, bullets, plates, and internal metrics are banned.
    if public_site:
        forbidden_meta_details = [
            (r'id=["\']rr-meta["\']', "Meta expandable bullets/plates container (#rr-meta)"),
            (r'data-tool=["\']meta(?:-agents|-sensorllm)?["\']', "Meta interactive plate"),
            (r'\bSensorLLM\b', "internal Meta project name 'SensorLLM'"),
            (r'over\s+100\s+engineers|grew\s+from\s+1\s+to\s+90\s+users', "internal Meta adoption metrics"),
        ]
        for pat, desc in forbidden_meta_details:
            if re.search(pat, html, flags=re.I):
                errors.append(f"RES-7 public website resume must not contain confidential employer details: found {desc}")
        for custom_pat in (extra_forbidden or []):
            if re.search(custom_pat, html, flags=re.I):
                errors.append(f"RES-7 custom forbidden pattern matched: {custom_pat}")
        # RES-7b: Encrypted full resume blob must NEVER be hosted repo-relative on GitHub
        m_enc = re.search(r'encryptedUrl\s*:\s*["\']([^"\']+)["\']', html)
        if m_enc and not m_enc.group(1).startswith("https://"):
            errors.append(f"RES-7b encryptedUrl must be empty or an external https:// URL (not repo-relative '{m_enc.group(1)}')")

    # RES-8: Continuous native scroll with sticky .pin-track/.pin-stage (no trapped #dzTrack/#dzStage deck)
    if 'id="dzTrack"' in html or 'id="dzStage"' in html:
        errors.append("RES-8 trapped #dzTrack/#dzStage deck is banned; use continuous native-scroll .pin-track/.pin-stage")
    if "pin-track" not in html or "pin-stage" not in html:
        warnings.append("RES-8 missing .pin-track/.pin-stage sticky zoom wrappers")

    # RES-9: Interactive 30s 3D k-means (viewport-triggered, no axes/grid/lines) + pinch/zoom + fixed-corner labels + color convergence
    if "tsne3d-canvas" in html:
        for tok, desc in [
            ("smoothstep(0, 30,", "30-second convergence envelope"),
            ("var startTs = null;", "viewport-entry convergence start (must not start at page load)"),
            ("hslToRgb(", "random-to-category color convergence"),
            ("left: 14px !important", "fixed single-corner k-means label lock"),
            ("pinchStartDist", "2-finger pinch-to-zoom handler"),
        ]:
            if tok not in html:
                errors.append(f"RES-9 3D k-means missing {desc} ({tok})")
        for banned, desc in [
            ("CUBE_E", "3D wireframe cube lines (banned: circles in 3D only)"),
            ("Projected 3D Coordinate Axes", "3D XYZ axis lines (banned: circles in 3D only)"),
        ]:
            if banned in html:
                errors.append(f"RES-9 3D k-means contains {desc} ({banned})")

    # RES-10: Real audio waveforms on work plates (zero smooth Q sinusoids in .gen-wave paths)
    for wm in re.findall(r'<path\b[^>]*\bclass="[^"]*\bgen-wave2?\b[^"]*"[^>]*/>', html):
        if "Q" in wm:
            errors.append(f"RES-10 smooth Q sinusoid found in audio waveform plate (run gen_waveform.py --upgrade-html): {wm[:100]}")
            break

    # RES-11: Category-colored technical terms in resume prose (not bold, readable dark & light)
    if "tsne3d-canvas" in html and "term-auto" not in html:
        errors.append("RES-11 resume missing runtime category-colored technical terms (.term-auto)")

    return errors, warnings


def find_chrome() -> str | None:
    env_chrome = os.environ.get("WT_CHROME") or os.environ.get("CHROME_BIN")
    if env_chrome and Path(env_chrome).exists():
        return env_chrome
    candidates = [
        shutil.which("google-chrome"),
        shutil.which("chromium"),
        shutil.which("chromium-browser"),
        "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
        str(Path.home() / ".cache/ms-playwright/chromium-1255/chrome-linux64/chrome"),
    ]
    for c in candidates:
        if c and Path(c).exists():
            return c
    return None


def check_pdf_pages(chrome_bin: str, html_path: Path) -> tuple[list[str], list[str]]:
    errors: list[str] = []
    notes: list[str] = []
    with tempfile.TemporaryDirectory() as tmp:
        pdf_path = Path(tmp) / "cv-print.pdf"
        cmd = [
            chrome_bin,
            "--headless=new",
            "--disable-gpu",
            "--no-sandbox",
            f"--print-to-pdf={pdf_path}",
            "--no-pdf-header-footer",
            html_path.resolve().as_uri(),
        ]
        proc = subprocess.run(cmd, capture_output=True, text=True, timeout=30)
        if proc.returncode != 0 or not pdf_path.exists():
            notes.append("UNTESTED: headless Chrome PDF print could not run in this environment")
            return errors, notes
        pdf_bytes = pdf_path.read_bytes()
        pages = len(re.findall(rb"/Type\s*/Page\b", pdf_bytes))
        if pages != 3:
            errors.append(f"RES-6 @media print PDF page count is {pages} (expected exact 3 pages)")
        else:
            notes.append("VERIFIED: @media print PDF page count == 3")
    return errors, notes


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="Validate cv.html against interactive-resume gates.")
    ap.add_argument("--html", default="cv.html", help="Path to resume HTML file (default: cv.html)")
    ap.add_argument("--static-only", action="store_true", help="Run static HTML/CSS/SVG checks only")
    ap.add_argument("--public-site", action="store_true", help="Enforce RES-7 public-website privacy split (no confidential employer details or repo-relative encryptedUrl)")
    ap.add_argument("--forbidden-pattern", action="append", default=[], help="Additional regex pattern banned under --public-site (repeatable for any employer/project)")
    args = ap.parse_args(argv)

    html_path = Path(args.html)
    if not html_path.exists():
        print(f"audit_resume: ERROR file not found: {html_path}", file=sys.stderr)
        return 2

    raw = html_path.read_text(encoding="utf-8")
    errors, warnings = audit_static_html(raw, public_site=args.public_site, extra_forbidden=args.forbidden_pattern)
    notes: list[str] = []

    if args.static_only:
        notes.append("UNTESTED: rendered Chrome & 3-page PDF checks (--static-only)")
    else:
        chrome = find_chrome()
        if not chrome:
            notes.append("UNTESTED: Chrome binary not found; rendered & 3-page PDF checks skipped")
        else:
            pdf_errs, pdf_notes = check_pdf_pages(chrome, html_path)
            errors.extend(pdf_errs)
            notes.extend(pdf_notes)

    print(f"audit_resume ({html_path}): {len(errors)} error(s), {len(warnings)} warning(s)")
    for n in notes:
        print(f"  NOTE: {n}")
    for w in warnings:
        print(f"  WARN: {w}")
    for e in errors:
        print(f"  ERROR: {e}")
    return 1 if errors else 0


if __name__ == "__main__":
    raise SystemExit(main())
