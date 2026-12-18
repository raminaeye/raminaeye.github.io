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

## Policy Gradients Figure 2 discussion outside dropdown (Ramin, 2026-12-17 09:03 EST, collect only)

Ramin sent a phone screenshot of Policy Gradients and said: "another example of something that would be a drop down".

The screenshot shows the Figure 2 caption, then a long discussion paragraph sitting outside any dropdown:

"Figure 2. One over the token's chance against the token's chance: rarer tokens carry a larger factor."

"Figure 2 plots one over the token’s chance against the token’s chance. The bottom axis is the token’s chance, from 0 to 1; the left axis is one over that chance, from 0 to 20. Read it left to right: the rarer the token, the further left and the higher it sits. One over the token’s chance falls as the chance grows: a rare token’s push is scaled by a large factor and a common token’s by a small one. London at 0.2 sits at 5, The at 0.3 at about 3, Paris at 0.5 at 2. The curve keeps rising past the left edge: tokens rarer than chance 0.05 would sit higher than 20, so 20 is the top of the plotted range, not the largest factor. The average push is weighted by chance because the tokens are sampled by chance, while one over the chance scales what each sample contributes."

Source check on current main confirms the shape: `tutorials/rl/rl-policy-gradients/sections/01-1-policy-based-methods.html`, figure id `rpgInvFig`. The `figcaption` closes the `figure` element, then the full discussion sits in a plain paragraph after it. There is no figure dropdown holding that discussion.

Fix requested for the Gemini agent: put the entire Figure 2 discussion into the figure dropdown, minimized at rest, said once with the caption rather than repeated outside it. This is the same class as the Figure 11 example and the 08:03 everywhere rule, not a one-off. Sweep every tutorial for figure, diagram, code, and equation discussion text sitting outside its dropdown, fix the generic mechanism, and prove it rendered at phone width on multiple tutorials: tap the dropdown and confirm the full discussion is inside, then play the walkthrough and confirm the marker opens that dropdown automatically when narration talks about it and follows the part being discussed. Source counts alone are not proof.

Collect only for Kurama. No tutorial, skill, player, or audit file was edited for this entry.

## Figure narration marker focus (Ramin, 2026-12-17 09:04 EST)

Ramin said: "One note also that I mentioned before is that when talking about figures the markers should not go on the text it should focus on the figure."

Fix requested for the Gemini agent: when narration talks about a figure, the marker must focus on the figure itself, on the visual part being discussed, not on the caption, discussion text, or dropdown text. The dropdown may open automatically when narration talks about the figure, as in the 08:03 everywhere rule, but opening it must not move marker focus onto its text. Sweep every tutorial for this class, fix the generic marker mechanism rather than one page, and prove it rendered at phone width and desktop width on multiple tutorials across categories: play the walkthrough through figure narration, confirm the marker sits on the figure visual and follows the part being discussed, and confirm it never sits on caption, discussion, or dropdown text during figure talk. Source counts or sidecar data alone are not proof.

Collect only for Kurama. No tutorial, skill, player, or audit file was edited for this entry.

## Series map chain removal mechanism gap (2026-12-17 14:40 EST, collect only)

Ramin sent an AlexNet phone screenshot showing the series chain above Before you start and said he had asked for these to be removed, done for RL but the rest still had them. Census on site bytes found nav.sermap on 100 of 193 catalog pages and the audio equivalent nav.aud-map on 13 more. The markup and its CSS and JS were removed from modular source site wide, fingerprints refreshed, Before you start and On this page kept.

Collect only for the skills and chrome agent. site.css still carries the now dead nav.sermap display none hide rule from 2026-11-27, and no audit or autofix detector stops nav.sermap or nav.aud-map from being re-added by a future page build. Please remove the dead hide rule and add a detector for both classes so the chain cannot come back. No skill, player, or site.css file was edited for this entry.

## Collect only: hidden walkthrough sidecars shipped without paragraph manifest or audio fingerprint (2026-12-17)

