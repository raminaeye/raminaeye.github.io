#!/usr/bin/env python3
"""Generic repository hygiene & secret-guard validator (github-hygiene).

Checks:
  HYG-1: Zero forbidden tracked files (*.enc.json, *.pyc, __pycache__, .DS_Store).
  HYG-2: .gitignore protects *.enc.json, __pycache__/, and *.pyc.
  HYG-3: Zero high-confidence leaked API tokens/keys in tracked skills/ and feedback/ files.
  HYG-4: Zero leftover conflict markers in tracked text files.

Usage:
  python3 skills/github-hygiene/tools/audit_hygiene.py [--repo .]
"""
from __future__ import annotations

import argparse
import re
import subprocess
import sys
from pathlib import Path

FORBIDDEN_PATH_RE = re.compile(r"(?:\.enc\.json$|\.pyc$|__pycache__/|\.DS_Store$)", re.I)
CONFLICT_START = "<<<<<<<"
CONFLICT_MID = "======="
CONFLICT_END = ">>>>>>>"
SECRET_PATTERNS = [
    (re.compile(r"\bsk-(?:proj-|ant-)?[A-Za-z0-9_-]{24,}\b"), "API sk- secret token"),
    (re.compile(r"\b(?:ghp_[A-Za-z0-9]{24,}|github_pat_[A-Za-z0-9_]{24,})\b"), "GitHub personal access token"),
    (re.compile(r"\bAKIA[0-9A-Z]{16}\b"), "AWS access key ID"),
    (re.compile(r"\bAIza[0-9A-Za-z_-]{35}\b"), "Google API key"),
    (re.compile(r"-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----"), "Private key block"),
]


def audit_repo_hygiene(repo_root: Path) -> list[str]:
    errors: list[str] = []

    # HYG-1: Tracked forbidden files
    proc = subprocess.run(
        ["git", "ls-files"],
        cwd=str(repo_root),
        capture_output=True,
        text=True,
    )
    if proc.returncode == 0:
        tracked = [ln.strip() for ln in proc.stdout.splitlines() if ln.strip()]
        for p in tracked:
            if FORBIDDEN_PATH_RE.search(p):
                errors.append(f"HYG-1 forbidden tracked file in git: {p}")

        # HYG-3: Secret scan across tracked skills/, feedback/, .github/, and repo-root files
        for p in tracked:
            if not (p.startswith(("skills/", "feedback/", ".github/")) or "/" not in p):
                continue
            fp = repo_root / p
            if not fp.is_file() or fp.suffix.lower() in (".png", ".jpg", ".jpeg", ".webp", ".pdf", ".wav", ".mp3"):
                continue
            txt = fp.read_text(encoding="utf-8", errors="ignore")
            for rx, label in SECRET_PATTERNS:
                if rx.search(txt):
                    errors.append(f"HYG-3 possible {label} in {p}")

        # HYG-4: Leftover conflict markers in every tracked text file
        for p in tracked:
            fp = repo_root / p
            if not fp.is_file() or fp.suffix.lower() in (".png", ".jpg", ".jpeg", ".webp", ".pdf", ".wav", ".mp3", ".gif"):
                continue
            for n, ln in enumerate(fp.read_text(encoding="utf-8", errors="ignore").splitlines(), start=1):
                if ln.startswith(CONFLICT_START) or ln == CONFLICT_MID or ln.startswith(CONFLICT_END):
                    errors.append(f"HYG-4 leftover conflict marker in {p}:{n}")
                    break
    else:
        errors.append(f"HYG-0 git ls-files failed: {proc.stderr.strip()}")

    # HYG-2: .gitignore guards (active non-comment lines only)
    gi = repo_root / ".gitignore"
    if gi.is_file():
        active_lines = [
            ln.strip()
            for ln in gi.read_text(encoding="utf-8", errors="ignore").splitlines()
            if ln.strip() and not ln.strip().startswith("#")
        ]
        for tok in ("*.enc.json", "__pycache__", "*.pyc"):
            if not any(tok in ln for ln in active_lines):
                errors.append(f"HYG-2 .gitignore missing active rule for '{tok}'")
    else:
        errors.append("HYG-2 missing .gitignore at repo root")

    return errors


def main() -> int:
    ap = argparse.ArgumentParser(description="Validate repo hygiene, .gitignore guards, and secret safety.")
    ap.add_argument("--repo", default=".", help="Repository root directory")
    args = ap.parse_args()
    repo = Path(args.repo).resolve()
    errors = audit_repo_hygiene(repo)
    if errors:
        print(f"audit_hygiene ({repo}): {len(errors)} error(s)")
        for e in errors:
            print(f"  ERROR: {e}")
        return 1
    print("audit_hygiene: 0 errors")
    return 0


if __name__ == "__main__":
    sys.exit(main())
