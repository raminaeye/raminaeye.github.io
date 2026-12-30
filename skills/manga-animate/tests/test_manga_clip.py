#!/usr/bin/env python3
"""Unit tests for manga-animate/tools/audit_manga_clip.py."""
from __future__ import annotations

import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

TOOL = Path(__file__).resolve().parents[1] / "tools" / "audit_manga_clip.py"


def run_tool(args: list[str]) -> subprocess.CompletedProcess:
    return subprocess.run([sys.executable, str(TOOL)] + args, capture_output=True, text=True)


class TestMangaClip(unittest.TestCase):
    def test_valid_probe_passes(self):
        with tempfile.TemporaryDirectory() as tmp:
            probe = Path(tmp) / "good.json"
            probe.write_text(json.dumps({
                "streams": [{
                    "codec_type": "video",
                    "codec_name": "h264",
                    "pix_fmt": "yuv420p",
                    "avg_frame_rate": "30/1",
                }],
                "format": {"duration": "6.5"},
            }), encoding="utf-8")
            res = run_tool(["--probe-json", str(probe), "/Users/example/out/tour.mp4"])
            self.assertEqual(res.returncode, 0, res.stdout)

    def test_seeded_bad_probe_fails(self):
        with tempfile.TemporaryDirectory() as tmp:
            probe = Path(tmp) / "bad.json"
            probe.write_text(json.dumps({
                "streams": [
                    {
                        "codec_type": "video",
                        "codec_name": "vp9",
                        "pix_fmt": "yuv444p",
                        "avg_frame_rate": "24/1",
                    },
                    {"codec_type": "audio", "codec_name": "aac"},
                ],
                "format": {"duration": "0.2"},
            }), encoding="utf-8")
            res = run_tool(["--probe-json", str(probe), "/tmp/tour.mp4"])
            self.assertEqual(res.returncode, 1)
            for code in ("MANGA-1", "MANGA-2", "MANGA-3", "MANGA-4"):
                self.assertIn(code, res.stdout)


if __name__ == "__main__":
    unittest.main()
