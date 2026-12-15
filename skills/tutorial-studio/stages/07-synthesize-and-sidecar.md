# Stage 07: Synthesize Audio and Compile Sidecar

- **Read first:** `ENV.md`, `contracts/marker-contract.md`
- **Input:** Tagged transcript passing `check_markers.py --pre <slug>`.
- **Output:** Normalized MP3 (hosted on R2) + compiled `podcasts/<slug>-walkthrough-sidecar.json` passing `check_markers.py --post <slug>`.

## Steps
1. Strip `[[...]]` tags cleanly using `align_words.strip_tags()` before sending text to TTS (Helio `avocado_v2:MAI_03`, Lily `avocado_v2:Lily`, target 175 wpm).
2. Normalize audio to `-16 LUFS` (±1 LU), TP `≤ -1.0 dBTP`, `96 kbps` mono `24 kHz`, and obtain per-segment word timings JSON (`[{"word", "start", "end"}, ...]`) via your chosen word-timing adapter (`ENV.md`).
3. Dump fresh targets and compile the sidecar with the single generic compiler (never write a per-slug builder):
   ```bash
   python3 skills/tutorial-studio/tools/wt_targets.py <slug> --out /tmp/<slug>-targets.json
   python3 skills/tutorial-studio/tools/build_sidecar.py <slug> \
     --script podcasts/<slug>-walkthrough-script.json \
     --targets /tmp/<slug>-targets.json \
     --timings /tmp/<slug>-word-timings.json \
     --base-sidecar podcasts/<slug>-walkthrough-sidecar.json \
     --out podcasts/<slug>-walkthrough-sidecar.json
   ```
4. Verify every anchor in headless Chrome using the player's own code:
   ```bash
   python3 skills/tutorial-studio/tools/check_markers.py --post <slug>
   ```

## Done when
- `check_markers.py --post <slug>` exits 0 (0 anchor failures, 0 topic failures).
- `compilerMeta.timingSources` is `["measured"]` (not `["estimated"]`) before shipping live.

## Stop and ask Ramin if
- Measured word timings are unavailable on this machine (ask which timing source to use).
- A re-synthesis would be needed (generate once only).
