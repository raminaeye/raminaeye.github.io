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

## Collect only: Policy Gradients Figure 11 discussion is not a dropdown (Ramin, 2026-12-17 08:00 EST)

- Ramin sent a phone screenshot and said in words: "here the figure seven is the text under it is not a drop down and needs to be fixed." Record both numbers exactly as given: he said "figure seven" in words, and the screenshot itself says Figure 11. Do not silently renumber either one.
- Page identified first hand from the exact screenshot text: Policy Gradients, `rl-policy-gradients.html`, modular source `tutorials/rl/rl-policy-gradients/sections/03-3-ppo-clipping.html`, figure id `fig-11`.
- Screenshot caption, exact: "Figure 11. The ratio r against the objective, times the advantage A."
- Screenshot discussion under the figure, exact: "Figure 11 shows the clipped objective in two panels: the top for a move with a positive advantage, the bottom for a negative one. Take Paris: past the ratio 1.2 its line goes flat, while The, scored badly and made more likely, keeps counting in full."
- Source check on current main confirms the defect shape: the `figcaption` closes the `figure` element, then the full discussion sits in a plain paragraph after it. There is no figure notes dropdown holding that discussion.
- Fix requested for the Gemini agent: put the entire figure discussion into the figure dropdown, minimized at rest and auto-opened by narration, following the settled figure dropdown rule. Sweep the same class across tutorials, not only this figure, and prove it rendered at phone width by tapping the dropdown, not only by counting elements in source.
- Collect only for Kurama. No tutorial, skill, player, or audit file was edited for this entry.

## Dropdowns everywhere, no extra text outside them (Ramin, 2026-12-17 08:03 EST, collect only)

Ramin said, in full: "It's not just like that one instance the issue is I need supply everywhere I don't want to have like extra text in my figures and diagrams and codes and equations it should all be a drop down and then the marker should just work by opening the drop down when it talks about them."

This is a class rule for every tutorial, not only the Policy Gradients Figure 11 instance filed just before it. There must be no extra explanatory text sitting outside the dropdown for any figure, diagram, code block, or equation. The entire discussion of each one belongs inside its dropdown, said once, with the caption and discussion merged rather than repeated. When the walkthrough narration talks about a figure, diagram, code block, or equation, the marker must open that dropdown automatically and follow the part being talked about, then close or move on cleanly as narration moves on.

Please sweep the whole class across all tutorials, not one page. Count, per page and in total, figures, diagrams, code blocks, and equation cards whose discussion text still sits outside a dropdown, and fix the generic mechanism so new pages cannot ship that way. Prove it rendered at phone width on multiple tutorials across categories: tap each kind of dropdown and confirm it opens non-empty with the full discussion, then play the walkthrough and confirm the marker opens the right dropdown when narration reaches it and follows the term, line, or part being discussed. Source counts alone are not proof.
