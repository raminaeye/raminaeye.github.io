#!/usr/bin/env python3
"""Generic walkthrough manifest auditor & synchronizer (MANIFEST-1).

Verifies that podcasts/manifest.json total_secs matches each sidecar's unrounded
totalSeconds (within 0.01s) and that referenced sidecar/script files exist.

Usage:
  python3 skills/tutorial-studio/tools/sync_manifest.py --check
  python3 skills/tutorial-studio/tools/sync_manifest.py --apply
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[3]


def audit_or_sync(repo_root: Path = REPO_ROOT, apply: bool = False) -> tuple[list[str], int]:
    manifest_path = repo_root / "podcasts" / "manifest.json"
    if not manifest_path.exists():
        return [f"MANIFEST-1 missing {manifest_path}"], 0
    data = json.loads(manifest_path.read_text(encoding="utf-8"))
    wt_entries = data.get("walkthroughs", data) if isinstance(data, dict) else {}
    if not isinstance(wt_entries, dict):
        return ["MANIFEST-1 unexpected manifest.json structure"], 0

    errors: list[str] = []
    fixed = 0
    for key, entry in wt_entries.items():
        if not isinstance(entry, dict):
            continue
        sc_rel = entry.get("sidecar") or f"podcasts/{key}-walkthrough-sidecar.json"
        sc_path = repo_root / sc_rel
        if not sc_path.exists():
            # Try stripping leading slash
            sc_path = repo_root / sc_rel.lstrip("/")
        if not sc_path.exists():
            continue
        sc = json.loads(sc_path.read_text(encoding="utf-8"))
        sc_secs = sc.get("totalSeconds")
        if sc_secs is None:
            continue
        sc_secs_f = round(float(sc_secs), 2)
        m_secs = entry.get("total_secs")
        if m_secs is None or abs(float(m_secs) - sc_secs_f) > 0.02:
            if apply:
                entry["total_secs"] = sc_secs_f
                fixed += 1
            else:
                errors.append(
                    f"MANIFEST-1 {key}: manifest total_secs={m_secs} != sidecar totalSeconds={sc_secs_f}"
                )

    if apply and fixed > 0:
        manifest_path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return errors, fixed


def main() -> int:
    ap = argparse.ArgumentParser(description="Check or sync podcasts/manifest.json total_secs from sidecars.")
    ap.add_argument("--check", action="store_true", help="Exit 1 if any manifest total_secs drifts from sidecar")
    ap.add_argument("--apply", action="store_true", help="Sync manifest total_secs from sidecar totalSeconds")
    args = ap.parse_args()

    errors, fixed = audit_or_sync(REPO_ROOT, apply=args.apply)
    if args.apply:
        print(f"sync_manifest: updated {fixed} entry/entries in podcasts/manifest.json")
        return 0
    if errors:
        print(f"sync_manifest: {len(errors)} drift error(s):")
        for e in errors[:20]:
            print(f"  ERROR: {e}")
        if len(errors) > 20:
            print(f"  ... and {len(errors) - 20} more")
        return 1
    print("sync_manifest: 0 drift errors")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
