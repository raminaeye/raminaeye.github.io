# Build

Build on branch `concepts-sweep` in `~/workspace/website-fix/site-concepts-wt`, following the plan. Compile the regression list first; check the whole page against every previously fixed item after editing. Breaking one blocks landing.

Input: approved plan, its sources, regression list, builder's first-use list (every named method, game, acronym, product and term with its plain-words introduction; coined words excluded, they are defects to remove, item 29). Output: built file plus build note (first-use and examples lists, concept-order map, word count before and after, render evidence).

Gate at 1280, 390 and 360 px: zero overflow and console errors; every walkthrough step and tool exercised; figures screenshot-read; step dots circles at all widths; Play readable every step at all widths; repeated boxes screenshot-read at 360 and 390 px; zero numbered pointers at earlier equations, figures or tables, zero new "as taught in" frames (references/standing-rules.md), zero generic back-references, zero parenthetical references in visible text except a number-only lead-in naming the immediately following card (next element, apart from its container). Display TeX byte-identical: diff eq-line strings built against current site, differences only as ordered and named in the build note. Comparison functions cover every field. Then review (stage 5). Built means file exists and rendered.

Canonical home here; tutorial-writing is the deferred-refactor home. Feedback scope governs finished pages; the 2026-11-27 to 29 batch applies to new work immediately unless stated.

## The writing standard lives elsewhere

Writing rules: `~/workspace/custom-skills/local-tutorial-writing/SKILL.md` rules 1 to 23 and its references. Audit tests: `~/workspace/website-fix/convergence-patterns.md` P1 to P101. In brief: equations rule 6/P88 (KaTeX via `site-math.js`, no MathJax or hand-built math); tools rule 8/P86 (substantial tool, one insight, at most 2 knobs, visual, result at rest, one 844 px screen at 390/360 px); figures (right legend, in-figure labels, low annotation, post-figure intuition). Rework: `~/workspace/website-fix/rl-restructure-all/PLAN.md` sections 3, 4, 12.

## Page structure

(1) tutorial.html: no extra sub-tabs or category pills or duplicate routes; dynamic from tutorials.json at the site root, grouped by topic with subgroup totals, computed counts, generated category heads, load failure a visible error with Retry. (2) Tutorial pages drop the top nav row above "Before you start". (3) "Before you start" defaults collapsed. (4) Sub-section navigation defaults expanded.

## Tables

Settings tables go away entirely; only algorithm-specific hyperparameters, as a list, where they help. What-goes-wrong tables become an intuitive list: why each issue matters, why the fix works. Inventory: references/build-diagrams-detail.md.

## Table readability

Remaining tables get lines across rows and columns and shaded rows, easier on the eye.

## Whole first, then the breakdown

Entire equation first, then term by term, then how terms fit; never terms before the whole. Supersedes the 2026-11-23 never-open-with-the-whole part only. Define terms where introduced, never in a bottom definition block; same for figures, diagrams, code. Right-side figure legend stands.

## Feedback scope

Feedback applies to new tutorials now; walkthrough pages later, after everything else. Taught-in sweep keeps its order: 3 placed walkthroughs (dqn, dueling-dqn, sarsa) cut after missing ones are created, Q-learning rebuilt.

## Diagrams

Colored, sensible, arrows properly drawn, not too long, explaining something useful; space-filling boxes are not a diagram. Newcomer screenshot-read at 390 px, Play watched end to end; items 38 to 40 where stricter.

## Axis ids on the page

A walkthrough naming axes needs stable ids on the axes, and the zero line on a 1D number line. Verify ids resolve to visible elements at desktop and phone widths and figures render pixel-identical. Id list: references/build-diagrams-detail.md.

## Signed bars for a push, never triangles

Triangles encoding a push are unclear. Signed bars: zero line per row, green bar above with white plus up, red below with white minus down, rows labeled; chips where a grid does not fit, sign readable at 360 px. Stay is a neutral dash, never a third direction. Magnitudes by bar length, zero fixed. Rewrite caption, legend and prose naming old marks. Whole class site-wide by flip test; must read without legend. Detail: references/build-diagrams-detail.md.

## Circles stay circles at phone widths

