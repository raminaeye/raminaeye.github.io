#!/usr/bin/env python3
"""Generic video storyboard & cast-census validator (making-videos-that-hold-together).

Enforces the storyboard-before-video gate so cheap/small models cannot skip
scene numbering, pack > 2 racers into one diffusion shot, miss cast census counts,
or forget to re-check carried scenes.

Expected JSON schema (list of scene objects or {"scenes": [...]}):
  {
    "scene": 1,
    "description": "...",
    "image": "scene-01.png",
    "expected_count": 2,
    "visible_count": 2,
    "duplicates": 0,
    "missing": 0,
    "costume_match": true,
    "prop_match": true,
    "has_interaction": true,
    "carried_rechecked": true
  }

Usage:
  python3 skills/making-videos-that-hold-together/tools/audit_storyboard.py storyboard.json [--max-cast 2]
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path


def validate_storyboard(data: object, max_cast: int = 2) -> list[str]:
    scenes = data.get("scenes") if isinstance(data, dict) else data
    if not isinstance(scenes, list) or not scenes:
        return ["SB-1 storyboard must be a non-empty list of numbered scenes"]
    errors: list[str] = []
    seen_nums: set[int] = set()
    for idx, sc in enumerate(scenes, start=1):
        if not isinstance(sc, dict):
            errors.append(f"SB-1 scene #{idx} must be a JSON object")
            continue
        num = sc.get("scene")
        if not isinstance(num, int) or num <= 0:
            errors.append(f"SB-1 scene #{idx} missing positive integer 'scene' number")
        elif num in seen_nums:
            errors.append(f"SB-1 duplicate scene number {num}")
        else:
            seen_nums.add(num)
        tag = f"scene {num or idx}"
        if not str(sc.get("description", "")).strip():
            errors.append(f"SB-2 {tag}: missing scene description")
        img = str(sc.get("image", "")).strip()
        if not img:
            errors.append(f"SB-2 {tag}: missing dedicated single-scene image path (contact sheets banned)")
        elif "contact" in img.lower() or "grid" in img.lower():
            errors.append(f"SB-2 {tag}: contact sheet/grid image banned ('{img}') — use 1 picture per scene")
        exp = sc.get("expected_count")
        vis = sc.get("visible_count")
        if not isinstance(exp, int) or not isinstance(vis, int):
            errors.append(f"SB-3 {tag}: missing integer expected_count / visible_count cast census")
        else:
            if exp != vis:
                errors.append(f"SB-3 {tag}: cast census mismatch expected_count={exp} != visible_count={vis}")
            if exp > max_cast:
                errors.append(f"SB-4 {tag}: expected_count={exp} exceeds max_cast={max_cast} (avoid crowded pack scenes)")
        if sc.get("duplicates", 0) != 0:
            errors.append(f"SB-3 {tag}: duplicates={sc.get('duplicates')} (must be 0)")
        if sc.get("missing", 0) != 0:
            errors.append(f"SB-3 {tag}: missing={sc.get('missing')} (must be 0)")
        if sc.get("costume_match") is not True or sc.get("prop_match") is not True:
            errors.append(f"SB-3 {tag}: costume_match and prop_match must both be true")
        if sc.get("carried") is True and sc.get("carried_rechecked") is not True:
            errors.append(f"SB-5 {tag}: carried scene must be explicitly re-checked (carried_rechecked: true)")
    return errors


def main() -> int:
    ap = argparse.ArgumentParser(description="Validate a video storyboard JSON ledger.")
    ap.add_argument("storyboard", help="Path to storyboard JSON file")
    ap.add_argument("--max-cast", type=int, default=2, help="Max characters/racers per diffusion scene (default 2)")
    args = ap.parse_args()
    data = json.loads(Path(args.storyboard).read_text(encoding="utf-8"))
    errors = validate_storyboard(data, max_cast=args.max_cast)
    if errors:
        print(f"audit_storyboard ({args.storyboard}): {len(errors)} error(s)")
        for e in errors:
            print(f"  ERROR: {e}")
        return 1
    print(f"audit_storyboard ({args.storyboard}): 0 errors")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
