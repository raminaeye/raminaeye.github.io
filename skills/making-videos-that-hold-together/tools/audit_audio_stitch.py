#!/usr/bin/env python3
"""Generic multi-track audio plan & stitch verifier (making-videos-that-hold-together).

Zero external dependencies (stdlib wave/struct/math) so any environment or CI
runner can verify audio plans and stitched WAV mixes deterministically:
  AUD-1: Plan sequence gate (storyboard_approved == true, audition_completed == true).
  AUD-2: Scene-indexed music map (every scene covered, zero single-track wall across >= 3 scenes).
  AUD-3: Zero butt joints (every non-hard_cut join must declare overlap_s > 0 or crossfade_s > 0).
  AUD-4: Explicit listen_verdict == 'PASS' required per join and cue (levels alone never pass).
  AUD-5: SFX discipline (0 consecutive identical hit sample IDs; vocalizer_count == onscreen_vocalizers).
  AUD-6: Unintended silence detector on WAV mix (fails on any silence >= min_silence_s outside planned_silences).
  AUD-7: Cue-vs-bed RMS margin check when cues WAV and music WAV stems are provided.
  AUD-8: Disallowed track reuse guard (checks both scenes[].music_track_id and music_tracks[]) + LRA dynamics floor.
  AUD-9: Anti-noise Foley check (bans white/pink/brown/static/synth noise, requires recognizable_eyes_closed, detects raw per-channel WAV clipping).

Usage:
  python3 skills/making-videos-that-hold-together/tools/audit_audio_stitch.py --plan audio_plan.json [--mix mix.wav] [--cues cues.wav --music music.wav]
"""
from __future__ import annotations

import argparse
import json
import math
import re
import struct
import sys
import wave
from pathlib import Path

BANNED_NOISY_SFX_RE = re.compile(r"(?:white|pink|brown|raw|static|synth)[_\s-]?noise|^noise$|^static$|unverified[_\s-]?synth", re.I)
LAZY_LISTEN_RE = re.compile(r"^(?:ok|okay|pass|passed|good|sounds\s+good|fine|verified|done|checked|yes|lgtm)[.!?]*$", re.I)


def build_template() -> dict:
    """Return a ready-to-fill strict audio_plan.json template so weak agents never omit AUD-4/AUD-9 fields."""
    return {
        "storyboard_approved": True,
        "audition_completed": True,
        "scenes": [
            {"scene": 1, "music_track_id": "cue-01-tension"},
            {"scene": 2, "music_track_id": "cue-02-action"},
            {"scene": 3, "music_track_id": "cue-03-relief"},
        ],
        "joins": [
            {
                "type": "overlap_tail",
                "overlap_s": 0.6,
                "listen_verdict": "PASS",
                "listen_notes": "Listened across 3.8s-4.4s tail overlap; percussion blends smoothly with zero click or gap."
            }
        ],
        "sfx_events": [
            {
                "sample_id": "kettle_whistle_clean",
                "source_type": "extracted_foley",
                "sounds_like_noise": False,
                "recognizable_eyes_closed": True,
                "vocalizer_count": 0,
                "onscreen_vocalizers": 0,
                "listen_verdict": "PASS",
                "listen_notes": "Eyes-closed check at 1.2s clearly reads as a metal kettle whistle, zero hiss or static."
            }
        ],
        "planned_silences": [],
        "cues": [
            {
                "start": 1.1,
                "end": 1.7,
                "min_margin_db": 4.0,
                "listen_verdict": "PASS",
                "listen_notes": "Kettle whistle cuts cleanly above ducked guitar bed with crisp transient attack."
            }
        ]
    }


def _has_real_listen_notes(obj: dict) -> bool:
    s = str(obj.get("listen_notes") or "").strip()
    return bool(s) and not LAZY_LISTEN_RE.match(s) and len(s.split()) >= 5


