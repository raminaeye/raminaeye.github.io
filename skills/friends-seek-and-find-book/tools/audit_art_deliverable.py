#!/usr/bin/env python3
"""Generic image-generation, book-spread, and multi-panel comic deliverable auditor.

Prevents weak LLMs from improvising or shipping unaudited art by enforcing
structured pre-delivery checklists for 4 deliverable types:
  - face_sheet  (ART-FACE-1..5): 1 close-up ref/character, calm natural expressions, face-by-face checks, local-only paths.
  - model_sheet (ART-MODEL-1..4): locked face_sheet_ref, ~5.5 heads tall (5.0..6.0), head narrower than shoulders, no creepy/bobblehead/glossy.
  - spread      (ART-SPREAD-1..8): both face+model sheets locked, famous scene, panoramic zoom-in density, 0..45 venue-scaled bg people, 0 viewer-facing, exact 1x find counts, >=3 non-builder PASS reviews.
  - comic_strip (ART-COMIC-1..8): exact pun title, phone-not-laptop staging, established style preserved, no banned labels, per-panel faces/hands/text/tails/eyelines/screen audit, surgical revision locks.

Usage:
  python3 skills/friends-seek-and-find-book/tools/audit_art_deliverable.py --template face_sheet
  python3 skills/friends-seek-and-find-book/tools/audit_art_deliverable.py --template model_sheet
  python3 skills/friends-seek-and-find-book/tools/audit_art_deliverable.py --template spread
  python3 skills/friends-seek-and-find-book/tools/audit_art_deliverable.py --template comic_strip
  python3 skills/friends-seek-and-find-book/tools/audit_art_deliverable.py report.json [--check-files]
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

VALID_TYPES = {"face_sheet", "model_sheet", "spread", "comic_strip"}
BANNED_FACE_STYLE_RE = re.compile(r"\b(?:wild|crazy|manic|huge\s+eyes|generic|glossy|3d|code[- ]drawn|photorealistic|caricature|freaky|ugly|distorted)\b", re.I)
BANNED_MODEL_STYLE_RE = re.compile(r"\b(?:realistic|photorealistic|creepy|bobblehead|glossy|3d|code[- ]drawn|caricature|freaky|ugly)\b", re.I)
BANNED_COMIC_LABELS_RE = re.compile(r"\b(?:hallucinate|hallucinating|he\s+learned\s+nothing|joey\s+llm)\b", re.I)
LAZY_NOTES_RE = re.compile(r"^(?:ok|okay|pass|passed|good|looks\s+good|fine|verified|done|checked|yes|lgtm)[.!?]*$", re.I)
EPISODE_RE = re.compile(r"(?:S\d{1,2}\s*E\d{1,2}|Season\s+\d+)", re.I)
PUBLIC_REPO_PATH_RE = re.compile(r"(?:^|/)(?:skills|tutorials|podcasts)/", re.I)


def _is_meaningful_note(text: object, min_words: int = 5) -> bool:
    s = str(text or "").strip()
    if not s or LAZY_NOTES_RE.match(s):
        return False
    return len(s.split()) >= min_words


def _check_local_only_path(path_str: str, label: str, errors: list[str], base_dir: Path | None, check_files: bool) -> None:
    p = str(path_str or "").strip()
    if not p:
        errors.append(f"ART-PATH-1 {label}: missing local image file path.")
        return
    if PUBLIC_REPO_PATH_RE.search(p.replace("\\", "/")):
        errors.append(f"ART-PATH-2 {label}: path '{p}' sits inside public repo folders (skills/tutorials/podcasts); keep art/photos local only.")
    if check_files and base_dir is not None:
        cand = Path(p).expanduser()
        if not cand.is_absolute():
            cand = base_dir / cand
        if not cand.exists():
            errors.append(f"ART-PATH-1 {label}: referenced file does not exist on disk: {p}")


def build_template(kind: str, blank: bool = False) -> dict:
    ok_flag = not blank
    if kind == "face_sheet":
        names = ("Ross", "Rachel", "Monica", "Chandler", "Joey", "Phoebe")
        return {
            "deliverable_type": "face_sheet",
            "output_image": "" if blank else "~/workspace/local-art/six-faces-locked.webp",
            "style_description": "" if blank else "calm natural hand-drawn loose ink flat watercolor with paper grain",
            "identity_and_hair_only": ok_flag,
            "characters": [
                {
                    "name": nm,
                    "closeup_ref_path": "" if blank else f"~/workspace/local-art/refs/{nm.lower()}-closeup.jpg",
                    "expression": "" if blank else "calm natural slight smile, normal eyes, tidy hair",
                    "face_shape_ok": ok_flag,
                    "eyes_ok": ok_flag,
                    "brows_ok": ok_flag,
                    "nose_ok": ok_flag,
                    "lips_ok": ok_flag,
                    "hair_ok": ok_flag,
                    "observed_notes": "" if blank else f"Compared {nm} portrait side-by-side against close-up reference; nose bridge, eyes, and brow arch match."
                }
                for nm in names
            ]
        }
    if kind == "model_sheet":
        return {
            "deliverable_type": "model_sheet",
            "output_image": "" if blank else "~/workspace/local-art/model-sheet-locked.webp",
            "face_sheet_ref": "" if blank else "~/workspace/local-art/six-faces-locked.webp",
            "style_description": "" if blank else "soft cute adult cartoon with loose ink, flat watercolor, and paper grain",
            "heads_tall": 0.0 if blank else 5.5,
            "head_narrower_than_shoulders": ok_flag,
            "staring_lineup": blank,
            "heights_ordered_ok": ok_flag,
            "observed_notes": "" if blank else "Measured all six full-body heights at ~5.5 heads tall with heads narrower than shoulders and zero drift."
        }
    if kind == "spread":
        return {
            "deliverable_type": "spread",
            "output_image": "" if blank else "~/workspace/local-art/spread-01-monica-quiz.webp",
            "face_sheet_ref": "" if blank else "~/workspace/local-art/six-faces-locked.webp",
            "model_sheet_ref": "" if blank else "~/workspace/local-art/model-sheet-locked.webp",
            "joey_chandler_ref": "" if blank else "~/workspace/local-art/joey-chandler-faces.webp",
            "zoomed_crop_paths": [] if blank else ["~/workspace/local-art/crops/spread-01-faces.png"],
            "famous_scene": "" if blank else "The One with the Embryos apartment trivia quiz in Monica's living room",
            "scene_setting_researched": ok_flag,
            "landscape_orientation": ok_flag,
            "panoramic_zoom_detail": ok_flag,
            "background_people_count": -1 if blank else 10,
            "facing_viewer_count": -1 if blank else 0,
            "front_row_lineup": blank,
            "distinct_outfits_and_activities": ok_flag,
            "body_and_face_drift_checked": ok_flag,
            "zoomed_faces_audited": ok_flag,
            "face_fidelity_matches_model_sheet": ok_flag,
            "all_six_friends_present_and_unique": ok_flag,
            "seated_and_standing_scale_equal": ok_flag,
            "one_episode_unique_props_only": ok_flag,
            "only_canon_animals": ok_flag,
            "side_characters_audited": ok_flag,
            "no_caricature_or_ai_artifacts": ok_flag,
            "decoys_max_shared_traits": 99 if blank else 1,
            "canon_props_verified": ok_flag,
            "no_floating_or_covering_props": ok_flag,
            "no_real_animal_where_plush_canon": ok_flag,
            "finds": [
                {
                    "name": "" if blank else "Yellow peephole frame on purple door #20",
                    "tier": "easy",
                    "expected_count": 1,
                    "actual_count": 0 if blank else 1,
                    "season_episode": "" if blank else "S04E12"
                }
            ],
            "reviews": [
                {"reviewer": "cold-reviewer-1", "is_builder": False, "verdict": "UNTESTED" if blank else "PASS", "observed_notes": "" if blank else "Verified all six faces against locked sheet, counted 1x per find, zero drift or viewer staring."},
                {"reviewer": "cold-reviewer-2", "is_builder": False, "verdict": "UNTESTED" if blank else "PASS", "observed_notes": "" if blank else "Checked canon props, door number 20, venue-scaled background people, and single-trait decoys with zero duplicates."},
                {"reviewer": "cold-reviewer-3", "is_builder": False, "verdict": "UNTESTED" if blank else "PASS", "observed_notes": "" if blank else "Confirmed ~5.5 head proportions, distinct activities in profile/3-quarter view, and zero floating props."}
            ]
        }
    if kind == "comic_strip":
        return {
            "deliverable_type": "comic_strip",
            "output_image": "" if blank else "~/workspace/local-art/phoebe-joey-comic-v2.webp",
            "face_sheet_ref": "" if blank else "~/workspace/local-art/six-faces-locked.webp",
            "expected_title": "THE ONE WHERE THE AIn't FLUENT",
            "title_exact": "" if blank else "THE ONE WHERE THE AIn't FLUENT",
            "screen_device": "" if blank else "phone",
            "established_style_preserved": ok_flag,
            "no_caricature_or_ai_artifacts": ok_flag,
            "visible_text_audit": "" if blank else "THE ONE WHERE THE AIn't FLUENT | Step 1: Fix title | Perfect! | How you doin'?",
            "revision_of": "",
            "edit_targets": [],
            "panels": [
                {
                    "panel": 1,
                    "locked": False,
                    "faces_verified": ok_flag,
                    "zoomed_faces_audited": ok_flag,
                    "hands_and_fingers_ok": ok_flag,
                    "no_gibberish_or_clipped_text": ok_flag,
                    "bubble_tails_match_speaker": ok_flag,
                    "speaker_role_ok": ok_flag,
                    "eyeline_target": "" if blank else "Joey holding phone on Central Perk couch",
                    "has_screen": True,
                    "screen_faces_reader": ok_flag,
                    "has_popups": False,
                    "popups_from_screen": ok_flag,
                    "punchline_prop_timing_ok": ok_flag,
                    "observed_notes": "" if blank else "Phoebe gives step 1 from orange couch in yellow bubble; Joey holds phone screen facing reader with clean five-finger hands."
                }
            ]
        }
    raise ValueError(f"Unknown template type: {kind}")


def validate_deliverable(data: object, base_dir: Path | None = None, check_files: bool = False) -> list[str]:
    if not isinstance(data, dict):
        return ["ART-0 deliverable report must be a JSON object"]
    dtype = str(data.get("deliverable_type") or "").strip()
    if dtype not in VALID_TYPES:
        return [f"ART-0 deliverable_type must be one of {sorted(VALID_TYPES)} (got '{dtype}')"]

    errors: list[str] = []
    _check_local_only_path(str(data.get("output_image") or ""), "output_image", errors, base_dir, check_files)

    if dtype == "face_sheet":
        style = str(data.get("style_description") or "")
        if not style.strip() or BANNED_FACE_STYLE_RE.search(style):
            errors.append(f"ART-FACE-1 style_description '{style}' is blank or uses banned wild/crazy/generic/glossy/code-drawn style.")
        if data.get("identity_and_hair_only") is not True:
            errors.append("ART-FACE-2 locked face sheet must set identity_and_hair_only=true (never lock outfits/poses/positions).")
        chars = data.get("characters")
        if not isinstance(chars, list) or len(chars) < 6:
            errors.append("ART-FACE-3 face_sheet must list all 6 Friends characters[] inspected face by face.")
        else:
            seen_char_names = set()
            for idx, ch in enumerate(chars, 1):
                if not isinstance(ch, dict):
                    errors.append(f"ART-FACE-3 character #{idx} must be a JSON object.")
                    continue
                name = str(ch.get("name") or f"char#{idx}").strip()
                seen_char_names.add(name.lower())
                _check_local_only_path(str(ch.get("closeup_ref_path") or ""), f"{name}.closeup_ref_path", errors, base_dir, check_files)
                expr = str(ch.get("expression") or "")
                if not expr.strip() or BANNED_FACE_STYLE_RE.search(expr):
                    errors.append(f"ART-FACE-4 {name}: expression '{expr}' must be calm and natural (no wild/crazy/manic/huge eyes).")
                for fk in ("face_shape_ok", "eyes_ok", "brows_ok", "nose_ok", "lips_ok", "hair_ok"):
                    if ch.get(fk) is not True:
                        errors.append(f"ART-FACE-4 {name}: failed face-by-face anchor '{fk}' (fix failing face alone at large size).")
                if not _is_meaningful_note(ch.get("observed_notes")):
                    errors.append(f"ART-FACE-5 {name}: observed_notes must describe >=5 words of real visual comparison (no lazy 'ok'/'pass').")
            missing_friends = sorted({"ross", "rachel", "monica", "chandler", "joey", "phoebe"} - seen_char_names)
            if missing_friends:
                errors.append(f"ART-FACE-3 face_sheet missing required Friends characters: {missing_friends}.")

    elif dtype == "model_sheet":
        _check_local_only_path(str(data.get("face_sheet_ref") or ""), "face_sheet_ref", errors, base_dir, check_files)
        style = str(data.get("style_description") or "")
        if not style.strip() or BANNED_MODEL_STYLE_RE.search(style):
            errors.append(f"ART-MODEL-1 style_description '{style}' is blank or uses banned realistic/creepy/bobblehead/glossy/code-drawn style.")
        ht = data.get("heads_tall")
        if isinstance(ht, bool) or not isinstance(ht, (int, float)) or ht < 5.0 or ht > 6.0:
            errors.append(f"ART-MODEL-2 heads_tall={ht!r} outside [5.0, 6.0] (target ~5.5 heads tall: not bobblehead, not realistic).")
        if data.get("head_narrower_than_shoulders") is not True:
            errors.append("ART-MODEL-2 head_narrower_than_shoulders must be true (prevents bobblehead look).")
        if data.get("staring_lineup") is not False:
            errors.append("ART-MODEL-3 staring_lineup must be false (no front-row staring lineup).")
        if data.get("heights_ordered_ok") is not True:
            errors.append("ART-MODEL-3 heights_ordered_ok must be true (lock relative heights before spreads).")
        if not _is_meaningful_note(data.get("observed_notes")):
            errors.append("ART-MODEL-4 observed_notes must contain >=5 words of concrete proportion verification.")

    elif dtype == "spread":
        _check_local_only_path(str(data.get("face_sheet_ref") or ""), "face_sheet_ref", errors, base_dir, check_files)
        _check_local_only_path(str(data.get("model_sheet_ref") or ""), "model_sheet_ref", errors, base_dir, check_files)
        _check_local_only_path(str(data.get("joey_chandler_ref") or ""), "joey_chandler_ref", errors, base_dir, check_files)
        crops = data.get("zoomed_crop_paths")
        if not isinstance(crops, list) or not crops:
            errors.append("ART-SPREAD-5 zoomed_crop_paths must be a non-empty list of local zoomed crop image paths.")
        else:
            for idx, cp in enumerate(crops, 1):
                _check_local_only_path(str(cp or ""), f"zoomed_crop_paths[{idx}]", errors, base_dir, check_files)
        scene = str(data.get("famous_scene") or "").strip()
        if len(scene.split()) < 3 or re.search(r"\bgeneric\b", scene, re.I):
            errors.append(f"ART-SPREAD-1 famous_scene '{scene}' must name a specific recreated famous scene (never generic room).")
        if data.get("landscape_orientation") is not True:
            errors.append("ART-SPREAD-2 landscape_orientation must be true.")
        if data.get("panoramic_zoom_detail") is not True:
            errors.append("ART-SPREAD-2 panoramic_zoom_detail must be true (pulled-back wide cutaway with dense zoom-in micro-details).")
        bg = data.get("background_people_count")
        if isinstance(bg, bool) or not isinstance(bg, int) or bg < 0 or bg > 45:
            errors.append(f"ART-SPREAD-3 background_people_count={bg!r} must be 0..45 (scale naturally by venue without drowning the 6 Friends).")
        if data.get("facing_viewer_count") != 0:
            errors.append(f"ART-SPREAD-4 facing_viewer_count={data.get('facing_viewer_count')!r} must be 0 (profile/3-quarter facing each other).")
        if data.get("front_row_lineup") is not False:
            errors.append("ART-SPREAD-4 front_row_lineup must be false.")
        for bkey in (
            "scene_setting_researched",
            "distinct_outfits_and_activities",
            "body_and_face_drift_checked",
            "zoomed_faces_audited",
            "face_fidelity_matches_model_sheet",
            "all_six_friends_present_and_unique",
            "seated_and_standing_scale_equal",
            "one_episode_unique_props_only",
            "only_canon_animals",
            "side_characters_audited",
            "no_caricature_or_ai_artifacts",
            "canon_props_verified",
            "no_floating_or_covering_props",
            "no_real_animal_where_plush_canon",
        ):
            if data.get(bkey) is not True:
                errors.append(f"ART-SPREAD-5 '{bkey}' must be true before delivery.")
        dm = data.get("decoys_max_shared_traits")
        if isinstance(dm, bool) or not isinstance(dm, int) or dm > 1:
            errors.append(f"ART-SPREAD-5 decoys_max_shared_traits={dm!r} must be <= 1 (decoys never copy a Friend's face).")
        finds = data.get("finds")
        if not isinstance(finds, list) or not finds:
            errors.append("ART-SPREAD-6 finds[] must list every seek-and-find item counted in the finished art.")
        else:
            seen_names: set[str] = set()
            for idx, fn in enumerate(finds, 1):
                if not isinstance(fn, dict):
                    errors.append(f"ART-SPREAD-6 find #{idx} must be a JSON object.")
                    continue
                nm = str(fn.get("name") or "").strip()
                if not nm:
                    errors.append(f"ART-SPREAD-6 find #{idx} missing name.")
                elif nm.lower() in seen_names:
                    errors.append(f"ART-SPREAD-6 duplicate find entry '{nm}'.")
                else:
                    seen_names.add(nm.lower())
                if fn.get("expected_count") != 1 or fn.get("actual_count") != 1:
                    errors.append(
                        f"ART-SPREAD-6 find '{nm or idx}': expected_count={fn.get('expected_count')} "
                        f"actual_count={fn.get('actual_count')} (every listed find must appear exactly once, 0 duplicates)."
                    )
                ep = str(fn.get("season_episode") or "").strip()
                if not EPISODE_RE.search(ep):
                    errors.append(f"ART-SPREAD-6 find '{nm or idx}': season_episode '{ep}' must name season and episode (e.g. S04E12).")
        reviews = data.get("reviews")
        if not isinstance(reviews, list) or len(reviews) < 3:
            errors.append("ART-SPREAD-7 requires >= 3 independent non-builder reviews[] passing before delivery.")
        else:
            passing_non_builders = 0
            for idx, rv in enumerate(reviews, 1):
                if not isinstance(rv, dict):
                    errors.append(f"ART-SPREAD-7 review #{idx} must be a JSON object.")
                    continue
                if rv.get("is_builder") is not False:
                    errors.append(f"ART-SPREAD-7 review #{idx}: builders never review their own pages (is_builder must be false).")
                verdict = str(rv.get("verdict") or "").strip().upper()
                if verdict != "PASS":
                    errors.append(f"ART-SPREAD-7 review #{idx}: verdict='{verdict}' must be PASS (never round UNTESTED or FAIL up).")
                if not _is_meaningful_note(rv.get("observed_notes")):
                    errors.append(f"ART-SPREAD-8 review #{idx}: observed_notes must contain >=5 words of concrete visual findings.")
                if rv.get("is_builder") is False and verdict == "PASS":
                    passing_non_builders += 1
            if passing_non_builders < 3:
                errors.append(f"ART-SPREAD-7 only {passing_non_builders}/3 passing non-builder reviews.")

    elif dtype == "comic_strip":
        _check_local_only_path(str(data.get("face_sheet_ref") or ""), "face_sheet_ref", errors, base_dir, check_files)
        exp_t = str(data.get("expected_title") or "").strip()
        act_t = str(data.get("title_exact") or "").strip()
        if exp_t and act_t != exp_t:
            errors.append(f"ART-COMIC-1 title_exact '{act_t}' != expected_title '{exp_t}' (verify pun spelling char-by-char).")
        dev = str(data.get("screen_device") or "").strip().lower()
        if dev == "laptop" and data.get("laptop_approved") is not True:
            errors.append("ART-COMIC-2 screen_device='laptop' is banned unless laptop_approved=true (prefer phone-only staging to avoid backwards-screen geometry).")
        if data.get("established_style_preserved") is not True:
            errors.append("ART-COMIC-3 established_style_preserved must be true (keep approved art style while cutting tiny-text artifacts).")
        if data.get("no_caricature_or_ai_artifacts") is not True:
            errors.append("ART-COMIC-3 no_caricature_or_ai_artifacts must be true (natural human painting, never caricature or AI artifacts).")
        vis_txt = str(data.get("visible_text_audit") or "")
        if BANNED_COMIC_LABELS_RE.search(vis_txt):
            errors.append(f"ART-COMIC-4 visible_text_audit contains banned explicit label ('{BANNED_COMIC_LABELS_RE.search(vis_txt).group(0)}'); show visually instead.")
        is_rev = bool(str(data.get("revision_of") or "").strip()) or bool(data.get("edit_targets"))
        edit_targets = set(int(x) for x in (data.get("edit_targets") or []) if str(x).isdigit())
        if is_rev and not edit_targets:
            errors.append("ART-COMIC-8 revision comic must list non-empty edit_targets panel numbers (fix only failing panels, never re-roll whole strip).")
        panels = data.get("panels")
        if not isinstance(panels, list) or not panels:
            errors.append("ART-COMIC-5 comic_strip must audit every panel in panels[] before sending.")
        else:
            seen_p: list[int] = []
            for idx, p in enumerate(panels, 1):
                if not isinstance(p, dict):
                    errors.append(f"ART-COMIC-5 panel #{idx} must be a JSON object.")
                    continue
                pnum = p.get("panel")
                if isinstance(pnum, bool) or not isinstance(pnum, int) or pnum <= 0:
                    errors.append(f"ART-COMIC-5 panel #{idx} missing positive integer 'panel' number.")
                else:
                    seen_p.append(pnum)
                tag = f"panel {pnum or idx}"
                for pkey in (
                    "faces_verified",
                    "zoomed_faces_audited",
                    "hands_and_fingers_ok",
                    "no_gibberish_or_clipped_text",
                    "bubble_tails_match_speaker",
                    "speaker_role_ok",
                    "punchline_prop_timing_ok",
                ):
                    if p.get(pkey) is not True:
                        errors.append(f"ART-COMIC-6 {tag}: '{pkey}' must be true before sending.")
                if not str(p.get("eyeline_target") or "").strip():
                    errors.append(f"ART-COMIC-6 {tag}: missing eyeline_target (audit gaze direction on every panel).")
                if p.get("has_screen") is True and p.get("screen_faces_reader") is not True:
                    errors.append(f"ART-COMIC-6 {tag}: screen_faces_reader must be true when has_screen=true.")
                if p.get("has_popups") is True and p.get("popups_from_screen") is not True:
                    errors.append(f"ART-COMIC-6 {tag}: popups_from_screen must be true when has_popups=true.")
                if not _is_meaningful_note(p.get("observed_notes")):
                    errors.append(f"ART-COMIC-7 {tag}: observed_notes must contain >=5 words of concrete panel inspection.")
                if is_rev and isinstance(pnum, int) and pnum not in edit_targets and p.get("locked") is not True:
                    errors.append(f"ART-COMIC-8 {tag}: untouched panel must set locked=true during surgical revision.")
            if seen_p and sorted(seen_p) != list(range(1, len(seen_p) + 1)):
                errors.append(f"ART-COMIC-5 panel numbers must be sequential 1..{len(seen_p)} (got {seen_p}).")

    return errors


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="Validate image, book-spread, or comic-panel deliverable audits.")
    ap.add_argument("report", nargs="?", default="", help="Path to deliverable audit JSON")
    ap.add_argument("--template", choices=sorted(VALID_TYPES), default="", help="Print a ready-to-fill JSON template and exit 0")
    ap.add_argument("--blank", action="store_true", help="With --template, emit false/UNTESTED placeholders so every boolean must be flipped after real visual inspection")
    ap.add_argument("--check-files", action="store_true", help="Verify referenced local image paths exist on disk")
    args = ap.parse_args(argv)
    if args.template:
        print(json.dumps(build_template(args.template, blank=args.blank), indent=2))
        return 0
    if not args.report:
        ap.error("Provide a report JSON path or --template <type>")
    rpath = Path(args.report)
    data = json.loads(rpath.read_text(encoding="utf-8"))
    errs = validate_deliverable(data, base_dir=rpath.parent, check_files=args.check_files)
    if errs:
        print(f"audit_art_deliverable ({args.report}): {len(errs)} error(s)")
        for e in errs:
            print(f"  ERROR: {e}")
        return 1
    print(f"audit_art_deliverable ({args.report}): 0 errors")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
