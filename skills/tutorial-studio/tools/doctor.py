#!/usr/bin/env python3
"""doctor.py: plain-English tutorial diagnostic and real-work finder for weak LLMs.

Instead of reading 7,500 words of contracts or inventing no-op CSS churn, run:
  python3 skills/tutorial-studio/tools/doctor.py <slug>
  python3 skills/tutorial-studio/tools/doctor.py --find-work [--category <cat>] [--limit 10]

Prints exact broken items in plain English with 1-sentence fixes and the verify command.
"""
from __future__ import annotations

import argparse
import glob
import os
import re
import sys
from pathlib import Path

# Auto-discover workspace pydeps when running in slim Python shells (fixes missing bs4 in worker lanes).
_PYDEPS = Path.home() / "workspace" / "scratch" / "pydeps"
if _PYDEPS.is_dir() and str(_PYDEPS) not in sys.path:
    sys.path.insert(0, str(_PYDEPS))

try:
    from bs4 import BeautifulSoup
except ImportError:
    print(
        "STOP: BeautifulSoup4 (bs4) not found on PYTHONPATH. "
        "Re-run with: PYTHONPATH=~/workspace/scratch/pydeps python3 skills/tutorial-studio/tools/doctor.py ...",
        file=sys.stderr,
    )
    raise SystemExit(2)

TOOLS_DIR = Path(__file__).resolve().parent
if str(TOOLS_DIR) not in sys.path:
    sys.path.insert(0, str(TOOLS_DIR))

from audit_page import audit_page  # noqa: E402
from audit_transcript import audit_transcript  # noqa: E402
from build_page import find_source_dir, load_page_html, protect_math_for_bs4  # noqa: E402
from preflight import audio_readiness  # noqa: E402

PLAIN_FIXES = {
    "DIAG-13": "Split this dense figure into 2 simpler figures or cut boxes to <= 7 and labels to <= 10 (keep all id attributes).",
    "DIAG-14": "Change all SVG <text> font-weight to 400 (never bold) and keep effective desktop font-size <= 14px.",
    "DIAG-12": "Use a same-SVG prefixed <defs><marker id='fN-arr' orient='auto-start-reverse'> and snap arrow tips to box edges.",
    "DIAG-15": "Fix mismatched SVG closing tags (never <path></line>) inside figures/*.svg.",
    "DIAG-9": "Add real visual geometry (curves, bars, arrows, plotted data) or replace text-only boxes with clean prose.",
    "ADAPTIVE-SVG": "Run: python3 skills/tutorial-studio/tools/migrate_svg_dark.py <slug> --apply",
    "CODE-3": "Fix data-cs line numbers on <pre class='cs'> so every range stays inside 1..N lines.",
    "CODE-4": "Expand data-cs ranges on <pre class='cs'> to cover every executable non-comment line.",
    "ONE-LINE-1": "Join backslash-split code lines onto one scrolling line inside <pre class='cs'>.",
    "TAIL-1": "Add closing </body> and </html> at the end of the final section file.",
    "DROP-1": "Put real explanation text inside the empty dropdown body or remove the empty dropdown.",
    "DROP-2": "Tighten repetitive filler inside the dropdown body while keeping helpful domain explanations.",
    "DROP-HEAD-ARIA": "Fix the truncated aria-label on the dropdown button or code listing region to match the complete concept name.",
    "DROP-HEAD": "Replace generic or truncated dropdown button text with a complete 3-6 word concept name.",
    "DIAG-INSET-1": "Replace tiny inset plot or <12px JS-drawn SVG text with two equal horizontal subplots and >=13px normal-weight text.",
    "FIG-CAP-DROP-1": "Move visible <figcaption> or caption text inside .fig-drop > .fig-drop-body.",
    "EQ-ARITH-1": "Remove trivial pure-arithmetic .eq-line card and state the arithmetic inline in prose.",
    "TBL-DEF-1": "Remove Settings/Defaults/Knob reference table and explain key parameters in prose or a plot.",
    "READY-1": "Expose idempotent demoEl.wtStep = function(ordinal) { ... } on every .demo interactive tool.",
    "READY-2": "Add semantic id='...' attributes on drawn <g> parts inside the SVG figure.",
    "TR-REF": "Update podcasts/<slug>-walkthrough-script.json so spoken Figure/Table numbers match the current page.",
    "TR-UI": "Rewrite transcript unit to teach the concept without narrating UI buttons (Prev/Next/Reset/Play).",
    "TR-SWAP": "Rewrite awkward mechanical word-swap phrasing in the transcript into natural spoken English.",
    "TR-5": "Rename legacy camelCase keys (paragraphId/sectionIndex) to snake_case (paragraph_id/section_index) in the script JSON.",
    "LY-1": "Add an 'about' field ('part:<id>', 'term:<key>', 'card:<id>', or 'sentence:1') to this Lily question unit.",
    "CSS-1": "Run: python3 skills/tutorial-studio/tools/autofix_page.py <slug> --apply",
}

