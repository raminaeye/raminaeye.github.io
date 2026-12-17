# Feedback Report

Collected for the separate skills model. Sessions do not change skills. They follow `skills/tutorial-studio/SKILL.md` and record new feedback here.

_Processed 2026-12-17 06:45 EST (full audit of 2026-12-16 23:56–23:57 & 2026-12-17 06:16 collections → implemented & live-browser verified on `main`, `walkthrough-player.js?v=20261217a`):_
- **Stepped & unlabeled `.eq-drop` fix (`reward-models` Fig 7 + all 66 `syncEq` cards, `walkthrough-player.js?v=20261217a`):**
  - Fixed `.eq-drop.eq-open` CSS to reveal **both** `.eq-why` AND `.eq-why-part` when no line is `.eq-active` (previously only matched `.eq-why-part`, leaving `.eq-why` blank on step 1).
  - Added `enhanceEqDrops()` so every empty `.eq-drop-head` gets a visible label (`"Equation explanation"` / `"Explanation"`) — zero tiny bare unlabeled `▸` triangles on phones.
  - Split `reward-models` `#rmWalkEq` into two named `.eq-drop`s (`"Pair score and sigmoid chance"`, `"Pairwise loss"`), matching `DECISIONS.md` D9, and added `EQ-7` detector in `audit_page.py`.
- **Duplicate figure caption + `"Figure N shows..."` prose (`FIG-DUP`, 214 figures site-wide):**
  - Merged duplicate intros on `reward-models` Figure 7 & Figure 8 and `probes` Figure 1 & Figure 2 ("say it once for every figure, like code").
  - Added `FIG-DUP` detector to `audit_page.py` and rule to `contracts/page-contract.md` & `contracts/failure-modes.md`.
- **ResNet `TR-REF` false positive fixed (`audit_transcript.py`):** `max_fig` / `max_tbl` now check `max(tag_count, max_numbered_caption)`; `audit_transcript.py resnet` now exits **0** (`0 errors`).
- **Rulings & recurring Math/DL/Audio/Ops lessons encoded into `skills/tutorial-studio/`:**
  - DL underscore ruling (`TR-8`): speak underscore identifiers as plain words (never say `"underscore"` aloud) — unblocks `gru`.
  - ADC/LTI rulings (`FOR-MUSE.md`): load spoken text authoritative; `eq-sift` primary card for LTI u36.
  - Math recurring classes (`page-contract.md`, `failure-modes.md`, `stages/04-audit-page.md`): `>= 2000 ms` Play text-step hold + per-readout `aria-live="polite"`, `>= 24px` slider height + focus ring + printed ends, composited contrast `>= 4.5:1` across dimmed/ghost/hover/disabled/`<canvas>`, visible prerequisite chip takeaways at rest (never `title="..."`), acronyms/setup/conditions at rest before demo/card.
  - `UNTESTED` honesty rule (`stages/08-verify-playback.md`): never round R2 200 / sidecar / registry up to verified phone marker movement.

## Open Items (Content / Muse / Kurama Lanes — See `feedback/FOR-MUSE.md`)
1. **DL lane:** Place `resnet` (unblocked) & `gru-lstm`; start `gru` synthesis under `TR-8` underscore rule; fix DL NotebookLM audit tree + `Listen on NotebookLM` wording.
2. **Site-wide `FIG-DUP` sweep (214 figures):** Merge remaining duplicate figure caption + `"Figure N shows..."` intros across lanes.
3. **Agents, LLM 1, SSL/Gen/Eff, Multitask/Practice, RL & NotebookLM lanes:** See exact ordered checklist in `feedback/FOR-MUSE.md`.
