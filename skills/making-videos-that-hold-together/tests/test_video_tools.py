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


if __name__ == "__main__":
    unittest.main()
