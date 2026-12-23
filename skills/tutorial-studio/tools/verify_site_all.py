#!/usr/bin/env python3
"""One-command site-wide verification gate for all skills, themes, catalog, resume, and tests.

Designed so any agent (including smaller/cheaper models) can run ONE command before
committing or pushing and get a deterministic PASS/FAIL verdict across every contract.

Usage:
  python3 skills/tutorial-studio/tools/verify_site_all.py
"""
from __future__ import annotations

import subprocess
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[3]

CHECKS: list[tuple[str, list[str]]] = [
    ("skills-lint", [sys.executable, "skills/tutorial-studio/tools/audit_skills.py"]),
    ("dark-mode-chrome", [sys.executable, "skills/tutorial-studio/tools/audit_dark_mode.py"]),
    ("catalog-gallery", [sys.executable, "skills/catalog-motion-design/tools/audit_catalog.py", "--html", "tutorial.html", "--catalog", "tutorials.json"]),
    ("resume-public-privacy", [sys.executable, "skills/interactive-resume/tools/audit_resume.py", "--html", "cv.html", "--public-site", "--static-only"]),
    ("resume-real-waveforms", [sys.executable, "skills/interactive-resume/tools/gen_waveform.py", "--check", "cv.html"]),
    ("moco-dark-native-svgs", [sys.executable, "skills/tutorial-studio/tools/migrate_svg_dark.py", "moco", "--check"]),
    ("manifest-secs-sync", [sys.executable, "skills/tutorial-studio/tools/sync_manifest.py", "--check"]),
    ("studio-unit-tests", [sys.executable, "-W", "ignore::ResourceWarning", "-m", "unittest", "discover", "-s", "skills/tutorial-studio/tests"]),
]


def main() -> int:
    failed = 0
    for name, cmd in CHECKS:
        res = subprocess.run(cmd, cwd=REPO_ROOT, capture_output=True, text=True)
        status = "PASS" if res.returncode == 0 else "FAIL"
        print(f"[{status}] {name}")
        if res.returncode != 0:
            failed += 1
            if res.stdout.strip():
                print(res.stdout.strip())
            if res.stderr.strip():
                print(res.stderr.strip())
    print(f"\nSummary: {len(CHECKS) - failed}/{len(CHECKS)} checks passed.")
    return 1 if failed else 0


if __name__ == "__main__":
    raise SystemExit(main())
