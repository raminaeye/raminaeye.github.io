"""Unit tests for generic video storyboard and audio-stitch tools."""
from __future__ import annotations

import importlib.util
import math
import os
import struct
import tempfile
import unittest
import wave
from pathlib import Path

SKILL_ROOT = Path(__file__).resolve().parents[1]


def _load_tool(name: str):
    spec = importlib.util.spec_from_file_location(name, SKILL_ROOT / "tools" / f"{name}.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def _write_tone_wav(path: Path, sr: int, segments: list[tuple[float, float]]) -> None:
    """Write a 16-bit mono PCM WAV where each segment is (duration_s, amplitude 0..1)."""
    samples: list[int] = []
    t_idx = 0
    for dur, amp in segments:
        n = int(round(dur * sr))
        for _ in range(n):
            v = amp * math.sin(2.0 * math.pi * 440.0 * t_idx / sr)
            samples.append(max(-32767, min(32767, int(v * 32767))))
            t_idx += 1
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(struct.pack(f"<{len(samples)}h", *samples))


class TestVideoTools(unittest.TestCase):
    def test_storyboard_validates_sequential_music_and_continuity(self):
        sb = _load_tool("audit_storyboard")
        good = [
            {
                "scene": i,
                "description": f"Beat {i}",
                "image": f"scene-{i:02d}.png",
                "expected_count": 2,
                "visible_count": 2,
                "duplicates": 0,
                "missing": 0,
                "costume_match": True,
                "prop_match": True,
                "has_interaction": True,
                "style_purity": True,
                "stationary_props_locked": True,
                "on_screen_text_mode": "name_only",
                "music_track_id": f"track-{i}",
            }
            for i in (1, 2, 3)
        ]
        self.assertEqual(sb.validate_storyboard(good, max_cast=2), [])

        # Single music track across 3 scenes + gap in numbering + style leak + invalid caption mode
        bad = [
            {**good[0], "scene": 1, "music_track_id": "one-song", "style_purity": False},
            {**good[1], "scene": 2, "music_track_id": "one-song", "on_screen_text_mode": "full_captions"},
            {**good[2], "scene": 4, "music_track_id": "one-song", "has_interaction": False},
        ]
        errs = sb.validate_storyboard(bad, max_cast=2)
        self.assertTrue(any("sequential" in e for e in errs), errs)
        self.assertTrue(any("single music_track_id" in e for e in errs), errs)
        self.assertTrue(any("style_purity" in e for e in errs), errs)
        self.assertTrue(any("on_screen_text_mode" in e for e in errs), errs)
        self.assertTrue(any("has_interaction" in e for e in errs), errs)

    def test_audio_stitch_detects_unintended_silence_butt_joints_and_buried_cues(self):
        aud = _load_tool("audit_audio_stitch")
        sr = 8000
        with tempfile.TemporaryDirectory() as tmp:
            tmp_p = Path(tmp)
            mix_wav = tmp_p / "mix.wav"
            cues_wav = tmp_p / "cues.wav"
            music_wav = tmp_p / "music.wav"

            # Mix has 0.5s tone, 0.5s dead silence (0.5..1.0s), 0.5s tone
            _write_tone_wav(mix_wav, sr, [(0.5, 0.4), (0.5, 0.0), (0.5, 0.4)])
            # Loud cue (0.6) vs ducked music (0.1) during 0.0..0.5s; buried cue (0.05) vs loud music (0.5) during 1.0..1.5s
            _write_tone_wav(cues_wav, sr, [(0.5, 0.6), (0.5, 0.0), (0.5, 0.05)])
            _write_tone_wav(music_wav, sr, [(0.5, 0.1), (0.5, 0.1), (0.5, 0.5)])

            good_plan = {
                "storyboard_approved": True,
                "audition_completed": True,
                "scenes": [
                    {"scene": 1, "music_track_id": "t1"},
                    {"scene": 2, "music_track_id": "t2"},
                    {"scene": 3, "music_track_id": "t3"},
                ],
                "joins": [{"type": "overlap_tail", "overlap_s": 0.6, "listen_verdict": "PASS"}],
                "sfx_events": [
                    {"sample_id": "hit_a", "vocalizer_count": 1, "onscreen_vocalizers": 1, "listen_verdict": "PASS"},
                    {"sample_id": "hit_b", "listen_verdict": "PASS"},
                ],
                "planned_silences": [{"start": 0.48, "end": 1.02}],
                "cues": [{"start": 0.05, "end": 0.45, "min_margin_db": 6.0, "listen_verdict": "PASS"}],
            }
            self.assertEqual(aud.validate_audio_plan(good_plan, mix_wav, cues_wav, music_wav), [])

            # Unplanned silence + butt joint + missing listen_verdict + buried cue + consecutive SFX + vocalizer mismatch
            bad_plan = {
                "storyboard_approved": False,
                "audition_completed": True,
                "scenes": [
                    {"scene": 1, "music_track_id": "same"},
                    {"scene": 2, "music_track_id": "same"},
                    {"scene": 3, "music_track_id": "same"},
                ],
                "joins": [{"type": "crossfade", "overlap_s": 0, "crossfade_s": 0, "listen_verdict": "PENDING"}],
                "sfx_events": [
                    {"sample_id": "hit_a", "vocalizer_count": 2, "onscreen_vocalizers": 1},
                    {"sample_id": "hit_a"},
                ],
                "planned_silences": [],
                "cues": [{"start": 1.05, "end": 1.45, "min_margin_db": 3.0, "listen_verdict": "PASS"}],
            }
            errs = aud.validate_audio_plan(bad_plan, mix_wav, cues_wav, music_wav)
            self.assertTrue(any("AUD-1" in e for e in errs), errs)
            self.assertTrue(any("AUD-2" in e for e in errs), errs)
            self.assertTrue(any("AUD-3" in e for e in errs), errs)
            self.assertTrue(any("AUD-4" in e for e in errs), errs)
            self.assertTrue(any("AUD-5" in e for e in errs), errs)
            self.assertTrue(any("AUD-6" in e for e in errs), errs)
            self.assertTrue(any("AUD-7" in e for e in errs), errs)

            # New AUD-8 / strict listen_verdict / time_stretch_ratio / LRA checks (without WAV stems)
            strict_bad = {
                "storyboard_approved": True,
                "audition_completed": True,
                "disallowed_track_ids": ["old-locked-track"],
                "music_tracks": [{"track_id": "old-locked-track"}],
                "measured_lra_lu": 2.1,
                "min_lra_lu": 5.0,
                "sfx_events": [{"sample_id": "meow_1", "time_stretch_ratio": 1.6}],
                "cues": [{"start": 0.1, "end": 0.4}],
            }
            s_errs = aud.validate_audio_plan(strict_bad)
            self.assertTrue(any("AUD-4" in e and "sfx_event" in e for e in s_errs), s_errs)
            self.assertTrue(any("AUD-4" in e and "cue" in e for e in s_errs), s_errs)
            self.assertTrue(any("time_stretch_ratio" in e for e in s_errs), s_errs)
            self.assertTrue(any("disallowed track_id" in e for e in s_errs), s_errs)
            self.assertTrue(any("measured_lra_lu" in e for e in s_errs), s_errs)

            # AUD-9 anti-noise SFX gate
            noisy = {
                "storyboard_approved": True,
                "audition_completed": True,
                "sfx_events": [
                    {
                        "sample_id": "buzz_1",
                        "source_type": "white_noise_synth",
                        "sounds_like_noise": True,
                        "recognizable_eyes_closed": False,
                        "listen_verdict": "PASS",
                    }
                ],
            }
            n_errs = aud.validate_audio_plan(noisy)
            self.assertTrue(any("AUD-9" in e and "white_noise_synth" in e for e in n_errs), n_errs)
            self.assertTrue(any("AUD-9" in e and "sounds_like_noise" in e for e in n_errs), n_errs)
            self.assertTrue(any("AUD-9" in e and "recognizable_eyes_closed" in e for e in n_errs), n_errs)

    def test_storyboard_blocks_camera_facing_mid_drift_nonsense_and_deadpan_faces(self):
        sb = _load_tool("audit_storyboard")
        bad = [
            {
                "scene": 1,
                "description": "Hero stares at camera, morphs mid-clip, neutral face, random floating blender",
                "image": "scene-01.png",
                "expected_count": 1,
                "visible_count": 1,
                "duplicates": 0,
                "missing": 0,
                "costume_match": True,
                "prop_match": True,
                "facing_screen": True,
                "eyeline_target": "camera",
                "start_identity_ok": True,
                "mid_identity_ok": False,
                "end_identity_ok": True,
                "physical_plausibility_ok": False,
                "no_nonsense_objects": False,
                "follows_instructions": False,
                "facial_emotion": "neutral",
                "emotion_readable_on_face": False,
            }
        ]
        errs = sb.validate_storyboard(bad, max_cast=2)
        self.assertTrue(any("SB-8" in e and "facing_screen" in e for e in errs), errs)
        self.assertTrue(any("SB-8" in e and "eyeline_target" in e for e in errs), errs)
        self.assertTrue(any("SB-9" in e and "mid_identity_ok" in e for e in errs), errs)
        self.assertTrue(any("SB-9" in e and "physical_plausibility_ok" in e for e in errs), errs)
        self.assertTrue(any("SB-9" in e and "follows_instructions" in e for e in errs), errs)
        self.assertTrue(any("SB-10" in e and "facial_emotion" in e for e in errs), errs)
        self.assertTrue(any("SB-10" in e and "emotion_readable_on_face" in e for e in errs), errs)

    def test_audit_plan_rejects_fake_summary_plan_and_passes_real_plan(self):
        plan_mod_path = SKILL_ROOT.parent / "feedback-and-governance" / "tools" / "audit_plan.py"
        spec = importlib.util.spec_from_file_location("audit_plan", plan_mod_path)
        ap_mod = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(ap_mod)

        fake_plan = {
            "sources_read": [],
            "user_requirements": [{"requirement": "No camera staring", "mapped_step_ids": []}],
            "steps": [{"id": "s1", "action": "fix it", "expected_output": "", "audit_check": "looks good"}],
            "risks_and_mitigations": [{"risk": "bugs", "mitigation": "check"}],
            "adversarial_reviews": [{"flaw_found": "none", "plan_change_made": ""}],
            "post_build_audit": ["looks good"],
        }
        f_errs = ap_mod.validate_plan(fake_plan)
        for code in ("PLAN-1", "PLAN-2", "PLAN-3", "PLAN-4", "PLAN-5", "PLAN-6"):
            self.assertTrue(any(code in e for e in f_errs), f"Expected {code} in {f_errs}")

        real_plan = {
            "sources_read": ["skills/making-videos-that-hold-together/SKILL.md", "feedback/FEEDBACK-REPORT.md"],
            "user_requirements": [
                {"requirement": "No duplicate characters and no camera staring", "mapped_step_ids": ["s1"]},
                {"requirement": "Clean Foley SFX, never static noise", "mapped_step_ids": ["s2"]},
            ],
            "explicit_rejects": [
                {"do_not_do": "Do not let character face the screen", "enforced_by": "audit_storyboard.py SB-8"}
            ],
            "steps": [
                {
                    "id": "s1",
                    "action": "Lock 1-2 character frames with partner eyelines and expressive facial acting",
                    "expected_output": "scene-01.png..scene-03.png + storyboard.json",
                    "audit_check": "python3 skills/making-videos-that-hold-together/tools/audit_storyboard.py storyboard.json",
                },
                {
                    "id": "s2",
                    "action": "Extract clean Foley SFX and mix per-scene overlapping music stems",
                    "expected_output": "mix.wav, cues.wav, music.wav, audio_plan.json",
                    "audit_check": "python3 skills/making-videos-that-hold-together/tools/audit_audio_stitch.py --plan audio_plan.json --mix mix.wav",
                },
            ],
            "risks_and_mitigations": [
                {"risk": "Duplicate character in frame", "mitigation": "Cap cast <= 2 and verify duplicates==0 in SB-3"},
                {"risk": "Mid-clip character identity drift", "mitigation": "Sample 2s/5s/8s frames and verify start/mid/end identity in SB-9"},
                {"risk": "SFX sounds like static noise", "mitigation": "Use real extracted Foley and pass AUD-9 eyes-closed check"},
            ],
            "adversarial_reviews": [
                {
                    "round": 1,
                    "flaw_found": "Scene 2 lacked a specific facial emotion and risked neutral expression",
                    "plan_change_made": "Added explicit 'wide-eyed panic' emotion + SB-10 face check to s1",
                }
            ],
            "post_build_audit": [
                "Run audit_storyboard.py + audit_audio_stitch.py with 0 errors",
                "Inspect 2s/5s/8s frames of every clip for identity, eyeline, emotion, and plausibility",
            ],
        }
        self.assertEqual(ap_mod.validate_plan(real_plan), [])

        # Edge cases caught in cold self-audit: blank sources_read, dangling mapped_step_ids, filler plan_change_made
        edge_plan = {
            **real_plan,
            "sources_read": ["   "],
            "user_requirements": [{"requirement": "Valid req", "mapped_step_ids": ["s1", "nonexistent"]}],
            "adversarial_reviews": [{"flaw_found": "Found issue", "plan_change_made": "none"}],
        }
        e_errs = ap_mod.validate_plan(edge_plan)
        self.assertTrue(any("PLAN-1" in e for e in e_errs), e_errs)
        self.assertTrue(any("PLAN-2" in e for e in e_errs), e_errs)
        self.assertTrue(any("PLAN-5" in e for e in e_errs), e_errs)

    def test_self_audit_edge_cases_hygiene_clipping_and_substrings(self):
        sb = _load_tool("audit_storyboard")
        aud = _load_tool("audit_audio_stitch")
        # SB-8 substring camera bypass + SB-10 substring neutral bypass + "calm" allowed
        sub_bad = [
            {
                "scene": 1, "description": "Look at camera", "image": "s1.png",
                "expected_count": 1, "visible_count": 1, "duplicates": 0, "missing": 0,
                "costume_match": True, "prop_match": True,
                "eyeline_target": "directly at the camera",
                "facial_emotion": "deadpan expressionless stare",
                "scale_ok": False, "anatomy_ok": False, "damage_persists": False, "reference_mode": "invalid",
            }
        ]
        errs = sb.validate_storyboard(sub_bad, max_cast=2)
        self.assertTrue(any("SB-7" in e and "scale_ok" in e for e in errs), errs)
        self.assertTrue(any("SB-8" in e for e in errs), errs)
        self.assertTrue(any("SB-10" in e for e in errs), errs)

        # Positive overrides: facing_camera_allowed=True + calm serene emotion allowed
        ok_override = [
            {
                "scene": 1, "description": "Requested direct address", "image": "s1.png",
                "expected_count": 1, "visible_count": 1, "duplicates": 0, "missing": 0,
                "costume_match": True, "prop_match": True,
                "facing_screen": True, "facing_camera_allowed": True, "eyeline_target": "camera",
                "facial_emotion": "calm warm smile", "emotion_readable_on_face": True,
            }
        ]
        self.assertEqual(sb.validate_storyboard(ok_override, max_cast=2), [])

        # AUD-8 scenes[].music_track_id disallowed + AUD-9 hard clipping WAV detection
        with tempfile.TemporaryDirectory() as tmp:
            clip_wav = Path(tmp) / "clipped.wav"
            _write_tone_wav(clip_wav, 8000, [(0.1, 1.0)])
            c_errs = aud.validate_audio_plan(
                {
                    "storyboard_approved": True,
                    "audition_completed": True,
                    "disallowed_track_ids": ["old-song"],
                    "scenes": [{"scene": 1, "music_track_id": "old-song"}],
                },
                mix_wav=clip_wav,
            )
            self.assertTrue(any("AUD-8" in e and "old-song" in e for e in c_errs), c_errs)
            self.assertTrue(any("AUD-9" in e and "clipping" in e for e in c_errs), c_errs)

        # SB-11 stitch-joint continuity: reject < 2.0s micro-stitches and failed pre/post joint checks
        micro = [
            {
                "scene": 1, "description": "Micro stitch", "image": "s1.png",
                "expected_count": 1, "visible_count": 1, "duplicates": 0, "missing": 0,
                "costume_match": True, "prop_match": True,
                "duration_s": 1.0, "pre_joint_ok": False, "post_joint_ok": False,
            }
        ]
        m_errs = sb.validate_storyboard(micro, max_cast=2)
        self.assertTrue(any("SB-11" in e and "duration_s" in e for e in m_errs), m_errs)
        self.assertTrue(any("SB-11" in e and "pre_joint_ok" in e for e in m_errs), m_errs)
        self.assertTrue(any("SB-11" in e and "post_joint_ok" in e for e in m_errs), m_errs)

        # SB-12 surgical revision: untouched scenes must stay locked & byte-identical; targeted scenes must carry character_ref + anchor
        bad_rev = {
            "revision_of": "v1_cut.mp4",
            "edit_targets": [2],
            "scenes": [
                {
                    "scene": 1, "description": "Untouched opening", "image": "s1.png",
                    "expected_count": 1, "visible_count": 1, "duplicates": 0, "missing": 0,
                    "costume_match": True, "prop_match": True,
                    "locked": False, "previous_asset_sha256": "aaa111", "asset_sha256": "bbb222",
                },
                {
                    "scene": 2, "description": "Targeted fix", "image": "s2.png",
                    "expected_count": 1, "visible_count": 1, "duplicates": 0, "missing": 0,
                    "costume_match": True, "prop_match": True,
                },
            ],
        }
        r_errs = sb.validate_storyboard(bad_rev, max_cast=2)
        self.assertTrue(any("SB-12" in e and "locked=true" in e for e in r_errs), r_errs)
        self.assertTrue(any("SB-12" in e and "asset_sha256" in e for e in r_errs), r_errs)
        self.assertTrue(any("SB-12" in e and "character_ref" in e for e in r_errs), r_errs)
        self.assertTrue(any("SB-12" in e and "pre_anchor_frame" in e for e in r_errs), r_errs)

        good_rev = {
            "revision_of": "v1_cut.mp4",
            "edit_targets": [2],
            "scenes": [
                {
                    "scene": 1, "description": "Untouched opening", "image": "s1.png",
                    "expected_count": 1, "visible_count": 1, "duplicates": 0, "missing": 0,
                    "costume_match": True, "prop_match": True,
                    "locked": True, "previous_asset_sha256": "aaa111", "asset_sha256": "aaa111",
                },
                {
                    "scene": 2, "description": "Targeted fix", "image": "s2.png",
                    "expected_count": 1, "visible_count": 1, "duplicates": 0, "missing": 0,
                    "costume_match": True, "prop_match": True,
                    "character_ref": "char_sheet.png", "pre_anchor_frame": "s1_last.png",
                    "duration_s": 3.5, "pre_joint_ok": True, "post_joint_ok": True,
                },
            ],
        }
        self.assertEqual(sb.validate_storyboard(good_rev, max_cast=2), [])

        # Strict templates pass --strict, and omitting fields or writing lazy notes FAILS --strict
        self.assertEqual(sb.validate_storyboard(sb.build_template(revision=False), max_cast=2, strict=True), [])
        self.assertEqual(sb.validate_storyboard(sb.build_template(revision=True), max_cast=2, strict=True), [])
        minimal_omitted = [{
            "scene": 1, "description": "Missing strict fields", "image": "s1.png",
            "expected_count": 1, "visible_count": 1, "duplicates": 0, "missing": 0,
            "costume_match": True, "prop_match": True, "observed_evidence": "looks good",
        }]
        s_errs = sb.validate_storyboard(minimal_omitted, max_cast=2, strict=True)
        self.assertTrue(any("anchor_image" in e for e in s_errs), s_errs)
        self.assertTrue(any("eyeline_target" in e for e in s_errs), s_errs)
        self.assertTrue(any("facial_emotion" in e for e in s_errs), s_errs)
        self.assertTrue(any("start_identity_ok" in e for e in s_errs), s_errs)
        self.assertTrue(any("duration_s" in e for e in s_errs), s_errs)
        self.assertTrue(any("observed_evidence" in e for e in s_errs), s_errs)

        aud = _load_tool("audit_audio_stitch")
        self.assertEqual(aud.validate_audio_plan(aud.build_template(), strict=True), [])
        lazy_aud = aud.build_template()
        lazy_aud["joins"][0]["listen_notes"] = "ok"
        del lazy_aud["sfx_events"][0]["source_type"]
        del lazy_aud["sfx_events"][0]["recognizable_eyes_closed"]
        a_errs = aud.validate_audio_plan(lazy_aud, strict=True)
        self.assertTrue(any("join #1" in e and "listen_notes" in e for e in a_errs), a_errs)
        self.assertTrue(any("source_type" in e for e in a_errs), a_errs)
        self.assertTrue(any("recognizable_eyes_closed" in e for e in a_errs), a_errs)

        # audit_hygiene passes on real repo
        hyg_path = SKILL_ROOT.parent / "github-hygiene" / "tools" / "audit_hygiene.py"
        spec = importlib.util.spec_from_file_location("audit_hygiene", hyg_path)
        hyg = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(hyg)
        self.assertEqual(hyg.audit_repo_hygiene(SKILL_ROOT.parents[1]), [])


if __name__ == "__main__":
    unittest.main()