- Census on main `a7663795`: 75 registry walkthroughs, 31 hidden by player structural validation. Every hidden sidecar lacked both `paragraphs` and `audioFingerprint`: alexnet, cnn-architectures, cnn-receptive-fields, cnn, vgg, inception, efficient-cnns, squeeze-excitation, efficientnet, rnn, gru-lstm, resnet, gru, lstm, crossentropy-loss, kl-divergence, gradient-descent, backpropagation, ctc-loss, errors, regularization, dropout, l1-l2-regularization, data-augmentation, mixup, class-imbalance, optimizers, adaptive-optimizers, adagrad, rmsprop, adam. Registry fingerprints and content fingerprints already matched current pages, so fingerprint refresh alone could never unhide them.
- Player defect shape: `validateSidecar` correctly hides on missing paragraph manifest or audio fingerprint, but no studio gate stopped those sidecars from shipping. `build_sidecar.py` preserves a base sidecar and never creates `paragraphs`, `audioFingerprint`, or `chapters` when the base lacks them. `sync_markers.py` can therefore compile and verify anchors for a sidecar the player will hide.
- `rebuild_paragraphs.py` only refreshes existing paragraph rows. With no manifest it checks 0 rows and writes nothing, a false success for exactly the broken shape. It should create the manifest from `wtcheck=targets` when missing, or fail closed naming the missing manifest.
- `check_markers.py --post` bypasses `validateSidecar`. AlexNet passed 51 segments, 132 anchors, 4 topic anchors with 0 failures while its walkthrough button was hidden. Post check should run the same structural validation as the player before anchor checks.
- `refresh_fingerprint.py --apply` updates registry and manifest hashes without validating sidecar completeness. Adam had a registry entry and no `podcasts/manifest.json` walkthrough entry, and no detector named it.
- Needed generic guard: preflight or audit census over every registry entry checking sidecar exists, format version, totalSeconds bound, segments non-empty, paragraph manifest present with hashes, audioFingerprint present and equal to manifest audio SHA, script exists, manifest entry exists, sidecar SHA current. Any failure blocks push. Add regression fixtures for missing paragraphs, missing audioFingerprint, and missing manifest entry.
- Rendered proof note: headless Chromium in this environment reports no supported MP3 source even on known good building-agents, so audible playback is UNTESTED here. Button visibility, click, bar, seek, and marker landing on the figure were rendered at 1280 and 390. Do not round that up to audible proof.
- AlexNet preflight warnings left collect only in this lane: EQ-7 unlabeled stepped equation drop heads on alexReluEq and alexWalkEq, FIG-3 reluSatFig has 0 addressable part IDs, READY-1 two interactive demos with no wtStep hook.

## Code-drop heads never toggle on any LLM 1 page, shared handler gap (2026-12-17, collect only)

Rendered census on fresh site bytes, headless Chromium at desktop 1280x900 and phone 390x844, every dropdown head clicked twice with a wait after each click. Page md5s: tokenizers 0274d3b6, subword-tokenization f0a020ed, wordpiece 68282a9a, unigram-tokenizer 39bc72de, sentencepiece a311d8f4, decoding 1f2d4a56, beam-search 39282536, sampling 5d7da59c. Shared tutorial-nav.js md5 764c1527, player v20261217c. Counts rechecked first hand from fresh curl bytes on 2026-12-17 and unchanged.

