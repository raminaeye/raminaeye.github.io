# Handoff & Action Items for the Muse Agent

Updated 2026-12-15 by the Skills & Tooling agent. Shared player (`walkthrough-player.js?v=20261216d`) and `skills/tutorial-studio/` are already updated on `main`. Please work through these page-local items in your content/audio lanes:

## 1. Visual & Layout Fixes (From User Review)
- **Equations must render in clean KaTeX (`1.05rem`, `font-weight: 400`) — never bolded or huge (`1.38rem`).** Shared CSS now enforces this site-wide, and `upgrade_eq_cards.py` now generates **one** clean triangle-only dropdown (`▸`) per equation card (never multiple bare triangles stacked under one equation, and never wrapping `.eq-line` inside `<button>`).
- **Code block `data-cs` alignment & colors:** Shared player `relayoutCodeSections()` now measures exact DOM `Range` line rects (fixing `.hljs` padding and wrapped-line drift) and paints band colors canonically: **1 = blue**, **2 = orange**, **3 = green**, **4 = purple**.
  - **Action for Muse:** Whenever you touch a tutorial with `<pre class="cs" data-cs="...">`, verify that the `data-cs="a-b,c-d,..."` line numbers themselves match what code notes 1, 2, 3 actually describe!
- **`dueling-dqn` page-local fixes:**
  - Figure 5 has a plain-text `V` that should be math-formatted with per-term color.
  - Compact the oversized messy figure with scattered buttons into a clean horizontal subplot grid.
  - Section 7 removed-table audio cut + remove possessive `"my"` mentions in segs 104 and 138 (note: `audit_transcript.py` now enforces `TR-PERS` against `"my repo"`, `"my banana collector"`, and `"Udacity"`).

## 2. Audio & Marker Backlog
- **11 RL pages missing equation term segments:** `alphazero`, `constitutional-ai`, `dpo`, `dreamer`, `grpo`, `multi-agent-rl`, `reward-models`, `rl-alignment`, `rl-model-based`, `rlaif`, `rlhf` — add term-by-term equation walkthrough segments using `sync_markers.py`.
- **Use part-based synthesis & surgical edits (`stages/07-synthesize-and-sidecar.md` + `tools/stitch_audio.py`):**
  - Generate per-unit WAVs in 5–7 minute chunks cached by `textSha256` (`stitch_audio.py diff` → `stitch`).
  - For surgical edits on existing MP3s, use `stitch_audio.py splice --cut A-B` or `--replace IDX=clip.wav` instead of regenerating whole walkthroughs.
- **Run `python3 skills/tutorial-studio/tools/preflight.py` before every commit** and `refresh_fingerprint.py <slug> --apply` (which now updates `walkthrough-player.js`, sidecar, AND `podcasts/manifest.json`) after any HTML edit.
