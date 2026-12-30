#!/usr/bin/env python3
"""Unit tests for daily-wrap-and-limits/tools/check_wrap_and_load.py."""
from __future__ import annotations

import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

TOOL = Path(__file__).resolve().parents[1] / "tools" / "check_wrap_and_load.py"


def run_tool(args: list[str]) -> subprocess.CompletedProcess:
    return subprocess.run([sys.executable, str(TOOL)] + args, capture_output=True, text=True)


class TestWrapAndLoad(unittest.TestCase):
    def test_token_98_trigger(self):
        self.assertEqual(run_tool(["--tokens", "97.9"]).returncode, 0)
        res = run_tool(["--tokens", "98.0"])
        self.assertEqual(res.returncode, 1)
        self.assertIn("WRAP-1", res.stdout)

    def test_balloon_mem_available_alone_does_not_hold(self):
        res = run_tool(["--load", "2.5", "--cpu-5m", "40", "--mem-avail-gb", "0.5"])
        self.assertEqual(res.returncode, 0, res.stdout)
        self.assertIn("Balloon reclaim", res.stdout)

    def test_real_pressure_triggers_hold(self):
        res = run_tool(["--load", "10.5", "--cpu-5m", "95", "--psi-some", "6.0", "--max-rss-gb", "2.5", "--swap-active"])
        self.assertEqual(res.returncode, 1)
        for code in ("LOAD-1", "LOAD-2", "LOAD-3", "LOAD-5", "LOAD-7"):
            self.assertIn(code, res.stdout)

    def test_wrap_record_pass_and_seeded_fail(self):
        with tempfile.TemporaryDirectory() as tmp:
            good = Path(tmp) / "good.json"
            good.write_text(json.dumps({
                "timestamp_et": "2026-12-30T03:15:00-05:00",
                "trigger": "98pct_token_limit",
                "token_pct": 98.2,
                "sessions_wrapped": ["s1"],
                "pushed_commits": ["abc1234"],
                "remaining_tasks": ["task-a"],
                "dirty_worktrees": [],
                "wake_jobs_disabled": True,
                "system_metrics": {"memory": "8GB", "storage": "40GB", "cache": "2GB"},
            }), encoding="utf-8")
            self.assertEqual(run_tool(["--wrap-record", str(good)]).returncode, 0)

            bad = Path(tmp) / "bad.json"
            bad.write_text(json.dumps({
                "timestamp_et": "2026-12-30T03:15:00-05:00",
                "trigger": "98pct_token_limit",
                "token_pct": 98.5,
                "sessions_wrapped": [],
                "pushed_commits": [],
                "remaining_tasks": [],
                "dirty_worktrees": [],
                "wake_jobs_disabled": False,
                "system_metrics": {"memory_and_storage": "50GB"},
            }), encoding="utf-8")
            res = run_tool(["--wrap-record", str(bad)])
            self.assertEqual(res.returncode, 1)
            self.assertIn("WRAP-3", res.stdout)
            self.assertIn("WRAP-4", res.stdout)


if __name__ == "__main__":
    unittest.main()