def _read_wav_mono_and_clip_count(path: Path, clip_threshold: int = 32766) -> tuple[int, list[float], int]:
    """Read 16-bit PCM WAV -> (sample_rate, mono_samples, raw_clipped_channel_samples)."""
    with wave.open(str(path), "rb") as wf:
        sr = wf.getframerate()
        nch = wf.getnchannels()
        sw = wf.getsampwidth()
        nframes = wf.getnframes()
        raw = wf.readframes(nframes)
    if sw != 2:
        raise ValueError(f"Only 16-bit PCM WAV supported (got sample width {sw} bytes in {path})")
    total_samples = nframes * nch
    ints = struct.unpack(f"<{total_samples}h", raw)
    clipped = sum(1 for v in ints if abs(v) >= clip_threshold)
    if nch == 1:
        return sr, [s / 32768.0 for s in ints], clipped
    mono = [sum(ints[i : i + nch]) / (nch * 32768.0) for i in range(0, total_samples, nch)]
    return sr, mono, clipped


def _rms_db(samples: list[float]) -> float:
    if not samples:
        return -120.0
    ms = sum(x * x for x in samples) / len(samples)
    if ms <= 1e-12:
        return -120.0
    return 10.0 * math.log10(ms)


def detect_silences(
    samples: list[float],
    sr: int,
    threshold_db: float = -45.0,
    min_duration_s: float = 0.25,
    window_s: float = 0.05,
) -> list[tuple[float, float]]:
    win = max(1, int(sr * window_s))
    silences: list[tuple[float, float]] = []
    in_sil = False
    start_s = 0.0
    for idx in range(0, len(samples), win):
        chunk = samples[idx : idx + win]
        db = _rms_db(chunk)
        t = idx / sr
        if db <= threshold_db:
            if not in_sil:
                in_sil = True
                start_s = t
        else:
            if in_sil:
                if (t - start_s) >= min_duration_s:
                    silences.append((round(start_s, 3), round(t, 3)))
                in_sil = False
    if in_sil:
        end_s = len(samples) / sr
        if (end_s - start_s) >= min_duration_s:
            silences.append((round(start_s, 3), round(end_s, 3)))
    return silences


def _overlaps_planned(gap: tuple[float, float], planned: list[dict], tol: float = 0.12) -> bool:
    gs, ge = gap
    for p in planned:
        ps = float(p.get("start", -1e9)) - tol
        pe = float(p.get("end", -1e9)) + tol
        if gs >= ps and ge <= pe:
            return True
    return False


