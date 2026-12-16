# Feedback Report

Collected for the separate skills model. Sessions do not change skills. They follow `skills/tutorial-studio/SKILL.md` and record new feedback here.

_Processed 2026-12-16 (2-agent audit of all 1,206 lines → implemented & verified on `main`, `walkthrough-player.js?v=20261216e`):_
- **Dead `.eq-drop-head` & `.fig-drop-head` buttons on 154 pages:** Fixed globally via universal delegated click handler in `tutorial-nav.js` (covers all 193 pages including `multitask-field-guide`, `ica`, `nmf`, `tsne`, `reco`, `linear-algebra`, `probability`, `adc`, `lti-convolution`, guarded against double-toggle).
- **SVG clipping / lowercased attributes (`multitask-field-guide` Figure 7 & 1,177 SVGs):** Restored SVG camelCase (`viewBox`, `clipPath`, `markerWidth`, `refX`, etc.) across all 1,177 `.svg` files and added permanent `restore_svg_case()` guard in `build_page.py`.
- **`wt_targets` returning empty `terms: {}` & unguarded KaTeX CDN:** Added unpkg fallback CDN + `sitemath:error` event in `site-math.js`, updated `waitForKatex()` to wait on `sitemath:ready`/`sitemath:error` (`wt_targets rl-policy-gradients` now returns all 66 live `[data-k]` terms!).
- **Figure dropdowns across all 193 pages:** Added universal `enhanceFigDrops()` + `.fig-drop` triangle CSS in `walkthrough-player.js` (multi-sentence figure notes automatically collapse into minimized triangle `.fig-drop` dropdowns without shifting unit enumeration).
- **Orphaned `L1..L5` (`eq-ltag`) spans:** Removed all 16 stray `eq-ltag` spans in `rlhf` (12) and `constitutional-ai` (4) + refreshed fingerprints.
- **`openEqDrop()` fallback & `band`/`code` `topicAnchor` kind:** Added to `walkthrough-player.js` and `build_sidecar.py`.
- **Sanctioned paragraphs-only sidecar rebuilder:** Added `skills/tutorial-studio/tools/rebuild_paragraphs.py` (refreshes `paragraphs[].fp`/`hash` while keeping `segments` byte-identical).
- **Tool & skill hardening:** Measured-timing protection (`--allow-estimated`) + `--segments` input in `build_sidecar.py`, stale-anchor clearing on `stitch_audio.py splice --replace`, `build_page.py --verify` root HTML cleanup (`--keep-html`), broadened `TR-PERS`/`LY-2` in `audit_transcript.py`, resolved all skill doc contradictions (`SKILL.md`, `07-synthesize-and-sidecar.md`, `09-publish.md` R2 200 gate), and added `stages/10-notebooklm-episode.md`.

## Open Items (Content / Muse / Kurama Lanes — See Also `feedback/FOR-MUSE.md`)
1. **8 Multitask pages with hand-built HTML equations (88 lines, zero KaTeX):** `mgda`, `multitask-intro`, `gradnorm`, `gradvac`, `multitask-field-guide`, `multitask-training-loop`, `pcgrad`, `uncertainty-weighting` — convert to KaTeX `\(\displaystyle ...\)` matching `rl-policy-gradients`.
2. **5 `data-cs` author line-number adjustments:** `torl`, `search-rl`, `moe-expert-parallelism`, `mixture-of-experts`, `deepseek`.
3. **11 RL pages term-key packages (now unblocked by `wt_targets` fix):** push staged 281 keys + run `sync_markers.py --timings`.
4. **6 Agents pages paragraphs manifest refresh:** run `python3 skills/tutorial-studio/tools/rebuild_paragraphs.py <slug> --apply` (validate on `agents-intro` first).
5. **Dueling DQN Figure 5 plain-text `V` & 7-unit audio splice + LLM1 R2 uploads.**
