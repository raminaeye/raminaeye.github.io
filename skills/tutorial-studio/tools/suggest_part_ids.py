#!/usr/bin/env python3
"""Inspect figures with 0 addressable SVG part IDs, suggest semantic IDs, and optionally add them.

Defaults to dry-run; pass --apply to write IDs into the HTML file.

Usage:
  python3 suggest_part_ids.py <slug-or-html> [--repo <dir>] [--apply]
"""
import argparse
import os
import re
import sys
from bs4 import BeautifulSoup


def _slugify(text: str) -> str:
    s = re.sub(r"[^a-zA-Z0-9]+", "-", text.lower()).strip("-")
    return s[:28] or "part"


def main():
    ap = argparse.ArgumentParser(description="Suggest or add addressable SVG part IDs on unlabeled figures.")
    ap.add_argument("page", help="Tutorial slug or .html filename")
    ap.add_argument("--repo", default=os.getcwd(), help="Repo root")
    ap.add_argument("--apply", action="store_true", help="Write suggested IDs into the HTML file")
    args = ap.parse_args()

    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from build_page import load_page_html, protect_math_for_bs4, restore_math_from_bs4, save_page_html

    repo = os.path.abspath(args.repo)
    html_name = args.page if args.page.endswith(".html") else f"{args.page}.html"
    try:
        raw = load_page_html(repo, html_name)
    except FileNotFoundError as e:
        print(f"ERROR: {e}", file=sys.stderr)
        sys.exit(2)
    safe_raw, saved_math = protect_math_for_bs4(raw)
    soup = BeautifulSoup(safe_raw, "lxml")
    existing_ids = {el.get("id") for el in soup.find_all(id=True)}

    total_added = 0
    for fi, fig in enumerate(soup.find_all("figure")):
        fid = fig.get("id") or f"fig-{fi + 1}"
        svg = fig.find("svg")
        if not svg:
            continue
        existing_in_fig = [el.get("id") for el in fig.find_all(id=True)]
        if existing_in_fig:
            continue

        prefix = _slugify(fid)
        suggestions = []
        # Prefer <g> groups containing text labels, else standalone <text> elements
        candidates = []
        for g in svg.find_all("g"):
            if g.get("id"):
                continue
            txt = " ".join(g.get_text(" ", strip=True).split())
            if txt and len(txt) <= 60:
                candidates.append((g, txt))
        if not candidates:
            for t in svg.find_all("text"):
                if t.get("id"):
                    continue
                txt = " ".join(t.get_text(" ", strip=True).split())
                if txt and len(txt) <= 60:
                    candidates.append((t, txt))

        for el, txt in candidates[:16]:
            cand_id = f"{prefix}-{_slugify(txt)}"
            base = cand_id
            n = 2
            while cand_id in existing_ids:
                cand_id = f"{base}-{n}"
                n += 1
            existing_ids.add(cand_id)
            suggestions.append((el, cand_id, txt))

        print(f"Figure #{fid}: 0 existing part IDs -> {len(suggestions)} suggested:")
        for el, cid, txt in suggestions:
            print(f"  <{el.name} id=\"{cid}\">  # \"{txt}\"")
            if args.apply:
                el["id"] = cid
                total_added += 1

    if args.apply and total_added > 0:
        saved_to = save_page_html(repo, html_name, restore_math_from_bs4(str(soup), saved_math))
        print(f"Applied {total_added} part IDs to {saved_to}")
    elif not args.apply:
        print("Dry-run only. Re-run with --apply to write.")


if __name__ == "__main__":
    main()
