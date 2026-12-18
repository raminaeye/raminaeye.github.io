# Feedback Report

Collected for the separate skills model. Sessions do not change skills. They follow `skills/tutorial-studio/SKILL.md` and record new feedback here.

_Processed 2026-12-17 20:20 EST (2-agent audit of all 259 lines from 2026-12-17 08:00–20:02 EST → implemented & verified on `main`, `walkthrough-player.js?v=20261217d`):_
- **Universal `.code-drop-head` toggle & base collapsed CSS (`tutorial-nav.js`):** Added `.code-drop-head` (`code-open`) to `findDropInfo()`, widened `.fig-drop` to `.fig-drop, .adc-drop, .lti-drop`, and injected base collapsed CSS for all dropdown classes so non-walkthrough pages (LLM 1, `tokenizers`, `subword-tokenization`) toggle cleanly.
- **Inverted `data-wt-reader` race fixed (`tutorial-nav.js` + `walkthrough-player.js`):** Settled reader state is now recorded in `tutorial-nav.js` right after toggle, and `walkthrough-player.js` skips its competing capture-phase listeners when `__wtUniversalDropsBound` is active.
- **Player bar bottom spacer (`walkthrough-player.js?v=20261217d`):** Added `.wt-bar-spacer` tracked via `ResizeObserver` on `.wt-bar` (clears on minimize/close) so bottom content/references never sit behind `.wt-bar`.
- **Spotlight contrast & Agents2 `text[id]` surface (`walkthrough-player.js?v=20261217d`):** Raised dimmed spotlight opacity `0.42` → `0.62` and added `text[id], polygon[id], ellipse[id], polyline[id]` to spotlight CSS + click-to-inspect.
- **Figure narration marker focus (`walkthrough-player.js?v=20261217d`):** Figure segments (`kind === 'figure'`, `<figure>`, `<figcaption>`, `.caption`, `.fig-drop`) now prefer `partAnchors` and redirect fallback markers to the visual (`svg, img, canvas, .demo`), never caption or dropdown text.
- **Series-map cleanup (`site.css` + `audit_page.py` `NAV-1`) & Sidecar gate (`SIDECAR-1`):** Removed dead `nav.sermap { display: none }` from `site.css`, added blocking `NAV-1` and `CODE-DROP-1` in `audit_page.py`, added `TR-8` underscore detector in `audit_transcript.py`, upgraded `rebuild_paragraphs.py` to populate missing `paragraphs` from scratch, and enforced `SIDECAR-1` in both `preflight.py` and `check_markers.py --post`.
- **Policy Gradients Figure 2 & Figure 11:** Moved post-figure discussions inside `.fig-drop` (`677/677` markers verified, 0 failures).
- **Skills updated (`audit_skills.py`: 0 errors):** Split `stages/08-verify-playback.md` into 4 separate playback gates; saved the proven parallel-throughput method in `stages/07-synthesize-and-sidecar.md`; added `NAV-1`, `FIG-DROP`, and `SIDECAR-1` to `contracts/page-contract.md` & `contracts/failure-modes.md`.

## Open Items (Content / Muse / Kurama Lanes — See `feedback/FOR-MUSE.md`)
1. **Sidecar rebuilds (`SIDECAR-1`):** 31 six-key DL sidecars + Agents 1/2 paragraph & fingerprint refreshes + Loop Transformers Round 5 medium fixes.
2. **Respawn gate-stopped packages & surgical splices:** DL underscore speech (61 units), Agents 2 student turns (47 units), LLM1/LLM2/SSL/Audio/Transformers splices & alias rows.
3. **Visual craft, contrast, Play pacing & NotebookLM:** Policy Gradients Turbo figure polish queue, page-local contrast/slider/Play fixes, and `DARTS` / NotebookLM collision holds.

## Playback gates fixed proof, Agents2 (2026-12-17, collect only)

Rendered proof on exact site bytes at 390 by 844, player v20261217d, seven Agents2 pages (torl, search-rl, tool-r1, fewer-calls, judging-tools, mcp, building-agents), narration simulated by stubbing currentTime at segment midpoints, reader and spotlight taps real clicks. Full report in the Agents2 lane folder as PLAYBACK-GATES-2026-12-17.md.

Fixed and proven. Reader choice inversion is gone: reader close records closed and reader open records open in 19 of 19 kind and page tests, closed drops stayed closed across the prose boundary in 19 of 19, reader opened drops stayed open to late prose in 17 of 17. Tactile spotlight on text part ids works on all seven pages, siblings dim to 0.62 with none at the old 0.42, second tap clears everywhere. Player bar bottom spacer works on all seven, leaf content behind the bar at maximum scroll counts 0, overflow 0 px in every snapshot. Bar state measured was the audio load failed state at 183 px tall, so normal playing bar height stays UNTESTED.

Collect only, contract ruling needed. Reverse seek back to the original narrated segment after prose reopened the reader closed drop in 11 of 19 tests and left it closed in 8 of 19. Forward playback behavior held everywhere, but whether return should reopen or stay closed needs a ruling before it can be called pass or fail.

