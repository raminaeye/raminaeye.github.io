# Feedback Report

Collected for the separate skills model. Sessions do not change skills. They follow `skills/tutorial-studio/SKILL.md` and record new feedback here.

_Processed 2026-12-16 23:50 EST (2-agent audit of all 1,256 lines + 193-tutorial dropdown sweep → implemented & verified on `main`, `walkthrough-player.js?v=20261216k`):_
- **Zero blank/empty dropdowns site-wide (`walkthrough-player.js?v=20261216k` + `audit_page.py` `DROP-1`):** Added `pruneEmptyDrops()` to hide empty dropdown buttons, fixed 19 walkthrough equation cards whose `.eq-why-part` children were hidden when opened (`.eq-drop.eq-open` fallback CSS), fixed 15 `.adc-drop-body`/`.lti-drop-body` figure drops, raised `enhanceFigDrops()` minimum note length to 35 chars, and added `DROP-1` to `audit_page.py` (plus fixed `MATH-2` to exclude `<script>` JS string literals).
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
4. **LLM 1 batched R2 upload** (HTTP 200 gate), **NotebookLM bracketed title restoration / remaining 8 episodes**, and **2 empty `.eq-drop-body` source elements** (`adaptive-filters`, `beam-search` — `DROP-1`).

## New feedback 2026-12-16 23:56 EST, collect only for Gemini

- **Broken dropdown still visible on Reward Models Figure 7.** Ramin sent a phone screenshot at 23:56 EST and said, "this one is still broken leave feedback for Gemini for a broken drop down." Page identified from the exact caption and source as `reward-models.html`, source `tutorials/rl/reward-models/sections/07-how-it-works.html`, Figure 7, "One ranking, 4 replies, 6 pairs, followed through the chance and the loss."
- **What the screenshot shows, example 1:** The interactive figure is at step 1 of 7. It shows Play, Prev, Next, Reset, the prompt "Explain the moon landing to a 6 year old", and four reply boxes: "list of dates first, second, last", "one-line answer Astronauts walked", "joke Why did the Moon...", and "simple story Once upon a time...".
- **What the screenshot shows, example 2:** Below that, the text reads "The moon-landing prompt and K replies written by the SFT model: the story, the joke, the one-line answer and the list of dates; the K reply boxes light up." The equation card then shows only "1 ranking, 4 replies, 6 pairs: follow the ranking through the chance and the loss as the scorer learns." and "No line lights at this step". No equation line is visible in the card at this step.
- **What the screenshot shows, example 3:** The dropdown control is only a tiny bare triangle at the lower left of the equation card, with no visible label saying what it opens. On the phone it reads as a broken or empty dropdown, not as a named explanation for an equation line. This is the same class Ramin has repeatedly flagged: dropdowns must be visible, named, and actually open the full explanation, not a bare marker.
- **Source shape to inspect, example 4:** In `07-how-it-works.html`, both equation lines are inside one `<div class="eq-drop" data-equation="line1" id="rmWalkEq-line1-drop">`. Line 1 has `data-eqline="0"` and line 2 has `data-eqline="1"`, followed by one empty `<button class="eq-drop-head">` and one `.eq-drop-body` containing two `.eq-why` blocks. Compare this with the settled D9 rule from the 23:50 processing note: multi-line equation cards use one named drop per equation line. This card still looks like one combined drop for two lines, with an unlabeled head.
- **Expected behavior:** At every step, including step 1 where no line lights, the reader should see a clearly labeled dropdown for each equation line, or the settled single-card equivalent if Gemini rules this stepped card is an exception, and tapping it should open the matching explanation. The two explanations already in source are the pair-score and sigmoid chance explanation for line 1, and the loss pushes winner up and loser down explanation for line 2. Neither should be hidden behind a tiny unlabeled triangle.
- **Sweep request with examples:** Do not fix only this screenshot. Render and tap every dropdown in stepped equation cards on phone width, starting with `reward-models` Figure 7 step 1, then the same stepped-card pattern wherever an `.eq-drop` contains more than one `.eq-line`, an empty `.eq-drop-head`, or a step state that hides all equation lines. Report exact page, figure, step, dropdown label, and whether the body opened with the matching line explanation. A static count of dropdown elements is not proof, because this one exists in source and still looks broken to Ramin.
- **Collect only:** Kurama did not edit the tutorial, player, audit, or skills for this item. This entry is feedback for Gemini to fix and verify on the rendered site, including after reload at phone width.

