#!/usr/bin/env python3
"""audit_dashboard_report.py: mechanical checker for dashboard-build-test reports.

Checks a verification report (.json or .md) against:
  - DASH-1: Zero em dashes in reader-facing text.
  - DASH-2: Only 3 verification states ('verified', 'failed', 'untested').
  - DASH-3: Every 'verified' surface cites rendered evidence (never grep/source only).
  - DASH-4: Every fix claimed 'done' names central_fix, production_readback, and standing_guard.

Usage:
  python3 skills/dashboard-build-test/tools/audit_dashboard_report.py report.json
  python3 skills/dashboard-build-test/tools/audit_dashboard_report.py report.md
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

VALID_STATES = {"verified", "failed", "untested"}
WEASEL_RE = re.compile(
    r"\b(looks good|mostly works|likely fixed|partially verified|passes via grep|should work)\b",
    re.I,
)
GREP_ONLY_RE = re.compile(r"\b(grep|source only|css source|unrendered|static check only)\b", re.I)
RENDERED_HINT_RE = re.compile(
    r"\b(render|screenshot|browser|viewport|1280|390|live|dom|readback|click|reload|loaded)\b",
    re.I,
)


def audit_json(data: object) -> list[str]:
    errs: list[str] = []
    if not isinstance(data, dict):
        return ["DASH-0: JSON report must be an object."]
    raw = json.dumps(data, ensure_ascii=False)
    if "\u2014" in raw:
        errs.append("DASH-1: em dash found in report; replace with comma, colon, or parentheses.")

    if not str(data.get("user_job", "")).strip():
        errs.append("DASH-0: missing one-sentence 'user_job'.")

    surfaces = data.get("surfaces")
    if not isinstance(surfaces, list) or not surfaces:
        errs.append("DASH-2: 'surfaces' must be a non-empty list.")
    else:
        for i, s in enumerate(surfaces, 1):
            if not isinstance(s, dict):
                errs.append(f"DASH-2: surface #{i} must be an object.")
                continue
            name = str(s.get("name", f"#{i}"))
            state = str(s.get("state", "")).strip().lower()
            ev = str(s.get("evidence", "")).strip()
            if state not in VALID_STATES:
                errs.append(
                    f"DASH-2: surface '{name}' has invalid state '{state}' (use verified, failed, or untested)."
                )
            if not ev:
                errs.append(f"DASH-3: surface '{name}' needs non-empty 'evidence'.")
            elif state == "verified":
                if GREP_ONLY_RE.search(ev) or not RENDERED_HINT_RE.search(ev):
                    errs.append(
                        f"DASH-3: surface '{name}' marked verified without rendered proof ('{ev}')."
                    )

    for i, fx in enumerate(data.get("fixes", []) or [], 1):
        if not isinstance(fx, dict):
            errs.append(f"DASH-4: fix #{i} must be an object.")
            continue
        status = str(fx.get("status", "")).strip().lower()
        if status == "done":
            for part in ("central_fix", "production_readback", "standing_guard"):
                if not str(fx.get(part, "")).strip():
                    errs.append(
                        f"DASH-4: fix #{i} marked done is missing '{part}'; report as 'not done' instead."
                    )
    return errs


def audit_markdown(text: str) -> list[str]:
    errs: list[str] = []
    if "\u2014" in text:
        errs.append("DASH-1: em dash found in report; replace with comma, colon, or parentheses.")
    m = WEASEL_RE.search(text)
    if m:
        errs.append(f"DASH-2: vague status phrase '{m.group(0)}' found; use verified, failed, or untested.")
    if not re.search(r"\b(verified|failed|untested)\b", text, re.I):
        errs.append("DASH-2: report must label surfaces with verified, failed, or untested.")
    for line in text.splitlines():
        if re.search(r"\bverified\b", line, re.I) and GREP_ONLY_RE.search(line):
            errs.append(f"DASH-3: line marks verified from grep/source only: '{line.strip()[:90]}'")
    if re.search(r"\bfix\b.*\bdone\b", text, re.I):
        low = text.lower()
        for label, pat in (
            ("central fix", r"central"),
            ("production readback", r"readback|live"),
            ("standing guard", r"guard|watchdog|validator"),
        ):
            if not re.search(pat, low):
                errs.append(f"DASH-4: report claims a fix is done without naming its {label}.")
    return errs


def audit_file(path: Path) -> list[str]:
    if not path.is_file():
        return [f"DASH-0: file not found: {path}"]
    text = path.read_text(encoding="utf-8")
    if path.suffix.lower() == ".json":
        try:
            data = json.loads(text)
        except ValueError as exc:
            return [f"DASH-0: invalid JSON ({exc})."]
        return audit_json(data)
    return audit_markdown(text)


REPORT_TEMPLATE = {
    "user_job": "One-sentence description of the user decision this dashboard serves.",
    "surfaces": [
        {"name": "Desktop main view", "state": "verified", "evidence": "1280px live reload screenshot verified."},
        {"name": "Mobile main view", "state": "verified", "evidence": "390px live reload screenshot verified."},
    ],
    "fixes": [
        {
            "name": "Example central fix",
            "status": "done",
            "central_fix": "Fixed in central data/render layer",
            "production_readback": "Confirmed on live reloaded page",
            "standing_guard": "Added automated regression check",
        }
    ],
}


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="Audit dashboard-build-test verification report (.json or .md).")
    ap.add_argument("report", nargs="?", help="Path to verification report (.json or .md)")
    ap.add_argument("--template", action="store_true", help="Print a ready-to-fill valid report.json template")
    args = ap.parse_args(argv)
    if args.template:
        print(json.dumps(REPORT_TEMPLATE, indent=2))
        return 0
    if not args.report:
        ap.error("Pass a report path or --template.")
    errs = audit_file(Path(args.report))
    if errs:
        print(f"FAIL ({len(errs)} error(s)):")
        for e in errs:
            print(f"  - {e}")
        return 1
    print("PASS: dashboard verification report passed DASH-1..DASH-4.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
