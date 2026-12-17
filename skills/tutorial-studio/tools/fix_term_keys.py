#!/usr/bin/env python3
"""Rename bare or duplicate \\htmlData{k=...} keys to unique namespaced keys:
  <cardId>-<eqSlug>-<bareKey>-<n>

Updates the HTML page and (if present) podcasts/<slug>-walkthrough-sidecar.json.
Defaults to dry-run; pass --apply to write changes.

Usage:
  python3 fix_term_keys.py <slug-or-html> [--repo <dir>] [--apply]
"""
import argparse
import json
import os
import re
import sys

CARD_RE = re.compile(
    r'(<div\b[^>]*(?:class="[^"]*\beq-card\b[^"]*"[^>]*id="([^"]+)"|id="([^"]+)"[^>]*class="[^"]*\beq-card\b[^"]*")[^>]*>.*?)'
    r'(?=<div\b[^>]*class="[^"]*\beq-card\b|</section>|\Z)',
    re.S,
)
DATA_K_RE = re.compile(r'\\htmlData\{k=([^}]+)\}')


def main():
    ap = argparse.ArgumentParser(description="Namespace bare/duplicate equation data-k term keys.")
    ap.add_argument("page", help="Tutorial slug or .html filename")
    ap.add_argument("--repo", default=os.getcwd(), help="Repo root")
    ap.add_argument("--apply", action="store_true", help="Write changes (default: dry-run)")
    args = ap.parse_args()

    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from build_page import load_page_html, save_page_html

    repo = os.path.abspath(args.repo)
    html_name = args.page if args.page.endswith(".html") else f"{args.page}.html"
    slug = html_name[:-5]
    try:
        src = load_page_html(repo, html_name)
    except FileNotFoundError as e:
        print(f"ERROR: {e}", file=sys.stderr)
        sys.exit(2)
    all_keys = DATA_K_RE.findall(src)
    counts = {}
    for k in all_keys:
        counts[k] = counts.get(k, 0) + 1
    dups = {k: c for k, c in counts.items() if c > 1}
    bare = [k for k in counts if "-" not in k]

    if not dups and not bare:
        print(f"OK {html_name}: all {len(all_keys)} data-k keys are already unique and namespaced.")
        return

    # Walk card-by-card and namespace bare or duplicate keys
    renames = []
    seen_new = set()

    def _rewrite_card(m):
        block = m.group(1)
        card_id = m.group(2) or m.group(3)
        per_key_n = {}

        def _repl(km):
            old = km.group(1)
            if "-" in old and counts.get(old, 0) == 1 and old not in seen_new:
                seen_new.add(old)
                return km.group(0)
            base = re.sub(r"[^a-zA-Z0-9]+", "", old) or "term"
            n = per_key_n.get(base, 0) + 1
            per_key_n[base] = n
            new_k = f"{card_id}-{base}-{n}"
            while new_k in seen_new:
                n += 1
                new_k = f"{card_id}-{base}-{n}"
            seen_new.add(new_k)
            renames.append((card_id, old, new_k))
            return f"\\htmlData{{k={new_k}}}"

        return DATA_K_RE.sub(_repl, block)

    new_src = CARD_RE.sub(_rewrite_card, src)
    print(f"{html_name}: {len(all_keys)} total keys, {len(dups)} duplicated, {len(bare)} bare -> {len(renames)} renames planned")
    for cid, old, new_k in renames[:20]:
        print(f"  [{cid}] {old} -> {new_k}")
    if len(renames) > 20:
        print(f"  ... ({len(renames) - 20} more)")

    if not args.apply:
        print("Dry-run only. Re-run with --apply to write.")
        return

    saved_to = save_page_html(repo, html_name, new_src)
    print(f"Wrote {saved_to}")

    # Update unambiguous 1:1 renames in sidecar if present
    sc_path = os.path.join(repo, "podcasts", f"{slug}-walkthrough-sidecar.json")
    if os.path.isfile(sc_path):
        sc = json.load(open(sc_path, encoding="utf-8"))
        by_card_old = {}
        for cid, old, new_k in renames:
            by_card_old.setdefault((cid, old), []).append(new_k)
        updated = 0
        for seg in sc.get("segments", []):
            cid = (seg.get("elementRef") or {}).get("card")
            for a in seg.get("termAnchors") or []:
                cands = by_card_old.get((cid, a.get("term")))
                if cands and len(cands) == 1:
                    a["term"] = cands[0]
                    updated += 1
        if updated:
            with open(sc_path, "w", encoding="utf-8") as f:
                json.dump(sc, f, indent=2)
            print(f"Updated {updated} unambiguous termAnchors in {sc_path}")


if __name__ == "__main__":
    main()