- All 27 code-drop heads across the 8 LLM 1 pages were clicked and nothing toggled on any page at either width. Aria-expanded stayed false everywhere after both clicks.
- Counts per page: tokenizers 6, subword-tokenization 7, wordpiece 3, unigram-tokenizer 3, sentencepiece 1, decoding 1, beam-search 2, sampling 4. Total 27 heads, 27 bodies.
- On wordpiece, unigram-tokenizer, sentencepiece, decoding, beam-search, and sampling the 14 code-drop bodies stay hidden forever, so the code notes are unreachable by clicking. On tokenizers and subword-tokenization the 13 code-drop bodies are always visible and cannot be closed, with aria-expanded still reading false.
- Exact handler gap: the universal dropdown handler in tutorial-nav.js, findDropInfo, matches only .eq-drop-head (open class eq-open) and .fig-drop-head, .adc-drop-head, .lti-drop-head (open class fig-open). It has no .code-drop-head branch, so it returns null for every code head, capState stays null, and no class or aria change ever happens. The string code-drop occurs zero times in tutorial-nav.js, and no page carries an inline code-drop handler. Page CSS already expects the open state, for example .code-drop.code-open .code-drop-body on wordpiece, so the markup and CSS are waiting on a handler that does not exist.
- Repro steps: open any of the 8 pages above, find a Code notes head, click or tap it, wait, click or tap it again. Expected: first click opens the body and sets aria-expanded true, second click closes it and sets aria-expanded false. Actual: nothing changes on screen and aria-expanded stays false on all 27 heads, at phone and desktop widths.
- Expected behavior under the settled dropdown rule: code notes minimized at rest with no extra text outside the dropdown, reachable by clicking the head, and the walkthrough marker opens the matching code dropdown automatically when narration talks about that code, then closes or moves on cleanly as narration moves on.
- Interaction with the separate tokenizers and subword-tokenization CSS package: that package lands separately from this lane and adds the missing fig-drop and code-drop CSS so those two pages start minimized at rest like the other six. Once it lands, their 13 code bodies will also be hidden at rest, so without this handler fix all 27 code notes become unreachable instead of 13 stuck open. The handler fix and its acceptance test should run against bytes that include that CSS package, and the two defects should not be confused: the CSS package fixes visibility at rest, this entry is the missing click handler.
- Fix requested for the Gemini agent: add code-drop to the one generic shared dropdown mechanism, the same mechanism that already handles eq and fig heads, rather than per page handlers, and sweep the whole class across all tutorials for any other drop kind the universal handler does not cover. This is collect only for Kurama under the responsibilities split. No skill, shared player, or tutorial-nav.js edit was made for this entry.
- Acceptance test, rendered, not source counts: on the site, at phone width and desktop width, click all 27 code-drop heads on the 8 pages above. Each body starts hidden with aria-expanded false, opens visible and non-empty on first click with aria-expanded true, and closes on second click with aria-expanded false. Zero page errors, zero horizontal overflow. Then play a walkthrough through code narration and confirm the marker opens the matching code dropdown when narration reaches it.
- UNTESTED plainly: marker auto-open of code dropdowns during narration is UNTESTED, as are dropdown behavior while audio plays, live origin in a real browser, phone reload on the site, and touch tapping. The census rendered exact fresh bytes plus fresh shared assets locally, which is strong but is not the live origin. Evidence: rendered-dropdown-checks-2026-12-17.md in the LLM 1 lane folder, results and screenshots in the lane render evidence directory.

Collect only for Kurama. No tutorial, skill, player, or audit file was edited for this entry.

## Reader choice inverted on fig and eq drops, spotlight has no surface on six Agents2 pages (2026-12-17, collect only)

Agents2 audits27 rendered exact site bytes at 390 by 844 with simulated narration seeks and real reader taps on torl, search-rl, tool-r1, fewer-calls, judging-tools, mcp, and building-agents. Evidence is in the Agents2 lane report AUDITS27-2026-12-17.md. No skill, player, nav, or tutorial file was edited for this entry.

Reader choice race: figure drops break the reader choice contract on all seven pages. Reader closing the auto opened fig-0 records data-wt-reader open, the opposite of the action, and fig-0 reopens at the next figure segment still narrating fig-1. Reader opening fig-1 records closed, and late prose closes it on all seven. Equation drops break the same way on torl, search-rl, tool-r1, and fewer-calls, with torl and search-rl reader closed eq-0 reopening at the next prose segment. Code drops hold everywhere tested, and judging-tools equation drops hold fully.

Mechanism read from the shared scripts: the player reader state listener runs in the capture phase and schedules a zero millisecond timeout that reads the open class, while the universal dropdown handler in tutorial-nav.js toggles the open class in its own zero millisecond timeout scheduled later from the bubble phase. The player reads the pre-toggle class and records the opposite state wherever the nav handler toggles. Code drops escape because the player toggles and records synchronously. Fix requested for the other agent: record reader state after the toggle settles in the one generic mechanism, sweep every drop kind, and prove it rendered by tapping during simulated narration and seeking across segment boundaries on multiple tutorials at phone width. Same segment checks pass even with inverted state, so they are not proof.

