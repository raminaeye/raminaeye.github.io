#!/usr/bin/env python3
"""sync_local_skills.py: 1-command canonical skills/ sync and drift checker.

Prevents local VM skill copies from drifting behind GitHub main (e.g. missing
files or stale local copies). Backs up any differing destination files before
overwriting so local work is never lost silently.

Usage:
  python3 skills/skill-authoring-and-testing/tools/sync_local_skills.py --dest ~/workspace/custom-skills --check
  python3 skills/skill-authoring-and-testing/tools/sync_local_skills.py --dest ~/workspace/custom-skills --apply
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import shutil
import time
from pathlib import Path

DEFAULT_SRC = Path(__file__).resolve().parents[2]
SKIP_PARTS = {"__pycache__", ".pytest_cache", ".git"}
SKIP_SUFFIXES = (".pyc", ".pyo", ".DS_Store")
SECRET_RE = re.compile(
    r"(?:ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|sk-[A-Za-z0-9\-_]{20,}|AIza[0-9A-Za-z\-_]{30,}|AKIA[0-9A-Z]{16}|xox[baprs]-[A-Za-z0-9\-]{10,}|hf_[A-Za-z0-9]{20,}|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----)"
)


def scan_secrets(root: Path) -> list[str]:
    hits: list[str] = []
    for rel, path in _iter_files(root).items():
        try:
            text = path.read_text(encoding="utf-8", errors="ignore")
        except OSError:
            continue
        if SECRET_RE.search(text):
            hits.append(rel)
    return hits


def _iter_files(root: Path) -> dict[str, Path]:
    out: dict[str, Path] = {}
    if not root.is_dir():
        return out
    for p in sorted(root.rglob("*")):
        if not p.is_file():
            continue
        rel_parts = p.relative_to(root).parts
        if any(part in SKIP_PARTS or part.startswith(".") for part in rel_parts):
            continue
        if p.name.endswith(SKIP_SUFFIXES):
            continue
        out[p.relative_to(root).as_posix()] = p
    return out


def _sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def diff_trees(src: Path, dest: Path) -> dict[str, list[str]]:
    src_map = _iter_files(src)
    dest_map = _iter_files(dest)
    identical: list[str] = []
    differing: list[str] = []
    missing: list[str] = []
    for rel, sp in src_map.items():
        dp = dest_map.get(rel)
        if dp is None:
            missing.append(rel)
        elif _sha256(sp) == _sha256(dp):
            identical.append(rel)
        else:
            differing.append(rel)
    extra = sorted(set(dest_map) - set(src_map))
    return {
        "identical": identical,
        "differing": differing,
        "missing": missing,
        "extra": extra,
    }


def apply_sync(src: Path, dest: Path, backup_root: Path, prune_extra: bool = False) -> Path | None:
    report = diff_trees(src, dest)
    backup_dir: Path | None = None
    to_backup = list(report["differing"]) + (list(report["extra"]) if prune_extra else [])
    if to_backup:
        ts = time.strftime("%Y%m%d-%H%M%S")
        backup_dir = backup_root / f"skills-backup-{ts}"
        for rel in to_backup:
            bp = backup_dir / rel
            bp.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(dest / rel, bp)
    for rel in report["missing"] + report["differing"]:
        target = dest / rel
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(src / rel, target)
    if prune_extra:
        for rel in report["extra"]:
            (dest / rel).unlink(missing_ok=True)
    return backup_dir


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="Check or sync a local skills copy from canonical repo skills/.")
    ap.add_argument("--src", default=str(DEFAULT_SRC), help="Canonical repo skills/ directory")
    ap.add_argument("--dest", required=True, help="Local destination skills directory to check or sync")
    ap.add_argument("--check", action="store_true", help="Report drift and exit 1 if differing or missing > 0")
    ap.add_argument("--apply", action="store_true", help="Backup differing files and sync canonical skills/ -> dest")
    ap.add_argument("--prune-extra", action="store_true", help="With --apply, back up and remove extra stale files in dest not present in canonical src")
    ap.add_argument(
        "--backup-dir",
        default=str(Path.home() / ".cache" / "skill-sync-backup"),
        help="Directory for backups of overwritten destination files",
    )
    args = ap.parse_args(argv)
    if not args.check and not args.apply:
        ap.error("Pass --check or --apply")

    src = Path(args.src).expanduser().resolve()
    dest = Path(args.dest).expanduser().resolve()
    if not src.is_dir():
        print(f"FAIL: canonical source skills/ not found: {src}")
        return 1
    if src == dest:
        print(f"PASS: --src and --dest both point to canonical {src} (0 drift).")
        return 0

    src_secrets = scan_secrets(src)
    dest_secrets = scan_secrets(dest) if dest.is_dir() else []
    if src_secrets or dest_secrets:
        print(f"FAIL: secret pattern found (src={src_secrets}, dest={dest_secrets})")
        return 1

    if args.apply:
        bdir = apply_sync(src, dest, Path(args.backup_dir).expanduser().resolve(), prune_extra=args.prune_extra)
        if bdir:
            print(f"Backed up overwritten/pruned local files to: {bdir}")

    rep = diff_trees(src, dest)
    summary = {k: len(v) for k, v in rep.items()}
    print("sync_local_skills:", json.dumps(summary))
    if rep["differing"]:
        print("  differing (sample):", rep["differing"][:10])
    if rep["missing"]:
        print("  missing (sample):", rep["missing"][:10])
    if rep["extra"]:
        print("  extra (sample):", rep["extra"][:10])
    if rep["differing"] or rep["missing"]:
        print(f"FAIL: local skills drifted. Run: python3 skills/skill-authoring-and-testing/tools/sync_local_skills.py --dest {dest} --apply")
        return 1
    if rep["extra"]:
        print(f"PASS (with {len(rep['extra'])} extra local-only file(s) remaining; pass --prune-extra to back up and remove them).")
    else:
        print("PASS: local skills match canonical repo skills/ 100% (0 differing, 0 missing, 0 extra).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