GENERIC_HEAD_RE = re.compile(r"^(?:how this works|what figure \d+ shows|line \d+|step \d+|part \d+|explanation|notes?)$", re.I)
DANGLING_HEAD_RE = re.compile(r"(?:,\s*$|\([^(]*$|\b(?:the|a|an|of|with|and|from|by|or|into|about)\s*$)", re.I)
TRUNC_ARIA_RE = re.compile(r"(?:\.\.\.\s*$|…\s*$|\b(?:the|a|an|of|with|and|from|by|or|into)\s*$)", re.I)
JS_SMALL_SVG_FONT_RE = re.compile(r"font-size\s*:\s*([0-9]+(?:\.[0-9]+)?)\s*px", re.I)
JS_TINY_INSET_RE = re.compile(r"\biw\s*=\s*(\d+)\s*,\s*ih\s*=\s*(\d+)")


def _hint_for(msg: str, slug: str) -> str:
    for code, fix in PLAIN_FIXES.items():
        if msg.startswith(code) or f" {code} " in f" {msg} ":
            return fix.replace("<slug>", slug)
    return "Open the modular files in tutorials/<category>/<slug>/, fix the reported rule, and re-run build_page.py --verify."


def check_extra_page_issues(repo: Path, slug: str, src_dir: Path) -> tuple[list[str], list[str]]:
    errs: list[str] = []
    warns: list[str] = []
    for svg in sorted((src_dir / "figures").glob("*.svg")) if (src_dir / "figures").is_dir() else []:
        txt = svg.read_text(encoding="utf-8", errors="ignore")
        if 'data-theme-svg="adaptive"' not in txt and "data-theme-svg='adaptive'" not in txt:
            errs.append(f"ADAPTIVE-SVG {svg.name}: missing data-theme-svg='adaptive' dark-native tokens.")

    # DIAG-INSET-1: Catch tiny JS-drawn inset plots (<160px wide or <100px tall) and tiny (<12px) SVG text labels
    for js in sorted((src_dir / "scripts").glob("*.js")) if (src_dir / "scripts").is_dir() else []:
        jtxt = js.read_text(encoding="utf-8", errors="ignore")
        if "http://www.w3.org/2000/svg" not in jtxt and "createElementNS" not in jtxt:
            continue
        m_inset = JS_TINY_INSET_RE.search(jtxt)
        if m_inset and (int(m_inset.group(1)) < 160 or int(m_inset.group(2)) < 100):
            errs.append(
                f"DIAG-INSET-1 {js.name}: tiny inset plot ({m_inset.group(1)}x{m_inset.group(2)}) is unreadable on phone; "
                f"use two equal subplots with >=13px normal-weight text."
            )
        tiny_fonts = sorted({float(m.group(1)) for m in JS_SMALL_SVG_FONT_RE.finditer(jtxt) if float(m.group(1)) < 12.0})
        if tiny_fonts and re.search(r"['\"]text['\"]", jtxt):
            # Ignore pure subscript tspans (dy='3') when no <text> uses <12px
            if any(
                float(m.group(1)) < 12.0 and "tspan" not in jtxt[max(0, m.start() - 80):m.start()].lower() and "sub" not in jtxt[max(0, m.start() - 40):m.start()].lower()
                for m in JS_SMALL_SVG_FONT_RE.finditer(jtxt)
            ):
                warns.append(
                    f"DIAG-INSET-1 {js.name}: JS-drawn SVG uses <12px font-size ({tiny_fonts}); raise labels to >=13px."
                )

    raw = load_page_html(str(repo), slug)
    safe, _ = protect_math_for_bs4(raw)
    soup = BeautifulSoup(safe, "lxml")
    for btn in soup.select(".fig-drop-head, .code-drop-head, .eq-drop-head"):
        label = re.sub(r"[\u25B8\u25BE\u25BC\u25B6▾▸▼▶]", "", btn.get_text(" ", strip=True)).strip()
        if label and (GENERIC_HEAD_RE.match(label) or DANGLING_HEAD_RE.search(label)):
            warns.append(f"DROP-HEAD {slug}: dropdown button '{label}' is generic or cut off mid-phrase.")
        aria = (btn.get("aria-label") or "").strip()
        if aria and TRUNC_ARIA_RE.search(aria):
            warns.append(f"DROP-HEAD-ARIA {slug}: dropdown aria-label '{aria[:60]}' ends truncated.")
    for pre in soup.select("pre.cs[aria-label]"):
        aria = (pre.get("aria-label") or "").strip()
        head_part = aria.split(".", 1)[0].strip()
        if head_part and TRUNC_ARIA_RE.search(head_part):
            warns.append(f"DROP-HEAD-ARIA {slug}: code listing region aria-label '{head_part[:60]}' is truncated.")
    return errs, warns