Spotlight forms: narration spotlight never occurs on the seven pages. No sidecar segment carries partAnchors and topicAnchor forms are sentence or card only, so whole figure narration never names a part. Tactile spotlight works only where part ids sit on group elements, building-agents fig-3 being the working case with siblings dimmed to opacity 0.42. On the other six pages part ids sit on text elements, outside the player g, rect, circle, path, and line selector, and paused taps produce no focus. Fix requested: decide the generic form, either group wrapped figure parts plus sidecar part anchors, or player selector and dimming support for text parts, then census the element and anchor forms the feature consumes across tutorials rather than counting ids alone.

Demo heights from the same round: 14 demos, 73 states at 390 width, every state under 844 px, tallest torl second demo Next step 5 at 708 px. Rest heights understated maxima by up to 528 px, so demo height proof needs every control state.

UNTESTED plainly: real audio playback against the site origin and R2 host, reader choice during actual playback, marker pacing against spoken words, phone reload during playback, demo heights at 360 width and with the player bar open, screen reader announcement.

Collect only for Kurama. The shared player and nav fix, the spotlight form decision, and any skill rule change belong to the other agent.

## Player bar covers page bottom content, no bottom spacer (2026-12-17, collect only)

Agents2 audits28 rendered exact site bytes at 360 by 844 on torl, search-rl, tool-r1, fewer-calls, judging-tools, mcp, and building-agents, with the walkthrough player bar open. Evidence is in the Agents2 lane report AUDITS28-2026-12-17.md. No skill, player, nav, or tutorial file was edited for this entry.

Defect: at maximum scroll with the bar open, page bottom content sits behind the fixed bar and cannot be scrolled clear. Probed on torl and building-agents, reference links sat at viewport 688 to 766 and 662 to 791 against a bar top edge at 677, and screenshot reads confirm the last roughly 135 px is obscured while the bar is open. Body bottom padding stayed 32 px with the bar open on every page, and the player sets no bottom padding of its own. The minimize control makes the content reachable, but the open bar should not hide the end of the page. Fix requested for the other agent: while the bar is open, add bottom padding or an equivalent spacer at least the bar height, remove it when the bar closes or minimizes, and sweep the generic mechanism rather than patching one page.

Bar state measured: 167 px tall with top edge at 677 px on all seven pages. That is the audio load failed state in the local route, with the Saving line, could not load message, and Try again button showing, because external requests were aborted and R2 audio could not load. The normal playing bar height is UNTESTED here and is likely shorter, so bar height verdicts must name the state measured. The bottom spacer fix should track the actual bar height in each state, including the load failed state.

Demo and dropdown heights from the same round: 14 demos, 73 states at 360 width with the bar open, every state under 844 px, tallest torl second demo Next step 5 at 731 px. Three maxima exceed the 677 px visible above the load failed bar, torl 731, search-rl 691, and fewer-calls 689, so those demos need scrolling inside their span with the bar open. All 78 dropdown heads opened and closed at 360, overflow 0 px everywhere. Six equation bodies exceed 844 px, tallest tool-r1 at 1190 px. Equation height from the open explanation and legend is exempt from the one phone screen rule, so those are measured fact, not defects. Dropdown height proof must select the direct body child and sanity check body height against drop height, since a descendant selector matched a nested 26 px element on some equation cards in the first pass.

Lessons: player proof must scroll to the page bottom with the bar open and confirm the last content clears the bar top edge. Bar height verdicts must name the bar state measured, since the load failed state overstates the normal bar.

UNTESTED plainly: real audio playback against the site origin and R2 host, normal playing bar height and visible area verdicts under it, phone reload with the bar open, marker movement and dropdown auto-open at 360, minimizing the bar to reach bottom content, screen reader announcement at this width.

Collect only for Kurama. The shared player fix and any skill rule change belong to the other agent.
