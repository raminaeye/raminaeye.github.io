"""Unit tests for friends-seek-and-find-book audit_art_deliverable.py."""
from __future__ import annotations

import importlib.util
import unittest
from pathlib import Path

SKILL_ROOT = Path(__file__).resolve().parents[1]


def _load_tool():
    spec = importlib.util.spec_from_file_location("audit_art_deliverable", SKILL_ROOT / "tools" / "audit_art_deliverable.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


class TestArtDeliverable(unittest.TestCase):
    def test_all_four_templates_pass_zero_errors(self):
        mod = _load_tool()
        for kind in ("face_sheet", "model_sheet", "spread", "comic_strip"):
            tpl = mod.build_template(kind)
            self.assertEqual(mod.validate_deliverable(tpl), [], f"Template {kind} failed")

    def test_face_sheet_blocks_wild_eyes_public_path_and_lazy_notes(self):
        mod = _load_tool()
        bad = mod.build_template("face_sheet")
        bad["output_image"] = "skills/friends-seek-and-find-book/faces.png"
        bad["identity_and_hair_only"] = False
        bad["characters"][0]["expression"] = "crazy wild hair and huge eyes"
        bad["characters"][0]["nose_ok"] = False
        bad["characters"][0]["observed_notes"] = "looks good"
        errs = mod.validate_deliverable(bad)
        self.assertTrue(any("ART-PATH-2" in e for e in errs), errs)
        self.assertTrue(any("ART-FACE-2" in e for e in errs), errs)
        self.assertTrue(any("ART-FACE-4" in e and "expression" in e for e in errs), errs)
        self.assertTrue(any("ART-FACE-4" in e and "nose_ok" in e for e in errs), errs)
        self.assertTrue(any("ART-FACE-5" in e for e in errs), errs)

    def test_model_sheet_blocks_bobblehead_and_creepy_realistic(self):
        mod = _load_tool()
        bad = mod.build_template("model_sheet")
        bad["heads_tall"] = 4.0
        bad["head_narrower_than_shoulders"] = False
        bad["style_description"] = "creepy realistic portrait lineup"
        bad["staring_lineup"] = True
        errs = mod.validate_deliverable(bad)
        self.assertTrue(any("ART-MODEL-1" in e for e in errs), errs)
        self.assertTrue(any("ART-MODEL-2" in e and "heads_tall" in e for e in errs), errs)
        self.assertTrue(any("ART-MODEL-2" in e and "head_narrower_than_shoulders" in e for e in errs), errs)
        self.assertTrue(any("ART-MODEL-3" in e for e in errs), errs)

    def test_spread_blocks_crowds_viewer_facing_duplicates_and_builder_self_review(self):
        mod = _load_tool()
        bad = mod.build_template("spread")
        bad["famous_scene"] = "generic room"
        bad["panoramic_zoom_detail"] = False
        bad["background_people_count"] = 60
        bad["facing_viewer_count"] = 3
        bad["decoys_max_shared_traits"] = 2
        bad["zoomed_faces_audited"] = False
        bad["face_fidelity_matches_model_sheet"] = False
        bad["all_six_friends_present_and_unique"] = False
        bad["seated_and_standing_scale_equal"] = False
        bad["one_episode_unique_props_only"] = False
        bad["only_canon_animals"] = False
        bad["side_characters_audited"] = False
        bad["finds"][0]["actual_count"] = 2
        bad["finds"][0]["season_episode"] = "unknown"
        bad["reviews"][0]["is_builder"] = True
        bad["reviews"][1]["verdict"] = "UNTESTED"
        errs = mod.validate_deliverable(bad)
        self.assertTrue(any("ART-SPREAD-1" in e for e in errs), errs)
        self.assertTrue(any("ART-SPREAD-2" in e and "panoramic_zoom_detail" in e for e in errs), errs)
        self.assertTrue(any("ART-SPREAD-3" in e for e in errs), errs)
        self.assertTrue(any("ART-SPREAD-4" in e for e in errs), errs)
        self.assertTrue(any("zoomed_faces_audited" in e for e in errs), errs)
        self.assertTrue(any("face_fidelity_matches_model_sheet" in e for e in errs), errs)
        self.assertTrue(any("all_six_friends_present_and_unique" in e for e in errs), errs)
        self.assertTrue(any("seated_and_standing_scale_equal" in e for e in errs), errs)
        self.assertTrue(any("one_episode_unique_props_only" in e for e in errs), errs)
        self.assertTrue(any("only_canon_animals" in e for e in errs), errs)
        self.assertTrue(any("side_characters_audited" in e for e in errs), errs)
        self.assertTrue(any("ART-SPREAD-6" in e and "actual_count=2" in e for e in errs), errs)
        self.assertTrue(any("ART-SPREAD-6" in e and "season_episode" in e for e in errs), errs)
        self.assertTrue(any("ART-SPREAD-7" in e and "is_builder" in e for e in errs), errs)
        self.assertTrue(any("ART-SPREAD-7" in e and "UNTESTED" in e for e in errs), errs)

    def test_comic_strip_blocks_bad_title_laptop_banned_labels_and_unlocked_revisions(self):
        mod = _load_tool()
        bad = mod.build_template("comic_strip")
        bad["title_exact"] = "THE ONE WHERE AI AIN'T FLUENT"
        bad["screen_device"] = "laptop"
        bad["visible_text_audit"] = "JOEY LLM starts to hallucinate"
        bad["revision_of"] = "comic-v1.webp"
        bad["edit_targets"] = [2]
        bad["panels"].append({**bad["panels"][0], "panel": 2, "hands_and_fingers_ok": False, "screen_faces_reader": False})
        errs = mod.validate_deliverable(bad)
        self.assertTrue(any("ART-COMIC-1" in e for e in errs), errs)
        self.assertTrue(any("ART-COMIC-2" in e for e in errs), errs)
        self.assertTrue(any("ART-COMIC-4" in e for e in errs), errs)
        self.assertTrue(any("ART-COMIC-6" in e and "hands_and_fingers_ok" in e for e in errs), errs)
        self.assertTrue(any("ART-COMIC-6" in e and "screen_faces_reader" in e for e in errs), errs)
        self.assertTrue(any("ART-COMIC-8" in e and "panel 1" in e for e in errs), errs)

    def test_blank_template_joey_ref_and_zoomed_crop_paths(self):
        mod = _load_tool()
        for kind in ("face_sheet", "model_sheet", "spread", "comic_strip"):
            blank_tpl = mod.build_template(kind, blank=True)
            errs = mod.validate_deliverable(blank_tpl)
            self.assertTrue(errs, f"Blank {kind} template must fail validation")

        blank_spread = mod.build_template("spread", blank=True)
        errs = mod.validate_deliverable(blank_spread)
        self.assertTrue(any("zoomed_faces_audited" in e for e in errs), errs)
        self.assertTrue(any("face_fidelity_matches_model_sheet" in e for e in errs), errs)
        self.assertTrue(any("zoomed_crop_paths" in e for e in errs), errs)
        self.assertTrue(any("joey_chandler_ref" in e for e in errs), errs)
        self.assertTrue(any("UNTESTED" in e for e in errs), errs)

        # Deleting mandatory spread keys must also fail (cannot bypass by omitting key)
        omitted = mod.build_template("spread")
        del omitted["joey_chandler_ref"]
        del omitted["zoomed_crop_paths"]
        del omitted["panoramic_zoom_detail"]
        o_errs = mod.validate_deliverable(omitted)
        self.assertTrue(any("joey_chandler_ref" in e for e in o_errs), o_errs)
        self.assertTrue(any("zoomed_crop_paths" in e for e in o_errs), o_errs)
        self.assertTrue(any("panoramic_zoom_detail" in e for e in o_errs), o_errs)

        # Face sheet missing any of the 6 Friends fails
        short_fs = mod.build_template("face_sheet")
        short_fs["characters"] = short_fs["characters"][:3]
        fs_errs = mod.validate_deliverable(short_fs)
        self.assertTrue(any("ART-FACE-3" in e for e in fs_errs), fs_errs)


if __name__ == "__main__":
    unittest.main()
