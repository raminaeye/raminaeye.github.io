#!/usr/bin/env python3
"""Dump the exact marker target menu for a tutorial page using the player itself.

Usage:
  python3 wt_targets.py <slug-or-html> [--repo <dir>] [--out <targets.json>]
"""
import argparse
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_page import load_page_html
from serve_and_check import run_wtcheck


def main():
    ap = argparse.ArgumentParser(description="Dump player-verified marker targets for a tutorial page.")
    ap.add_argument("page", help="Tutorial slug (e.g. actor-critic) or filename (actor-critic.html)")
    ap.add_argument("--repo", default=os.getcwd(), help="Path to raminaeye.github.io repo root")
    ap.add_argument("--out", default="", help="Output JSON path (default: stdout)")
    args = ap.parse_args()

    html = args.page if args.page.endswith(".html") else f"{args.page}.html"
    repo = os.path.abspath(args.repo)
    try:
        load_page_html(repo, html)
    except FileNotFoundError as e:
        print(f"ERROR: {e}", file=sys.stderr)
        sys.exit(2)

    data = run_wtcheck(repo, html, "wtcheck=targets")
    if args.out:
        os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
        with open(args.out, "w", encoding="utf-8") as f:
            json.dump(data, f, indent=2)
        print(f"Wrote {args.out}: {len(data['cards'])} cards, {len(data['figures'])} figures, "
              f"{len(data['tools'])} tools, {len(data['paragraphs'])} paragraphs")
    else:
        print(json.dumps(data, indent=2))


if __name__ == "__main__":
    main()
