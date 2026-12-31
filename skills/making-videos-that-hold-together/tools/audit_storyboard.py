#!/usr/bin/env python3
"""Generic video storyboard, cast-census, continuity & music-map validator (making-videos-that-hold-together).

Data-driven and scalable to any N-scene video (zero hardcoded characters or projects).
Enforces:
  SB-1: Non-empty sequential 1..N numbered scenes (no gaps or duplicates).
  SB-2: Dedicated single-scene image + description per scene (contact sheets/grids banned; optional --check-files).
  SB-3: Exact cast census (expected_count == visible_count, duplicates == 0, missing == 0, costume_match, prop_match).
  SB-4: Anti-pack cap (expected_count <= --max-cast, default 2).
  SB-5: Carried scenes must be explicitly re-checked (carried_rechecked: true).
  SB-6: Optional strict continuity & audio-plan fields (has_interaction, style_purity, stationary_props_locked,
        on_screen_text_mode in {none, name_only}, and per-scene music_track_id banning 1 song across multi-scene boards).
  SB-7: Optional clip continuity checks (scale_ok, anatomy_ok, damage_persists, reference_mode).
  SB-8: Anti-facing-screen / eyeline check (no staring at camera/screen/viewer/lens unless facing_camera_allowed=true).
  SB-9: Anti-mid-clip identity drift (start/mid/end_identity_ok) + physical/story plausibility & instruction adherence.
  SB-10: Expressive facial emotion (bans neutral/blank/deadpan/flat/expressionless faces; requires emotion_readable_on_face).
  SB-11: Stitch-joint continuity gate (bans < 2.0s micro-stitches that re-roll identity/outfit; requires pre_joint_ok & post_joint_ok).

Usage:
  python3 skills/making-videos-that-hold-together/tools/audit_storyboard.py storyboard.json [--max-cast 2] [--check-files]
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

VALID_TEXT_MODES = {"none", "name_only"}
BANNED_NEUTRAL_RE = re.compile(r"\b(?:none|neutral|normal|default|blank|flat|deadpan|expressionless|n/a)\b", re.I)
BANNED_CAMERA_EYELINE_RE = re.compile(r"\b(?:camera|screen|viewer|lens|fourth[_\s-]?wall)\b", re.I)
LAZY_EVIDENCE_RE = re.compile(r"^(?:ok|okay|pass|passed|good|looks\s+good|fine|verified|done|checked|yes|lgtm)[.!?]*$", re.I)


def build_template(revision: bool = False) -> dict:
    """Return a ready-to-fill strict storyboard JSON so weak agents never guess or omit fields."""
    base_scenes = [
        {
            "scene": 1,
            "description": "Hero spots the glowing kettle rattling on the counter and leans forward in alarm.",
            "image": "scene-01.png",
            "anchor_image": "character-sheet.png",
            "expected_count": 1,
            "visible_count": 1,
            "duplicates": 0,
            "missing": 0,
            "costume_match": True,
            "prop_match": True,
            "has_interaction": True,
            "style_purity": True,
            "stationary_props_locked": True,
            "on_screen_text_mode": "none",
            "facing_screen": False,
            "eyeline_target": "rattling kettle on kitchen counter",
            "facial_emotion": "wide-eyed alarm with raised brows",
            "emotion_readable_on_face": True,
            "start_identity_ok": True,
            "mid_identity_ok": True,
            "end_identity_ok": True,
            "physical_plausibility_ok": True,
            "follows_instructions": True,
            "duration_s": 4.0,
            "pre_joint_ok": True,
            "post_joint_ok": True,
            "music_track_id": "cue-01-tension",
            "observed_evidence": "Checked 2s and 4s frames: hero eyes stay locked on kettle, sweater matches sheet, zero extra hands."
        },
        {
            "scene": 2,
            "description": "Hero lunges across the room to grab the kettle handle as steam erupts upward.",
            "image": "scene-02.png",
            "anchor_image": "scene-01-end-frame.png",
            "expected_count": 1,
            "visible_count": 1,
            "duplicates": 0,
            "missing": 0,
            "costume_match": True,
            "prop_match": True,
            "has_interaction": True,
            "style_purity": True,
            "stationary_props_locked": True,
            "on_screen_text_mode": "none",
            "facing_screen": False,
            "eyeline_target": "kettle handle and steam jet",
            "facial_emotion": "determined gritted-teeth focus",
            "emotion_readable_on_face": True,
            "start_identity_ok": True,
            "mid_identity_ok": True,
            "end_identity_ok": True,
            "physical_plausibility_ok": True,
            "follows_instructions": True,
            "duration_s": 4.5,
            "pre_joint_ok": True,
            "post_joint_ok": True,
            "music_track_id": "cue-02-action",
            "observed_evidence": "Anchored to scene-01 end frame; checked 2s and 4s frames for continuous sleeve color and kettle position."
        }
    ]
    if not revision:
        return {"scenes": base_scenes}
    base_scenes[0]["locked"] = True
    base_scenes[0]["asset_sha256"] = "a" * 64
    base_scenes[0]["previous_asset_sha256"] = "a" * 64
    base_scenes[1]["locked"] = False
    base_scenes[1]["character_ref"] = "character-sheet.png"
    base_scenes[1]["pre_anchor_frame"] = "scene-01-end-frame.png"
    return {
        "revision_of": "cut-v1.mp4",
        "edit_targets": [2],
        "scenes": base_scenes,
    }


def validate_storyboard(
    data: object,
    max_cast: int = 2,
    base_dir: Path | None = None,
    check_files: bool = False,
    strict: bool = False,
) -> list[str]:
    scenes = data.get("scenes") if isinstance(data, dict) else data
    if not isinstance(scenes, list) or not scenes:
        return ["SB-1 storyboard must be a non-empty list of numbered scenes"]
    errors: list[str] = []
    seen_nums: list[int] = []
    music_tracks: set[str] = set()
    scenes_with_music = 0

    # SB-12: Surgical / deterministic revision check — when revising specific scenes (revision_of / edit_targets),
    # non-targeted scenes MUST stay locked with unchanged asset_sha256, and targeted scenes MUST carry character_ref + boundary anchor.
    is_revision = isinstance(data, dict) and (bool(data.get("revision_of")) or "edit_targets" in data)
    edit_targets = set(int(x) for x in (data.get("edit_targets") or []) if isinstance(x, (int, float)) or str(x).isdigit()) if isinstance(data, dict) else set()
    if is_revision and not edit_targets:
        errors.append("SB-12 revision storyboard must list non-empty edit_targets scene numbers (never blindly regenerate whole video)")

    for idx, sc in enumerate(scenes, start=1):
        if not isinstance(sc, dict):
            errors.append(f"SB-1 scene #{idx} must be a JSON object")
            continue
        num = sc.get("scene")
        if isinstance(num, bool) or not isinstance(num, int) or num <= 0:
            errors.append(f"SB-1 scene #{idx} missing positive integer 'scene' number")
        elif num in seen_nums:
            errors.append(f"SB-1 duplicate scene number {num}")
        else:
            seen_nums.append(num)
        tag = f"scene {num or idx}"
        if not str(sc.get("description", "")).strip():
            errors.append(f"SB-2 {tag}: missing scene description")
        img = str(sc.get("image", "")).strip()
        if not img:
            errors.append(f"SB-2 {tag}: missing dedicated single-scene image path (contact sheets banned)")
        elif "contact" in img.lower() or "grid" in img.lower():
            errors.append(f"SB-2 {tag}: contact sheet/grid image banned ('{img}') — use 1 picture per scene")
        elif check_files and base_dir is not None and not (base_dir / img).exists():
            errors.append(f"SB-2 {tag}: referenced scene image not found: {img}")

        exp = sc.get("expected_count")
        vis = sc.get("visible_count")
        if isinstance(exp, bool) or isinstance(vis, bool) or not isinstance(exp, int) or not isinstance(vis, int) or exp < 0 or vis < 0:
            errors.append(f"SB-3 {tag}: missing non-negative integer expected_count / visible_count cast census")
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
        if "has_interaction" in sc and sc["has_interaction"] is not True:
            errors.append(f"SB-6 {tag}: has_interaction must be true (avoid static/passive shots)")
        if "style_purity" in sc and sc["style_purity"] is not True:
            errors.append(f"SB-6 {tag}: style_purity failed (remove 3D/CGI leaks from 2D style)")
        if "stationary_props_locked" in sc and sc["stationary_props_locked"] is not True:
            errors.append(f"SB-6 {tag}: stationary_props_locked failed (stationary props drifted from start position)")
        if "on_screen_text_mode" in sc and sc["on_screen_text_mode"] not in VALID_TEXT_MODES:
            errors.append(f"SB-6 {tag}: on_screen_text_mode must be in {sorted(VALID_TEXT_MODES)} (no unsolicited captions)")
        for ckey in ("scale_ok", "anatomy_ok", "damage_persists"):
            if ckey in sc and sc[ckey] is not True:
                errors.append(f"SB-7 {tag}: measured clip continuity check '{ckey}' failed")
        if "reference_mode" in sc and sc["reference_mode"] not in ("look_only", "story_approved"):
            errors.append(f"SB-7 {tag}: reference_mode must be 'look_only' or 'story_approved'")

        # SB-8: Anti-facing-screen / eyeline check (characters look at scene partners/objects, not camera)
        if sc.get("facing_screen") is True and sc.get("facing_camera_allowed") is not True:
            errors.append(f"SB-8 {tag}: character facing_screen=true without explicit facing_camera_allowed=true (look at scene partner/object, not screen)")
        if "eyeline_target" in sc:
            eye = str(sc.get("eyeline_target") or "").strip()
            if not eye or (BANNED_CAMERA_EYELINE_RE.search(eye) and sc.get("facing_camera_allowed") is not True):
                errors.append(f"SB-8 {tag}: invalid eyeline_target '{eye}' (must look at a concrete in-scene target, not screen/camera)")

        # SB-9: Anti-mid-clip identity drift & anti-nonsense physical/story plausibility
        for ikey in ("start_identity_ok", "mid_identity_ok", "end_identity_ok", "identity_locked"):
            if ikey in sc and sc[ikey] is not True:
                errors.append(f"SB-9 {tag}: character identity drifted ({ikey} != true — audit start/mid/end frames)")
        for pkey in ("physical_plausibility_ok", "no_nonsense_objects", "follows_instructions"):
            if pkey in sc and sc[pkey] is not True:
                errors.append(f"SB-9 {tag}: failed '{pkey}' (reject physics/story nonsense or ignored user instructions)")

        # SB-10: Expressive facial emotion (ban deadpan/neutral faces on character scenes)
        if "facial_emotion" in sc:
            emo = str(sc.get("facial_emotion") or "").strip()
            if not emo or BANNED_NEUTRAL_RE.search(emo):
                errors.append(f"SB-10 {tag}: facial_emotion '{emo}' is blank/neutral — specify clear expressive acting (e.g. 'wide-eyed panic', 'smug grin', 'furious scowl')")
        if "emotion_readable_on_face" in sc and sc["emotion_readable_on_face"] is not True:
            errors.append(f"SB-10 {tag}: emotion_readable_on_face != true (regenerate until facial emotion reads clearly)")

        # SB-11: Stitch-joint continuity gate (ban < 2.0s micro-stitches; require pre/post joint frame checks)
        if "duration_s" in sc:
            dur = float(sc["duration_s"])
            if dur < 2.0 and sc.get("hard_cut_allowed") is not True:
                errors.append(f"SB-11 {tag}: duration_s={dur:.2f}s < 2.0s micro-stitch risks character/outfit re-roll")
        for jkey in ("pre_joint_ok", "post_joint_ok"):
            if jkey in sc and sc[jkey] is not True:
                errors.append(f"SB-11 {tag}: stitch joint continuity check '{jkey}' failed (inspect frames immediately before & after joint)")

        # SB-12: Surgical revision lock — untouched scenes must remain locked & byte-identical; targeted scenes must be anchored
        if is_revision and isinstance(num, int):
            if num not in edit_targets:
                if sc.get("locked") is not True:
                    errors.append(f"SB-12 {tag}: untouched scene must set locked=true during surgical revision (do not regenerate untouched shots)")
                cur_sha = str(sc.get("asset_sha256") or "").strip()
                prev_sha = str(sc.get("previous_asset_sha256") or "").strip()
                if not cur_sha or not prev_sha or cur_sha != prev_sha:
                    errors.append(f"SB-12 {tag}: untouched scene asset_sha256 must match previous_asset_sha256 (byte-preserve approved clips)")
            else:
                if not str(sc.get("character_ref") or "").strip():
                    errors.append(f"SB-12 {tag}: targeted revision scene must specify character_ref to prevent face/outfit/style drift")
                if not str(sc.get("pre_anchor_frame") or "").strip() and not str(sc.get("post_anchor_frame") or "").strip():
                    errors.append(f"SB-12 {tag}: targeted revision scene must specify pre_anchor_frame or post_anchor_frame from locked neighbor")
        # Strict mode closes the weak-LLM loophole of passing by omitting SB-6..SB-11 fields
        if strict:
            if not str(sc.get("anchor_image") or "").strip():
                errors.append(f"SB-2 {tag}: strict mode requires explicit anchor_image (character sheet or neighbor end frame; never text-only).")
            if "eyeline_target" not in sc:
                errors.append(f"SB-8 {tag}: strict mode requires explicit eyeline_target (concrete in-scene target).")
            if isinstance(exp, int) and exp > 0:
                if "facial_emotion" not in sc:
                    errors.append(f"SB-10 {tag}: strict mode requires explicit facial_emotion on character scenes.")
                if sc.get("emotion_readable_on_face") is not True:
                    errors.append(f"SB-10 {tag}: strict mode requires emotion_readable_on_face=true on character scenes.")
            for req_key in ("start_identity_ok", "mid_identity_ok", "end_identity_ok", "physical_plausibility_ok", "follows_instructions"):
                if sc.get(req_key) is not True:
                    errors.append(f"SB-9 {tag}: strict mode requires {req_key}=true (cannot omit identity/plausibility/instruction checks).")
            if "duration_s" not in sc:
                errors.append(f"SB-11 {tag}: strict mode requires explicit duration_s (>= 2.0s unless hard_cut_allowed).")
            for jkey in ("pre_joint_ok", "post_joint_ok"):
                if sc.get(jkey) is not True:
                    errors.append(f"SB-11 {tag}: strict mode requires {jkey}=true.")
            if len(scenes) >= 2 and not str(sc.get("music_track_id") or "").strip():
                errors.append(f"SB-6 {tag}: strict mode requires explicit music_track_id on multi-scene boards.")
            obs = str(sc.get("observed_evidence") or "").strip()
            if not obs or LAZY_EVIDENCE_RE.match(obs) or len(obs.split()) < 5:
                errors.append(f"SB-9 {tag}: strict mode requires observed_evidence (>= 5 words describing checked frames; no lazy 'ok'/'pass').")

        mt = sc.get("music_track_id")
        if mt is not None:
            scenes_with_music += 1
            if str(mt).strip().lower() not in ("", "silence", "room_tone"):
                music_tracks.add(str(mt).strip())

    # Sequential numbering check (1..N without gaps)
    if seen_nums and sorted(seen_nums) != list(range(1, len(seen_nums) + 1)):
        errors.append(f"SB-1 scene numbers must be sequential 1..{len(seen_nums)} without gaps (got {seen_nums})")

    # Multi-scene music variety check (never stretch 1 song across >= 3 scenes)
    if scenes_with_music >= 3 and len(music_tracks) == 1:
        errors.append(
            f"SB-6 single music_track_id '{next(iter(music_tracks))}' reused across all {scenes_with_music} scenes — use per-scene/per-beat tracks"
        )

    return errors


def main() -> int:
    ap = argparse.ArgumentParser(description="Validate a video storyboard JSON ledger.")
    ap.add_argument("storyboard", nargs="?", default="", help="Path to storyboard JSON file")
    ap.add_argument("--template", action="store_true", help="Print a ready-to-fill strict storyboard JSON template")
    ap.add_argument("--revision-template", action="store_true", help="Print a ready-to-fill surgical revision storyboard JSON template")
    ap.add_argument("--max-cast", type=int, default=2, help="Max characters/racers per diffusion scene (default 2)")
    ap.add_argument("--check-files", action="store_true", help="Verify referenced scene images exist on disk")
    ap.add_argument("--strict", action="store_true", help="Require all continuity, anchor, eyeline, emotion, joint, and observed_evidence fields (recommended for weak agents)")
    args = ap.parse_args()
    if args.template or args.revision_template:
        print(json.dumps(build_template(revision=args.revision_template), indent=2))
        return 0
    if not args.storyboard:
        ap.error("Provide a storyboard JSON path or pass --template / --revision-template")
    sb_path = Path(args.storyboard)
    data = json.loads(sb_path.read_text(encoding="utf-8"))
    errors = validate_storyboard(
        data,
        max_cast=args.max_cast,
        base_dir=sb_path.parent,
        check_files=args.check_files,
        strict=args.strict,
    )
    if errors:
        print(f"audit_storyboard ({args.storyboard}): {len(errors)} error(s)")
        for e in errors:
            print(f"  ERROR: {e}")
        return 1
    print(f"audit_storyboard ({args.storyboard}): 0 errors")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
