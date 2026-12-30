#!/usr/bin/env python3
"""check_wrap_and_load.py: mechanical checker for daily-wrap-and-limits rules.

Checks:
  1. Weekly token wrap trigger (>= 98% => STOP new work, hygiene only).
  2. Real VM pressure gates (load >= 10, CPU > 90% 5m, PSI some >= 5 / full >= 1,
     active swap, stale Chrome, or non-daemon RSS > 2 GB; never MemAvailable alone).
  3. 6-part wrap audit record JSON and Memory/Storage/Cache report separation.

Usage:
  python3 skills/daily-wrap-and-limits/tools/check_wrap_and_load.py --tokens 95
  python3 skills/daily-wrap-and-limits/tools/check_wrap_and_load.py --load 3.2 --cpu-5m 45 --mem-avail-gb 0.6
  python3 skills/daily-wrap-and-limits/tools/check_wrap_and_load.py --wrap-record wrap.json
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

REQUIRED_WRAP_KEYS = (
    "timestamp_et",
    "trigger",
    "token_pct",
    "sessions_wrapped",
    "pushed_commits",
    "remaining_tasks",
    "dirty_worktrees",
    "wake_jobs_disabled",
)
VALID_TRIGGERS = {"98pct_token_limit", "3am_et_hygiene", "manual_wrap"}
BANNED_MIXED_KEYS = {"memory_and_storage", "ram_disk", "disk_or_ram", "mem_storage"}


def check_tokens(pct: float) -> list[str]:
    if pct < 0 or pct > 100:
        return [f"WRAP-1: token_pct {pct} must be between 0 and 100."]
    if pct >= 98.0:
        return [
            f"WRAP-1: weekly token usage is {pct:.1f}% (>= 98% trigger). "
            "STOP new work, disable wake-up jobs, and run GitHub hygiene only."
        ]
    return []


def check_load(
    load: float,
    cpu_5m: float,
    psi_some: float = 0.0,
    psi_full: float = 0.0,
    swap_active: bool = False,
    stale_chrome: bool = False,
    max_rss_gb: float = 0.0,
    mem_avail_gb: float | None = None,
) -> tuple[list[str], list[str]]:
    holds: list[str] = []
    notes: list[str] = []
    if load >= 10.0:
        holds.append(f"LOAD-1: load average {load:.2f} >= 10.0 (hold heavy starts and broadcasts).")
    if cpu_5m > 90.0:
        holds.append(f"LOAD-2: sustained 5m CPU {cpu_5m:.1f}% > 90% (main pauses 1 session at a time).")
    if psi_some >= 5.0:
        holds.append(f"LOAD-3: PSI some avg10 {psi_some:.2f} >= 5.0 (real memory/IO pressure).")
    if psi_full >= 1.0:
        holds.append(f"LOAD-4: PSI full avg10 {psi_full:.2f} >= 1.0 (real stall pressure).")
    if swap_active:
        holds.append("LOAD-5: active or growing swap detected (hold heavy starts).")
    if stale_chrome:
        holds.append("LOAD-6: stale headless Chrome process detected (close before starting).")
    if max_rss_gb > 2.0:
        holds.append(f"LOAD-7: non-daemon RSS {max_rss_gb:.2f} GB > 2.0 GB cap.")
    if mem_avail_gb is not None and mem_avail_gb < 1.0 and not holds:
        notes.append(
            f"NOTE: MemAvailable {mem_avail_gb:.2f} GB < 1.0 GB alone is host Balloon reclaim; "
            "do NOT hold work without real pressure."
        )
    return holds, notes


def check_wrap_record(path: Path) -> list[str]:
    errs: list[str] = []
    if not path.is_file():
        return [f"WRAP-2: wrap record file not found: {path}"]
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except ValueError as exc:
        return [f"WRAP-2: wrap record is not valid JSON ({exc})."]
    if not isinstance(data, dict):
        return ["WRAP-2: wrap record must be a JSON object."]

    for key in REQUIRED_WRAP_KEYS:
        if key not in data:
            errs.append(f"WRAP-2: missing required wrap record key '{key}'.")
    if "trigger" in data and data["trigger"] not in VALID_TRIGGERS:
        errs.append(f"WRAP-2: invalid trigger '{data['trigger']}' (use one of {sorted(VALID_TRIGGERS)}).")
    if "token_pct" in data:
        try:
            pct = float(data["token_pct"])
            if pct < 0 or pct > 100:
                errs.append(f"WRAP-2: token_pct {pct} out of range 0..100.")
            if pct >= 98.0 and data.get("wake_jobs_disabled") is not True:
                errs.append("WRAP-3: token_pct >= 98% requires wake_jobs_disabled == true.")
        except (TypeError, ValueError):
            errs.append("WRAP-2: token_pct must be a number.")
    for list_key in ("sessions_wrapped", "pushed_commits", "remaining_tasks", "dirty_worktrees"):
        if list_key in data and not isinstance(data[list_key], list):
            errs.append(f"WRAP-2: '{list_key}' must be a JSON list.")

    metrics = data.get("system_metrics")
    if metrics is not None:
        if not isinstance(metrics, dict):
            errs.append("WRAP-4: system_metrics must be a JSON object.")
        else:
            for bad in BANNED_MIXED_KEYS:
                if bad in metrics:
                    errs.append(f"WRAP-4: banned combined metric key '{bad}'; separate memory, storage, and cache.")
            for req in ("memory", "storage", "cache"):
                if req not in metrics:
                    errs.append(f"WRAP-4: system_metrics must include separate '{req}' section.")
    return errs


WRAP_TEMPLATE = {
    "timestamp_et": "2026-12-30T03:15:00-05:00",
    "trigger": "3am_et_hygiene",
    "token_pct": 85.0,
    "sessions_wrapped": ["main"],
    "pushed_commits": ["<commit-sha>"],
    "remaining_tasks": ["<next task closest to final>"],
    "dirty_worktrees": [],
    "wake_jobs_disabled": False,
    "system_metrics": {"memory": "8GB", "storage": "40GB", "cache": "2GB"},
}


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="Check 98% token trigger, VM real-pressure gates, and wrap records.")
    ap.add_argument("--template", action="store_true", help="Print a ready-to-fill valid wrap.json template")
    ap.add_argument("--tokens", type=float, default=None, help="Current weekly token usage percent (0..100)")
    ap.add_argument("--load", type=float, default=None, help="Current 1m/5m VM load average")
    ap.add_argument("--cpu-5m", type=float, default=0.0, help="Sustained 5m CPU busy percent")
    ap.add_argument("--psi-some", type=float, default=0.0, help="PSI some avg10")
    ap.add_argument("--psi-full", type=float, default=0.0, help="PSI full avg10")
    ap.add_argument("--swap-active", action="store_true", help="Set if swap is active or growing")
    ap.add_argument("--stale-chrome", action="store_true", help="Set if stale Chrome exists")
    ap.add_argument("--max-rss-gb", type=float, default=0.0, help="Largest non-daemon RSS in GB")
    ap.add_argument("--mem-avail-gb", type=float, default=None, help="MemAvailable in GB (informational only)")
    ap.add_argument("--wrap-record", type=str, default=None, help="Path to wrap audit record JSON")
    args = ap.parse_args(argv)

    if args.template:
        print(json.dumps(WRAP_TEMPLATE, indent=2))
        return 0
    if args.tokens is None and args.load is None and args.wrap_record is None:
        ap.error("Pass at least one of --tokens, --load, --wrap-record, or --template.")

    errors: list[str] = []
    notes: list[str] = []
    if args.tokens is not None:
        errors.extend(check_tokens(args.tokens))
    if args.load is not None:
        holds, load_notes = check_load(
            load=args.load,
            cpu_5m=args.cpu_5m,
            psi_some=args.psi_some,
            psi_full=args.psi_full,
            swap_active=args.swap_active,
            stale_chrome=args.stale_chrome,
            max_rss_gb=args.max_rss_gb,
            mem_avail_gb=args.mem_avail_gb,
        )
        errors.extend(holds)
        notes.extend(load_notes)
    if args.wrap_record is not None:
        errors.extend(check_wrap_record(Path(args.wrap_record)))

    for n in notes:
        print(n)
    if errors:
        print(f"FAIL ({len(errors)} issue(s)):")
        for e in errors:
            print(f"  - {e}")
        return 1
    print("PASS: token, VM load, and wrap-record checks passed.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
