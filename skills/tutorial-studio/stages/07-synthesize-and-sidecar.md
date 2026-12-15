# Stage 07: Synthesize Audio and Sync Markers

- **Read first:** `ENV.md`, `contracts/marker-contract.md`
- **Input:** Transcript passing `audit_transcript.py <slug>`.
- **Output:** Normalized MP3 on R2 + compiled `podcasts/<slug>-walkthrough-sidecar.json` passing headless Chrome verification.

## Steps
1. Strip `[[...]]` tags cleanly with `align_words.strip_tags()` before TTS (Helio `avocado_v2:MAI_03`, Lily `avocado_v2:Lily`, target 175 wpm).
2. Normalize MP3 to `-16 LUFS` (±1 LU), TP `≤ -1.0 dBTP`, `96 kbps` mono `24 kHz`, and export word timestamps JSON (either per-segment dict or raw flat faster-whisper word list).
3. Run the one-command automatic marker syncer with your word timestamps:
   ```bash
   python3 skills/tutorial-studio/tools/sync_markers.py <slug> --timings /tmp/<slug>-words.json --apply
   ```
   This automatically dumps live player targets, preserves manual tags + auto-tags the rest, compiles `podcasts/<slug>-walkthrough-sidecar.json`, and verifies **every single marker** in headless Chrome.

## Done when
- `sync_markers.py` exits 0 (`0 failures` on anchors and `topicAnchors`).
- `compilerMeta.timingSources` is `["measured"]` before shipping live.

## Stop and ask the user if
- Measured word timings are unavailable on this machine.
- A re-synthesis would be needed (generate once only).
