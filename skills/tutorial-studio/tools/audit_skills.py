#!/usr/bin/env python3
"""Audit every skill in skills/ (excluding archive/) for Antigravity/Anthropic SKILL.md standard compliance.

Checks:
  - SK-1: SKILL.md has valid YAML frontmatter with `name` (matching folder name) and non-empty `description`
  - SK-2: Zero personal-name / chat-history phrasing ("Ramin", "his words", "he said", "he asked", etc.)
  - SK-3: Zero incident IDs (F-1234) in active skill files
  - SK-4: Zero dead Meta/Muse/other-machine paths (/opt/muse, muse.connector_search, ~/workspace)
  - SK-5: Zero leftover .write-lock files

Usage:
  python3 audit_skills.py [--skills-dir <dir>]
"""
import argparse
import glob
import os
import re
import sys

PERSONAL_RE = re.compile(
    r"\b(Ramin(?:'s)?|his words|he said|he wants|he asked|he set|his feedback|his voice|he explicitly|he loves)\b",
    re.I,
)
FID_RE = re.compile(r"\bF-\d+\b")
DEAD_ENV_RE = re.compile(r"(/opt/muse|/opt/hatch|~/workspace|muse\.(connector_search|skill_search|read))")


def check_frontmatter(sk_path: str, folder_name: str):
    errs = []
    txt = open(sk_path, encoding="utf-8").read()
    m = re.match(r"^---\s*\n(.*?)\n---\s*\n", txt, re.S)
    if not m:
        return [f"SK-1 {folder_name}/SKILL.md: missing YAML frontmatter (name, description)."]
    fm = m.group(1)
    nm = re.search(r"^name:\s*(.+)$", fm, re.M)
    dm = re.search(r"^description:\s*(.+)$", fm, re.M)
    if not nm or nm.group(1).strip().strip("'\"") != folder_name:
        got = nm.group(1).strip() if nm else "(missing)"
        errs.append(f"SK-1 {folder_name}/SKILL.md: frontmatter name '{got}' must match folder '{folder_name}'.")
    if not dm or len(dm.group(1).strip().strip("'\"")) < 15:
        errs.append(f"SK-1 {folder_name}/SKILL.md: frontmatter description missing or too short.")
    return errs


def main():
    ap = argparse.ArgumentParser(description="Audit all skills in skills/ for standard compliance.")
    ap.add_argument("--skills-dir", default=os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))
    args = ap.parse_args()

    sdir = os.path.abspath(args.skills_dir)
    total_skills = 0
    errors = []

    for d in sorted(os.listdir(sdir)):
        dp = os.path.join(sdir, d)
        if not os.path.isdir(dp):
            continue
        sk = os.path.join(dp, "SKILL.md")
        if not os.path.isfile(sk):
            continue
        total_skills += 1
        errors.extend(check_frontmatter(sk, d))

        if os.path.exists(os.path.join(dp, ".write-lock")):
            errors.append(f"SK-5 {d}: leftover .write-lock file.")

        for md in sorted(glob.glob(os.path.join(dp, "**/*.md"), recursive=True)):
            if "/archive/" in md:
                continue
            rel = os.path.relpath(md, sdir)
            txt = open(md, encoding="utf-8").read()
            pm = PERSONAL_RE.findall(txt)
            if pm:
                errors.append(f"SK-2 {rel}: contains personal/chat phrasing ({len(pm)}x, e.g. {pm[:3]}).")
            fm = FID_RE.findall(txt)
            if fm:
                errors.append(f"SK-3 {rel}: contains {len(fm)} incident ID(s) (e.g. {fm[:3]}).")
            dm = DEAD_ENV_RE.findall(txt)
            if dm:
                errors.append(f"SK-4 {rel}: contains {len(dm)} dead environment ref(s) (/opt/muse, ~/workspace, muse.*).")

    print(f"audit_skills: {total_skills} skills checked, {len(errors)} errors")
    for e in errors[:60]:
        print(f"  ERROR: {e}")
    if len(errors) > 60:
        print(f"  ... ({len(errors) - 60} more)")
    sys.exit(1 if errors else 0)


if __name__ == "__main__":
    main()
