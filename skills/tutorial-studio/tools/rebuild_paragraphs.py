#!/usr/bin/env python3
"""Sanctioned paragraphs-only sidecar manifest rebuilder.

Recomputes sidecar['paragraphs'] (unit id, fp, hash) against the current modular HTML
while leaving sidecar['segments'] and all measured timestamps 100% byte-identical.

Usage:
  python3 rebuild_paragraphs.py <slug> [--repo <dir>] [--apply]
"""
import argparse
import hashlib
import json
import os
import re
import sys

TOOLS_DIR = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, TOOLS_DIR)
from serve_and_check import run_wtcheck


def main():
    ap = argparse.ArgumentParser(description="Rebuild sidecar paragraphs manifest without touching segments.")
    ap.add_argument("slug", help="Tutorial slug (e.g. agents-intro)")
    ap.add_argument("--repo", default=os.getcwd(), help="Repo root")
    ap.add_argument("--apply", action="store_true", help="Write updated paragraphs manifest to sidecar")
    args = ap.parse_args()

    repo = os.path.abspath(args.repo)
    slug = args.slug[:-5] if args.slug.endswith(".html") else args.slug
    sc_path = os.path.join(repo, "podcasts", f"{slug}-walkthrough-sidecar.json")
    if not os.path.isfile(sc_path):
        print(f"ERROR: {sc_path} not found", file=sys.stderr)
        sys.exit(2)

    targets = run_wtcheck(repo, f"{slug}.html", "wtcheck=targets")
    if targets.get("error"):
        print(f"ERROR: wtcheck=targets failed: {targets['error']}", file=sys.stderr)
        sys.exit(2)

    sc = json.load(open(sc_path, encoding="utf-8"))
    orig_segs = json.dumps(sc.get("segments", []), sort_keys=True)
    paras = targets.get("paragraphs") or {}
    old_paras = sc.get("paragraphs") or []

    if paras and not any((v.get("fp") or v.get("hash")) for v in paras.values()):
        print("ERROR: wtcheck=targets did not emit fp/hash fields — update walkthrough-player.js first.", file=sys.stderr)
        sys.exit(2)

    # If paragraphs manifest is missing/empty (e.g. legacy 6-key sidecar), build it from targets
    updated = 0
    if not old_paras and paras:
        built = []
        for pid, pinfo in paras.items():
            built.append({
                "id": pid,
                "kind": pinfo.get("kind"),
                "section": pinfo.get("section"),
                "ordinal": pinfo.get("ordinal"),
                "domId": pinfo.get("domId"),
                "fp": pinfo.get("fp") or "",
                "hash": pinfo.get("hash"),
            })
        sc["paragraphs"] = built
        old_paras = built
        updated = len(built)
    else:
        for row in old_paras:
            pid = row.get("id")
            if pid and pid in paras:
                pinfo = paras[pid]
                if pinfo.get("fp") and row.get("fp") != pinfo["fp"]:
                    row["fp"] = pinfo["fp"]
                    updated += 1
                if pinfo.get("hash") and row.get("hash") != pinfo["hash"]:
                    row["hash"] = pinfo["hash"]
                    updated += 1

    assert json.dumps(sc.get("segments", []), sort_keys=True) == orig_segs, "Invariant violated: segments mutated!"
    print(f"rebuild_paragraphs {slug}: {len(old_paras)} rows checked, {updated} field(s) refreshed (segments untouched)")
    if args.apply and updated > 0:
        with open(sc_path, "w", encoding="utf-8") as f:
            json.dump(sc, f, indent=2)
        print(f"Wrote {sc_path}")


if __name__ == "__main__":
    main()
