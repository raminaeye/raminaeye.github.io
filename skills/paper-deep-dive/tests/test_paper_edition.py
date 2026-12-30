#!/usr/bin/env python3
"""Unit tests for paper-deep-dive/tools/audit_paper_edition.py."""
from __future__ import annotations

import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

TOOL = Path(__file__).resolve().parents[1] / "tools" / "audit_paper_edition.py"


def run_tool(path: Path) -> subprocess.CompletedProcess:
    return subprocess.run([sys.executable, str(TOOL), str(path)], capture_output=True, text=True)


class TestPaperEdition(unittest.TestCase):
    def test_valid_edition_passes(self):
        with tempfile.TemporaryDirectory() as tmp:
            p = Path(tmp) / "ed.json"
            p.write_text(json.dumps({
                "title": "Attention Is All You Need",
                "cadence": "Published every 3 days (72-hour cadence).",
                "summary": "Scaled dot-product attention computes softmax(Q K^T / √d_k) V.",
                "figures": [
                    {"id": f"fig-{i}", "kind": "paper", "source": "arxiv_pdf_extract", "caption": f"Cleaned caption {i}."}
                    for i in range(1, 5)
                ],
            }), encoding="utf-8")
            res = run_tool(p)
            self.assertEqual(res.returncode, 0, res.stdout)

    def test_seeded_violations_caught(self):
        with tempfile.TemporaryDirectory() as tmp:
            p = Path(tmp) / "bad.json"
            p.write_text(json.dumps({
                "title": "Bad Edition \u2014 Test",
                "cadence": "Our daily edition covers one paper.",
                "summary": "Loss is \\frac{1}{N} [truncated]",
                "figures": [
                    {"id": "fig-1", "kind": "paper", "source": "generated", "caption": "Verbatim caption from paper."}
                ],
            }), encoding="utf-8")
            res = run_tool(p)
            self.assertEqual(res.returncode, 1)
            for code in ("PDD-1", "PDD-2", "PDD-3", "PDD-4", "PDD-5", "PDD-6"):
                self.assertIn(code, res.stdout)


if __name__ == "__main__":
    unittest.main()