Rows fit 360 px without flex-shrink distortion or wrap cleanly, tool on one screen (item 32), numbers readable. Every circular row in scope; .wt-dot pill out. getBoundingClientRect at 360/390/1280 px: width and height within 1 px, radius 50 percent. Detail: references/build-diagrams-detail.md.

## Play never dims the diagram unreadable

Every word and number readable at every step; glow, dots and outcome mark the active step, dim never does. Shapes-only dimming passes. Verify pausing each step at 1280/390/360 px plus Prev/Next. Walkthrough item 46 same. Counts: references/build-diagrams-detail.md.

## A repeated element must not read as a repetition

N boxes for N items show own distinct content, not a one-word change; repeated headers allowed, same item twice said so is out. Replacements from the claimed source, consistent, through-line kept, no back-reference. Screenshot-read at 360/390 px: boxes tellable apart.

## A method card's name line must not repeat its section heading

Same heading and name line: name line goes, unless it is the name's only place on the page. Verify `python3 ~/workspace/website-fix/build/check-mname-dup.py <page.html>` after normalization; literal grep misses the defect. Detail: references/build-checks-detail.md.

## Play pacing dwell classes

S stepped 3000 ms/step; C1 motion run at least 10 s, changes at most 200 ms apart; C2 visual-step at least 800 ms/step; W demo 3000 ms/stage. Autoplay same, from load. P33 floors are not passes. Classify first hand (holdtimer.py): S new state/text, C1 whole-run motion, C2 visual state only, W demo stages; state kind in report, watch full Play at three widths. Detail: references/build-checks-detail.md.

## Diagram class inventory and fix template

Inventory and template (flex:none, 22 px dots at 480 px, 20 px at 380 px; drop eq-dim, keep glow) in references/build-diagrams-detail.md. Re-measure current site first; parent calls the lane.

## A label strip that deletes a content paragraph is a content deletion

Flag it to Ramin in full before landing; push blocks until he decides on restoring it. Hand read over multiset comparison; ratios propose, never decide. Method: references/build-label-strip-detail.md.

## Redirect stubs preserve the fragment

JavaScript appends location.hash; meta refresh delayed 1 second; no-JavaScript fallback loses the fragment, lands on the page. Test fragment URLs at three widths. Detail: references/build-checks-detail.md.

## A page move rewrites page references in script data

Rewrite every bare-filename script reference, router maps and page fields included, inventoried first; href/src alone incomplete. After: old filenames zero outside stubs, link checker zero broken. Detail: references/build-checks-detail.md.

## A prose-only treatment is a recorded departure

Allowed only recorded with reason and fallback (eq-card plus item-30 plot); otherwise plan review fails it. Teacher and Research Scientist rule as in references/build-checks-detail.md; contested to Ramin.

## Display equation operators must match the code

Operators match the code exactly, verified first hand. Name the code location: page tool script, or the cited repo file where the page script has none. Diff every equation whose operators the code also states; mismatch is a defect. Precedent: references/build-checks-detail.md.

## A comparison function must cover every field

Adding a field means updating every comparison function over the structure (found by grepping its name across repo JS) to compare it. The build names each and shows it comparing the field.

## A falsy value is not a missing value

x = x || default falls back on 0 and any falsy value; use x ?? default when 0 is valid. Precedent and 1e-9 ratio tolerance: references/build-checks-detail.md.

## Sweep sequencing

No two sweeps edit one page at once; parent sequences from PLAN.md/BRIEF.md page lists. Page moves invalidate transcript clearance for changed parts only, re-verified against new md5 (references/gates-and-plan.md gate 3).

## What, Why and How are not labels

Explain each method intuitively, never literal "What.", "How.", "Why." labels; flowing prose carries all three. Sweeps re-inventoried fresh (references/standing-rules.md). History: references/build-precedents-detail.md.

## Brief explanations stay high level and intuitive

A brief explanation stays high level and intuitive and familiarizes the reader; listing things for the sake of listing does not teach.

## Families before algorithms

On a methods page, explain the families in detail first, what value and policy methods are, how they differ, why there are two, right before the specific algorithms. A short paragraph in an earlier section and families as equations do not count.

## Negative numbers as numerals

Write "-1 to 1", never "minus 1 to 1". Exception: reading an equation aloud, "minus" stays the subtraction operator, "C minus 1".

