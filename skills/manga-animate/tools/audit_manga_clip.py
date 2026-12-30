#!/usr/bin/env python3
"""audit_manga_clip.py: mechanical output-contract validator for manga-animate clips.

Checks a rendered MP4 via ffprobe (or a saved ffprobe JSON with --probe-json):
  - MANGA-1: Video stream codec is h264 and pix_fmt is yuv420p.
  - MANGA-2: Zero audio streams (must be silent -an).
  - MANGA-3: Frame rate is ~30 fps (29.5..30.5) and duration > 0.5s.
  - MANGA-4: Output file is not stored under /tmp (use main disk scratch).

Usage:
  python3 skills/manga-animate/tools/audit_manga_clip.py tour.mp4
  python3 skills/manga-animate/tools/audit_manga_clip.py --probe-json probe.json
"""
from __future__ import annotations

import argparse
import json
import subprocess
import sys
from pathlib import Path


def parse_fps(raw: str) -> float:
    if not raw or raw == "0/0":
        return 0.0
    if "/" in raw:
        num, den = raw.split("/", 1)
        d = float(den)
        return float(num) / d if d else 0.0
    return float(raw)


def audit_probe(probe: dict, clip_path: Path | None = None) -> list[str]:
    errs: list[str] = []
    if clip_path is not None:
        pstr = str(clip_path)
        if pstr.startswith("/tmp/") or pstr.startswith("/private/tmp/"):
            errs.append(f"MANGA-4: clip path '{pstr}' is under /tmp; save outputs on main disk scratch.")
    streams = probe.get("streams")
    if not isinstance(streams, list):
        return errs + ["MANGA-0: ffprobe output missing 'streams' list."]
    vstreams = [s for s in streams if s.get("codec_type") == "video"]
    astreams = [s for s in streams if s.get("codec_type") == "audio"]
    if not vstreams:
        errs.append("MANGA-1: no video stream found.")
    else:
        vs = vstreams[0]
        if vs.get("codec_name") != "h264":
            errs.append(f"MANGA-1: codec is '{vs.get('codec_name')}', expected 'h264'.")
        if vs.get("pix_fmt") != "yuv420p":
            errs.append(f"MANGA-1: pix_fmt is '{vs.get('pix_fmt')}', expected 'yuv420p'.")
        fps = parse_fps(str(vs.get("avg_frame_rate") or vs.get("r_frame_rate") or "0"))
        if not 29.5 <= fps <= 30.5:
            errs.append(f"MANGA-3: frame rate is {fps:.2f} fps, expected ~30 fps.")
    if astreams:
        errs.append(f"MANGA-2: found {len(astreams)} audio stream(s); manga clips must be silent (-an).")
    fmt = probe.get("format") or {}
    try:
        dur = float(fmt.get("duration") or (vstreams[0].get("duration") if vstreams else 0) or 0)
    except (TypeError, ValueError):
        dur = 0.0
    if dur <= 0.5:
        errs.append(f"MANGA-3: clip duration is {dur:.2f}s (must be > 0.5s).")
    return errs


def run_ffprobe(clip_path: Path) -> tuple[dict | None, str | None]:
    if not clip_path.is_file():
        return None, f"MANGA-0: clip file not found: {clip_path}"
    if clip_path.stat().st_size == 0:
        return None, f"MANGA-0: clip file is empty: {clip_path}"
    try:
        res = subprocess.run(
            ["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(clip_path)],
            capture_output=True,
            text=True,
        )
    except FileNotFoundError:
        return None, "MANGA-0: ffprobe not installed on PATH."
    if res.returncode != 0:
        return None, f"MANGA-0: ffprobe failed: {(res.stderr or res.stdout).strip()}"
    try:
        return json.loads(res.stdout), None
    except ValueError as exc:
        return None, f"MANGA-0: invalid ffprobe JSON ({exc})."


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="Validate a rendered manga-animate MP4 clip against MANGA-1..MANGA-4.")
    ap.add_argument("clip", nargs="?", help="Path to rendered MP4 clip")
    ap.add_argument("--probe-json", default=None, help="Optional ffprobe JSON file (for offline testing)")
    args = ap.parse_args(argv)

    if args.probe_json:
        p = Path(args.probe_json)
        if not p.is_file():
            print(f"FAIL: probe JSON not found: {p}")
            return 1
        probe = json.loads(p.read_text(encoding="utf-8"))
        errs = audit_probe(probe, Path(args.clip) if args.clip else None)
    elif args.clip:
        clip_path = Path(args.clip)
        probe, err = run_ffprobe(clip_path)
        if err:
            print(f"FAIL: {err}")
            return 1
        errs = audit_probe(probe or {}, clip_path)
    else:
        ap.error("Pass a clip path or --probe-json.")

    if errs:
        print(f"FAIL ({len(errs)} error(s)):")
        for e in errs:
            print(f"  - {e}")
        return 1
    print("PASS: manga clip passed MANGA-1..MANGA-4.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
