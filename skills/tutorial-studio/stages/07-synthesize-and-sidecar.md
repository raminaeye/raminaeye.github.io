# Stage 07: Synthesize Audio in Parts, Stitch, Surgical Edits, and Sync Markers

- **Read first:** `ENV.md`, `contracts/marker-contract.md`
- **Input:** Transcript passing `audit_transcript.py <slug>` AND matching the current page hash (`tutorials/<cat>/<slug>/`).
- **Output:** Normalized MP3 on R2 (`-16 LUFS`, TP `<= -1.0 dBTP`, `96 kbps` mono `24 kHz`) + compiled `podcasts/<slug>-walkthrough-sidecar.json` passing headless Chrome verification.

## 1. Pre-Synthesis Gate (Always Run First)
1. Confirm `audit_transcript.py <slug>` exits 0 and `check_markers.py --pre <slug>` has 0 errors.
2. Confirm the tutorial HTML has not changed since the transcript was written (`refresh_fingerprint.py <slug>` matches the script's recorded page hash). If the page moved, update the transcript before spending TTS tokens.

## 2. Generate Audio in Parts (Never Monolithic)
Always synthesize **per-unit WAVs** (24 kHz mono PCM) into a persistent cache directory (e.g. `~/.cache/wt-parts/<slug>/`) rather than one monolithic 40-minute file:
- Strip `[[...]]` tags cleanly with `align_words.strip_tags()` before TTS (Helio `avocado_v2:MAI_03`, Lily `avocado_v2:Lily`, target 175 wpm).
- Key every unit by `textSha256 = sha256(voice + "|" + clean_spoken)` in `parts-manifest.json` (`u0000.wav`, `u0001.wav`, ... — 4-digit zero-padded).
- Run TTS in **5–7 minute chunks** (or unit-by-unit) so any interruption resumes from the manifest without regenerating finished units.
- Run `faster-whisper` (`base.en`, **strictly serial — 1 whisper process at a time**) per unit WAV and store per-unit relative timestamps in `timings.json` (`{"0": [{"word": ..., "start": ..., "end": ...}], ...}`).

## 3. Stitch Parts Deterministically (`tools/stitch_audio.py`)
```bash
T=skills/tutorial-studio/tools

# Inspect which units are missing or changed vs the cache (0 wasted TTS tokens)
python3 $T/stitch_audio.py diff <slug> --cache ~/.cache/wt-parts/<slug>

# Stitch all cached unit WAVs with 12ms anti-click fades, deterministic gaps
# (0.35s same speaker, 0.45s speaker switch, 0.85s new section), loudnorm (-16 LUFS),
# and emit exact per-unit startSeconds/durationSeconds into a timing skeleton:
python3 $T/stitch_audio.py stitch <slug> --cache ~/.cache/wt-parts/<slug> \
  --out-mp3 ~/.cache/wt-work/<slug>-walkthrough.mp3 \
  --out-segments ~/.cache/wt-work/<slug>-segments.json
```

## 4. Surgical Partial Edits (Edit Only What Changed)
Never regenerate a whole walkthrough to fix 1–5 units or cut a removed section. Every apply sheet must name its **counting base** (`0-based` vs `1-based`, site indices vs post-cut indices — never apply post-cut indices to site bytes). Take splice snapshots and Drive backups of sidecars from **live site copies** (not stale local trios), and if a late rebase moves any shipped byte, re-run fingerprint → gate → version → upload → push.

### Case A: Per-unit WAV cache exists (preferred)
1. Edit only the affected unit(s) in `podcasts/<slug>-walkthrough-script.json` and run `audit_transcript.py <slug>`.
2. Run `stitch_audio.py diff <slug> --cache ~/.cache/wt-parts/<slug>` — it prints **only** the unit indices whose `textSha256` changed.
3. Re-synthesize and run `faster-whisper` (`base.en`) **only** on those changed unit WAVs, updating their entries in `timings.json`.
4. Re-run `stitch_audio.py stitch` (reuses all unchanged WAVs verbatim, applies consistent `-16 LUFS` loudnorm and 12 ms fades so seams are inaudible).
5. Re-compile markers and verify in Chrome (Step 5 below).

### Case B: Legacy monolithic MP3 (no per-unit WAV cache)
Use `stitch_audio.py splice` to cut or replace exact segment index range(s) in the existing MP3 without touching untouched audio:
```bash
# Cut removed segment(s) 120..124 (e.g. removed table) and shift all downstream sidecar timestamps automatically:
python3 $T/stitch_audio.py splice <slug> --in-mp3 ~/.cache/wt-work/<slug>-old.mp3 \
  --sidecar podcasts/<slug>-walkthrough-sidecar.json \
  --cut 120-124 \
  --out-mp3 ~/.cache/wt-work/<slug>-new.mp3 --out-sidecar podcasts/<slug>-walkthrough-sidecar.json

# Or replace segment 104 with a newly synthesized replacement WAV (loudness-matched + 15ms crossfade):
python3 $T/stitch_audio.py splice <slug> --in-mp3 ~/.cache/wt-work/<slug>-old.mp3 \
  --sidecar podcasts/<slug>-walkthrough-sidecar.json \
  --replace 104=~/.cache/wt-work/u104-new.wav \
  --out-mp3 ~/.cache/wt-work/<slug>-new.mp3 --out-sidecar podcasts/<slug>-walkthrough-sidecar.json
```
`splice` measures surrounding loudness, matches the replacement clip via `ffmpeg loudnorm`, applies 15 ms crossfades at both seams, shifts every downstream `startSeconds` by `delta = newDur - oldDur`, and updates `totalSeconds`.

## 5. Sync Markers & Verify in Headless Chrome
```bash
python3 $T/sync_markers.py <slug> --timings ~/.cache/wt-parts/<slug>/timings.json --segments ~/.cache/wt-work/<slug>-segments.json --apply
python3 $T/refresh_fingerprint.py <slug> --apply
python3 $T/check_markers.py --post <slug>
```
If only a monolithic `splice` was run (no full re-compile), run `check_markers.py --post <slug>` + `refresh_fingerprint.py <slug> --apply` and upload the new MP3 to R2.

## VM & Parallel-Throughput Guardrails (Read Before Running)
- **Proven parallel-throughput method:** Run **many light lanes in parallel** (keep queues 3-deep, wake idle lanes on completion with staggered verified assignments) while keeping **heavy work strictly 1 at a time server-wide** (TTS synthesis or `faster-whisper`).
- **Memory & CPU gates:** Available RAM `< 1 GB` holds **only new heavy starts** — never hold light lane refills. Pause sessions only on sustained CPU `> 90%` for 5 minutes. Push strictly 1 verified package at a time.
- **Sidecar structural completeness (`SIDECAR-1` & `SIDECAR-KIND-1`):** Every shipped sidecar must have `formatVersion: 1`, non-empty `segments`, a populated `paragraphs` manifest, a non-empty `audioFingerprint` matching `podcasts/manifest.json`, and valid player segment `kind` branches (enforced by both `preflight.py` and `check_markers.py --post`).
- **`faster-whisper` `av` bug:** Pass a decoded `float32` numpy array (not a raw file path) to `faster-whisper` when `av` decoding fails on the VM.
- **Load-args format:** Every TTS load-args payload must carry the real `paragraph_id` from the script so cache keys and sidecar mapping stay exact.
- **No bulk `podcasts/` worktree copies:** Extract only verified files by SHA / `totalSeconds`, merge `podcasts/manifest.json` entry-by-entry against fresh `origin/main`, and quarantine superseded audio files explicitly.
- **Fingerprint & paragraphs refresh (Option B):** After any page edit, run `rebuild_paragraphs.py <slug> --apply` (adds new figures/split code/paragraphs, protects segment-referenced legacy rows on positional shifts, keeps `segments` byte-identical, never degrades `measured` to `estimated`) and `refresh_fingerprint.py <slug> --apply` (syncs `walkthrough-player.js`, sidecar, and `podcasts/manifest.json`) in the same pass.

## Done when
- `sync_markers.py` / `check_markers.py --post` exits 0 (`0 failures` on anchors and `topicAnchors`).
- `compilerMeta.timingSources` is `["measured"]` and integrated loudness is `-16 LUFS` (±1 LU).

## Stop and ask the user if
- Measured word timings are unavailable on this machine.
- A full re-synthesis of an already-shipped walkthrough would be needed instead of a partial repair.