## Signal every topic switch explicitly

Moving from one method or family to another, say so in plain words and name the new thing; never let "the network", "it" or "this" carry an unseen switch. The audience cannot read the writer's thoughts.

## Headings must be plain and make sense on their own

Read a heading cold; if it needs its section to decode it, rewrite it in the page's plain words.

## Show the equation where the prose talks about it

Restating the 2026-11-23 rule: Never talk about an equation not shown; show it where the prose talks about it, before the explanation that needs it.

## Conditioned on, never "on"

The bar in pi(a|s) means conditioned on, never "on"; the state is what the chance is conditioned on, not the action's location.

## High-level picture before the terms

An equation explanation opens with what the equation says overall, then terms one by one; never open on a term and jump to another.

## Term readings are consistent, words map visibly to symbols

Read the same term the same way every time, one term at a time, unhurried. The marker sits on the term span being read, keyed by the walkthrough key, the player highlights it, the equation stays visible, and narration names each term in plain words.

## No invented names

Ordinary names get plain introductions. Coined words are removed, never explained into acceptance; seven personas check English every round. "Ledge" rides the deferred fixes. Instances: references/build-precedents-detail.md.

## Value-variation plots after equations

Every parameter-dependent loss or equation gets one numbered diagram right after it, before term breakdown, key parameters only, plain labels, what is learned. Never more than one per equation; P82 cap exempt per Job 2 override in references/build-precedents-detail.md.

## Every interactive plot includes a Play button

Every interactive plot, tool, figure and diagram carries Play walking its steps alone. Interactive means the reader advances through steps (Prev/Next, slider, staged reveals); a static figure with only hover or click-to-expand needs none. Pipeline figures included, item 35.

## A tool fits on one phone screen

A tool needing phone scrolling to see whole is too long; shorten or split until it fits, controls visible and not covered by the sticky header.

## One piece at a time

One visual piece at a time; multi-panel means one piece per panel. Whole first (item 15) within the piece. A value plot after its equation is separate; pipeline stages all show (item 35), exempt; controls and readout are not pieces.

## Play pacing: slow enough to follow

Per-tool dwell, measured first hand, full run watched at three widths; reader watching once can name each step. Item 42 governs over P33 floors. Scope: references/build-checks-detail.md.

## Inline numbers and code names get distinct formatting

Values in math formatting, spelled values as numerals; code names in code formatting whole; structural labels plain. Supersedes rule 10 and P70/P52 body-font clauses; body-font values are defects.

## A pipeline described in prose is an interactive figure

Three or more stages become an interactive figure: all stages at once, whole first (item 15), stepping glows each stage, never dims the rest unreadable (item 39) or hides the whole. Carries Play (item 31); item 33 does not apply to stages. One or two stages stay prose.

## Verify the committed bytes, not the source

Cold checks run against the exact push commit, naming its hash. Re-ingest after the last source change; ingest and check hashes must match. No hash, no verification.

## An empty probe result is not a pass

A probe that cannot see the content reports untested, never zero. Verify a mechanical text edit by textContent counts plus stepped renders plus a screenshot of the edited text in place. Every probe states what it can and cannot see.

## Cap compliance does not certify a trim

Read a trim whole after the cut; caps passing and TeX matching do not pass the trimmed sentences. The reviewer reads every trimmed sentence in place and confirms each is a whole sentence.

## Every number in a sourced claim needs its source

Count the numbers in a sourced sentence and check each against a named source; five sourced settings plus a sixth unsourced number is not fully sourced.

## A later precedent governs over an earlier pilot ruling

The same form cannot be IN on three pages and OUT on another. Follow the later precedent, name the earlier ruling superseded in the adjudication, which lives in the sweep's build record. Precedent and paths: references/build-precedents-detail.md.

## A symbol defined on an earlier card is a back-reference

Citation by symbol counts as citation by number or name; a symbol defined on an earlier card is a back-reference and goes. Citing the card's own lines, shown whole-first immediately above the why, is not one.

## Link move on cut

If a cut clause carries the page's only link to a tutorial, the link moves onto the concept term the clause defines; if the link exists elsewhere on the page, it does not move. Check elsewhere before deciding. Cut the pointer, keep the concept link.

