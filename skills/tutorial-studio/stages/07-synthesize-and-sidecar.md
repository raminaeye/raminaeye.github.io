# Stage 07: Synthesize Audio in Parts, Stitch, Surgical Edits, and Sync Markers

- **Read first:** `ENV.md`, `contracts/marker-contract.md`
- **Input:** Transcript passing `audit_transcript.py <slug>` AND matching the current page hash (`tutorials/<cat>/<slug>/`).
- **Output:** Normalized MP3 on R2 (`-16 LUFS`, TP `<= -1.0 dBTP`, `96 kbps` mono `24 kHz`) + compiled `podcasts/<slug>-walkthrough-sidecar.json` passing headless Chrome verification.

## 1. Pre-Synthesis Gate (Always Run First)
1. Confirm the active audio start/hold order from `main` (and `3` proven reviews on settled bytes — stop at `3`, not `10`) before synthesizing; a transcript lock or splice brief never overrides an active audio hold.
2. **Fresh-origin census & smallest touch-up order:** Census `script`, `sidecar`, `marker`, and `shown page` on fresh origin bytes first (never trust dated splice lists or header counts). Apply the smallest fix that resolves the page: **fingerprint refresh** (if spoken text & targets match) → **sidecar/marker repair** → **part splice** (changed units only; never whole audio regeneration).
3. Confirm `audit_transcript.py <slug>` exits 0 (including `0` `TR-SWAP` `"are example"` grammar defects) and `check_markers.py --pre <slug>` has 0 errors.
4. Confirm the tutorial HTML has not changed since the transcript was written (`refresh_fingerprint.py <slug>` matches the script's recorded page hash). If the page moved, update the transcript before spending TTS tokens.
5. When reading `feedback/SPLICE-QUEUE.json`, never trust header totals alone — verify exact `units` array counts with `python3 skills/tutorial-studio/tools/audit_transcript_sync.py --check-queue feedback/SPLICE-QUEUE.json`.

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
Never regenerate a whole walkthrough to fix 1–5 units or cut a removed section.
- **Full unit binding tuple (never bare positions or short hashes):** Before synthesizing, state **counting base** (`0-based` vs `1-based`), `slug`, `0-based segmentIndex`, `1-based unit position`, `paragraph_id`, `element`, `speaker`, `occurrence`, **full spoken `sha256`** (never a short prefix), `startSeconds`, and `durationSeconds` against fresh **live site copies** (never apply post-cut indices to site bytes).
- **Exact R2 upload filename & readback:** Browser/dashboard uploads to `raminaeye-audio/podcasts/` preserve the local source filename with no rename option — always copy/rename the final MP3 to exact `<slug>-walkthrough.mp3` (never `-spliced.mp3`) before uploading, then verify public HTTP `200`, `Content-Length`, and `sha256` before updating `walkthrough-player.js` / `podcasts/manifest.json`.
- **Never degrade a fuller `measured` sidecar:** Passing a dry run without full measured timings does not authorize overwriting a shipped sidecar; compare total anchor count and `compilerMeta.timingSources` (`["measured"]`) before and after compile so a partial run never drops measured anchors to estimated.
- **Late-rebase guard:** If a rebase moves any shipped page, sidecar, or shared loader byte, re-run `rebuild_paragraphs.py` → `refresh_fingerprint.py` → `check_markers.py --post` → loader `?v=` check (`D14`) → upload → push.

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

## VM & Sidecar Integrity Guardrails (Read Before Running)
- **VM concurrency & memory gates:** Follow `../../daily-wrap-and-limits/references/vm-parallel-load.md` (many light lanes in parallel with 3-deep queues; **strictly `1` heavy TTS / `faster-whisper` job server-wide**; hold heavy starts ONLY on real pressure — `load >= 10`, CPU `> 90%` sustained `5 min`, PSI `some avg10 >= 5`/`full avg10 >= 1`, active swap, stale Chrome, or non-daemon RSS `> 2 GB` — never on `MemAvailable < 1 GB` alone).
- **Sidecar structural completeness (`SIDECAR-1` & `SIDECAR-KIND-1`):** Every shipped sidecar requires `formatVersion: 1`, non-empty `segments`, a populated `paragraphs` manifest with up-to-date `hash` values, a non-empty `audioFingerprint` matching `podcasts/manifest.json`, and valid `VALID_SEGMENT_KINDS` (`contracts/narration-contract.md`).
- **`faster-whisper` `av` & OOM guard:** Pass a decoded `float32` numpy array when PyAV decoding fails on the VM, and use `base.en` (recording any fallback from `small` plainly when available RAM sits near `1-2 GB`).
- **Exact `paragraph_id` & manifest diffing:** Carry the real `paragraph_id` in every TTS payload, never bulk-copy `podcasts/` across worktrees, and print `added / removed / changed` slug lists beside total counts whenever updating `podcasts/manifest.json` (equal totals can hide a modified slug).
- **4-leg refresh after figure/page redesigns:** Run `rebuild_paragraphs.py <slug> --apply` (refreshes individual `paragraphs` row `fp`/`hash` values so stale pre-redesign text hashes never linger under a refreshed top-level `sourceFingerprint`) and `refresh_fingerprint.py <slug> --apply` in the same pass, and bump `walkthrough-player.js?v=...` in `tutorial-nav.js` (`D14`).

## Done when
- `sync_markers.py` / `check_markers.py --post` exits 0 (`0 failures` on anchors and `topicAnchors`), and continuous playback (`MK-13`) confirms live movement (resolved markers alone never prove spoken words match the page).
- `compilerMeta.timingSources` is `["measured"]` and integrated loudness is strictly inside `-16 LUFS` (±1 LU; treat even a marginal miss such as `-17.04 LUFS` as a miss until `main` rules).

## Stop and ask the user if
- Measured word timings are unavailable on this machine.
- A full re-synthesis of an already-shipped walkthrough would be needed instead of a partial repair.
