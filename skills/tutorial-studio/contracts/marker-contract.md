# Marker Contract (`marker-contract.md`)

Single source of truth for marker syntax, compiler rules, and player behavior. Enforced by `tools/wt_targets.py`, `tools/check_markers.py`, `tools/build_sidecar.py`, and `walkthrough-player.js`.

## Rules (`MK-*`)
- **MK-1:** Every distinct mathematical symbol or factor narrated in an equation card has a **unique, namespaced** `\htmlData{k=<card>-<eq>-<term>-<n>}` inside `\htmlClass{eqt}{...}` (run `tools/fix_term_keys.py`). Do **not** wrap bare operators (`+`, `=`, `,`) or isolated subscripts — wrap the meaningful conceptual terms that the narrator points to.
- **MK-2:** Never place two tags of the same kind on the same word. Tags appear in reading order.
- **MK-3:** Every `[[part:ID]]` tag must exist in `targets.json` (dumped by `wt_targets.py`).
- **MK-4:** Every `[[term:KEY]]` tag must exist in `targets.json`.
- **MK-5:** Every `[[line:N]]` tag must be a valid 1-based line number for that `.eq-card`.
- **MK-6:** Every `[[step:N]]` tag must be a valid 0-based ordinal for that `.demo`'s `wtStep(ordinal)`.
- **MK-7:** Never hand-type anchor timestamps or write per-slug `build-<slug>-sidecar.py` scripts. Always compile with `tools/build_sidecar.py`.
- **MK-8:** Anchor timestamps are monotonic, ≥ 0.25 s apart, and inside the segment duration.
- **MK-9:** `sentenceAnchors` are emitted only when transcript sentence count equals the player's `sentenceTextMap` count (fail-closed).
- **MK-10:** `check_markers.py --post <slug>` must pass with **0 anchor failures and 0 topic failures** in headless Chrome.
- **MK-11:** For equations (`.eq-drop`), figures (`.fig-drop`), interactive tools (`.demo` + `.fig-drop`), and code blocks (`<pre class="cs" data-cs="...">` + `.code-drop`), the marker **ALWAYS follows each part of the equation, figure, interactive tool, or code**, never the dropdown notes text below it. Narration opens/closes the dropdowns automatically while the marker walks terms, lines, SVG parts, tool steps, or code bands (`[[line:N]]`).
- **MK-12 (Second-narrator spinning circle & calm purple conversation box — `CONV-MARKER-1`):** Whenever the second narrator speaks (`seg.speaker === 'student'` / non-primary voice) or during a back-and-forth exchange, `walkthrough-player.js` MUST display ONE steady light transparent purple topic highlight box (`.wt-topic-box`, zero red box, zero blue blink/flash, zero color switching, `animation: none`) around the discussed topic plus a small calm purple spinning loading circle (`.wt-topic-marker`, `@keyframes wt-spin`, the ONLY moving part), falling back to the active unit if `topicAnchor` is absent. Both persist across the question and answer turns, auto-open any enclosing or figure dropdown before measuring, stay readable and non-occluding at `390px` in dark and light mode, and clear only when narration moves to a new topic.
- **MK-13 (Drift, blink, and equation persistence):** The marker follows narration sentence by sentence at a steady pace, never racing ahead and never resetting to the paragraph start mid segment. The topic highlight stays steady with no blinking seconds after it appears. Equation term highlighting and the marker stay visible while the equation is narrated, including when the play bar is minimized. Proof uses continuous playback sampling at several audio times, not seeks only, on every tutorial with a walkthrough, with count before and after per class and remains named.
- **MK-14 (Spoken words and the page):** When walkthrough audio reads basic sentences not on the page, add those sentences to the page so shown matches read instead of cutting the audio. Audio about a removed table is still cut, by part splice only, never whole audio regeneration.

## Inline Tag Syntax (stripped automatically before TTS)

| Tag in `spoken` | Compiled sidecar field | Meaning |
|---|---|---|
| `[[part:ID]]` | `partAnchors` (string) | Move marker to SVG/DOM `#ID` |
| `[[step:N]]` | `partAnchors` (number) | Call `demoEl.wtStep(N)` |
| `[[term:KEY]]` | `termAnchors` | Highlight `.eqt` of `[data-k="KEY"]` + move marker |
| `[[line:N]]` | `lineAnchors` | Move marker to 1-based `.eq-line` N |
| `"about": "term:KEY"` (unit field) | `topicAnchor` | Frame discussed topic with `.wt-topic-box` + spinning `.wt-topic-marker` through the exchange |