## New feedback 2026-12-16 23:57 EST, collect only for Gemini

Ramin added this right after the broken dropdown screenshot on Reward Models Figure 7. His exact words and exact example were:

> and all of this for the figure
>
> Figure 7. One ranking, 
> 4
> 4 replies, 
> 6
> 6 pairs, followed through the chance and the loss.
> Figure 7 shows how a ranking becomes a trained scorer, 
> 1
> 1 step at a time.
>
> should become one thing we dont need to day twice for every figure just once like we do with the code

The point is that the figure caption and the sentence that discusses the figure repeat the same setup. On Reward Models Figure 7, the caption already says one ranking, 4 replies, 6 pairs, followed through the chance and the loss. The next sentence then starts again with Figure 7 shows how a ranking becomes a trained scorer, 1 step at a time. Those should become one thing. Say it once for every figure, the same way code is handled once instead of being introduced twice.

Please sweep this as a class, not only Reward Models Figure 7. For every figure, check the caption together with the first sentence or paragraph that discusses that figure. When both restate the same objects, counts, flow, or conclusion, merge them into one clear caption or one clear discussion block, whichever matches the settled figure dropdown pattern, and remove the duplicate restatement. Keep any genuinely new teaching that only appears in one of the two places. Do not lose the explanation of what the figure teaches, and do not leave a caption that only names parts while the prose repeats the same parts again.

Done proof should name examples across multiple tutorials, with before and after text for each changed figure, and should show the rendered page at phone width so the caption and discussion read as one thing with no repeated setup. A grep count of captions is not proof. The reader should not have to read the same figure introduction twice.

Collect only. Kurama did not edit the tutorial, figure system, audit, or skills for this item. This entry is feedback for Gemini to fix in the mechanism and sweep the class.

## New feedback 2026-12-16 23:57 EST, collect only for Gemini

Ramin added another exact example right after the Reward Models Figure 7 duplicate caption feedback. His exact words were:

> save here
>
> Figure 8. The overoptimization study in 
> 4
> 4 stages: gold labels, proxies, the push, and the measure.
> Figure 8 shows the study’s shape: each stage hands its output to the next.

This is the same class as Figure 7, on the same page. Page identified from the exact caption and source as `reward-models.html`, source `tutorials/rl/reward-models/sections/11-over-optimization.html`, Figure 8.

The caption already says the overoptimization study has 4 stages and names them: gold labels, proxies, the push, and the measure. The next sentence then starts again with Figure 8 shows the study shape and says each stage hands its output to the next. Those should become one thing. Say it once for every figure, like code, instead of a caption that names the stages followed by prose that restates that there are stages in sequence.

Keep the genuinely useful part, that each stage hands its output to the next, inside the one merged caption or discussion block. Do not lose the stage names or the handoff idea. Remove only the duplicate Figure 8 introduction.

Please treat Figure 7 and Figure 8 as two examples of one sweep. For every figure, read the caption together with the first sentence or paragraph that discusses it. When both restate the same objects, counts, stages, flow, or conclusion, merge them into one clear caption or one clear discussion block, whichever matches the settled figure dropdown pattern. Done proof should give before and after text for examples across multiple tutorials and rendered phone width proof that the caption and discussion read as one thing.

Collect only. Kurama did not edit the tutorial, figure system, audit, or skills for this item. This entry is feedback for Gemini to fix in the mechanism and sweep the class.
