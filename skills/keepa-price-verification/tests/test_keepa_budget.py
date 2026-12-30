#!/usr/bin/env python3
"""Unit tests for keepa-price-verification/tools/check_keepa_budget.py."""
from __future__ import annotations

import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

TOOL = Path(__file__).resolve().parents[1] / "tools" / "check_keepa_budget.py"


def run_tool(args: list[str]) -> subprocess.CompletedProcess:
    return subprocess.run([sys.executable, str(TOOL)] + args, capture_output=True, text=True)


class TestKeepaBudget(unittest.TestCase):
    def test_budget_reference_and_limits(self):
        res = run_tool(["--budget", "--asins", "5", "--checks-per-day", "6"])
        self.assertEqual(res.returncode, 0, res.stdout)
        self.assertIn('"tokens_per_day": 30', res.stdout)
        self.assertIn('"tokens_per_30d": 900', res.stdout)

        offers = run_tool(["--budget", "--asins", "2", "--offers-pages", "1", "--update-zero"])
        self.assertEqual(offers.returncode, 0, offers.stdout)
        self.assertIn('"per_asin_tokens": 7', offers.stdout)

        too_many = run_tool(["--budget", "--asins", "101"])
        self.assertEqual(too_many.returncode, 1)
        self.assertIn("KEEPA-1", too_many.stdout)

    def test_parse_skips_minus_one_and_separates_baselines(self):
        with tempfile.TemporaryDirectory() as tmp:
            p = Path(tmp) / "resp.json"
            # 2026-03-01T00:00:00Z is 7976160 Keepa minutes since 2011-01-01T00:00:00Z
            p.write_text(json.dumps({
                "products": [{
                    "asin": "B000TEST01",
                    "csv": [
                        [7976000, 1999, 7976160, -1],   # AMAZON: last valid is 1999 ($19.99), not -1
                        [7976160, 2150],                 # NEW: after 2026-02-23 => landing_price
                        None,
                        None,
                        [7976000, 2499],                 # LISTPRICE
                    ],
                }]
            }), encoding="utf-8")
            res = run_tool(["--parse", str(p)])
            self.assertEqual(res.returncode, 0, res.stdout)
            self.assertIn('"dollars": 19.99', res.stdout)
            self.assertIn('"basis": "landing_price"', res.stdout)
            self.assertIn('"LISTPRICE"', res.stdout)

    def test_scan_secrets_catches_hardcoded_key(self):
        with tempfile.TemporaryDirectory() as tmp:
            bad = Path(tmp) / "leak.py"
            bad.write_text('URL = "https://api.keepa.com/product?key=abcd1234efgh5678&asin=B001"\n', encoding="utf-8")
            res = run_tool(["--scan-secrets", str(bad)])
            self.assertEqual(res.returncode, 1)
            self.assertIn("KEEPA-4", res.stdout)

            good = Path(tmp) / "safe.py"
            good.write_text('URL = "https://api.keepa.com/product?key=$KEEPA_API_KEY&asin=B001"\n', encoding="utf-8")
            self.assertEqual(run_tool(["--scan-secrets", str(good)]).returncode, 0)


if __name__ == "__main__":
    unittest.main()
