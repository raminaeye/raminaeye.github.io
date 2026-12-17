# Feedback Report

Collected for the separate skills model. Sessions do not change skills. They follow `skills/tutorial-studio/SKILL.md` and record new feedback here.

_Processed 2026-12-16 22:45 EST (2-agent audit of all 1,256 lines from 08:56–21:00 EST → implemented & verified on `main`, `walkthrough-player.js?v=20261216j`):_
- **`rebuild_paragraphs.py` 0-fields bug (Lane B #4):** Fixed `runCheckTargets()` in `walkthrough-player.js?v=20261216j` to emit exact 64-char `fp` + SHA-256 `hash` on every `paragraphs[id]` entry; verified on `agents-intro` (20 fields) and `retool` (29 fields) with `segments` byte-identical.
- **Offline / CDN-blocked KaTeX route (Lane B #3):** Added `WT_KATEX_DIR` / `~/.cache/wt-katex` / `vendor/katex` local `/_wt_katex/` serving in `serve_and_check.py` + `window.__WT_KATEX_BASE` hook in `site-math.js` + `untested: true` flag on KaTeX load failure.
- **`enhanceFigDrops()` coverage & bare `▸` head (Lane A #2, Math/SSL lanes):** Replaced fragile regex with tag-safe sentence splitter (`splitFirstSentenceHtml`), added visible `Notes` label on auto-created `.fig-drop-head`, absorbed orphan sibling `<ol class="fig-notes">` at runtime, and moved `reinforce` Figure 6 `<ol class="fig-notes">` into `.fig-drop` in source.
- **`audit_transcript.py` upgrades (Lane B #5, DL/Walkthrough lanes):** `LY-2` now checks `"Does that make sense?"` across **all** speakers and `"Yeah, that makes sense."`; promoted `LY-1` missing `about` to **error**; added `LY-0` (0 Lily turns), `TR-JARGON`, `TR-SCHEMA` (`element_ref` string), and page-aware `TR-REF` (invented `Figure N`/`Table N`).
- **`audit_page.py` & `preflight.py` upgrades (Lane A #1/#2/#10, Math/DL/Audio lanes):** Added `MATH-2` (MathJax & doubled `\\frac`/`\\sum`), `CODE-1`/`CODE-2`/`CODE-4` (`data-cs` existence, range/note parity, unbanded executable lines incl. Practice), `FIG-5` (orphan `.fig-notes`), `DIAG-9` (text-only SVG figure heuristic), `PREREQ-1` (`<details class="prereq">` open at rest), and JS-built SVG part-ID support in `preflight.py` `READY-2`.
- **All skill/doc contradictions settled (`AGENTS.md`, `SKILL.md`, `DECISIONS.md` D5–D11, `ENV.md`, `contracts/*.md`, `stages/03..10`):**
  - Rewrote **D5** (never hide walkthrough on fingerprint mismatch), added **D9** (`EQ-2` multi-line named drops vs single-line card drop), **D10** (push directly to `main` with `git pull --rebase`), **D11** (NotebookLM exact `[Category][Number]Exact Tutorial Title` + `Listen on NotebookLM` link matching `podcast-player.js`).
  - Removed stale `"Music picker has Mute/Unmute"` from Stage 08 (volume slider only), fixed `"on a work branch"` in Stage 03, fixed duplicate step `4.` & added R2 single-session route in Stage 09, added copy-paste JSON unit schema in Stage 05, concrete 6-point rendered checklist in Stage 04, and VM/synthesis guardrails in Stage 07.

## Open Items (Content / Muse / Kurama Lanes — See `feedback/FOR-MUSE.md`)
1. **Agents lane:** Run `rebuild_paragraphs.py <slug> --apply` across the 6 Agents pages (`agents-intro` first) + quarantine superseded finals + fix `mrkl`/`retool` unit defects.
2. **Walkthrough splices & RL gaps:** `dueling-dqn`, `dqn`, `td3`, `rl-basics`, `dpo` splices; 9 single-voice RL pages missing Lily; `rl-model-based` `rmLambdaEq` keys; `rl-alignment` 4 figures part IDs.
3. **7 Multitask pages (MathJax → KaTeX)** + **8 Practice code blocks** + **SSL/Gen/Eff `data-cs`/`kd`/`data-eqline`** + **DL named gaps** + **15 text-heavy figure phone checks**.
4. **LLM 1 batched R2 upload** (HTTP 200 gate) & **NotebookLM bracketed title restoration / remaining 8 episodes**.
