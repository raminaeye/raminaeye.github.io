#!/usr/bin/env python3
"""Unit tests for dashboard-build-test/tools/audit_dashboard_report.py."""
from __future__ import annotations

import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

TOOL = Path(__file__).resolve().parents[1] / "tools" / "audit_dashboard_report.py"


def run_tool(path: Path) -> subprocess.CompletedProcess:
    return subprocess.run([sys.executable, str(TOOL), str(path)], capture_output=True, text=True)


class TestDashboardReport(unittest.TestCase):
    def test_valid_json_report_passes(self):
        with tempfile.TemporaryDirectory() as tmp:
            p = Path(tmp) / "report.json"
            p.write_text(json.dumps({
                "user_job": "Compare live transit times across saved cities.",
                "surfaces": [
                    {"name": "Desktop map", "state": "verified", "evidence": "1280px live reload screenshot shows markers."},
                    {"name": "Push alert", "state": "untested", "evidence": "No webhook receiver in sandbox."},
                ],
                "fixes": [
                    {
                        "name": "Photo fallback",
                        "status": "done",
                        "central_fix": "Updated download layer fallback in store.py",
                        "production_readback": "Live page reload rendered all 12 thumbnails",
                        "standing_guard": "Added save-path photo validator in tests",
                    }
                ],
            }), encoding="utf-8")
            res = run_tool(p)
            self.assertEqual(res.returncode, 0, res.stdout)

    def test_seeded_failures_caught(self):
        with tempfile.TemporaryDirectory() as tmp:
            p = Path(tmp) / "bad.json"
            p.write_text(json.dumps({
                "user_job": "Track items \u2014 fast.",
                "surfaces": [
                    {"name": "Card", "state": "mostly works", "evidence": "checked"},
                    {"name": "Nav", "state": "verified", "evidence": "verified via grep in CSS source"},
                ],
                "fixes": [
                    {"name": "Filter", "status": "done", "central_fix": "patched"}
                ],
            }), encoding="utf-8")
            res = run_tool(p)
            self.assertEqual(res.returncode, 1)
            for code in ("DASH-1", "DASH-2", "DASH-3", "DASH-4"):
                self.assertIn(code, res.stdout)


if __name__ == "__main__":
    unittest.main()
