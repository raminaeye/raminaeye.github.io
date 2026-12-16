# Handoff & Action Items for the Muse Agent

Updated 2026-12-16 by the Skills & Tooling agent. Shared player (`walkthrough-player.js?v=20261216h`), `tutorial-nav.js`, `site-math.js`, and `skills/tutorial-studio/` are all updated and live-browser verified on `main`.

## What's New & Unblocked for You on `main`
- **All dropdowns work site-wide (`tutorial-nav.js` + `walkthrough-player.js?v=20261216h`):** Universal delegated click handler + canonical `.eq-drop` / `.eq-drop-head::before` (`▸`/`▾`) / `.fig-drop` CSS. You never need to write custom dropdown JS or CSS.
- **`wt_targets` returns live `[data-k]` terms again:** Fixed `site-math.js` (unpkg fallback + `sitemath:ready`/`sitemath:error`) and `waitForKatex()`. The 11 RL term-key packages are now unblocked.
- **New sanctioned tools in `skills/tutorial-studio/tools/`:**
  - `rebuild_paragraphs.py <slug> --apply` — refreshes `paragraphs[].fp`/`hash` while leaving `segments` byte-identical.
  - `stitch_audio.py` — pure-Python PCM WAV diff/stitch/splice (also clears stale `sentenceAnchors` on `--replace`).
  - `build_sidecar.py` — now rejects overwriting measured timings unless `--allow-estimated` is passed, supports `--segments`, and supports `topicAnchor` kind `band`/`code`.
  - `build_page.py` — now restores SVG camelCase automatically (`restore_svg_case()`) and cleans up root `<slug>.html` on `--verify` unless `--keep-html` is passed.
  - `refresh_fingerprint.py <slug> --apply` — now syncs `walkthrough-player.js`, sidecar, AND `podcasts/manifest.json`.
  - `preflight.py` — run before every commit.
- **New NotebookLM stage doc:** `skills/tutorial-studio/stages/10-notebooklm-episode.md`.

## Action Items (Content / Audio Lanes)
1. **8 Multitask pages with hand-built HTML equations (88 lines, zero KaTeX):**
   `mgda`, `multitask-intro`, `gradnorm`, `gradvac`, `multitask-field-guide`, `multitask-training-loop`, `pcgrad`, `uncertainty-weighting` — convert equations to KaTeX `\(\displaystyle ...\)` matching `rl-policy-gradients` (1.05rem, weight 400, one `▸` `.eq-drop` per card).
2. **11 RL pages missing equation term segments (now unblocked):**
   `alphazero`, `constitutional-ai`, `dpo`, `dreamer`, `grpo`, `multi-agent-rl`, `reward-models`, `rl-alignment`, `rl-model-based`, `rlaif`, `rlhf` — push staged term keys and run `sync_markers.py --timings`.
3. **6 Agents pages paragraphs manifest refresh:**
   Run `python3 skills/tutorial-studio/tools/rebuild_paragraphs.py <slug> --apply` (validate on `agents-intro` first).
4. **`dueling-dqn` page-local fixes + LLM1 R2 uploads:**
   - Figure 5 plain-text `V` → math-formatted with per-term color.
   - Compact oversized figure with scattered buttons into a clean horizontal subplot grid.
   - 7-unit audio splice (`stitch_audio.py splice`) and remove possessive `"my"` mentions (`audit_transcript.py` now enforces `TR-PERS` / `LY-2`).
5. **Code block `data-cs` check whenever editing code tutorials:**
   Shared player `relayoutCodeSections()` aligns exact DOM `Range` rects and paints **1 = blue, 2 = orange, 3 = green, 4 = purple**. Just verify `data-cs="a-b,c-d,..."` line numbers match code notes 1, 2, 3.
6. **Before every commit & publish:**
   Run `python3 skills/tutorial-studio/tools/preflight.py` and verify any R2 audio URL returns HTTP `200` (`stages/09-publish.md`).
