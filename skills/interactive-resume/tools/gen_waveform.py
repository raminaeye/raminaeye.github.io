#!/usr/bin/env python3
"""Generic realistic speech/acoustic audio waveform SVG generator & sinusoid checker.

Prevents agents from drawing fake smooth quadratic Bezier sinusoids (Q ... T ...)
in resume or tutorial audio plates. Generates deterministic dense bipolar
multi-burst speech/acoustic waveforms with syllabic envelopes, pitch/formant
harmonics, and quiet inter-syllable pauses.

Usage:
  python3 skills/interactive-resume/tools/gen_waveform.py --x0 28 --x1 114 --y0 138 --amp 18 --seed 1
  python3 skills/interactive-resume/tools/gen_waveform.py --check cv.html
  python3 skills/interactive-resume/tools/gen_waveform.py --upgrade-html cv.html --apply
"""
from __future__ import annotations

import argparse
import math
import re
import sys
from pathlib import Path


def build_real_audio_wave(x0: float, x1: float, y0: float, amp: float, seed: int = 1) -> str:
    """Return a deterministic multi-burst speech/acoustic SVG path d='M... L...'."""
    n = max(44, min(72, int(abs(x1 - x0) * 0.55)))
    pts: list[str] = []
    b1 = 0.22 + ((seed * 17) % 9) * 0.012
    b2 = 0.53 + ((seed * 23) % 9) * 0.012
    b3 = 0.81 + ((seed * 31) % 7) * 0.010
    for i in range(n + 1):
        t = i / n
        x = x0 + (x1 - x0) * t
        env = (
            0.05
            + 0.95 * math.exp(-((t - b1) / 0.095) ** 2)
            + 1.05 * math.exp(-((t - b2) / 0.115) ** 2)
            + 0.78 * math.exp(-((t - b3) / 0.080) ** 2)
        )
        taper = math.sin(math.pi * t) ** 0.35
        carrier = (
            math.sin(t * (38.0 + (seed % 7) * 3.1) + seed * 0.7) * 0.55
            + math.sin(t * (87.0 + (seed % 5) * 4.3) + seed * 1.9) * 0.32
            + math.cos(t * (149.0 + (seed % 11) * 2.7) + seed * 2.3) * 0.18
        )
        alt = 1.0 if (i % 2 == 0) else -1.0
        y = y0 + (carrier * 0.72 + alt * 0.28) * env * taper * amp
        pts.append(f"{x:.1f},{y:.1f}")
    return "M" + " L".join(pts)


def find_sinusoid_waves(html: str) -> list[str]:
    bad: list[str] = []
    for m in re.finditer(r'<path\b[^>]*\bclass="[^"]*\bgen-wave2?\b[^"]*"[^>]*/>', html):
        if "Q" in m.group(0):
            bad.append(m.group(0)[:140])
    return bad


def upgrade_html_waveforms(html: str) -> tuple[str, int]:
    idx = [1]
    replaced = [0]

    def repl(m: re.Match) -> str:
        tag = m.group(0)
        dm = re.search(r'\bd="([^"]+)"', tag)
        if not dm or "Q" not in dm.group(1):
            return tag
        nums = [float(v) for v in re.findall(r"-?\d+(?:\.\d+)?", dm.group(1))]
        if len(nums) < 6:
            return tag
        x0, y0 = nums[0], nums[1]
        xs = nums[0::2]
        ys = nums[1::2]
        x1 = max(xs)
        amp = max(8.0, min(28.0, max(abs(y - y0) for y in ys) * 1.15))
        new_d = build_real_audio_wave(x0, x1, y0, amp, idx[0])
        idx[0] += 1
        replaced[0] += 1
        return tag[: dm.start(1)] + new_d + tag[dm.end(1) :]

    out = re.sub(r'<path\b[^>]*\bclass="[^"]*\bgen-wave2?\b[^"]*"[^>]*/>', repl, html)
    return out, replaced[0]


def main() -> int:
    ap = argparse.ArgumentParser(description="Generate or audit realistic audio waveform SVG paths.")
    ap.add_argument("--x0", type=float, default=28.0)
    ap.add_argument("--x1", type=float, default=114.0)
    ap.add_argument("--y0", type=float, default=138.0)
    ap.add_argument("--amp", type=float, default=18.0)
    ap.add_argument("--seed", type=int, default=1)
    ap.add_argument("--check", metavar="HTML", help="Fail if HTML contains smooth Q sinusoids in .gen-wave paths")
    ap.add_argument("--upgrade-html", metavar="HTML", help="Replace smooth Q sinusoids in HTML with real waveforms")
    ap.add_argument("--apply", action="store_true", help="Write upgraded HTML in place (with --upgrade-html)")
    args = ap.parse_args()

    if args.check:
        html = Path(args.check).read_text(encoding="utf-8")
        bad = find_sinusoid_waves(html)
        if bad:
            print(f"FAIL {args.check}: {len(bad)} smooth sinusoid .gen-wave path(s) found:")
            for b in bad:
                print(f"  - {b}")
            return 1
        print(f"OK {args.check}: 0 sinusoid .gen-wave paths found")
        return 0

    if args.upgrade_html:
        p = Path(args.upgrade_html)
        out, n = upgrade_html_waveforms(p.read_text(encoding="utf-8"))
        if args.apply:
            p.write_text(out, encoding="utf-8")
            print(f"UPGRADED {p} ({n} waveform path(s) replaced)")
        else:
            print(f"DRY-RUN  {p} ({n} waveform path(s) would be replaced)")
        return 0

    print(build_real_audio_wave(args.x0, args.x1, args.y0, args.amp, args.seed))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