def validate_audio_plan(
    plan: dict,
    mix_wav: Path | None = None,
    cues_wav: Path | None = None,
    music_wav: Path | None = None,
    strict: bool = False,
) -> list[str]:
    errors: list[str] = []
    if plan.get("storyboard_approved") is not True:
        errors.append("AUD-1 storyboard_approved must be true before audition/stitch")
    if plan.get("audition_completed") is not True:
        errors.append("AUD-1 audition_completed must be true before final stitch")

    scenes = plan.get("scenes") or []
    if not scenes:
        errors.append("AUD-2 plan.scenes must list scene-indexed music assignments")
    else:
        tracks = {
            str(s.get("music_track_id", "")).strip()
            for s in scenes
            if str(s.get("music_track_id", "")).strip().lower() not in ("", "silence", "room_tone")
        }
        if len(scenes) >= 3 and len(tracks) <= 1:
            errors.append("AUD-2 multi-scene audio plan cannot reuse a single music_track_id across all scenes")

    # Joins: ban butt joints + require listen_verdict == PASS
    for idx, j in enumerate(plan.get("joins") or [], start=1):
        jtype = str(j.get("type", "")).lower()
        overlap = float(j.get("overlap_s", 0) or 0)
        xfade = float(j.get("crossfade_s", 0) or 0)
        if jtype != "hard_cut" and overlap <= 0 and xfade <= 0:
            errors.append(f"AUD-3 join #{idx} is a butt joint (set overlap_s > 0 or crossfade_s > 0, or type='hard_cut')")
        if str(j.get("listen_verdict", "")).upper() != "PASS":
            errors.append(f"AUD-4 join #{idx} missing listen_verdict='PASS' (levels alone never pass)")
        if strict and not _has_real_listen_notes(j):
            errors.append(f"AUD-4 join #{idx} strict mode requires listen_notes (>= 5 words describing heard transition; no lazy 'ok'/'pass')")

    # SFX & vocalizer checks
    prev_sample = None
    for idx, ev in enumerate(plan.get("sfx_events") or [], start=1):
        sid = ev.get("sample_id")
        if sid and sid == prev_sample:
            errors.append(f"AUD-5 sfx_event #{idx} repeats consecutive identical sample_id '{sid}'")
        prev_sample = sid
        if "vocalizer_count" in ev and "onscreen_vocalizers" in ev:
            if ev["vocalizer_count"] != ev["onscreen_vocalizers"]:
                errors.append(
                    f"AUD-5 sfx_event #{idx} vocalizer_count={ev['vocalizer_count']} != onscreen_vocalizers={ev['onscreen_vocalizers']}"
                )
        if str(ev.get("listen_verdict", "")).upper() != "PASS":
            errors.append(f"AUD-4 sfx_event #{idx} missing or failed listen_verdict='PASS'")
        if "time_stretch_ratio" in ev:
            tsr = float(ev["time_stretch_ratio"])
            if tsr < 0.80 or tsr > 1.25:
                errors.append(f"AUD-5 sfx_event #{idx} time_stretch_ratio={tsr:.2f} outside [0.80, 1.25] (risks vocal/foley distortion)")
        # AUD-9: Anti-noise SFX gate (must sound like real recognizable Foley, never static/white noise)
        src_type = str(ev.get("source_type", "")).strip()
        if src_type and BANNED_NOISY_SFX_RE.search(src_type):
            errors.append(f"AUD-9 sfx_event #{idx} uses banned noisy source_type '{src_type}' (use clean real extracted Foley)")
        if ev.get("sounds_like_noise") is True:
            errors.append(f"AUD-9 sfx_event #{idx} flagged sounds_like_noise=true (replace with clean recognizable Foley)")
        if "recognizable_eyes_closed" in ev and ev["recognizable_eyes_closed"] is not True:
            errors.append(f"AUD-9 sfx_event #{idx} failed recognizable_eyes_closed test")
        if strict:
            if not src_type:
                errors.append(f"AUD-9 sfx_event #{idx} strict mode requires explicit source_type (e.g. 'extracted_foley')")
            if ev.get("recognizable_eyes_closed") is not True:
                errors.append(f"AUD-9 sfx_event #{idx} strict mode requires recognizable_eyes_closed=true")
            if not _has_real_listen_notes(ev):
                errors.append(f"AUD-4 sfx_event #{idx} strict mode requires listen_notes (>= 5 words describing heard sound)")

    # Optional disallowed_track_ids check across BOTH music_tracks[] AND scenes[].music_track_id
    disallowed = {str(t).strip() for t in (plan.get("disallowed_track_ids") or []) if str(t).strip()}
    if disallowed:
        for idx, tr in enumerate(plan.get("music_tracks") or [], start=1):
            tid = str(tr.get("track_id", "")).strip()
            if tid in disallowed:
                errors.append(f"AUD-8 music_track #{idx} reuses disallowed track_id '{tid}'")
        for idx, sc in enumerate(plan.get("scenes") or [], start=1):
            tid = str(sc.get("music_track_id", "")).strip()
            if tid in disallowed:
                errors.append(f"AUD-8 scene #{idx} reuses disallowed music_track_id '{tid}'")

    # Optional loudness range (LRA) dynamics floor
    if plan.get("measured_lra_lu") is not None and plan.get("min_lra_lu") is not None:
        if float(plan["measured_lra_lu"]) < float(plan["min_lra_lu"]):
            errors.append(
                f"AUD-8 measured_lra_lu={plan['measured_lra_lu']} < min_lra_lu={plan['min_lra_lu']} (over-compressed dynamics)"
            )

    # Always require explicit listen_verdict='PASS' on every cue (even when WAV stems omitted)
    for idx, cue in enumerate(plan.get("cues") or [], start=1):
        if str(cue.get("listen_verdict", "")).upper() != "PASS":
            errors.append(f"AUD-4 cue #{idx} missing listen_verdict='PASS'")
        if strict and not _has_real_listen_notes(cue):
            errors.append(f"AUD-4 cue #{idx} strict mode requires listen_notes (>= 5 words describing heard cue)")

    # Unintended silence & raw per-channel clipping detection on stitched mix WAV
    if mix_wav is not None:
        if not mix_wav.exists():
            errors.append(f"AUD-6 mix WAV not found: {mix_wav}")
        else:
            sr, samples, clipped = _read_wav_mono_and_clip_count(mix_wav)
            if clipped >= 8:
                errors.append(f"AUD-9 hard digital clipping detected in stitched mix WAV ({clipped} clipped samples)")
            sil_thr = float(plan.get("silence_threshold_db", -45.0))
            sil_min = float(plan.get("min_silence_s", 0.25))
            planned = plan.get("planned_silences") or []
            for gap in detect_silences(samples, sr, threshold_db=sil_thr, min_duration_s=sil_min):
                if not _overlaps_planned(gap, planned):
                    errors.append(f"AUD-6 unintended silence detected in mix at {gap[0]}s..{gap[1]}s (not in planned_silences)")

    # Cue-vs-music RMS margin check when stems provided
    if cues_wav is not None or music_wav is not None:
        if cues_wav is None or not cues_wav.exists() or music_wav is None or not music_wav.exists():
            errors.append("AUD-7 both --cues and --music WAV files must exist when either is specified")
        else:
            sr_c, s_c, _ = _read_wav_mono_and_clip_count(cues_wav)
            sr_m, s_m, _ = _read_wav_mono_and_clip_count(music_wav)
            for idx, cue in enumerate(plan.get("cues") or [], start=1):
                t0 = float(cue.get("start", 0))
                t1 = float(cue.get("end", t0 + 0.5))
                min_margin = float(cue.get("min_margin_db", 3.0))
                c_db = _rms_db(s_c[int(t0 * sr_c) : int(t1 * sr_c)])
                m_db = _rms_db(s_m[int(t0 * sr_m) : int(t1 * sr_m)])
                margin = c_db - m_db
                if margin < min_margin:
                    errors.append(
                        f"AUD-7 cue #{idx} ({t0}s..{t1}s) buried: cue={c_db:.1f}dB vs music={m_db:.1f}dB (margin {margin:.1f}dB < {min_margin:.1f}dB)"
                    )

    return errors


