#!/usr/bin/env python3
"""Generic, scalable one-command site verification gate for all skills, themes, catalog, resume, and tests.

Automatically scales as new adaptive SVGs, tutorials, and skill unit tests are added —
no hardcoded single-tutorial slugs required.

Usage:
  python3 skills/tutorial-studio/tools/verify_site_all.py
  python3 skills/tutorial-studio/tools/verify_site_all.py --resume cv.html --catalog tutorial.html --catalog-json tutorials.json
"""
from __future__ import annotations

import argparse
import subprocess
import sys
from pathlib import Path

DEFAULT_REPO_ROOT = Path(__file__).resolve().parents[3]


def build_checks(resume: str, catalog: str, catalog_json: str) -> list[tuple[str, list[str]]]:
    return [
        ("skills-lint", [sys.executable, "skills/tutorial-studio/tools/audit_skills.py"]),
        ("repo-hygiene", [sys.executable, "skills/github-hygiene/tools/audit_hygiene.py"]),
        ("dark-mode-chrome", [sys.executable, "skills/tutorial-studio/tools/audit_dark_mode.py"]),
        ("catalog-gallery", [sys.executable, "skills/catalog-motion-design/tools/audit_catalog.py", "--html", catalog, "--catalog", catalog_json]),
        ("resume-public-privacy", [sys.executable, "skills/interactive-resume/tools/audit_resume.py", "--html", resume, "--public-site", "--static-only"]),
        ("resume-real-waveforms", [sys.executable, "skills/interactive-resume/tools/gen_waveform.py", "--check", resume]),
        ("adaptive-dark-svgs", [sys.executable, "skills/tutorial-studio/tools/migrate_svg_dark.py", "--check-adaptive-only"]),
        ("manifest-secs-sync", [sys.executable, "skills/tutorial-studio/tools/sync_manifest.py", "--check"]),
        ("sidecar-speaker-sync", [sys.executable, "skills/tutorial-studio/tools/sync_sidecar_speakers.py", "--check"]),
        ("studio-unit-tests", [sys.executable, "-W", "ignore::ResourceWarning", "-m", "unittest", "discover", "-s", "skills/tutorial-studio/tests"]),
        ("video-tool-tests", [sys.executable, "-W", "ignore::ResourceWarning", "-m", "unittest", "discover", "-s", "skills/making-videos-that-hold-together/tests"]),
        ("skill-guard-tests", [sys.executable, "skills/skill-authoring-and-testing/tools/skill_guard.py", "selfcheck"]),
    ]


def main() -> int:
    ap = argparse.ArgumentParser(description="Run all generic site-wide skill, theme, catalog, resume, and test gates.")
    ap.add_argument("--repo", default=str(DEFAULT_REPO_ROOT), help="Repository root directory")
    ap.add_argument("--resume", default="cv.html", help="Public resume HTML path (relative to --repo)")
    ap.add_argument("--catalog", default="tutorial.html", help="Catalog HTML path (relative to --repo)")
    ap.add_argument("--catalog-json", default="tutorials.json", help="Catalog JSON path (relative to --repo)")
    args = ap.parse_args()

    repo_root = Path(args.repo).resolve()
    checks = build_checks(args.resume, args.catalog, args.catalog_json)
    failed = 0
    for name, cmd in checks:
        res = subprocess.run(cmd, cwd=repo_root, capture_output=True, text=True)
        status = "PASS" if res.returncode == 0 else "FAIL"
        print(f"[{status}] {name}")
        if res.returncode != 0:
            failed += 1
            if res.stdout.strip():
                print(res.stdout.strip())
            if res.stderr.strip():
                print(res.stderr.strip())
    print(f"\nSummary: {len(checks) - failed}/{len(checks)} checks passed.")
    return 1 if failed else 0


if __name__ == "__main__":
    raise SystemExit(main())