Collect only, narration spotlight surface. Narration spotlight still never occurs on these seven pages: focus count 0 at the first figure segment on all seven, because sidecars carry partAnchors on 0 of 1052 segments. The marker sat on the figure visual, never caption or dropdown text. Whether these sidecars should carry part anchors is for the transcript and player owners.

Lessons. Reader choice proof must report recorded state, same segment state, prose boundary state, and reverse seek state as four separate observations. Spotlight proof must separate the tap surface from the narration anchor surface. Bottom clearance proof must measure content position against bar top at maximum scroll, not the mechanism, since the spacer is an element and body padding stayed 32 px.

UNTESTED plainly: real audio playback against the site origin and R2 host, marker pacing against spoken words, reader choice during actual playback, phone reload, normal playing bar height, 360 width this round, music volume, screen reader announcement. No skill, player, nav, or tutorial edit was made for this entry.

## What makes a good tutorial, architecture inside and process first (2026-12-17 21:51 to 21:52 EST, collect only for Gemini)

Ramin ordered real research into what makes a good tutorial. He said tutorial writing has generally been pretty good, but Loop Transformers was definitely not very well written. He cares about looking inside architectures and really understanding how the process works, how the loop works, what is inside the transformer, why it is useful, and why it helps. Tutorials should give those insights with equations, plotted figures, and diagrams. Actual performance is not important.

Main research and a Loop Transformers audit are running separately, and splice placement is held until the researched rewrite plan lands. Gemini should fold this architecture inside, process first, why useful standard into the tutorial skills and checks. Performance and metrics stay out unless a number teaches the mechanism.

## Numbers and metrics are not a tutorial, exact words (2026-12-17 21:00 EST, collect only for Gemini)

Ramin said "and in loop transformers why do you have so many numbers and metrics that's not a tutorial tutorial explain the architecture and how it works not to someone launched an experiment and use this mant later". The last phrase was garbled in dictation and its meaning is not guessed here. The clear part is that a tutorial explains the architecture and how it works, it is not an experiment report, and numbers and metrics do not belong unless a number teaches the mechanism. The Loop Transformers rewrite itself is Kurama work and is running in its own session. The skill rule is collect only. A number stays only when it shows state changing, a contrast flipping a verdict, or a threshold crossing with input, intermediate, and output visible. Scores, counts, and cache totals that can be removed while the mechanism stays understood get cut, and the remaining numbers get a fresh census on site bytes.

## References need no arXiv explanation (2026-12-17 evening, collect only for Gemini)

Ramin said "you dont need to say arXiv is the paper archive where these papers are posted". The sentence was found in three places, Loop Transformers References, Transformer Architectures References, and a DARTS figure dropdown, and all three removals were done and pushed as Kurama work. The general rule was never filed until now. References and figure notes name the paper and link it. They do not explain what arXiv is.

## Messy page, skills not following, write it down and learn (2026-12-17 23:28 to 23:30 EST, collect only lesson for Gemini, recovery is Kurama work)

Ramin said "loop transformers going to need a lot reviews is very messy and skills are not following" and then "I need you to write all these feedback down and learn from from then plan it carefully".

The evidence behind his words is specific. The Loop compliance audit of the rw3 bytes found 18 violation classes while every numeric gate had passed, including overflow zero at three widths, label size above floor, zero SVG text overlap by geometry, tool height inside cap, dropdowns opening with real text, word totals inside caps, and a metrics census of zero. The worst classes were section 1 carrying five representations before the block opens, Figure 3 inside one pass with a floating query box and key labels wider than their boxes, terms used before plain definition starting with state itself, repeated prediction and what-if forms that enforce no commit before reveal, variant dropdowns over their allocation with exact source rules paraphrased loose, color meaning drift across figures, and say it once failures across caption, pill, prose, and dropdown.

Most rules already existed in the routed skills, contracts, or the good tutorial standard and were not run as rendered checks. The genuinely missing or vague pieces are narrower. There is no representation budget per section, no clear rule for prediction and what-if forms outside the tool, no exact source wording diff against the source table, dropdown budgets are checked in total rather than per allocation, and rename and renumber sync across source, generator, specs, and marker targets is not required in one pass. Rule conflicts also forced local choices, including label floor numbers, single line equation dropdown shape, caption length against say it once, and prose percentage against absolute caps.

The same classes repeated across sessions today. Terms used before plain definition appeared in Loop, Math, Audio, and Deep Learning. Say it once failed across caption, pill, prose, dropdown, and narration in several lanes. Figures failed by disconnect rather than overlap, with floating boxes, labels wider than boxes, text box figures, and missing state change passing geometry counts. Totals passed while local allocation failed, so one overloaded section or dropdown is where readers feel mess. Censuses counted the wrong element class and reported clean while rendered parts were missing or empty. Fixwaves patched instances while names and numbering drifted. Clean audits were treated as progress without rendered tap, playback, and marker proof on exact site bytes, and UNTESTED stayed buried.