def main() -> int:
    ap = argparse.ArgumentParser(description="Validate video audio plan, stitch joins, silences, and cue margins.")
    ap.add_argument("--plan", default="", help="Path to audio_plan.json")
    ap.add_argument("--template", action="store_true", help="Print a ready-to-fill strict audio_plan.json template")
    ap.add_argument("--strict", action="store_true", help="Require source_type, recognizable_eyes_closed, and concrete listen_notes on every join/SFX/cue")
    ap.add_argument("--mix", default=None, help="Optional stitched 16-bit PCM WAV mix for silence detection")
    ap.add_argument("--cues", default=None, help="Optional cues stem WAV for cue-vs-music margin check")
    ap.add_argument("--music", default=None, help="Optional music stem WAV for cue-vs-music margin check")
    args = ap.parse_args()
    if args.template:
        print(json.dumps(build_template(), indent=2))
        return 0
    if not args.plan:
        ap.error("Provide --plan <audio_plan.json> or --template")

    plan = json.loads(Path(args.plan).read_text(encoding="utf-8"))
    errors = validate_audio_plan(
        plan,
        mix_wav=Path(args.mix) if args.mix else None,
        cues_wav=Path(args.cues) if args.cues else None,
        music_wav=Path(args.music) if args.music else None,
        strict=args.strict,
    )
    if errors:
        print(f"audit_audio_stitch ({args.plan}): {len(errors)} error(s)")
        for e in errors:
            print(f"  ERROR: {e}")
        return 1
    print(f"audit_audio_stitch ({args.plan}): 0 errors")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
