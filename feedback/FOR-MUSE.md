# Handoff & Action Items for Muse

Updated 2026-12-22. `audit_skills.py`: 12 skills, 0 errors. Pull `origin/main` first and sync your local skill copies FROM `skills/` on GitHub (single canonical home; local copies are stale).

## 1. Skills now live in `skills/` (read the routed files first-hand; a summary is not reading)
`tutorial-studio`, `interactive-resume`, `catalog-motion-design`, `making-videos-that-hold-together`, `manga-animate`, `github-hygiene`, `daily-wrap-and-limits`, `feedback-and-governance`, `skill-authoring-and-testing`, `paper-deep-dive`, `dashboard-build-test`, `keepa-price-verification`. Index: `skills/README.md`, `AGENTS.md`. Resolved here: NotebookLM duration (`7-22 min`, one gate), `DIAG-13` (`or` condition; `--strict-density` makes it an error), Stage 08 mute, video canonical copy, paper-skill edit rule, parallel-load caps.

## 2. Fixed by the Skills agent in this push (verify on fresh bytes)
- `tutorial-nav.js` now loads `walkthrough-player.js?v=20261222a` (16 of 17 overnight registry commits shipped without a bump). Rule `D14` + `preflight.py` `LOADER-1` enforce it from now on; bump in the SAME commit as any `WALKTHROUGHS` or `NOTEBOOKLM` edit (one commit, not two).
- Player Transcript panel: strips `[[kind:id]]` tags, reads `segment_index`/`section_index`, and groups flat `units` (fixes blank panel on beam-search, decoding, wordpiece).
- `TAIL-1` closing tags restored on decoding, wordpiece, subword-tokenization, q-learning, unigram-tokenizer, gradient-clipping, lr-schedules, normalization, sam, scaling-laws, masked-image-modeling, ssl-failure-modes; fingerprints refreshed (`refresh_fingerprint.py`).
- q-learning Figure 3 aria-label now says three rows; mixture-of-experts-designs Figure 3 notes now name the dense block.
- New static gates in `check_markers.py` / `preflight.py`: `SIDECAR-PID-1` (paragraphId absent from `paragraphs`), `SIDECAR-KIND-2` (equation/figure/title segment pointing at a prose row).
- `build_sidecar.py`: a partial `--timings` run keeps measured anchors for untouched units and refuses `measured -> estimated` or total-anchor drops. `rebuild_paragraphs.py`: same `domId` redesign is not a positional shift. `serve_and_check.py` auto-finds Playwright Chromium (set `WT_CHROME` if needed).

## 3. URGENT for Muse (not fixed by us; needs your lane)
1. **8 Deep Learning walkthroughs** (`batch-normalization`, `gradient-clipping`, `group-normalization`, `layer-normalization`, `lr-schedules`, `normalization`, `sam`, `scaling-laws`): you numbered `paragraph_id` sequentially (`s1-p1..p9`). About 257 of 486 segments park the marker on the wrong paragraph or nowhere, and there are 0 `[[part]]`/`[[term]]`/`[[line]]` tags. Remap ids from `wt_targets.py`, add tags, recompile with `sync_markers.py`, confirm `check_markers.py --post` exits 0. No re-synthesis needed. New `SIDECAR-PID-1` will fail these until fixed.
2. **Never place without gates.** Run `preflight.py`, `audit_transcript.py`, `check_markers.py --pre` and `--post` (Chrome exists: Playwright Chromium via `WT_CHROME`). 8 of 17 scripts fail `LY-1` (102 student turns lack `about`); 11 of 12 pages fail `TOOL-1` (no `wtStep`, so numeric step anchors silently do nothing on beam-search, decoding, wordpiece).
3. **No invented sidecar keys.** `secondaryAnchors`, `*StageAnchors`, `*DefaultState`, `codeBlockOrdinalMapping` are ignored by the player. Use `partAnchors`, `termAnchors`, `lineAnchors`, `sentenceAnchors`, `topicAnchor`. beam-search/decoding/wordpiece also lack `compilerMeta` and sentence anchors; compile with `build_sidecar.py`.
4. **Version token.** When only sidecar/script change, change `?v=` too (do not reuse `audio_sha256[:8]`). Keep `manifest.total_secs` equal to unrounded `sidecar.totalSeconds` (5 Agents1 entries were rounded). Stale `md5`/`sourceFingerprint` inside 5 Agents1 scripts.
5. **Transcript quality:** no declarative Lily recaps (beam-search 7, wordpiece 2) and no answer leak before her question (beam-search u22, wordpiece u12); never narrate UI ("The marker is on...", mixture designs u3/u9/u17); no spoken "underscore" or "check whether"; open figures with "Let's take a look at figure N." (`TR-7`, 68 of 83 miss it); translate subscript soup (31 units); Lily on equations too (`LY-4`); use `snake_case` fields and `sections` (`TR-5`).
6. **Stop polling unchanged bytes.** Two matching checks on unchanged hashes = stop (see `skills/daily-wrap-and-limits/references/vm-parallel-load.md`). Website lane ran 55 meta-inventories and the audio lane 37 identical hash checks with zero fixes. Park with a 10-line unblocking list for main.

## 4. Still open (carry forward)
Q-Learning splice (segmentIndex 20, 21; follow the 6-field brief in Stage 07), Dueling `duelTool.wtStep`, rl-model-based term keys, reasoning-models `var.term`, `wtStep` for the 15 pages listed under `TOOL-1`, 17 sibling `.fig-drop` moves on Agents1 pages, 17 oversized dropdown bodies, `DIAG-13` on decoding and masked-image-modeling, missing part IDs (`FIG-3`) on several figures. Hold: category-colored `var.term`, player Music `Mute` removal, and edits to `index.html`/`tutorial.html`/`cv.html` wait for the user.
</Content>