def diagnose_slug(repo: Path, slug: str) -> tuple[Path, list[str], list[str]]:
    clean = slug[:-5] if slug.endswith(".html") else slug
    src_dir = Path(find_source_dir(str(repo), clean))
    errs, warns = audit_page(str(repo), f"{clean}.html", strict_density=True)
    e2, w2 = check_extra_page_issues(repo, clean, src_dir)
    errs.extend(e2)
    warns.extend(w2)
    for gap in audio_readiness(str(repo), clean):
        warns.append(gap)
    script_path = repo / "podcasts" / f"{clean}-walkthrough-script.json"
    if script_path.is_file():
        te, tw = audit_transcript(str(script_path), repo_root=str(repo), slug=clean)
        errs.extend(te)
        warns.extend(tw)
    return src_dir, errs, warns


def cmd_single(repo: Path, slug: str, fail_on_error: bool) -> int:
    clean = slug[:-5] if slug.endswith(".html") else slug
    try:
        src_dir, errs, warns = diagnose_slug(repo, clean)
    except Exception as exc:
        print(f"STOP: {exc}")
        return 2
    rel_dir = src_dir.relative_to(repo)
    print(f"TUTORIAL DOCTOR: {clean} ({rel_dir})")
    print(f"SUMMARY: {len(errs)} error(s), {len(warns)} warning(s)")
    if not errs and not warns:
        print("CLEAN: 0 errors and 0 warnings. Inspect rendered 390px dark/light views before claiming done.")
        return 0
    items = [("ERROR", e) for e in errs] + [("WARN", w) for w in warns]
    for idx, (kind, msg) in enumerate(items[:20], 1):
        print(f"  {idx}. [{kind}] {msg}")
        print(f"     FIX: {_hint_for(msg, clean)}")
    if len(items) > 20:
        print(f"  ... ({len(items) - 20} more items)")
    print(f"EDIT ONLY INSIDE: {rel_dir}/")
    print(f"VERIFY AFTER EDITING: python3 skills/tutorial-studio/tools/build_page.py {clean} --verify")
    return 1 if (fail_on_error and errs) else 0


def cmd_find_work(repo: Path, category: str, limit: int) -> int:
    pattern = f"tutorials/{category or '*'}/*/manifest.json"
    manifests = sorted(glob.glob(str(repo / pattern)))
    ranked: list[tuple[int, int, str, str, str]] = []
    for mp in manifests:
        sdir = Path(mp).parent
        slug = sdir.name
        cat = sdir.parent.name
        _, errs, warns = diagnose_slug(repo, slug)
        if errs or warns:
            sample = errs[0] if errs else warns[0]
            ranked.append((len(errs), len(warns), slug, cat, sample))
    ranked.sort(key=lambda r: (-r[0], -r[1], r[2]))
    print(f"REAL OPEN TUTORIAL WORK ({len(ranked)} tutorials with actionable findings):")
    for idx, (ne, nw, slug, cat, sample) in enumerate(ranked[:limit], 1):
        short = sample.split(":", 1)[0][:32]
        print(f"  {idx}. {slug:28s} ({cat:15s}) | {ne} err, {nw} warn | top: {short}")
        print(f"     inspect: python3 skills/tutorial-studio/tools/doctor.py {slug}")
    print("RULE: Pick a real defect above. NEVER push no-op CSS defaults or whitespace churn.")
    return 0


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="Plain-English diagnostic and real-work finder for tutorials.")
    ap.add_argument("slug", nargs="?", default="", help="Tutorial slug to diagnose (e.g. agents-intro)")
    ap.add_argument("--find-work", action="store_true", help="List tutorials with real open errors/warnings")
    ap.add_argument("--category", default="", help="Filter --find-work to one tutorial category")
    ap.add_argument("--limit", type=int, default=10, help="Max rows for --find-work (default 10)")
    ap.add_argument("--strict-exit", action="store_true", help="Exit 1 when errors > 0")
    ap.add_argument("--repo", default=str(TOOLS_DIR.parents[2]), help="Repository root")
    args = ap.parse_args(argv)
    repo = Path(args.repo).resolve()
    if args.find_work:
        return cmd_find_work(repo, args.category, args.limit)
    if not args.slug:
        ap.error("Pass a tutorial <slug> or --find-work")
    return cmd_single(repo, args.slug, args.strict_exit)


if __name__ == "__main__":
    raise SystemExit(main())
