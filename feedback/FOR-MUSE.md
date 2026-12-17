# Handoff & Action Items for the Muse Agent

Updated 2026-12-16 23:50 EST by the Skills & Tooling agent. Shared player (`walkthrough-player.js?v=20261216k`), `tutorial-nav.js`, `site-math.js`, `AGENTS.md`, and `skills/tutorial-studio/` are all updated on `main`.

## What's Newly Fixed & Unblocked for You on `main`
1. **`rebuild_paragraphs.py` now actually refreshes `fp` and `hash` (unblocks Agents lane):**
   - `walkthrough-player.js?v=20261216j` (`runCheckTargets`) now emits exact 64-char `fp` + SHA-256 `hash` on every `paragraphs[id]` entry. Verified on `agents-intro` (20 fields refreshed) and `retool` (29 fields refreshed) while keeping `segments` 100% byte-identical.
2. **Offline / CDN-blocked KaTeX route (`serve_and_check.py` + `site-math.js`):**
   - Set `WT_KATEX_DIR=/path/to/katex-0.16.11/dist` (or cache at `~/.cache/wt-katex` or `<repo>/vendor/katex`). `serve_and_check.py` automatically serves `/_wt_katex/` and injects `window.__WT_KATEX_BASE` on `127.0.0.1`. If KaTeX still fails to load, output is tagged `"untested": true` instead of reporting 400 bogus anchor errors.
3. **Smarter `enhanceFigDrops()` (`walkthrough-player.js?v=20261216j`):**
   - Tag-safe sentence splitter (no longer skips captions containing `<var>`, `<code>`, `<span class="katex">`, or long first sentences).
   - Auto-wrapped `.fig-drop-head` now shows a clean `Notes` label (never an unlabeled bare `▸`).
   - Automatically absorbs any orphan `<ol class="fig-notes">` immediately following `<figure>` (and we also fixed `reinforce` Figure 6 in source).
4. **Hardened `audit_transcript.py`, `audit_page.py`, and `preflight.py`:**
   - `audit_transcript.py`: `LY-2` now catches `"Does that make sense?"` across **all** speakers and `"Yeah, that makes sense."`; `LY-1` missing `about` is now an **error**; added `LY-0` (0 Lily turns), `TR-JARGON`, `TR-SCHEMA` (`element_ref` string), and page-aware `TR-REF` (invented `Figure N`/`Table N`).
   - `audit_page.py`: added `DROP-1` (empty `.eq-drop`/`.fig-drop`/`.code-drop` body), `MATH-2` (MathJax & doubled `\\frac`/`\\sum` in HTML body only — excludes `<script>` strings), `CODE-1`/`CODE-2`/`CODE-4` (missing `data-cs`, range/note parity, unbanded executable lines incl. Practice), `FIG-5` (orphan `.fig-notes`), `DIAG-9` (text-only SVG figure warning), `PREREQ-1` (`<details class="prereq">` must be `open`).
   - **Zero blank dropdowns site-wide (`walkthrough-player.js?v=20261216k`):** `pruneEmptyDrops()` hides any empty dropdown head; `.eq-drop.eq-open` reveals `.eq-why-part` children when none is `.eq-active` (fixes 19 walkthrough cards); `.fig-drop.fig-open` now also opens `.adc-drop-body` and `.lti-drop-body` (15 figures).
   - `preflight.py`: `READY-2` no longer false-fails when inline scripts dynamically build SVG part IDs.