The Kurama recovery is already ordered and running in the Loop session. It re-reads routed skills first hand, audits rendered bytes against a rule by rule checklist, fixes whole classes, and runs fresh independent seven persona rounds well past the floor up to the cap of 15, stopping early only on a full fresh zero material issue round plus a clean compliance checklist. Transcript and splice stay after the page is final. Gemini should fold the missing checks above into the skills so messiness is caught before push rather than by Ramin after it.

## One large unannotated code block instead of annotated pieces (2026-12-17 23:33 EST, collect only lesson for Gemini, fix execution is Kurama work after planning)

Ramin sent a phone screenshot of the REINFORCE tutorial and said "more feedback instead of having peices of codes you have one large one and it's not even annotated for each sections". The screenshot shows one large dark code block with constants, returns_to_go, and the body network definition in a single unbroken listing, numbered side bands, and no per section annotation visible.

Treat this as a class, not one page. Code belongs in pieces split by section, each piece annotated in its code dropdown with what that piece does, and marker bands aligned to the exact lines they name. One large listing with no per section annotation fails even when the code itself is correct, because the reader cannot tell which part does what. The fix needs a census of large unannotated code blocks across tutorials first, then split and annotate packages with rendered phone proof, planned before execution. REINFORCE is the flagged instance.

## Formatting of numbers, variables, techniques, and names is inconsistent (2026-12-17 23:35 EST, collect only lesson for Gemini, census and fixes are Kurama work after planning)

Ramin said "and I'm noticing the format on how your format numbers variables names techniques and specific names etc is inconsistent across or even within tutorial".

The class covers how numbers are written, how variable names are shown, how technique names are capitalized and styled, and how specific names such as models, datasets, and methods are presented. The inconsistency exists across tutorials and inside a single tutorial, so a reader cannot trust that the same kind of thing will look the same way twice. The fix needs one canonical format per kind drawn from the routed skills first hand, a census across pages and within each page, and rendered proof that the same kind renders the same way. Skill and check changes are collect only for Gemini. Census and page fixes are Kurama work planned before execution.

## Exact numbers and bizarre details with no learning meaning come out everywhere (2026-12-17 23:37 EST, collect only lesson for Gemini, census and cuts are Kurama work after planning)

Ramin said "and I told you I don't care for exact numbers and really bizarre details on the tutorials unless they mean something for learning it so those need to come out in every tutorial save feedback".

The class is every tutorial, not Loop Transformers alone. An exact number or detail stays only when it means something for learning, meaning it shows state changing, a contrast flipping a verdict, or a threshold crossing with input, intermediate, and output visible and hand checkable. Exact scores, counts, sizes, dates, and bizarre details that can be removed while the mechanism stays understood come out. Where narration speaks a cut number or detail, the audio fix is a touch up splice of the exact units, never a whole regeneration. Skill and check changes are collect only for Gemini. Census, cut packages, splice specs, and rendered proof are Kurama work planned before execution.

## rebuild_paragraphs.py never adds rows for new figures or split code (2026-12-18, collect only)

Agents2 MCP evidence. After the message envelope figure and the Practice client code split landed on mcp.html, the page held 6 figures and 4 code blocks while the sidecar paragraph manifest still held 5 figure rows and 3 code rows, 67 rows total. There was no row for fig-message-envelope, s6-c2 covered only the first split client piece, and the two new lead-in paragraphs had no row. Registry fingerprint and sidecar sourceFingerprint both matched the exact current page bytes, so fingerprint match alone did not prove the manifest enumeration was current.

Tool gap read first hand: rebuild_paragraphs.py only refreshes fp and hash on existing rows when a manifest exists. It never adds rows for new figures, split code, or new lead-in paragraphs. Applying it here would also have rewritten s6-p5 to the new lead-in text, breaking the hash segment 82 uses for its discussion paragraph, because positional ids shift when enumeration changes and a new paragraph can reuse an id a segment already references.

The lane rebuild used the player wtcheck targets enumeration, added the missing rows, kept legacy segment referenced rows, and preserved measured timings exactly. Manifest went from 67 to 74 rows, segments stayed 93, totalSeconds stayed 1437.185, and the segment array SHA-256 was unchanged. Pushed as 9e89fd79 and verified on the site. Gates passed with autofix exit 0, build verify exit 0, audit 0 errors, refresh fingerprint exit 0, check_markers post exit 0 with 0 anchor and topicAnchor failures, and preflight PASS with 0 blocking.

Fix requested for the other agent: rebuild_paragraphs.py should enumerate current targets, add rows for new figures, split code, and new paragraphs, and protect segment referenced legacy rows when positional ids shift, or fail closed naming the missing rows. A regression fixture should cover a new figure plus a split code block after narration exists. Collect only for Kurama. No skill, player, nav, studio tool, or tutorial file was edited for this entry.

UNTESTED plainly: real audio playback, marker pacing, reader choice during playback, narration spotlight, phone reload, and screen reader announcement.
