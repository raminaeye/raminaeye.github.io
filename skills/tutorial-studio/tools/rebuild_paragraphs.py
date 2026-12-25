#!/usr/bin/env python3
"""Sanctioned paragraphs-only sidecar manifest rebuilder.

Recomputes sidecar['paragraphs'] (unit id, fp, hash) against the current modular HTML,
adds rows for newly added figures, split code blocks, and paragraphs, and protects
segment-referenced legacy rows if positional IDs shifted — while leaving
sidecar['segments'] and all measured timestamps 100% byte-identical.

Usage:
  python3 rebuild_paragraphs.py <slug> [--repo <dir>] [--apply] [--allow-shift]
"""
import argparse
import json
import os
import re
import sys
from typing import Dict, List, Tuple

TOOLS_DIR = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, TOOLS_DIR)
from serve_and_check import run_wtcheck


def _tokens(text: str) -> set:
    return set(re.findall(r"[a-z0-9]+", (text or "").lower()))


def _is_positional_shift(row: dict, pinfo: dict) -> bool:
    """Detect when a positional paragraph ID now points to a different element."""
    old_kind = row.get("kind")
    new_kind = pinfo.get("kind")
    if old_kind and new_kind and old_kind != new_kind:
        return True
    old_dom = row.get("domId")
    new_dom = pinfo.get("domId")
    if old_dom and new_dom and old_dom != new_dom:
        return True
    if old_dom and new_dom and old_dom == new_dom and (not old_kind or not new_kind or old_kind == new_kind):
        return False
    old_fp = (row.get("fp") or "").strip()
    new_fp = (pinfo.get("fp") or "").strip()
    if old_fp and new_fp and old_fp != new_fp and row.get("hash") != pinfo.get("hash"):
        ot, nt = _tokens(old_fp), _tokens(new_fp)
        if len(ot) >= 4 and len(nt) >= 4:
            overlap = len(ot & nt) / float(min(len(ot), len(nt)))
            if overlap < 0.25:
                return True
    return False


def _row_from_target(pid: str, pinfo: dict) -> dict:
    return {
        "id": pid,
        "kind": pinfo.get("kind"),
        "section": pinfo.get("section"),
        "ordinal": pinfo.get("ordinal"),
        "domId": pinfo.get("domId"),
        "fp": pinfo.get("fp") or "",
        "hash": pinfo.get("hash"),
    }


def reconcile_paragraphs(sc: dict, paras: Dict[str, dict], allow_shift: bool = False) -> Tuple[int, int, List[str]]:
    """Update existing rows, append missing rows, and protect shifted segment-referenced rows.

    Returns (updated_fields, added_rows, shift_collisions).
    Never mutates sc['segments'].
    """
    old_paras = sc.get("paragraphs") or []
    updated = 0
    added = 0
    collisions: List[str] = []

    if not old_paras and paras:
        built = [_row_from_target(pid, pinfo) for pid, pinfo in paras.items()]
        sc["paragraphs"] = built
        return len(built), len(built), []

    referenced_ids = {
        s.get("paragraphId")
        for s in (sc.get("segments") or [])
        if isinstance(s, dict) and s.get("paragraphId")
    }
    existing_ids = set()

    for row in old_paras:
        pid = row.get("id")
        if not pid:
            continue
        existing_ids.add(pid)
        if pid not in paras:
            continue
        pinfo = paras[pid]
        if pid in referenced_ids and not allow_shift and _is_positional_shift(row, pinfo):
            collisions.append(
                f"{pid}: legacy segment-referenced row (kind={row.get('kind')}, domId={row.get('domId')}, "
                f"fp={str(row.get('fp') or '')[:32]!r}) collides with shifted target "
                f"(kind={pinfo.get('kind')}, domId={pinfo.get('domId')}, fp={str(pinfo.get('fp') or '')[:32]!r}); "
                f"preserved legacy row."
            )
            continue
        if pinfo.get("fp") and row.get("fp") != pinfo["fp"]:
            row["fp"] = pinfo["fp"]
            updated += 1
        if pinfo.get("hash") and row.get("hash") != pinfo["hash"]:
            row["hash"] = pinfo["hash"]
            updated += 1
        for k in ("domId", "kind", "section", "ordinal"):
            if pinfo.get(k) is not None and row.get(k) != pinfo.get(k):
                row[k] = pinfo[k]
                updated += 1

    # Append rows for newly added figures, split code blocks, and lead-in paragraphs
    for pid, pinfo in paras.items():
        if pid not in existing_ids:
            old_paras.append(_row_from_target(pid, pinfo))
            existing_ids.add(pid)
            added += 1
            updated += 1

    sc["paragraphs"] = old_paras
    return updated, added, collisions


def main():
    ap = argparse.ArgumentParser(description="Rebuild sidecar paragraphs manifest without touching segments.")
    ap.add_argument("slug", help="Tutorial slug (e.g. agents-intro)")
    ap.add_argument("--repo", default=os.getcwd(), help="Repo root")
    ap.add_argument("--apply", action="store_true", help="Write updated paragraphs manifest to sidecar")
    ap.add_argument("--allow-shift", action="store_true", help="Allow overwriting segment-referenced rows on positional shift")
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

    if paras and not any((v.get("fp") or v.get("hash")) for v in paras.values()):
        print("ERROR: wtcheck=targets did not emit fp/hash fields — update walkthrough-player.js first.", file=sys.stderr)
        sys.exit(2)

    updated, added, collisions = reconcile_paragraphs(sc, paras, allow_shift=args.allow_shift)
    assert json.dumps(sc.get("segments", []), sort_keys=True) == orig_segs, "Invariant violated: segments mutated!"

    print(
        f"rebuild_paragraphs {slug}: {len(sc.get('paragraphs', []))} rows total, "
        f"{updated} update(s), {added} added, {len(collisions)} shift collision(s) (segments untouched)"
    )
    for col in collisions:
        print(f"  COLLISION: {col}", file=sys.stderr)
    if collisions and not args.allow_shift:
        print("ERROR: Positional ID shift collision(s) detected on segment-referenced rows; refusing to overwrite.", file=sys.stderr)
        sys.exit(1)
    if args.apply and updated > 0:
        with open(sc_path, "w", encoding="utf-8") as f:
            json.dump(sc, f, indent=2)
        print(f"Wrote {sc_path}")


if __name__ == "__main__":
    main()