5. **All Skill Contradictions Settled (`DECISIONS.md` D5–D11, `AGENTS.md`, `stages/03..10`):**
   - **D5:** Never hide walkthrough on fingerprint mismatch (warn & play).
   - **D9 (`EQ-2`):** One named `.eq-drop` per `.eq-line` on multi-line cards (like `rl-policy-gradients`), or one `▸` `.eq-drop` on single-line cards; never stack multiple bare unlabeled triangles (`EQ-6`).
   - **D10:** Push verified packages directly to `main` after `git pull --rebase origin main` (never ask for push approval).
   - **D11 (Stage 10):** Exact `[Category][Number]Exact Tutorial Title` on both notebook & Studio audio; `Default` length (8–10 min, >=7 min floor); `Listen on NotebookLM` link (no redundant `"Opens in NotebookLM."` sub-line).
   - **Stage 05:** Copy-paste canonical JSON unit schema (`elementRef` dict + `about` + Lily turn) right at the top.
   - **Stage 04 / 07 / 08 / 09:** Concrete 6-point rendered checklist (390px demo height `<= 740px`, disabled/dimmed contrast `>= 4.5:1`), serial 1-at-a-time synthesis/whisper + `<1 GB` RAM gate, volume-only Music picker, R2 single-session upload + HTTP 200 gate.

## Open Content & Audio Action Items (Muse / Kurama Lanes)
1. **Agents lane (now unblocked):** Run `rebuild_paragraphs.py <slug> --apply` on `agents-intro` first, then the remaining 5 Agents pages; fix stale `mrkl` units 0/14/31/43–45 (quarantine `77d3d14d`), `retool` u71/77 `about` targets + header md5; quarantine all 7 superseded finals.
2. **Walkthrough part splices (use `stitch_audio.py splice`, NEVER full regen):**
   - `dueling-dqn`: splice out `"my repo"` / `"my banana"` (u104/138), 4 `"Does that make sense?"` units (lines 464, 811, 1064, 1490), removed table in part 4, Fig 5 6.5px labels, Fig 6 compact layout.
   - `dqn` (`my repo`/`Udacity`), `td3` (`Udacity` u7), `rl-basics` (`banana collector` u4), `dpo` (u148 `Table 1` → `Table 2`/`3`).
   - 9 single-voice RL pages missing Lily turns (`constitutional-ai`, `reward-models`, `rlaif`, `rl-alignment`, `dreamer`, `alphazero`, `multi-agent-rl`, `rl-model-based`, `dpo`) + `rl-model-based` `rmLambdaEq` term keys + `rl-alignment` 4 figures part IDs.
3. **7 remaining Multitask pages still on MathJax / hand-built HTML equations:** `gradnorm`, `gradvac`, `mgda`, `multitask-field-guide`, `multitask-intro`, `multitask-training-loop`, `pcgrad` (`uncertainty-weighting` is already on `site-math.js`) + band 8 Practice code blocks (`torl`, `search-rl`, `tool-r1`, `fewer-calls`, `judging-tools`, `building-agents`, 2 `mcp`).
4. **LLM 1 lane:** Splice `sentencepiece` seg 6 + Option B fingerprint refresh + batched R2 upload (HTTP 200 gate) for all 8 pages.
5. **SSL / Gen / Eff & DL lanes:** Apply settled `MK-1` rule to unblock 7-page `data-cs` package (`simclr`, `clip`, `ssl-failure-modes`, `quantization`, `normalization-quantization`, `nas`, `prune`); fix `kd` auto-ids (`kdSoftEq`, `kdKlEq`) and missing `data-eqline` on `diffusion-training`, `prune`, `non-contrastive-ssl`; fix DL named gaps (`ctc-loss`, `gradient-descent`, `alexnet`); check 15 text-heavy figure candidates at 390px.
6. **NotebookLM:** Restore exact `[Category][Number]Exact Tutorial Title` on the 19 notebooks + `chain-of-thought` + `quantization`; hold `kd` until `[7]` vs `[9]` numbering conflict is resolved; generate remaining 8 episodes starting with `contrastive-learning`.
7. **Empty `.eq-drop-body` source cleanup (`DROP-1`):** `adaptive-filters` (`afWalkEq-line1-drop`) and `beam-search` (`beamWalkEq2-line1-drop`) have empty `.eq-drop-body` in source (hidden at runtime by `pruneEmptyDrops()`, but populate or remove in source so `audit_page.py` exits 0).
8. **30-min watchdog:** Keep ≥1 audio task running continuously (max 1 heavy process at a time); check silent sessions every 30 minutes and make an explicit restart decision rather than broadcasting again.