## A stepped tool must hold its last step a full dwell

Last step holding about 0 s fails; schedule one more dwell after the last panel. Measurement and cautions: references/build-checks-detail.md.

## One shared step mechanism takes the strictest class bar

Mixed text and visual steps on one mechanism take the strictest bar throughout. FLAGGED coordinator judgment; binding until parent rules, breaches flagged not kept.

## A stale render server invalidates renders

Assert served file md5 against the worktree file before every measurement run, restart the server after a reboot, and record the md5 asserted. A stale-server render is not evidence. Command: references/build-checks-detail.md.

## An observation a batch does not fix gets a written adjudication

Never silently pass an open observation. Adjudicate it in writing with reasons in the build report, not a side comment; the cold check verifies the adjudication's factual claims.

## Fresh re-inventory governs, not old line numbers

Re-inventory a moved page fresh before editing; the fresh inventory governs. Editing from stale line numbers edits the wrong lines.

## The watch corrects the key

A follow-test key written from prose is a prediction; the watch corrects it to the watched end state. A contradiction is a key defect, not a tool defect. Test, key locations and precedent: references/build-checks-detail.md.

## A tool's rest state must not show its end state

Reset builds the start state and names nothing of the end. Resting at the answer at load fails, even when Play works.

## A Play button stays pausable mid-run

Play is not disabled while playing, so Pause can be clicked; a run only Reset stops mid-way is a defect.

## A canvas-painted label is checked legible at 360 px by screenshot

Screenshot-read canvas labels at 360 px in every state, not by overflow alone. Sliced letters or covering the line above fails; comments claiming clearance do not pass it.

## The caption must describe the step showing

A caption changing only at the start and frozen for the rest of the run fails.

## The button label must mark the run state and the end

A label reading the same throughout never marks the end; it changes with run state and marks the end.

## Labels are checked against their neighbors at phone widths

Screenshot-read at 390/360 px; label-to-edge gap under 1 px fails. Proposed bar, flagged for parent; item 38 is not evidence for it. Binding until parent rules.

## The readout must describe the run so far

Showing the rest-state verdict through the run, new outcome written only at the end, describes the end in advance and fails.

## The default sliders must visit the zones the tool teaches

A default Play run that never leaves the usable band, zones shown only after a slider change, fails.

## Timer-change regression

After a timer change, 12 quick Play toggles on every touched run leave no stuck state and end-state readouts agree with the visual state. A button disabling mid-run is recorded as the pausable defect, not passed over.

## Count badges are pinned to the right edge

Pin badges to the right edge with margin-left auto; space-between lets middle items move with neighbors and badges zigzag.

## Inner rows match a modern container

A modern container opening a plain list is a mismatch; fix the rows, not only the button. Restyling that stops at the container leaves the inside reading as the old page.

## A brief is checked against the skill

Read the governing skill before acting on a brief. Where brief and skill disagree, the skill governs and the disagreement is named in the build note, never silently followed either way.

## A map URL swaps only as an ordered replacement

Swap a map URL only as the ordered replacement of a regenerated, verified episode when Ramin ordered the old notebook deleted. A link failing its check alone is reported, never swapped to another notebook.

## Screenshots alone are not measurements

A baseline interrupted before its summary is re-run in full on resume; partial screenshots remain only a record of the killed run.

## A live defect jumps the queue

Phone-reported defects jump scheduled batches; the batch pauses safely and resumes after. FLAGGED website-session decision, binding until parent rules.

## Stale lines a cold agent must not follow

process.md four-hats and P82 lines stale; seven personas and P101 govern. Later P88 block governs; no P86 heading; apply-standard files missing. Full list: references/build-precedents-detail.md.

## Detail Files

- `references/build-diagrams-detail.md`: signed bars, dot/dimming classes, inventories. Open with `muse.read` for triangle swaps, dots, dimming, class lanes.
- `references/build-label-strip-detail.md`: disappearance method and calibration. Open with `muse.read` before label strips.
- `references/build-checks-detail.md`: checkers, page moves, Play measurement. Open with `muse.read` before those checks.
- `references/build-precedents-detail.md`: precedents, instances, stale lines. Open with `muse.read` when a precedent decides a boundary.

