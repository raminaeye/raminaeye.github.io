#!/usr/bin/env python3
"""audit_paper_edition.py: mechanical validator for paper-deep-dive editions (.json or .html).

Checks:
  - PDD-1: Zero raw LaTeX tokens in reader-facing text (Unicode math only).
  - PDD-2: Zero em dashes or en dashes in reader-facing text.
  - PDD-3: Never claim captions are verbatim.
  - PDD-4: Never describe the 3-day cadence as daily.
  - PDD-5: 4 to 6 real extracted paper figures; zero generated/reconstructed/lookalike/manual uploads.
  - PDD-6: Zero truncation markers.

Usage:
  python3 skills/paper-deep-dive/tools/audit_paper_edition.py edition.json
  python3 skills/paper-deep-dive/tools/audit_paper_edition.py edition.html
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

RAW_LATEX_RE = re.compile(
    r"(\$\$|\\\[|\\\(|\\frac\b|\\sum\b|\\int\b|\\sqrt\b|\\alpha\b|\\beta\b|\\gamma\b|\\theta\b|\\mathbb\b|\\mathcal\b)"
)
DASH_RE = re.compile("[\u2014\u2013]")
VERBATIM_RE = re.compile(r"\bverbatim\b", re.I)
DAILY_CADENCE_RE = re.compile(r"\bdaily\b\s+(?:edition|feed|cadence|deep[\s-]?dive|paper|refresh|update)", re.I)
TRUNC_RE = re.compile(r"(\[\s*truncated\s*\]|\.\.\.\s*truncated|\u2026\s*truncated)", re.I)
BAD_FIG_SOURCES = {"generated", "reconstructed", "lookalike", "manual_upload", "synthetic"}
TAG_RE = re.compile(r"<[^>]+>")


def _check_text(text: str, errs: list[str]) -> None:
    m = RAW_LATEX_RE.search(text)
    if m:
        errs.append(f"PDD-1: raw LaTeX token '{m.group(1)}' found; convert to readable Unicode math.")
    if DASH_RE.search(text):
        errs.append("PDD-2: em dash or en dash found in reader-facing text; remove all dashes.")
    if VERBATIM_RE.search(text):
        errs.append("PDD-3: text claims 'verbatim' captions; captions are cleaned, never claim verbatim.")
    m_daily = DAILY_CADENCE_RE.search(text)
    if m_daily:
        errs.append(f"PDD-4: wrong cadence wording '{m_daily.group(0)}'; cadence is 3-day (72-hour), never daily.")
    m_tr = TRUNC_RE.search(text)
    if m_tr:
        errs.append(f"PDD-6: truncation marker '{m_tr.group(1)}' found; never truncate edition text.")


def audit_json(data: object) -> list[str]:
    errs: list[str] = []
    if not isinstance(data, dict):
        return ["PDD-0: edition JSON must be an object."]
    # Collect all reader-facing string values (excluding raw source URLs/paths)
    strings: list[str] = []

    def walk(obj: object, key: str = "") -> None:
        if isinstance(obj, dict):
            for k, v in obj.items():
                walk(v, str(k))
        elif isinstance(obj, list):
            for item in obj:
                walk(item, key)
        elif isinstance(obj, str):
            if key not in ("url", "src", "href", "path", "sha256", "source"):
                strings.append(obj)

    walk(data)
    _check_text("\n".join(strings), errs)

    figs = data.get("figures")
    if not isinstance(figs, list):
        errs.append("PDD-5: missing 'figures' list (require 4 to 6 real extracted paper figures).")
    else:
        paper_figs = [f for f in figs if isinstance(f, dict) and f.get("kind", "paper") == "paper"]
        if not 4 <= len(paper_figs) <= 6:
            errs.append(f"PDD-5: found {len(paper_figs)} paper figure(s); require 4 to 6 real extracted figures.")
        for i, f in enumerate(paper_figs, 1):
            src = str(f.get("source", "")).strip().lower()
            if src in BAD_FIG_SOURCES or not src:
                errs.append(
                    f"PDD-5: paper figure #{i} has invalid source '{src or 'missing'}' (must be extracted from paper)."
                )
    return errs


def audit_html(html: str) -> list[str]:
    errs: list[str] = []
    stripped = re.sub(r"<(script|style)\b[^>]*>.*?</\1>", " ", html, flags=re.I | re.S)
    text = TAG_RE.sub(" ", stripped)
    _check_text(text, errs)
    fig_tags = re.findall(r"<figure\b[^>]*>", html, flags=re.I)
    paper_figs = [t for t in fig_tags if 'data-kind="svg"' not in t.lower()]
    if not 4 <= len(paper_figs) <= 6:
        errs.append(f"PDD-5: found {len(paper_figs)} paper <figure> element(s); require 4 to 6 real paper figures.")
    for bad in BAD_FIG_SOURCES:
        if re.search(rf'data-source=["\']{bad}["\']', html, re.I):
            errs.append(f"PDD-5: banned figure source '{bad}' found in HTML.")
    return errs


def audit_file(path: Path) -> list[str]:
    if not path.is_file():
        return [f"PDD-0: file not found: {path}"]
    raw = path.read_text(encoding="utf-8")
    if path.suffix.lower() == ".json":
        try:
            data = json.loads(raw)
        except ValueError as exc:
            return [f"PDD-0: invalid JSON ({exc})."]
        return audit_json(data)
    return audit_html(raw)


EDITION_TEMPLATE = {
    "title": "Primary Paper Title",
    "cadence": "Published every 3 days (72-hour cadence).",
    "summary": "Readable Unicode math summary, e.g. softmax(Q K^T / √d_k) V.",
    "figures": [
        {"id": "fig-1", "kind": "paper", "source": "arxiv_pdf_extract", "caption": "Cleaned paper caption 1."},
        {"id": "fig-2", "kind": "paper", "source": "arxiv_pdf_extract", "caption": "Cleaned paper caption 2."},
        {"id": "fig-3", "kind": "paper", "source": "arxiv_pdf_extract", "caption": "Cleaned paper caption 3."},
        {"id": "fig-4", "kind": "paper", "source": "arxiv_pdf_extract", "caption": "Cleaned paper caption 4."},
    ],
}


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="Audit a paper-deep-dive edition (.json or .html) for PDD-1..PDD-6.")
    ap.add_argument("edition", nargs="?", help="Path to edition file (.json or .html)")
    ap.add_argument("--template", action="store_true", help="Print a ready-to-fill valid edition.json template")
    args = ap.parse_args(argv)
    if args.template:
        print(json.dumps(EDITION_TEMPLATE, indent=2))
        return 0
    if not args.edition:
        ap.error("Pass an edition path or --template.")
    errs = audit_file(Path(args.edition))
    if errs:
        print(f"FAIL ({len(errs)} error(s)):")
        for e in errs:
            print(f"  - {e}")
        return 1
    print("PASS: paper deep-dive edition passed PDD-1..PDD-6.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
