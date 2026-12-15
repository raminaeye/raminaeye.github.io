#!/usr/bin/env python3
"""Fast static HTML & typography auditor for raminaeye.github.io tutorials.

Checks page-contract.md rules (EQ-*, FIG-*, FMT-*, MK-*) with actionable fixes.

Usage:
  python3 audit_page.py <slug-or-html> [--repo <dir>]
"""
import argparse
import os
import re
import sys
from bs4 import BeautifulSoup

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_page import load_page_html

DATA_K_RE = re.compile(r"\\htmlData\{k=([^}]+)\}")


def audit_page(repo: str, html_name: str):
    try:
        raw = load_page_html(repo, html_name)
    except FileNotFoundError:
        path = os.path.join(repo, html_name)
        return [f"FILE-1 {html_name} not found at {path}"], []
    soup = BeautifulSoup(raw, "lxml")
    body = soup.body or soup
    errors = []
    warnings = []

    # FMT-1: No em-dashes or en-dashes in visible prose
    body_clone = BeautifulSoup(str(body), "lxml")
    for tag in body_clone.find_all(["script", "style", "pre", "code"]):
        tag.decompose()
    vis_text = body_clone.get_text(" ")
    if "\u2014" in vis_text:
        errors.append(f"FMT-1 {html_name}: contains {vis_text.count(chr(0x2014))} em-dash(es) (\u2014) in visible prose. Fix: replace with comma or period.")
    if "\u2013" in vis_text:
        warnings.append(f"FMT-1 {html_name}: contains {vis_text.count(chr(0x2013))} en-dash(es) (\u2013) in visible prose.")

    # FMT-2: strong must not be styled blue (#2980b9 / #007bff)
    style_text = "\n".join((s.string or "") for s in soup.find_all("style"))
    if re.search(r"(^|[}\s])strong\s*\{[^}]*color\s*:\s*#(2980b9|007bff|0056b3)", style_text, re.I):
        errors.append(f"FMT-2 {html_name}: inline CSS styles <strong> blue (blue is link-only). Fix: remove color from strong rule or use tutorial-base.css.")

    # FMT-3: Avoid <b> in prose; use <strong> for key terms
    b_tags = body.find_all("b")
    if b_tags:
        warnings.append(f"FMT-3 {html_name}: {len(b_tags)} <b> tag(s) found; prefer <strong> for first-mention key terms.")

    # FMT-4: Inline math should be wrapped in <var>
    all_math = len(re.findall(r"\\\(", str(body_clone)))
    var_math = len(re.findall(r"<var[^>]*>\\\(", str(body)))
    if all_math >= 20 and var_math / max(1, all_math) < 0.4:
        warnings.append(
            f"FMT-4 {html_name}: only {var_math}/{all_math} inline math spans are wrapped in <var>. "
            f"Wrap inline variables in <var>\\(...\\)</var> (see components/inline-formatting.md)."
        )

    # EQ-1 / EQ-2 / EQ-3: Equation cards must use Gen-4 .eq-drop and unique namespaced data-k
    cards = body.find_all("div", class_="eq-card")
    for ci, card in enumerate(cards):
        cid = card.get("id") or f"eq-card-{ci}"
        if not card.get("id"):
            errors.append(f"EQ-1 {html_name}: eq-card #{ci + 1} has no id. Fix: add id=\"...\".")
        drops = card.find_all("div", class_="eq-drop")
        lines = card.find_all("div", class_="eq-line")
        if lines and (not drops or not all(d.find("div", class_="eq-line") for d in drops)):
            errors.append(
                f"EQ-2 {html_name}: card '{cid}' is not Gen-4 .eq-drop (lines={len(lines)}, drops={len(drops)}). "
                f"Fix: run upgrade_eq_cards.py {html_name} --apply."
            )
        if card.find("p", class_="eq-what"):
            errors.append(f"EQ-3 {html_name}: card '{cid}' uses <p class=\"eq-what\"> instead of <div class=\"eq-what\">.")

    # MK-1: Unique namespaced data-k keys
    keys = DATA_K_RE.findall(raw)
    seen = {}
    for k in keys:
        seen[k] = seen.get(k, 0) + 1
    dups = [k for k, c in seen.items() if c > 1]
    if cards and not keys:
        errors.append(f"MK-1 {html_name}: {len(cards)} equation card(s) but 0 \\htmlData{{k=...}} term keys. Fix: add namespaced term keys (see components/eq-card.html).")
    elif dups:
        errors.append(f"MK-1 {html_name}: {len(dups)} duplicated data-k keys (e.g. {dups[:5]}). Fix: run fix_term_keys.py {html_name} --apply.")

    # FIG-1 / FIG-3: Figures must have id and addressable SVG part IDs
    for fi, fig in enumerate(body.find_all("figure")):
        fid = fig.get("id")
        if not fid:
            errors.append(f"FIG-1 {html_name}: <figure> #{fi + 1} has no id attribute.")
            continue
        svg = fig.find("svg")
        if svg and not fig.find(id=True):
            warnings.append(f"FIG-3 {html_name}: figure '{fid}' has an <svg> with 0 addressable part IDs. Run suggest_part_ids.py {html_name} --apply.")

    # Chrome / scripts check
    if "tutorial-nav.js" not in raw:
        errors.append(f"SKEL-1 {html_name}: missing tutorial-nav.js script.")
    if "site-math.js" not in raw:
        errors.append(f"SKEL-2 {html_name}: missing site-math.js script.")

    # MATH-1: Raw unescaped <[a-zA-Z] inside KaTeX math spans (can be mangled by HTML parsers into fake tags)
    math_spans = re.findall(r"(\\\(.*?\\\)|\\\[.*?\\\])", raw, flags=re.S)
    raw_lt = [m for m in math_spans if re.search(r"<[a-zA-Z/]", m)]
    if raw_lt:
        errors.append(
            f"MATH-1 {html_name}: {len(raw_lt)} KaTeX math span(s) contain raw '<tag' syntax (e.g. o_<t or <API>). "
            f"Fix: write \\lt / \\gt inside math instead of raw < / >."
        )

    return errors, warnings


def main():
    ap = argparse.ArgumentParser(description="Audit a tutorial HTML page against page-contract.md.")
    ap.add_argument("page", help="Tutorial slug or .html filename")
    ap.add_argument("--repo", default=os.getcwd(), help="Repo root")
    args = ap.parse_args()

    html_name = args.page if args.page.endswith(".html") else f"{args.page}.html"
    errors, warnings = audit_page(os.path.abspath(args.repo), html_name)
    print(f"audit_page {html_name}: {len(errors)} errors, {len(warnings)} warnings")
    for e in errors:
        print(f"  ERROR: {e}")
    for w in warnings:
        print(f"  WARN:  {w}")
    sys.exit(1 if errors else 0)


if __name__ == "__main__":
    main()
