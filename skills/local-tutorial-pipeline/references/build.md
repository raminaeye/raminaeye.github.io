# Build

## Contents

- [The writing standard lives elsewhere](#the-writing-standard-lives-elsewhere)
- [Page structure](#page-structure)
- [Tables](#tables)
- [Table readability](#table-readability)
- [Whole first, then the breakdown](#whole-first-then-the-breakdown)
- [Feedback scope](#feedback-scope)
- [Diagrams](#diagrams)
- [Signed bars for a push, never triangles](#signed-bars-for-a-push-never-triangles)
- [Circles stay circles at phone widths](#circles-stay-circles-at-phone-widths)
- [Play never dims the diagram unreadable](#play-never-dims-the-diagram-unreadable)
- [A repeated element must not read as a repetition](#a-repeated-element-must-not-read-as-a-repetition)
- [A method card's name line must not repeat its section heading](#a-method-cards-name-line-must-not-repeat-its-section-heading)
- [Play pacing dwell classes](#play-pacing-dwell-classes)
- [Diagram class inventory and fix template](#diagram-class-inventory-and-fix-template)
- [A label strip that deletes a content paragraph is a content deletion](#a-label-strip-that-deletes-a-content-paragraph-is-a-content-deletion)
- [Redirect stubs preserve the fragment](#redirect-stubs-preserve-the-fragment)
- [A page move rewrites page references in script data](#a-page-move-rewrites-page-references-in-script-data)
- [A prose-only treatment is a recorded departure](#a-prose-only-treatment-is-a-recorded-departure)
- [Display equation operators must match the code](#display-equation-operators-must-match-the-code)
- [A comparison function must cover every field](#a-comparison-function-must-cover-every-field)
- [Sweep sequencing](#sweep-sequencing)
- [What, Why and How are not labels](#what-why-and-how-are-not-labels)
- [Brief explanations stay high level and intuitive](#brief-explanations-stay-high-level-and-intuitive)
- [Families before algorithms](#families-before-algorithms)
- [Negative numbers as numerals](#negative-numbers-as-numerals)
- [Signal every topic switch explicitly](#signal-every-topic-switch-explicitly)
- [Headings must be plain and make sense on their own](#headings-must-be-plain-and-make-sense-on-their-own)
- [Show the equation where the prose talks about it](#show-the-equation-where-the-prose-talks-about-it)
- [Conditioned on, never "on"](#conditioned-on-never-on)
- [High-level picture before the terms](#high-level-picture-before-the-terms)
- [Term readings are consistent, words map visibly to symbols](#term-readings-are-consistent-words-map-visibly-to-symbols)
- [No invented names](#no-invented-names)
- [Value-variation plots after equations](#value-variation-plots-after-equations)
- [Every interactive plot includes a Play button](#every-interactive-plot-includes-a-play-button)
- [A tool fits on one phone screen](#a-tool-fits-on-one-phone-screen)
- [One piece at a time](#one-piece-at-a-time)
- [Play pacing: slow enough to follow](#play-pacing-slow-enough-to-follow)
- [Inline numbers and code names get distinct formatting](#inline-numbers-and-code-names-get-distinct-formatting)
- [A pipeline described in prose is an interactive figure](#a-pipeline-described-in-prose-is-an-interactive-figure)
- [Verify the committed bytes, not the source](#verify-the-committed-bytes-not-the-source)
- [An empty probe result is not a pass](#an-empty-probe-result-is-not-a-pass)
- [Cap compliance does not certify a trim](#cap-compliance-does-not-certify-a-trim)
- [Every number in a sourced claim needs its source](#every-number-in-a-sourced-claim-needs-its-source)
- [A later precedent governs over an earlier pilot ruling](#a-later-precedent-governs-over-an-earlier-pilot-ruling)
- [A symbol defined on an earlier card is a back-reference](#a-symbol-defined-on-an-earlier-card-is-a-back-reference)
- [Link move on cut](#link-move-on-cut)
- [A stepped tool must hold its last step a full dwell](#a-stepped-tool-must-hold-its-last-step-a-full-dwell)
- [One shared step mechanism takes the strictest class bar](#one-shared-step-mechanism-takes-the-strictest-class-bar)
- [A stale render server invalidates renders](#a-stale-render-server-invalidates-renders)
- [An observation a batch does not fix gets a written adjudication](#an-observation-a-batch-does-not-fix-gets-a-written-adjudication)
- [Fresh re-inventory governs, not old line numbers](#fresh-re-inventory-governs-not-old-line-numbers)
- [The watch corrects the key](#the-watch-corrects-the-key)
- [A tool's rest state must not show its end state](#a-tools-rest-state-must-not-show-its-end-state)
- [A Play button stays pausable mid-run](#a-play-button-stays-pausable-mid-run)
- [A canvas-painted label is checked legible at 360 px by screenshot](#a-canvas-painted-label-is-checked-legible-at-360-px-by-screenshot)
- [The caption must describe the step showing](#the-caption-must-describe-the-step-showing)
- [The button label must mark the run state and the end](#the-button-label-must-mark-the-run-state-and-the-end)
- [Labels are checked against their neighbors at phone widths](#labels-are-checked-against-their-neighbors-at-phone-widths)
- [The readout must describe the run so far](#the-readout-must-describe-the-run-so-far)
- [The default sliders must visit the zones the tool teaches](#the-default-sliders-must-visit-the-zones-the-tool-teaches)
- [Timer-change regression](#timer-change-regression)
- [Count badges are pinned to the right edge](#count-badges-are-pinned-to-the-right-edge)
- [Inner rows match a modern container](#inner-rows-match-a-modern-container)
- [A brief is checked against the skill](#a-brief-is-checked-against-the-skill)
- [A map URL swaps only as an ordered replacement](#a-map-url-swaps-only-as-an-ordered-replacement)
- [Screenshots alone are not measurements](#screenshots-alone-are-not-measurements)
- [A live defect jumps the queue](#a-live-defect-jumps-the-queue)
- [Stale lines a cold agent must not follow](#stale-lines-a-cold-agent-must-not-follow)

Build the page on branch `concepts-sweep` in `~/workspace/website-fix/site-concepts-wt`, following the plan. The builder compiles the page's whole-page regression list first and checks the whole page against every previously fixed item after editing, not only the changed lines. A fix that breaks something fixed before is a regression and the page does not land until it is fixed.

Input: the approved plan, the sources it cites, the page's regression list, and the first-use list the builder derives (every named method, game, acronym, product and term on the page, with the sentence that introduces it in plain words). Coined words are excluded from the first-use list; a coined word on the page is a defect to remove, not a term to introduce (item 29).

Output: the built page file on `concepts-sweep`, plus the build note with the first-use list, the examples list, the concept-order map, the word count before and after, and the render evidence.

Gate: the builder's own render checks pass at 1280, 390 and 360 px (zero overflow, zero console errors, every walkthrough step, every tool exercised, every figure screenshot-read, step dots measured as circles at 360, 390 and 1280 px, every Play run readable at every step at all three widths, repeated boxes screenshot-read at 360 and 390 px, zero numbered pointers at an earlier equation, figure or table in rendered visible text, zero new "as taught in" frames (a frame is defined in references/standing-rules.md), zero generic back-references, zero parenthetical tutorial, section, chapter, figure, diagram, tool, equation, or table references in rendered visible text except a number-only parenthetical that names the card immediately following it, which stands as a lead-in, display TeX byte-identical where the page already had it, every comparison function over a data structure the build changes covers every field the structure carries). The byte-identical check: extract every display TeX string (each eq-line's `\(\displaystyle ...\)` string) from the built file and from the live file it replaces, and diff the two lists; they must match exactly, and any difference must be a change the round's findings ordered, named in the build note. "Immediately following" means the named card is the next element of any kind after the paragraph carrying the parenthetical, apart from the card's own container; a code listing, a list, or a prose paragraph between the paragraph and the card means it is not immediately following. Then the page goes to review (stage 5). A page is reported as built only when its built file exists and rendered; a plan is reported as a plan.

## The writing standard lives elsewhere

The writing rules are not repeated here. They live in `~/workspace/custom-skills/local-tutorial-writing/SKILL.md`, rules 1 to 23, with the detail in its references: `references/writing.md` (balance, length, voice, terms, headings), `references/equations-and-code.md` (eq-cards and code), `references/diagrams-and-tools.md` (diagrams, paper figures, tools), `references/structure-and-series.md` (skeleton, organization, series), `references/process.md` (Build). The audit tests for every rule live in `~/workspace/website-fix/convergence-patterns.md` (P1 to P101, with appendix A for the pattern-to-persona mapping). The standards the build gate checks against, in brief: the equation standard is rule 6 and P88 (real LaTeX rendered by KaTeX through the shared `site-math.js` include, one step per line, no MathJax, no hand-built HTML math); the tool standard is rule 8 and P86 (at least one substantial interactive tool per page, one insight, at most 2 knobs, visual not numbers, a result at rest, controls and visual and readout on one 844 px tall screen at 390 and 360 px in every state); the figure standard is the legend rule (legend on the right side of the figure, some labels in the figure itself, annotation count low) and the post-figure paragraph carrying intuition, not a redescription of colors. For a rework of an existing page, the restructure program plan `~/workspace/website-fix/rl-restructure-all/PLAN.md` sections 3, 4 and 12 own the what-changes and what-does-not lists, the budgets, and the build steps.

## Page structure

Ramin's order of 2026-11-27, building live. Four rules.

1. The tutorials index page (tutorial.html) carries no extra sub-tabs: no "About", "Publications", "Projects" pills and no category pills like "Self-Supervised Learning" or "Math Fundamentals" filters; the index does not carry multiple navigation routes to the same pages. The page is dynamic, driven by one tutorials.json at the site root. Tutorials group by topic under each category with subgroup totals. Counts are computed, not hand-written. Category heads are generated from the JSON at build time. A load failure shows a visible error block with Retry.
2. Every tutorial page drops the top navigation row above "Before you start", the one that shows the previous tutorial as a link with an arrow to the current tutorial as a green highlighted button.
3. "Before you start" is a dropdown (collapsible) that defaults to minimized (collapsed); the prerequisite pills stay inside it, hidden until opened.
4. The sub-section navigation (the section tabs) is also a dropdown menu, but it defaults to showing the sub-sections (expanded), unlike "Before you start" which defaults to minimized.

## Tables

Ramin's order of 2026-11-27, from his screenshots of the q-learning and sarsa pages. The settings tables (Value, Source, Raising it, Lowering it) and the what-goes-wrong tables (Symptom, Fix) are not tables.

The settings tables go away entirely: they repeat generic things like learning rate, discount and starting scores that are not specific to the algorithm and add no value. Only hyperparameters specific to the algorithm are discussed, as a list, not a table, and only where they help the reader understand the algorithm better, otherwise they are left out.

The what-goes-wrong tables become a list, not a table, written more intuitively, explaining why each one is an issue and why the fix works.

Scope: apply the lesson to every tutorial not yet done; come back to the already-finished pages after all tutorials are done. Do not sweep the finished pages now.

Example he flagged: the multi-agent-rl settings table (fig-marl-settings, Table 1, TennisGym run: Layers actor 256, 256, 128, tanh; Replay buffer 1,000,000; Batch 128) and the q-learning and sarsa settings and what-goes-wrong tables.

Inventory measured 2026-11-27 (top-level pages in site-concepts-wt), the record of what the later sweep covers: 21 pages carry a settings table (Raising it / Lowering it headers), 44 carry a Symptom/Fix table. The settings-table pages are mostly RL: actor-critic, alphazero, ddpg-training, ddpg, double-dqn, dqn, dreamer, dueling-dqn, dyna, gradient-boosting, multi-agent-rl, muzero, ppo, prune, q-learning, reinforce, rl, sac, sarsa, td3, toolformer.

Canonical home: the pipeline skill (this file). The tutorial-writing skill is the deferred-refactor home for this rule.

## Table readability

Ramin's order of 2026-11-27, from the multi-agent-rl screenshots. Tables are hard to read. Draw lines across rows and columns and shade the rows with a color to make them easier on the eye. This applies to the tables that remain after the settings and what-goes-wrong tables are gone.

Scope: apply to tutorials not yet done now, and to the finished pages later after all tutorials are done.

Canonical home: the pipeline skill (this file). The tutorial-writing skill is the deferred-refactor home for this rule.

## Whole first, then the breakdown

Ramin's order of 2026-11-27, from the multi-agent-rl page. Two rules.

1. Whole first, then the breakdown. Always write the entire equation first, then break it down into terms and pieces. Never explain terms before the reader has seen the whole equation, or they cannot tell why each term is being explained or how it fits in the big picture. Always start with the big picture. This supersedes the "never open with the whole equation at once" part of the 2026-11-23 term-first rule: the full equation is displayed first, then the Mathematics part breaks it down term by term (expanding each term one by one, then summing up how they fit), which is the part the 2026-11-23 rule still governs.
2. Define each term where it is introduced, not in a legend or definition block at the bottom. A legend that collects all the term definitions at the bottom of a card forces the reader to scroll up and down. Each term gets its definition at the place it first appears.

The same two rules apply to figures, interactive diagrams, code and everything else: show the whole figure, diagram or code block first, then break it into its parts, defining each part where it is introduced, never in a block at the bottom.

Scope: apply to every tutorial not yet done; the finished pages come after all tutorials are done.

Example he flagged: the multi-agent-rl legend listing a_i, mu_theta, o_i, y, r, gamma, Q_phi, loss, a, J(theta), theta, phi, tau all at the bottom of the card.

This does not remove the figure legend: the legend on the right side of a figure, labeling the figure's parts, stands. What is banned is a definition block at the bottom of a card collecting term definitions. The right-side legend labels what the figure shows; the bottom block defines terms, and terms are defined where they are introduced instead.

Canonical home: the pipeline skill (this file). The tutorial-writing skill is the deferred-refactor home for this rule.

## Feedback scope

Ramin's order of 2026-11-27. All of his feedback applies to new tutorials now. The pages that already have a walkthrough get fixed later, after everything else is done. That covers the tables rule, the whole-first rule, the define-where-introduced rule, and any further feedback. The taught-in sweep of published pages and the walkthrough phrase cleanup stay on their existing orders: the taught-in pages are fixed through the sweep, and the 3 placed walkthroughs that carry it (dqn, dueling-dqn, sarsa) are cut after the missing walkthroughs are created, and Q-learning is rebuilt instead of cut.

## Diagrams

Ramin's order of 2026-11-27, from the multi-agent-rl screenshots. Two rules.

1. Diagrams should have colors and make sense, and arrows should be properly drawn. Mostly the diagrams are good, but in some cases they get too long. Example: Figure 7 on multi-agent-rl, the tall vertical flowchart of one training step with nine boxes stacked.
2. A diagram must explain something useful clearly. A diagram whose boxes just take up space with no clear reason to exist is not a diagram. Example: Figure 16 on multi-agent-rl, the centralized critic diagram, where the blue boxes for racket A and racket B and the empty blue box for the TennisGym critic take space without explaining anything.

Scope: apply to tutorials not yet done now, and to the finished pages later after all tutorials are done.

Verification for every diagram: before a diagram ships, a newcomer screenshot-reads it at 390 px, and its Play run is watched end to end. The per-section verifications below govern where they are stricter: step dots are measured as circles at 360, 390 and 1280 px (item 38), a Play run is checked for readability at every step at all three widths (item 39), and repeated boxes are screenshot-read at 360 and 390 px (item 40). A diagram that reads only to its builder, or only at rest, does not pass.

Canonical home: the pipeline skill (this file). The tutorial-writing skill is the deferred-refactor home for this rule.

## Axis ids on the page

When a walkthrough names axes, the page must carry stable ids on the axes, and the zero line on a 1D number line, which has no y-axis. The PG case carries 10 ids, one per axis, each occurring exactly once: inv-x-axis, inv-y-axis, basej-x-axis, basej-zero, fig11-top-x-axis, fig11-bottom-x-axis, fig11-top-y-axis, fig11-bottom-y-axis, gae-x-axis, gae-y-axis. The ids-only diff is 4 lines, on live page md5 1cc56ba8, fingerprint b439feae. Verify the ids resolve to visible elements on the axes they name at desktop and phone widths, and that the figures render pixel-identical. One 1/255 antialiasing rounding difference at a corner is acceptable, and it must be reproduced independently before it is called invisible.

## Signed bars for a push, never triangles

Ramin's order of 2026-11-28, from the live site: the diagrams that use triangles (up and down markers for a push) are not clear. The flagged figure is rl-policy-gradients Figure 1 (caption "Three first tokens and their pushes, with the average push in bold."), not GRPO Figure 1 as first recorded: the live grpo.html Figure 1 is the muffin question figure with no triangles.

The encoding is signed bars, in two forms of one encoding. Form one is bars, for a figure laid out as rows: each row gets a thin zero line across the columns (1.5 px on the flagged figure). A green bar above the line with a white plus pushes up; a red bar below the line with a white minus pushes down. Each row is labeled at the left with the thing it names. Form two is chips, where a bar grid does not fit the figure: a rounded chip, green with a white plus or red with a white minus, sitting on the line it marks, large enough that the white sign reads at 360 px. The two forms are one encoding: the same green plus for up, red minus for down, and the same direction three ways at once, above or below the line, green or red, plus or minus, in whichever shape the figure's layout allows.

A stay is no push, shown as a neutral mark on the line so the position still reads: on a bars figure, a short neutral dash centered on the zero line, a zero bar made visible; on a chip figure, a neutral chip with a horizontal dash. The stay circles go away with the triangles. A stay is never a third direction and never a new glyph: the dash says no push, nothing more.

On the flagged figure only, the bottom row is labeled Average push, separated by a rule and a wider gap; its bars are the same size as the other rows (28 by 20 on the flagged figure, sign 17 px bold white centered), set apart only by the separator rule, the wider gap and the bold label. The separator rule is 1 px, spans the full figure width, and sits between the last draw row and the average row; the average row sits about one and a half row spacings below the last draw row (60 against 44 on the flagged figure). Only the flagged figure has an average row; no other figure in the class gains one. Where the figure's average is weighted, the legend names the weighting ("the average over the three draws, weighted by chance").

Sizing. Direction-only bars are 28 by 20 on the flagged figure; on any other figure the bars and chips are sized to the figure's own cells, with the white sign readable at 360 px. If a figure states push magnitudes, bar length carries them without changing the encoding: the baseline length is the figure's direction-only bar, length grows in proportion to the magnitude the figure states, the longest bar fits inside its row band, and the zero line stays fixed. The flagged figure encodes direction only and states no magnitudes; the redesign adds none.

Per-figure mapping. Each figure keeps its own labels and its own claim; only the push-encoding triangles are swapped.
- rl-policy-gradients Figure 1: the bars grid, as built in the bars3 template.
- reinforce Figures 3, 6 and 11: the move markers on the game line become plus/stay/minus chips sitting on the line. The push arrows below keep their shafts, their direction and their color; their triangular heads are swapped with the figure and become the signed mark for their direction, a plus at the tip of an up arrow, a minus at the tip of a down arrow. Figure 11 is a walkthrough: both the rest state (move markers) and the push step (push-arrow heads) are converted.
- rlhf walkthrough step 8: plus/minus chips above the five token boxes, in place of the advantage triangles. The chips appear only at step 8, exactly as the triangles did.
- reward-models Figure 6: plus/minus markers on the mis-ordered pair bars, in group rmWkG5, dimmed at rest and lit at the pairs step, exactly as the triangles were.
- prune Figure 7: plus/minus shapes in white on the existing cell shade, with no green or red added, since the shade already encodes weight magnitude. They appear at the retraining step and stay visible through the final step, exactly as the triangles did.

Captions and step prose. When a figure is swapped, its caption, its legend, and every sentence of prose or step prose that names the old marks is rewritten to name the new marks, in words, with no triangle glyph and no "triangle" naming the marks remaining. The claim sentence of each caption stays; only the glyph definition changes. The reinforce captions ("up, stay, down" with the triangle glyphs) become "plus is up, dash is stay, minus is down". The rlhf step 8 prose ("The triangles point up where a token beat the guess.") becomes a sentence naming the chips, for example "The plus chips sit over the tokens that beat the guess, the minus chips over the ones that fell short." The reward-models pairs step prose ("Arrows mark the mis-ordered pairs") becomes a sentence naming the plus/minus markers on the pair bars. The flagged figure's caption drops "in bold" ("each draw's push, and below, the average push"), and the prose around it that says "bold row" or "bold bottom row" is rewritten too, since the figure no longer has a bold row. The prune caption names no triangles and does not change; any retraining-step prose naming the glyphs is rewritten the same way.

Scope. The whole class site-wide, not just the flagged figure: 7 core figures on 5 pages where triangles themselves encode a push or a change of direction (rl-policy-gradients Figure 1, reinforce Figures 3, 6 and 11, the rlhf walkthrough step 8, reward-models Figure 6, prune Figure 7). The scope test for any figure, new or old: flip every triangle upside down; if the figure would say something different, the triangle's up or down direction is itself the information and the figure is in the class. If flipping changes nothing, because all the triangles point the same way or the value lives in shade, position, or shape, the figure is out. The vgg Figure 1 pool glyphs all point down, so direction carries nothing and it is out; the q-learning Figure 3 cell triangles carry their value in shade and it is out; reinforce varies up against down per move and it is in. The inventory is the authority for the current site: the 7 named figures are in, the 16 boundary figures and the 3 arrowheads-only figures are out.

Arrowheads. The boundary is figure-level, not triangle-level. An arrowhead inside a core figure is in scope when its direction varies across the figure and carries the push: the reinforce push-arrow heads (12, 14 and 14, 40 of the 103 core triangles) are in scope on that basis, and the treatment above applies. An arrowhead is out of scope when it is only a tip on an arrow whose meaning the arrow as a whole carries: its shaft, its length, the flow it shows, or its label. That is the arrowheads-only class: xgboost Figure 3 (7 heads, all up, direction carries nothing), adapter Figure 3 (5 heads, all down, flow), the rl-policy-gradients tool (1 head, the A sign label carries it). Explicitly out of scope: triangles that encode something else (cell partitions, mask regions, filter shapes, convex hull regions, ternary map frames) and triangles that are only arrowheads as just defined. The boundary class is 16 figures and the arrowheads-only class is 3 figures; neither is touched by this rule.

Verification. For each swapped figure, the builder renders it at 1280, 390 and 360 px and checks every state the figure has (rest, stepped, push step). The geometric check runs on each render: no two text elements overlapping, none past the viewBox edge. The legend-hidden read is the pass test: with the legend hidden, a cold reader can still say which direction each mark pushes and which row or label it belongs to; if the reader needs the legend, the encoding fails. The caption, legend and step prose name the new marks, with no triangle glyph and no "triangle" naming the marks remaining. Where the figure carries an svg aria-label, it describes the new encoding in plain words. Pass is all of those at once.

Standing lesson: a legend explaining unclear markers does not save an unclear encoding; the encoding itself must read without the legend. The flagged figure's legend named the triangles in four lines and Ramin still found them unclear, because the reader had to learn the code from the legend, work out which row was which draw from unlabeled rows, and read the bigger bolder bottom row as the average.

Template and evidence: the flagged figure rebuilt as signed bars (bars3) in ~/workspace/website-fix/triangle-redesign/fig1-variant-bars3.html, re-rendered at 1280, 390 and 360 px and re-checked geometrically (20 texts, 0 overlaps, 0 outside the box). Inventory: ~/workspace/website-fix/triangle-redesign/INVENTORY.md (20 pages, 26 figure entries, 340 triangles: 103 core, 224 boundary, 13 arrowheads only). Design: ~/workspace/website-fix/triangle-redesign/DESIGN.md. Stage 2 rollout swaps the encoding across the class from that design (~/workspace/website-fix/triangle-redesign/stage2/PLAN.md); the per-figure mappings above follow the Stage 2 plan, including the chips form for the non-grid figures and the neutral stay chip.

Canonical home: the pipeline skill (this file). The tutorial-writing skill is the deferred-refactor home for this rule.

## Circles stay circles at phone widths

Ramin's order of 2026-11-29, from the live rlhf.html page, reported from his phone: the step circles are stretched out. The 12 step indicators are HTML buttons, 34 px circles in a flex row 518 px wide (12 by 34 plus 11 by 10 gap). On a phone the row is wider than the screen, so flex shrinks each button's width while its height stays 34 px, and every dot becomes a tall oval.

The rule: a row of circular step markers (step dots) must fit the narrowest phone (360 px) without flex-shrink distortion, or wrap cleanly, provided the tool still fits on one phone screen (item 32). A clean wrap keeps the dots in one or two centered rows with even gaps and no orphan dot alone on a row. The dots shrink only while the step number inside stays readable at 360 px. The mechanism is the builder's call (no-shrink plus smaller dots on narrow screens, or a clean wrap), but the requirement is measured circles at every width, not ovals.

Scope: the class is every row of circular step markers on the site, not only rows built with the .dt-dot class. The .dt-dot selector is carried in 20 files at base 9c9d2599 (18 define the 34 px button; dqn and dueling-dqn carry only the SVG fill rule). The .wt-dot selector is out of scope by shape: it is carried in 13 files and its rule is a pill (border-radius 999px, min-width 40px against min-height 44px on decoding.html), not a circle. A non-.dt-dot circular row is found by searching the site for step-marker button rows in tool step controls and measuring each row's markers with getBoundingClientRect at 360, 390 and 1280 px; a row is in the class only when its markers measure as circles (width and height within 1 px, border-radius 50 percent). The website side checks the other dot rows at 360, 390 and 1280 px.

Verification: measure every step dot in the row with getBoundingClientRect at 360, 390 and 1280 px: each dot's rendered width and height differ by no more than 1 px, and its computed border-radius is 50 percent. A zero-overflow check does not pass this rule, since the squeezed row still fits the page.

Canonical home: the pipeline skill (this file). The tutorial-writing skill is the deferred-refactor home for this rule.

## Play never dims the diagram unreadable

Ramin's order of 2026-11-29, from the live rlhf.html page, reported from his phone: the diagram dims when Play runs, so it is not readable. The step script puts eq-dim (opacity 0.35) on every group not in the step's highlight list and a glow on the active one. At most steps 10 or 11 of the 12 groups sit at 35 percent opacity, so during Play nearly the whole diagram is washed out and unreadable.

The rule: the stepped-tool focus pattern (dim the rest, glow the active part) must keep every word and number in the diagram readable at every step. The glow is the highlight applied to the active group. The active step is marked by the glow, and where the tool also carries step dots and an outcome line (the line under the tool that states what the step shows), those mark it too. The dim is never the marker. A dim that drops any word or number below readability fails. A dim that fades shapes only, with the words outside the dimmed groups, passes: the reward-models Figure 6 markers stay as item 37 maps them (dimmed at rest, lit at the pairs step). The shapes-only exemption covers groups rmWkG5 and rmWkG2: rmWkG5 holds shapes only (lines and triangle paths) and rmWkG2 holds shapes only (arcs and dots), so dimming either passes. The walk's other four groups (rmWkG1, rmWkG3, rmWkG4, rmWkG6) hold text and are in the class and fail as written.

Scope: the class is every stepped tool that dims the rest of its diagram. The step script puts eq-dim on every group not in the step's highlight list (the groups the step's script marks active for that step). The dim is applied by JavaScript: classList.toggle('eq-dim', with a second argument, runs on 57 files (56 single-quote plus cagrad double-quote, cagrad.html line 2021) and classList.add('eq-dim') with no toggle runs on gradnorm, so 58 files apply the dim by any method, measured 2026-11-30 at origin/main 9c9d2599. The dim value comes from the bare rule or a per-page override in that file: the bare rule .eq-dim{opacity:.32} is carried in 107 files, bare .58 in 37 files, bare .35 in 5 files (chain-of-thought, mrkl, react, reasoning-models, toolformer); .demo .eq-dim in 2 files (transformer-architectures, transformer-block); .wt-part.eq-dim in 13 files, 0.25 in 7 and 0.3 in 6; per-page g.eq-dim overrides in 9 files (4 at 0.35: constitutional-ai, deepseek-r1, reward-models, rlaif; 3 at 0.4: dreamer, multi-agent-rl, muzero; 2 at 1 with dimming child rules: dpo at 0.45 on shapes, uncertainty-weighting at 0.32 on non-text children); stage rules .tf-stage at 0.45 in toolformer, .rm-stage and .rm-line at 0.45 in reasoning-models, .mk-stage and .mk-box at 0.45 in mrkl, and .ms-len at 0.35 in mgda; #stepFlow .sf-stage.eq-dim at 0.58 in 2 files (adapter, lora). Of the files that apply the dim, 26 JS-applied files carry the bare .32 rule (25 toggle files, plus gradnorm). In or out: a bare rule or override is in the class where JavaScript applies it to a group that holds words or numbers, and the value alone does not decide; the .wt-part rules are in and fail as written in the 5 files whose parts hold text and carry the class (attention-sinks, flash-attention, grouped-query-attention, kv-cache, sliding-window-attention), all dimming text-holding parts to 0.3, below the flagged 0.35 (kv-cache.html line 1093 carries 'prompt', 'new', 'q', 'k', 'v', 'layer L', 'scores', 'output' and 'next token'); the other 8 files carry only the dead rule, with no element carrying wt-part, so nothing dims and they are out; the stage rules and the #stepFlow rule are in, because every one of these stage groups holds words (stage names, step lines, box labels, the length label), and the per-step readability bar applies to them; the two g.eq-dim at 1 files are out of the failing class, since the group itself stays at full opacity and only shapes or non-text children dim, so the words stay readable. rlhf is out of the counts: the RLHF walkthrough tool fix (main 850a3318) removed its g.eq-dim rule and its toggle, which moved the toggle count from 58 to 57 and the g.eq-dim count from 10 to 9. The website side checks the other pages carrying the toggle.

Verification: step through every step at 1280, 390 and 360 px, pausing Play at each step, and also exercise manual Prev and Next stepping. At each step every word and number in the diagram is readable in a screenshot. The rest state alone does not pass this rule, and a hands-off Play watch alone does not pass it either, since a step can pass before the verifier has read the non-highlighted parts.

Canonical home: the pipeline skill (this file). The tutorial-writing skill is the deferred-refactor home for this rule. The walkthrough skill carries the same rule as item 46, since a walkthrough step plays the tool and the listener must see the part the narrator names.

## A repeated element must not read as a repetition

Ramin's order of 2026-11-29, from the live rlhf.html page, reported from his phone: the question is repeated 3 times. The tool shows 3 boxes for 3 prompts from the training set, but all three boxes carry the identical prompt text ("Explain the moon landing to a 6 year old"), so it reads as the same question three times, even though the outcome text says they are 3 prompts.

The rule: when a diagram shows N boxes for N distinct items, each box shows different content. The ban covers the content of each box, not a label or header repeated across boxes. Different means each box carries its own plain distinct text, not a one-word change. A diagram that deliberately shows the same item twice, and says so, is out of scope. Replacement content comes from the same source the diagram claims, stays consistent with the outcome text and surrounding prose, keeps the tool's through-line (the steps still follow the same item they followed before), and carries no back-reference (no taught-in phrase, no tutorial reference).

Scope: the class is every diagram that shows several boxes for several items. A card counts as a box, and a label presented as a distinct item counts as a box: a label counts as a distinct item when it names the item the box is about and differs from box to box; a header or label identical across boxes stays out. Repeated identical outcome lines are out of the class: the outcome line is one caption per step, not a box for an item, so identical outcome lines across steps are judged as step prose, not as repeated items. The fix is different content per box, not a caption explaining that the boxes differ.

Verification: a newcomer screenshot-reads the diagram at 360 and 390 px. A reader who cannot tell the boxes apart from what they show does not pass this rule.

Canonical home: the pipeline skill (this file). The tutorial-writing skill is the deferred-refactor home for this rule.

## A method card's name line must not repeat its section heading

Ramin's order of 2026-11-29, from his phone: the GRPO page repeats itself under headings, "3.1 Advantage from the group / Advantage from the group" and "2 Let the other answers set the bar / Let the other answers set the bar", and he asked why the page repeats itself. Each section heading is followed by a .method card whose first line, <p class="m-name">, repeats the heading text. Class scan across all 20 RL pages: grpo.html 8 of 8 m-names duplicate their heading, alphazero.html 1 ("Self-play", heading:985, m-name:987), the other 18 pages 0. Fixed and live 2026-11-29 as main 2f63389 (9 deletions: 8 on GRPO, 1 on AlphaZero).

The rule: if a heading and the card's name line say the same thing, the name line goes. Where the card is the only place the name appears, the name line stays. "The only place" is checked by grepping the name across the page: if it appears nowhere else, the name line stays.

Verification: a card's section heading is the nearest preceding h2 or the nearest preceding h3 outside .method card blocks, compared against both levels. Normalize both strings first (decode entities, replace block tags with a space, unescape entities before the separator replacement so an encoded comma counts, replace all inter-word separator punctuation (colon, semicolon, dash, slash, internal period, parentheses, brackets, comma) with a space, apply the same rendered-text normalization newcards.py applies, imported from it, strip the leading Step or Part word then the Arabic or Roman section marker from the heading (the Roman branch requires a separator, so a word like 'mix' or the pronoun 'I' is not stripped), strip all trailing sentence punctuation including a trailing ')' or '-', casefold, collapse whitespace), then run `python3 ~/workspace/website-fix/build/check-mname-dup.py <page.html>`: it reads every h2, h3 and m-name in document order on a blanked copy (a ">" in a quoted attribute value cannot truncate a tag, a heading or m-name inside a comment or an inert element is not page content; the inert set is script, style, template, noscript, title, textarea, iframe, xmp, noembed, noframes, plaintext), reads each name to its close tag only when that close tag comes before the next block boundary, compares each m-name against both its nearest preceding h2 and its nearest preceding h3 after normalization, and exits 1 on any match. The cited defect would pass a literal grep (heading "3.1 Advantage from the group" against m-name "Advantage from the group"), so the normalization is part of the check, not optional. Precedents: sac.html at base 9c9d2599 fails on 2 cards ("The actor's loss" :984 against h3 "3.4 The actor's loss", "One SAC update" :1021 against h2 "4 One SAC update"); the pre-fix GRPO page fails on all 8; the fixed GRPO page passes with 0.

Canonical home: the pipeline skill (this file). The tutorial-writing skill is the deferred-refactor home for this rule.

## Play pacing dwell classes

His feedback of 2026-11-28: when you click the Play button for interactive diagrams it should go slower, it is too fast right now. The dwell rule, from the approved sweep plan ~/workspace/website-fix/play-pacing/PLAN.md section 5. Pilot plus B1 live 2026-11-29, B2 live 2026-11-29 (7 pages), B3 live 2026-11-30 as main 9c9d2599 (6 pages: cnn, cnn-receptive-fields, efficient-cnns, gru-lstm, gru, lstm).

The classes: S, stepped tools, 3000 ms per step; C1, motion tools, the full run takes at least 10 seconds with the interval between visible changes at or below the 200 ms smoothness bound; C2, discrete visual-step tools, at least 800 ms per step with no total minimum; W, walkthrough-demo tools, 3000 ms per stage. Auto-playing tools run their unasked run at the same class dwell as their Play run, verified by the same watch test measured from load, not by clicking. The P33 floors (text-bearing 2000 ms or more, pure visual 800 ms or more) are floors, not targets: the 2200 ms tools are exactly the ones Ramin still found too fast. The class numbers govern, and the P33 floors do not pass a tool on their own. The 10 second total applies to continuous runs, not to stepped runs.

Classification test, one line per class: S, Play advances discrete steps and each step shows a distinct state or new text the reader must read; C1, Play starts a smooth animation and the reader follows the movement of the whole run, not each frame; C2, each tick shows a distinct visual state the reader must register (a new row lights, a block is added to a stack), with no new text per step; W, Play steps through the stages of a walkthrough demo card. The builder classifies each tool first hand from its code and its run: read the tool's timer code (setInterval, setTimeout chain, requestAnimationFrame, or a step constant), run holdtimer.py on the tool, classify from what the run does rather than from the constant alone, apply the class rule, then re-measure and re-watch. Reference case: kvTool is class C2 (900 ms tick, 400 ms first tick, 6 steps, 5.9 s total run), which passes the 800 ms bar with no total-time minimum. holdtimer is holdtimer.py, the P33 tool from the testing-craft skill (standard-tools.md), which counts text changes and their holds; an auto-playing tool is measured with ~/workspace/website-fix/play-pacing/run_time.py from load, because clicking it toggles it off, so "measured from load" means run_time.py from the page load, not a click. The Play pacing plan's section 5.5 cites evidence/run_time.py, which does not exist; the live copy is ~/workspace/website-fix/play-pacing/run_time.py.

The builder states which kind each tool is in the batch report. A stepped tool already at 3000 ms is verified and not changed. A C1 stretch that would exceed 200 ms per change adds intermediate frames instead of stretching the interval.

Verification: the builder measures the dwell first hand (holdtimer.py plus the watch test per class) and watches the full Play run at 1280, 390 and 360 px; a run that reads as discrete jumps with dead time between steps fails the watch even when it meets the number.

Canonical home: the pipeline skill (this file). The tutorial-writing skill is the deferred-refactor home for this rule.

## Diagram class inventory and fix template

His flag of 2026-11-29, from live rlhf.html: the step dots stretched into ovals at phone widths, Play dimmed the diagram unreadable, and the same text repeated in boxes for distinct items. The RLHF page fix is live 2026-11-29 as main 850a331. The three rules are pipeline items 38, 39 and 40. The class inventory and the fix template were not yet recorded; they are recorded here from the survey ~/workspace/website-fix/rlhf-tool-fix/CLASS-SCOPE.md (survey run 2026-11-29 21:38 CET, base origin/main 9adbe9f1, probe survey-probe.py).

Stretched step dots: 12 of 19 other dot pages stretch into ovals at 360 px (alphazero 8 dots 25x34, constitutional-ai 10 dots 17.7 to 20.7x34, ddpg 7 dots 30x34, deepseek-r1 10 dots 17.7 to 20.7x34, dpo 7 dots 30x34, dyna 7 dots 30x34, grpo 8 dots 25x34, multi-agent-rl 9 dots 21.1x34, muzero 7 dots 30x34, reward-models 7 dots 30x34, rlaif 11 dots 14.4 to 20.7x34, td3 10 dots 17.7 to 20.7x34; worst rlaif at 14.4 px wide). The cause is identical everywhere: 34 px dots in a 270 px flex row at a 360 px viewport. Not stretched: darts, ddpg-training, dreamer, nas-one-shot (5 or 6 dots, the row fits); sac (13 dots, its .dt-dot rule already sets flex-shrink 0, the in-site precedent); dqn (tiny progress dots, a different element); dueling-dqn (no .dt-dot element on the page).

Play dimming: 8 of 10 other pages carrying the g.eq-dim rule dim most of the diagram during Play (constitutional-ai 9/12, deepseek-r1 9/10, dpo 6/7, dreamer 45/49, grpo 7/8, multi-agent-rl 8/9, muzero 6/7, rlaif 10/11; reward-models 0.45 and uncertainty-weighting 0.46 below half). The cause is identical everywhere: the step JS puts eq-dim (opacity 0.35) on every group not in the step's highlight list.

Fix template, verified by the RLHF fix: dots, flex:none with 22 px dots at max-width 480 px and 20 px at max-width 380 px; dimming, drop the eq-dim rule and the toggle, keep the glow on the active group. The eq-dim drop covers both rules where both exist: the bare `.eq-dim{...}` rule and the page-specific scoped `g.eq-dim{...}` rule, plus the toggle; 9 pages at base 9c9d2599 carry the scoped rule plus the toggle (the scoped form is `g.eq-dim { opacity: .35; }` on constitutional-ai, deepseek-r1, reward-models and rlaif, `.4` on dreamer, multi-agent-rl and muzero, and `1` on dpo and uncertainty-weighting), and only uncertainty-weighting also carries the bare rule (`.eq-dim{opacity:.32}` at line 1010). RLHF at 9c9d2599 carries neither rule and no toggle, only a comment noting the removal. Verification is the same as items 38 and 39: dots measured as circles at 360 px, no group below full opacity during a full Play run.

The inventory above is a measurement dated 2026-11-29 at base 9adbe9f1. Before the class lane runs, the builder re-measures from live (the standing-rules.md "Re-inventory every sweep fresh from live" rule governs): a listed page is fixed only if it still fails at the current base, and an unlisted page that now fails joins the lane. The 22 px and 20 px dot sizes are for the 34 px dot case, which covers all 12 stretched rows. The inventory's only non-34 px dots are dqn's 4.5 px progress dots, which fit the row and need no fix, and dueling-dqn carries no .dt-dot element. A future non-34 px dot row that stretches is sized by re-measuring first hand at 360 px: flex:none, sizes chosen so every dot measures a circle (width and height within 1 px), recorded in the batch report.

The class lane (fixing the 12 dot pages and the 8 dim pages) is the parent's call, one mechanical sweep with the RLHF fix as the template, one batch or a few, parent verifies and pushes.

Canonical home: the pipeline skill (this file). The tutorial-writing skill is the deferred-refactor home for this rule.

## A label strip that deletes a content paragraph is a content deletion

The defect: the MuZero page change in the label-sweep batch deleted the prediction-function Why paragraph outright ("When it works, the chances point at the strong moves and the value says how good the position is."), so its prose unit is gone and the walkthrough manifest went from 117 to 116 rows. The transcript fix (verified against live md5 236b3271 and the transcript file SHA 7e0756d1) had to drop that unit too. Ramin was told 2026-11-29 to say the word if he wants that sentence restored.

The rule: when a sweep strips a label, a whole paragraph disappearing with it is a content deletion and must be flagged to Ramin, not silently carried as part of the strip. The fixwave or sweep report names the deleted paragraph in full, and the page waits for his call on whether the sentence is restored. The report goes to Ramin in the website chat before the page lands, and the page holds until he answers: the push blocks on the missing paragraph.

Verification: the sweep compares the page's visible text blocks before and after (every p, li, td, th and heading element, including p elements inside eq-why blocks; the list is exhaustive, and text standing directly in a div, a figcaption, or a button is not a block for this sweep); a paragraph here is any such visible text block, before being the live page file at the sweep's base commit and after being the candidate file in the build tree (the worked pair is muzero.html at the parent of commit 10830a2a, "Label sweep: MuZero labels out", against the same file at 10830a2a: 18 surplus copies, 17 new paragraphs, 15 greedy pairs at or above 0.5; the deleted Why paragraph, "Why. When it works, the chances point at the strong moves and the value says how good the position is.", best-matches the new "visits" paragraph at 0.528, above the floor, so the floor alone does not rule the false pairing out: the ratio is computed on the labelled block text, the block's normalized visible text, which carries the "Why." label (the paragraph text alone without its label scores 0.545 against the same new paragraph); the greedy order pairs the new "visits" paragraph, "When it works, the visits pile up on the strongest moves.", with its own true copy, the before version carrying the "Why." label, first at 0.958, and the deleted paragraph ends unpaired, and the hand read is what rejects any pairing of the deleted paragraph); a paragraph is identified by its normalized text (tags stripped, whitespace collapsed to single spaces, trimmed) plus its occurrence count: paragraphs form a multiset, so deleting one copy of a duplicated text is a disappearance (rl.html carries "Still training" 4 times at base 9c9d2599, all in <p> elements, so deleting one copy leaves the text present and a set comparison misses it; the 2 JS string literals of the same text are not blocks and do not count); Disappearance is decided by multiset counts plus similarity pairing, not by diff opcodes alone: a text whose count is unchanged in after has not disappeared, even if it moved (a pure move gives delete-plus-insert opcodes for a paragraph that is still present); a text whose count dropped has surplus copies, and each surplus copy is paired with a new after-paragraph (a paragraph in after whose normalized text does not occur in before) by text similarity (difflib SequenceMatcher ratio, greedy highest-first, a pair counts only at ratio 0.5 or above). The floor governs the greedy pairing proposals only: it decides which pairs the greedy step proposes, never the verdict. The hand read decides every pair: a restatement below the floor still counts as edited when the hand read finds the same content, and a pair above the floor still counts as disappeared when the hand read finds different content. The ratio proposes the pairing; it never decides the verdict. Short blocks need the closest hand read: two short blocks sharing an opening frame score above the floor on the shared frame alone ("The loss falls." against "The loss rises.", 0.733; "The loss is small." against "The loss is large.", 0.778; two-word "Loss falls." against "Loss rises.", 0.636), so a short pair above the floor is not an edit until the hand read checks the tokens. The ratio measures surface similarity, not content preservation: a light edit scores about 0.7 to 0.9, unrelated paragraph-length text about 0.3 (0.333, see the calibration pairs), but a rewrite that inverts the content can score 0.946 and still be a replacement, so a high ratio never proves an edit. Calibration pairs, full texts so a cold agent can re-run difflib on normalized text and reproduce every ratio: paraphrase 0.367, "The policy picks the move with the highest score." against "At each step the agent chooses whichever action its network rates best."; short unrelated paragraphs sharing an opening 0.737, "The loss is the squared gap." against "The loss is the clipped push.", and 0.800, "The update is small and close." against "The update is slow and steady."; content inversion 0.946, "The policy picks the move with the highest score and the value says how good the position is for the next state." against "The policy picks the move with the lowest score and the value says how bad the position is for the next state."; term swap 0.902, "The update adds the advantage times the log chance and subtracts the entropy bonus from the total loss." against "The update adds the advantage times the log chance and subtracts the critic term from the total loss."; true rewrite 0.44, "The critic term is small." against "The penalty stays modest."; decoy sharing only boilerplate 0.84, "The critic term is small." against "The critic term is large."; same direction 0.939, "The policy picks the move with the highest score." against "The policy picks the move with the largest score."; same direction 0.821, "The value increases over time." against "The value grows over time."; same direction 0.939, "The policy picks the move with the lowest score." against "The policy picks the move with the smallest score."; same-meaning verb 0.911, "The critic term is small and it steadies the update." against "The critic term is small and it calms the update."; same-meaning verb 0.904, "The critic term is small and it steadies the update." against "The critic term is small and it supports the update."; same-meaning verb 0.873, "The update raises the value." against "The update lifts the value."; unrelated paragraph-length text 0.333, "The critic term is small and it steadies the update." against "The dataset holds ten thousand labelled photographs of street signs.". Hand adjudication decides every pair: the reader reads each paired copy by hand against its new after-paragraph and checks the numbers, the units, the negations, the direction words, the verbs, and the term names, token by token. A term name is a named term of the equation or page (critic term, entropy bonus); a descriptive word (small, tiny, steady) is not a term name. A pair differing only in a number, a unit, a negation, a direction word, or a verb states different content and counts as disappeared, whatever the ratio, except that a different verb stating the same meaning counts as the same content: a verb that reverses the action ("The critic term is small and it steadies the update." against "The critic term is small and it destabilizes the update.", 0.926; "The update raises the value." against "The update lowers the value.", 0.857) is a content change even though no number, unit, negation, direction word, or term name changed, while a synonym verb swap with the rest identical (steadies against calms, 0.911; steadies against supports, 0.904; raises against lifts, 0.873) counts as the same content. A verb that changes the meaning without reversing it (steadies against ignores) also states different content and counts as disappeared: only a verb stating the same meaning counts as the same content. A reversal still counts as a content change when a synonym swap rides with it ("The critic term is small and it steadies the update." against "The critic term is tiny and it shakes the update.", 0.851): "tiny" is a synonym of "small", but "shakes" reverses "steadies", so the pair states different content. A direction-word change counts as different content only when the direction changes (highest against lowest, increases against decreases); a different word stating the same direction (highest against largest, 0.939; increases against grows, 0.821; lowest against smallest, 0.939) counts as the same content. The inverted-scale carve-out: when the two wordings pick the same extreme on an inverted scale they state the same content, whatever the direction words say ("The policy picks the move with the lowest loss." against "The policy picks the move with the highest score.", 0.854: the lowest loss is the highest score; "The update raises the value." against "The update lowers the loss.", 0.727: raising the value is lowering the loss when the value is the negative loss); the reader verifies the inversion by hand from the page's own definition of the scale. The same-value carve-out: a pair differing only in the way the same value is written ("The loss is 0.10." against "The loss is 0.1.", 0.970), in the unit of the same quantity ("The delay is 1000 ms." against "The delay is 1 s.", 0.895), or in a figure, equation, section or table number where the reference points at the same figure, equation, section or table after a renumbering ("See Figure 3 for the loss curve." against "See Figure 4 for the loss curve.", 0.969; "See Equation 3 for the loss." against "See Equation 4 for the loss.", 0.964; "See section 3 for the loss curve." against "See section 4 for the loss curve.", 0.970; "See Table 2 for the settings." against "See Table 3 for the settings.", 0.966) counts as the same content, not disappeared; the reader verifies the same-quantity, same-figure, same-section or same-table claim by hand (the figure's caption, the equation's content, or the section or table heading). The rename carve-out: if the page renamed a term globally between before and after, a pair differing only in the term name ("The update adds the advantage times the log chance and subtracts the critic term from the total loss." against the same sentence with "value term" in place of "critic term", 0.945; short form "The critic term steadies the update." against "The value term steadies the update.", 0.845) counts as the same content; the reader verifies the rename is global (the old term no longer appears anywhere in after, and the new term appears in the same slots) and that the new term named no different concept in before: if it did, the rename is ambiguous and the pair states different content. Outside a global rename, a pair differing only in a term name states different content and counts as disappeared, except for a synonym the page's own definitions establish: a symbol for its spelled-out name, and two names the page defines as the same concept, count as the same content, verified by hand from the page's own definition (dpo.html:1228 carries "Optimizer and learning rate (<var>\(\eta\)</var>)" (rendered "(eta)"), so eta is the learning rate on that page: "The learning rate is 1e-6." against "Eta is 1e-6.", 0.53, and "The learning rate sets how big a step each update takes." against "Eta sets how big a step each update takes.", 0.82, both count as the same content). A changed term name that swaps one end of a scale for the other inverts the content ("The policy picks the move with the highest score." against "The policy picks the move with the highest loss.", 0.928; "The update raises the value." against "The update raises the loss.", 0.873), and the reader verifies the scale from the page's own definitions; a changed term name in the same slot with no rename and no page-defined synonym is a content change, not a restatement (the term swap calibration pair at 0.902, "subtracts the entropy bonus" against "subtracts the critic term", states different content). Single-token changes score 0.911 to 0.982, above the light-edit band: "The loss falls by 0.01 each step and the policy improves." against the 0.10 version scores 0.982, "The step size is 0.001 and training is stable." against the 0.1 version scores 0.978, "The update runs every 5 seconds and the value is stable." against the 5 minutes version scores 0.911, "The critic term is small." against "The critic term is not small." scores 0.926, so a high ratio never marks a pair safe and the reader checks the tokens even when the ratio is near 1. A pair that restates the same content counts as edited, while a pair that states different content does not count as edited, whatever the ratio, and the surplus copy counts as disappeared (a pair sharing only boilerplate with different content does not count as edited; short unrelated paragraphs sharing an opening score 0.737 and 0.800, above the threshold, and are not edits; a content-inverting pair scores 0.946 and is not an edit). The reader checks every surplus copy against all after-paragraphs, paired or not, before deciding it disappeared: a paired copy is read against its pair first, and when a pair is rejected, or when a copy has no pair at all, the reader re-examines the other after-paragraphs for a restatement of the surplus copy, so an unpaired copy is never marked disappeared without that read. The restatement need not sit in a new after-paragraph: a paragraph that already existed in before can restate a surplus copy, and when it does the surplus copy counts as edited, not disappeared (before carries A, "The critic term is small and it steadies the update.", and surplus copy S, "The critic term is tiny and it steadies the update."; the sweep deletes S while A stays; S's content survives in A, a synonym swap with the rest identical at 0.913, so S counts as edited). A new after-paragraph that restates its content counts as edited, whatever the ratio (a paraphrase rewrite scores 0.367, below the threshold, and is still an edit). A new after-paragraph may restate more than one surplus copy (a merge: two paragraphs combined into one rewritten paragraph); each surplus copy it restates counts as edited. Greedy pairs the highest ratio first; on a tie, the earlier surplus copy in document order pairs first, and its pair is the earliest after-paragraph in document order at that ratio. An already-paired new paragraph stays available for the merge read, so a second surplus copy that it also restates counts as edited too: two surplus copies, "The critic term is small and it steadies the update." and "The critic term is tiny and it steadies the update.", against one new paragraph, "The critic term is small and it steadies the update.", score 1.0 and 0.913, and both count as edited, because a synonym swap with the rest identical counts as the same content. A split (one surplus copy, two new paragraphs) leaves the second new paragraph as an addition, which the rule does not report. A new paragraph that restates a surplus copy and adds new claims counts as edited for that surplus copy, because the old content survives: the 18-word "The policy picks the move with the highest score and the value says how good the position is." restated inside the 35-word "The policy picks the move with the highest score and the value says how good the position is. The entropy bonus is subtracted from the total loss and the critic term is updated every step." scores 0.662 and still counts as edited. The added material is an addition, not a disappearance, so this rule does not report it as disappeared, but the report lists the added-content paragraph with its added claims, flagged for the review rounds, which judge added content on their own. The added-content rule applies only when the added material does not contradict the restated content: a paragraph that restates the surplus copy and then negates it ("The policy picks the move with the highest score and the value says how good the position is, but the value also says how bad the position is.", 0.791) does not cleanly preserve the old content, so the surplus copy counts as disappeared and the report names the contradiction in full. A paired surplus copy whose pair is accepted counts as edited, not disappeared, and is listed as edited; a paired surplus copy whose pair is rejected counts as disappeared; an unpaired surplus copy that no new after-paragraph restates counts as disappeared. Every paragraph that disappears is named in full in the report, and the report goes to Ramin before the page lands.

Canonical home: the pipeline skill (this file). The tutorial-writing skill is the deferred-refactor home for this rule.

## Redirect stubs preserve the fragment

The defect, from the repo restructure plan round 2 (Teacher finding 2, verified first hand): the plan's 193 new stubs used a meta refresh to a fixed URL, which drops the fragment, so every old deep link would land at the top of the page instead of its section. The plan was careful about anchors on the 3 legacy stubs and silent on the 193 new ones. Fixed in the plan's revision 3.

The rule: a redirect stub's JavaScript route appends location.hash and is the route that carries the fragment; the meta refresh is delayed 1 second so the script normally wins; the no-JavaScript fallback loses the fragment but lands on the right page, and the plan (the repo restructure plan, ~/workspace/website-fix/repo-restructure/PLAN.md) says so.

Verification: a stub is tested with a fragment URL at 1280, 390 and 360 px; the landing page carries the fragment's section in view, and the URL bar carries the fragment after the redirect. Worked example from the plan: /grpo.html redirects to /tutorials/reinforcement-learning/grpo.html, so a fragment URL such as /grpo.html#group-advantage must land on the group-advantage section with the fragment in the URL bar. A stub whose meta refresh fires before the script, or whose script drops the hash, fails.

Canonical home: the pipeline skill (this file).

## A page move rewrites page references in script data

The defect, from the repo restructure plan round 2 (Teacher finding 1, verified first hand): the rewrite script covered href and src string literals (14 href literals naming a page on 10 pages at base 9c9d2599; no src literals sit in script blocks) but missed a second class, bare filenames in JavaScript anchor router maps and tool-data page fields. 26 pages carry a location.replace router, and five point across categories and degrade after the move: transformer-block.html lines 21 to 24 (#tbLnEq and #fig-two-sentences-each to layer-normalization.html#layernorm, #tbTempEq and #tbTemp to sampling.html#temperature) and rl-alignment.html line 1688 (page: ["deepseek-r1.html#pipeline", "R1-Zero"], consumed at line 1921 as readLink.href).

The rule: when pages move, the rewrite covers every bare-filename page reference in script, router maps and page fields included, and the inventory enumerates that class before the rewrite runs. A rewrite that covers only href and src string literals is incomplete. A page field is a tool-data field naming a page, such as `page: ["deepseek-r1.html#pipeline", "R1-Zero"]`. The inventory is the restructure plan's step 1 inventory (~/workspace/website-fix/repo-restructure/PLAN.md): list every root HTML file and classify it, then inventory both classes of script links first hand, the 14 href literals naming a page on 10 pages at base 9c9d2599 (an href assignment in a <script> block, matching `(?:\.href|href)\s*[:=]\s*['"][^'"]*\.html`, fragment-only and dynamic hrefs excluded; extract the <script>...</script> blocks first, then apply the regex within them, because a repo-wide grep of the regex gives 6,297 matches on 201 pages and is the wrong count; counting any string literal containing .html in a script block is the wrong count, 552 on 55 pages, because it counts every literal, not href assignments) and every bare-filename page reference in router maps and page fields (26 router pages plus the tool-data page fields).

Verification: the inventory lists every bare-filename reference by file and line before the rewrite; after the rewrite, a grep for the old bare filenames returns zero hits outside the redirect stubs, and the link checker covers the rewritten references too: the link checker is ~/workspace/website-fix/build/check_links.py, run as `python3 ~/workspace/website-fix/build/check_links.py`; today it takes no arguments and reads the hardcoded tree ~/workspace/website-fix/site, root .html files only, href attributes only. The restructure build fixes it first for the move (moved tree, tutorials/ walk, src coverage, script-literal coverage for both classes) and gives the fixed checker the tree as an argument, run as `python3 ~/workspace/website-fix/build/check_links.py <moved-tree>`; the check runs only after that fix lands, and the fixed checker walks every internal link on every page, including href and src attributes, both classes of script links, and every anchor, and reports zero broken links.

Canonical home: the pipeline skill (this file).

## A prose-only treatment is a recorded departure

Ramin's order of 2026-11-27, item 25: show the equation where the prose talks about it. A derivation treated in prose only, with no equation shown, is a departure from that rule, not a different way of following it. The precedent is the Policy Gradients plan's O1 GAE treatment, prose-only, recorded with its reason and fallback and approved 2026-11-29; the plan is ~/workspace/website-fix/rl-policy-gradients-fix/PLAN.md:220.

The rule: a prose-only treatment of a derivation is allowed only as a recorded departure, with its reason and its fallback stated in the plan. A plan that treats a derivation in prose only without recording the reason and the fallback fails plan review. The fallback is what gets built if a later round rules the prose insufficient: an eq-card plus its item-30 plot. The GAE fallback is: "add a GAE eq-card plus its item-30 plot (advantage blend against lambda)". The departure is approved in plan review: Teacher rules whether the Student can say how the blend is built from the prose alone, Research Scientist rules the prose statement correct and complete, and a contested departure goes to Ramin.

Verification: the plan names the derivation, states why no equation is shown, and states the fallback; a prose-only derivation with no such record is a defect.

Canonical home: the pipeline skill (this file).

## Display equation operators must match the code

The defect: Multi-Agent RL Equation 2 displayed >= while the code uses strict > and the card's why says "strictly above". Fixed in fixwave 3, display corrected to >, baseline eqtex-after-r3.json. The code location for this precedent is the training loop the page cites, Tennis.ipynb, the notebook that runs the training loop, in the external TennisGym repo at https://github.com/raminaeye/TennisGym: the page links the repo in the sentence "The running example is a tennis game from the TennisGym repo..." and names the notebook in the "At test time..." paragraph naming Tennis.ipynb (lines 754 and 1683, measured 2026-12-01; bare line numbers drift as the page moves, so the anchor sentences govern), and no Tennis.ipynb exists in the site repo (only media/rl/tennis_clip.jpg and tennis_clip.mp4). The page's own scripts carry no code stating the solve rule (the only averaging code on the page is the last-10 tailAvg for score readouts in the comparison tool, a different computation), so the comparison is against the notebook in the external repo, not against the page's tool script.

The rule: a display equation's operators must match the code's operators exactly, verified first hand against the code, not assumed from the prose. The builder names the code location in the build: the page's tool script where the tool computes the quantity the equation states, or the repo file the page cites where the page's own script carries no such code. First-hand verification is a standing rule; the operator cross-check is its own check.

Verification: for every display equation whose operators the code also states, the builder reads the code's operators and diffs them against the display; any mismatch is a defect.

Canonical home: the pipeline skill (this file).

## A comparison function must cover every field

The defect, from the repo restructure plan review: tutorial-nav.js sameList compares ORDER elements 0, 2 and 3 only (lines 539 to 546), so when the plan adds element 4 (the new path), a stale element 4 would survive the live re-parse.

The rule: whenever a field is added to a data structure, in a plan or in a fixwave, every comparison function over it must be updated to compare the new field, or a live re-parse cannot correct a stale value. This is a general code rule; its home is the pipeline skill's build verification, since the defect showed in a build's nav code and the build gate checks nav code the same way it checks the page.

Verification: when a field is added to a data structure, the build names every comparison function over that structure and shows each one comparing the new field. A comparison function is any function that compares two instances of the structure (equality, same-list, dedup); the build finds them by grepping the structure's name across the repo's JS and listing every such function.

Canonical home: the pipeline skill (this file).

## A falsy value is not a missing value

x = x || default falls back when x is 0 or any falsy value. Use x ?? default when 0 is a valid value. The s4Run precedent: eps=eps||0.2 fell back to 0.2 when eps was 0, so clip 0.00 showed the wrong ratio, 1.21 instead of 1.10, and the fix is eps??0.2. A 1e-9 tolerance on ratio tests absorbs floating-point noise at the edge: the pass-0 ratio 1.0000000000000002 trips a strict test, and the tolerance only affects ratios within 1e-9 of the edge, verified load-bearing at eps 0 and changing no other value.

## Sweep sequencing

The rule: no two sweep or batch jobs edit the same page at the same time. The parent agent coordinating the sweeps sequences them, and a page move invalidates a transcript's audit clearance for the changed parts. The Play pacing sweep and the taught-in sweep must not edit the same page in flight; the parent sequences them. A transcript cleared by a cold audit stays cleared only for the parts the page move did not change; the changed parts are re-verified against the new md5.

Verification: before a sweep or batch starts, its page list is checked against every in-flight sweep's page list; any overlap waits. Each sweep's page list lives in that sweep's plan file (~/workspace/website-fix/<sweep>/PLAN.md), or its brief (~/workspace/website-fix/<sweep>/BRIEF.md) where the sweep has no plan file. The registry is the directory listing: list ~/workspace/website-fix/*/PLAN.md and */BRIEF.md to enumerate the sweeps, and the parent agent coordinating the sweeps names which are in flight; a new sweep checks its page list against every in-flight sweep's list before it starts. After a page move, the transcript's clearance names the changed parts and the re-verification that covers them.

Canonical home: the pipeline skill (this file). The walkthrough side carries the clearance half in references/gates-and-plan.md gate 3.

## What, Why and How are not labels

Ramin's order of 2026-11-27, from the live rl-methods page. When he asked for what, why and how, he meant: explain each method intuitively, motivate why it exists and what it does. The builders took it literally and put "What.", "How.", "Why." as bold labels on every method in rl-methods section 3 (51 labels), and the same labels spread to rl, q-learning, sarsa, dqn, double-dqn and dueling-dqn.

The rule: never put the literal words What, Why or How as labels. The explanation itself carries the what, the why and the how in flowing prose, with no labels.

Scope, re-inventoried 2026-12-01: 0 labels on every named page (rl-methods, rl, q-learning, sarsa, dqn, double-dqn, dueling-dqn, rl-alignment, rlhf, grpo, reinforce, ppo, reward-models; the one <strong>What on grpo is prose emphasis, "What stays the same:", not a label). The deferred sweep and the rl-methods label removal are done, not pending: the labels came out in the fixes that landed 2026-11-28 to 2026-11-30. History, measured 2026-11-28 and superseded: rl-methods section 3 carried 51 labels in its own fix; the deferred sweep was 6 pages, 40 units, 120 labels; rl-alignment carried 8 units, 24 labels and got a full fix with all the latest skills, not the sweep; Reward Models carried 21; RLHF 18 and GRPO 24, both losing their labels in their GRPO fixes; PPO carried 15 in 5 units (5 What, 5 How, 5 Why), starting with section 1 "One batch, several passes", caught by Ramin on live ppo.html 2026-11-27, out in the PPO GRPO fix, second of the five, not in the sweep total; REINFORCE carried 0. A sweep plan re-inventories fresh from the live site when the sweep is planned, never trusts the old list; see references/standing-rules.md (Re-inventory every sweep fresh from live). This rule applies to new work immediately.

Canonical home: the pipeline skill (this file). The tutorial-writing skill is the deferred-refactor home for this rule.

## Brief explanations stay high level and intuitive

Ramin's order of 2026-11-27. When explaining something briefly, keep it high level and intuitive, get the reader familiar with it, do not just list things for the sake of listing. A short explanation familiarizes; a list of items with no intuition does not teach.

This governs the new family block in the rl-methods fix plan (the detailed value-vs-policy explanation before the specific algorithms).

Canonical home: the pipeline skill (this file). The tutorial-writing skill is the deferred-refactor home for this rule.

## Families before algorithms

Ramin's order of 2026-11-27, from the live rl-methods page. Before the specific algorithms in a methods page, explain the families in detail first: what value methods and policy methods are, how they differ, why there are two, then jump to the specific algorithms. A short paragraph per family in an earlier section and the families as equations do not count; the detailed plain explanation sits right before the algorithms it introduces.

The 2026-11-25 restructure added short family paragraphs in section 1 and equations in section 2 but did not fix this, which is why he raised it again. The rl-methods fix is being planned in the website chat (PLAN-FAMILIES-LABELS.md).

Scope: this rule applies to new work immediately. The rl-methods fix is being planned now; other methods pages get swept after all tutorials are done, per the feedback scope order.

Canonical home: the pipeline skill (this file). The tutorial-writing skill is the deferred-refactor home for this rule.

## Negative numbers as numerals

Ramin's order of 2026-11-27. Write negative numbers as numerals with the minus sign, never spelled out as the word "minus". A range is "-1 to 1", not "minus 1 to 1". "Clip keeps each torque inside -1 to 1", "between -1 and 1", "clip of a, -1, 1", "below -1 becomes -1".

The one exception: when reading an equation aloud, "minus" stays as the subtraction operator, as in "C minus 1" for C minus 1.

Scope: the rule applies to new work immediately. The page fixes ride with the deferred feedback fixes on finished pages, after all tutorials are done. The instances he caught are on ddpg-training ("Clip keeps each torque inside minus 1 to 1", "below minus 1 becomes minus 1", "clip of a, minus 1, 1"), td3 ("minus 1 to 1 is the Reacher's range") and the rl-continuous-actions Figure 5 description ("from minus 1 to 1"), and in the ddpg-training, rl-continuous-actions and rl-methods walkthrough scripts. The rule was sent to the MuZero and Dreamer coordinators and to the podcast session for new transcripts; existing scripts keep matching their pages until the deferred fix.

Canonical home: the pipeline skill (this file). The tutorial-writing skill is the deferred-refactor home for this rule.

## Signal every topic switch explicitly

Ramin's order of 2026-11-27, caught on REINFORCE. When the explanation moves from one method or family to another, say so in plain words and name the new thing. Never let "the network", "it" or "this" carry a topic switch the reader cannot see. Take the time to explain and clarify; the audience cannot read the writer's thoughts.

The instance: REINFORCE walkthrough section 2 unit 1: "Value methods such as Q-Learning and Deep Q-Networks (DQN) learn how good every move is, then play the best one. The network learns the choice itself: one chance per move on each screen." The first sentence is about value methods; the second jumps to the policy network with no signal and "the network" unnamed. The fix, in plain words: "Policy methods do it differently: a policy network learns the choice itself."

Scope: the rule applies to new work immediately. The REINFORCE instance is landed: the rebuilt page reads "Policy methods do it differently" and the rebuilt script section 2 unit 1 reads the fix (live reinforce.html md5 b1757d03, verified 2026-12-01).

Canonical home: the pipeline skill (this file). The tutorial-writing skill is the deferred-refactor home for this rule.

## Headings must be plain and make sense on their own

Ramin's order of 2026-11-27, caught on REINFORCE. Read a heading cold; if it does not make sense on its own, rewrite it in the page's own plain words. A heading that needs its section to decode it is a defect.

The instance: REINFORCE section 3 heading: "Make the moves before won points more likely". His words: "this title here doesn't even make sense" and "it's so convoluted". Scope: the rule applies to new work immediately. The REINFORCE instance is landed: section 3 now reads "Moves before a won point get more likely, moves before a lost point less likely" (live reinforce.html md5 b1757d03, verified 2026-12-01).

Canonical home: the pipeline skill (this file). The tutorial-writing skill is the deferred-refactor home for this rule.

## Show the equation where the prose talks about it

Ramin's order of 2026-11-27, caught on REINFORCE section 4. This restates the standing 2026-11-23 rule: never talk about an equation you have not shown. Show the equation where the prose talks about it, before the explanation that needs it. The reader cannot read an equation by reading text about it.

The instance, landed on the rebuilt page: REINFORCE section 4 prose introduces the loss with the cross-entropy passage, and the Equation 2 card carrying L_G follows that prose directly and precedes "Why the log?". The summary card carries G_t as Line 1 and L_G as Line 2 of one card. The loss equation with the log, Equation 2, L_G of theta equals minus the sum over t of log pi_theta of a_t given s_t times G_t, sits with the prose that talks about it.

Scope: the rule applies to new work immediately. The REINFORCE instance is landed on the rebuilt page (live reinforce.html md5 b1757d03, verified 2026-12-01); the redo script follows the new order so the equation is on screen while the narration talks about the log.

Canonical home: the pipeline skill (this file). The tutorial-writing skill is the deferred-refactor home for this rule.

## Conditioned on, never "on"

Ramin's order of 2026-11-27, caught on REINFORCE Equation 2. The bar in pi(a|s) means conditioned on, never "on". The state is what the chance is conditioned on, never the location of the action.

The instance, landed: Equation 2 Mathematics now reads "the log chance of the move given state s_t"; "on screen" occurs 0 times on the live page.

Scope: the rule applies to new work immediately. The REINFORCE instance is landed (live reinforce.html md5 b1757d03, verified 2026-12-01).

Canonical home: the pipeline skill (this file). The tutorial-writing skill is the deferred-refactor home for this rule.

## High-level picture before the terms

Ramin's order of 2026-11-27, caught on REINFORCE Equation 2. Every equation explanation opens with what the equation says overall, what we are looking at, then the terms one by one. Never open on a term and jump to another term.

The instance, landed: the Equation 2 Mathematics now opens with the whole statement, "L_G(theta) is the REINFORCE loss for the weights theta", before the terms.

Scope: the rule applies to new work immediately. The REINFORCE instance is landed (live reinforce.html md5 b1757d03, verified 2026-12-01).

Canonical home: the pipeline skill (this file). The tutorial-writing skill is the deferred-refactor home for this rule.

## Term readings are consistent, words map visibly to symbols

Ramin's order of 2026-11-27, caught on REINFORCE Equation 2. The same term is read the same way every time. The marker sits on the term span being read, keyed by the walkthrough key, and the player highlights it. The equation stays visible so the reader can follow from the term name to the symbol. Equation readings take their time, one term at a time. What shows which term is being read is the term span, while the narration names each term in plain words, one at a time, with the equation on screen.

The instance: the same symbol is read two different ways on one page, and the narration moves faster than the reader can follow from words to symbols. The reader cannot figure out what is being read and how it maps to the equation.

Scope: the rule applies to new work immediately. The page fix rides with the deferred feedback fixes on finished pages, after all tutorials are done. The script fix rides with the Nov 30 redo.

Canonical home: the pipeline skill (this file). The tutorial-writing skill is the deferred-refactor home for this rule.

## No invented names

Ramin's order of 2026-11-27, caught on REINFORCE. The rule is two parts. Ordinary names get a proper introduction where they are used, in plain words saying what they are. A coined word, an invented nickname, is removed entirely and replaced with plain words, never introduced, never explained into acceptance. Any coined word goes away entirely, not introduced better. The seven personas check the English for human users in every review round, asking whether a real person understands every word, with no coined words, no jargon, no invented names; a coined word fails that check and is removed, not explained.

The instances, REINFORCE parts landed: "edge" on REINFORCE ("the push follows the edge, not the raw return") is gone, 0 occurrences on the live page; "Screen" is gone too, 0 occurrences of "screen" on the live page, including the section 1 introduction ("The state is the screen, a stack of the last few frames"). "Ledge" is the RL Basics warehouse robot example's name for the strip of floor between the start and the dock, carried into Q-Learning, DQN, SARSA and the rest; it is a real word on the site, and it still goes away under this order.

Scope: the rule applies to new work immediately. The REINFORCE instances are landed (live reinforce.html md5 b1757d03, verified 2026-12-01). The "Ledge" instances ride with the deferred feedback fixes on finished pages, after all tutorials are done.

Canonical home: the pipeline skill (this file). The tutorial-writing skill is the deferred-refactor home for this rule.

## Value-variation plots after equations

Ramin's order of 2026-11-27, strengthened the same evening. When an equation's explanation describes how its value changes as a term takes different values, that description is a plot, not prose. Show a plot right after the equation, the equation's value against the varying term, so the reader sees what the equation does instead of reading words about numbers changing. The plot motivates the equation, so it sits right after the equation, before the term-by-term breakdown, labeled in plain words, with a few sentences saying what the reader learns from it. The plot is a numbered figure, like any other figure on the page. It applies wherever the prose says "when X is bigger, the value becomes" or any variation of that. The plot's explanation paragraph is the standard post-figure intuition paragraph, and P82's one-sentence cap on concept prose around a plot does not apply to it, in the form of the Job 2 override (Job 2 is the website-side job in ~/workspace/website-fix/category-reorder-fig-explain/PLAN.md that writes a 2 to 4 sentence paragraph after each figure and table; Ramin's ruling of 2026-11-20 overrides the P82 one-sentence cap for those paragraphs, and the same override lifts the cap for this plot's explanation paragraph): P82 governs other prose around plots, not this paragraph. Strengthened: showing a diagram of how a loss function or an equation changes when its key parameters change is necessary to include, not just useful. Every loss function or equation whose value depends on a parameter gets a diagram right after it showing how it changes as its key parameters change. The diagram is required for every loss function or equation whose value depends on a parameter, whether or not the prose describes the variation; the earlier version triggered only when the prose described it. No equation whose value depends on a parameter ships without that diagram. Refined: key parameters only, not every single parameter. The diagram covers the ones that drive the behavior and that the explanation hinges on; plotting every parameter is clutter. A parameter that does not drive the behavior does not get one. Capped: one plot per equation, no more, and never more than one plot per equation. The key parameters are the ones important to that equation and to its motivation, and they share one plot. A second plot for the same equation is clutter, even for another key parameter.

Scope: the rule applies to new work immediately. New tutorials carry the plot from the build. The page fix rides with the deferred feedback fixes on finished pages, after all tutorials are done. The podcast session picks the new plots up at the Nov 30 redo.

Canonical home: the pipeline skill (this file). The tutorial-writing skill is the deferred-refactor home for this rule.

## Every interactive plot includes a Play button

Ramin's order of 2026-11-27, caught on the REINFORCE "Step through one REINFORCE update" tool. Every interactive plot, tool, figure and diagram carries a Play button that walks through the steps on its own. An element is interactive for this rule when the reader advances through steps (Prev/Next, a slider, staged reveals); a static figure with only a hover tooltip or click-to-expand has no steps and needs no Play button. The scope is every interactive element, not just plots and tools: a pipeline figure carries one per item 35, and any other interactive figure or diagram does too. The REINFORCE tool has Prev, Next and Reset but no Play.

Scope: the rule applies to new work immediately, including the MuZero and Dreamer builds in flight. The REINFORCE tool fix rides with the deferred feedback fixes on finished pages, after all tutorials are done.

Canonical home: the pipeline skill (this file). The tutorial-writing skill is the deferred-refactor home for this rule.

## A tool fits on one phone screen

Ramin's order of 2026-11-27, caught on the REINFORCE "Step through one REINFORCE update" tool. A tool fits on one phone screen. If a tool needs scrolling up and down on a phone to see it whole, it is too long and must be shortened or split until it fits. The REINFORCE tool is too long; he has to scroll up and down to see it. The sticky header must not cover the tool's controls: the cnn.html lenetWalkToy demo card is 1284 px tall at rest against an 844 px viewport, so the bottom of the canvas is never in view with the controls, and Prev/Next sit half hidden under the sticky header at the watched scroll position. A tool fits on one phone screen with its controls visible.

Scope: the rule applies to new work immediately, including the MuZero and Dreamer builds in flight. The REINFORCE tool fix rides with the deferred feedback fixes on finished pages, after all tutorials are done.

Canonical home: the pipeline skill (this file). The tutorial-writing skill is the deferred-refactor home for this rule.

## One piece at a time

Ramin's order of 2026-11-27, caught on the REINFORCE "Step through one REINFORCE update" tool. A tool shows one visual piece at a time. One visual piece is one thing to look at: one timeline, one chart, one set of arrows, one diagram. A diagram is one visual piece when it shows one thing in one panel; a diagram with two or more panels showing different things is two or more pieces, one per panel. Item 15 (whole first) still applies: the tool's one visual piece is shown whole first, then its parts are stepped through one at a time. Item 33 says the tool has only one visual piece to begin with; a tool with three visuals violates this rule before whole-first even applies. The rule governs the pieces inside one tool, not the elements around it: a value-variation plot sitting right after its equation is a separate element, not a second piece inside the tool. A pipeline figure is not a tool for this rule: a pipeline figure shows all stages at once under item 35, and this rule does not apply to its stages. The tool standard's controls plus visual plus readout on one screen (rule 8, P86) still stands; the controls and the readout are not visual pieces. The REINFORCE tool shows three pieces at once, the game timeline, the return chart, and the push arrows with the chances bars, and it is too confusing.

Scope: the rule applies to new work immediately, including the MuZero and Dreamer builds in flight. The REINFORCE tool fix rides with the deferred feedback fixes on finished pages, after all tutorials are done.

Canonical home: the pipeline skill (this file). The tutorial-writing skill is the deferred-refactor home for this rule.

## Play pacing: slow enough to follow

Ramin's order of 2026-11-28, from the live site: the Play button on interactive diagrams runs too fast. Each tool's Play step dwell must be slow enough for a reader to follow the steps changing. There is no single shared value to set: each tool runs its own timer, so the dwell is set per tool, not once for the site. The builder measures the tool's current dwell first hand and verifies by watching the full Play run at 1280, 390 and 360 px. Pass test: a reader watching the Play run once can name each step as it changes; if the steps move on before the reader can name them, the dwell is too fast. Measurement: the dwell is the delay in the tool's step timer (the setTimeout or setInterval delay in the tool's step function, read in the page source, or the steps timed in the browser). Reference case: kvTool at 0.9 s per step on live (first tick 400 ms, then setTimeout(tick, 900)), measured 2026-11-28; it is the reference case, not a universal minimum. A Play run the reader cannot follow is too fast even when every step is correct. The class dwell numbers in item 42 govern: no dwell passes or fails by the P33 floor numbers alone, and a stepped tool below 3000 ms per step fails even when it passes the P33 floors. kvTool is class C2 under item 42 (900 ms tick, 6 steps, 5.9 s total run), which passes the 800 ms bar with no total-time minimum.

Scope: the rl-alignment full fix folds this rule in first, then a site-wide sweep measures and slows each tool's dwell first hand. The sweep starts from the live pages carrying a visible Play button: 96 pages, 140 buttons over the 197-page live index, measured 2026-11-30 at origin/main 9c9d2599 by the literal `>Play</button>` count; the play-btn class marks 36 of those pages (53 pages carry a play-btn button somewhere, and 17 carry it only on non-Play buttons) and other tools use other classes (qw-btn on rl.html). Five buttons carry longer Play labels (crossentropy-loss 'Play logit sweep', ctc-loss 'Play path build', lstm 'Play the sequence', quantization two 'Play:...' buttons), so the visible Play total is 140 plus those 5. All five sit on pages already in the 96, so the sweep covers 96 pages and 145 visible Play buttons.

Canonical home: the pipeline skill (this file). The tutorial-writing skill is the deferred-refactor home for this rule.

## Inline numbers and code names get distinct formatting

Ramin's order of 2026-11-27, caught on the live REINFORCE opening passage, line 823, verified first hand. Inline numbers and code names get distinct formatting. The passage writes "six actions", "frameskip 1", "four frames", "divided by 255", "0 to 1", "unsqueeze(0)", "no_grad", "Gymnasium", "ale_py" and "Categorical" all in plain text, with nothing to tell them apart from the prose. A number inline in text goes in math formatting, a code name inline in text goes in code formatting, so the eye sees at once what is a number, what is code, and what is prose. Scope: the rule covers values and quantities. A value or a quantity written as a numeral goes in math formatting, and a value or a quantity spelled out as a word is written as a numeral in math formatting instead ("six actions" becomes 6 actions, "four frames" becomes 4 frames). A code name containing a numeral goes in code formatting as a whole; the numeral inside it does not get separate math formatting ("frameskip 1" is a code name, so it goes in code formatting, not math formatting). Structural labels stay plain: figure and section numbers, years, and page numbers. This supersedes the tutorial-writing skill's rule 10 and writing.md's "plain numbers stay in the body font" line, pending the deferred tutorial-writing refactor, which records this rule as its canonical home. It also supersedes P70's and P52's body-font clauses for inline values and quantities: P70 PASS says plain numbers stay in the body font, never chipped, and P52 says inline items wear the body font at body size, but a value or a quantity inline in text goes in math formatting under this rule. A reviewer who finds a value or a quantity in the body font flags it as a defect to format, never as a pass under P70 or P52.

Scope: the rule applies to new work immediately. The page fix rides with the deferred feedback fixes on finished pages, after all tutorials are done.

Canonical home: the pipeline skill (this file). The tutorial-writing skill is the deferred-refactor home for this rule.

## A pipeline described in prose is an interactive figure

Ramin's order of 2026-11-27, caught on the live REINFORCE opening passage, line 823, verified first hand. A pipeline described in prose is an interactive figure, not text. The passage walks through the whole setup (game, wrappers, frame stack, division by 255, batch of one, network, move picker) as a wall of words; show it as an interactive figure the reader steps through, each stage visible, with the prose saying what the reader learns from it. The figure shows all stages at once, whole first per item 15, and stepping highlights each stage in turn; it never hides the whole to show one stage at a time. The highlight is a glow on the active stage, not a dimming of the other stages unreadable (item 39). Item 33 does not apply to a pipeline figure: the figure is not a tool for the one-piece-at-a-time rule, and its stages are not pieces inside a tool. A pipeline figure is an interactive figure and carries a Play button per item 31. The figure carries the explanation; the prose around it says what the reader learns from it. Trigger: a passage with three or more stages becomes a figure; a passage with one or two stages stays in prose.

Scope: the rule applies to new work immediately. The page fix rides with the deferred feedback fixes on finished pages, after all tutorials are done.

Canonical home: the pipeline skill (this file). The tutorial-writing skill is the deferred-refactor home for this rule.

## Verify the committed bytes, not the source

The two-part walkthrough player cold check of 2026-11-30 failed on ingest commit 14b8c409: the suite and T results ran against the player source with --player-src, not against the committed player, which was 140 diff lines older and missed the Teacher clarity fixes (no Playing label, no bar part name, no Chapters part name, no part coverage subtitle). The ingest and the cold check were two separate steps with a source change between them, and nothing in the handoff forced the ingest to be re-run.

The rule: a cold check renders and runs its suite against the exact commit that will push, and names the commit hash it ran against. Results run against a newer source file do not verify the commit. The ingest is re-run after the last source change, and the fresh commit gets a fresh cold check. The ingest step states the source hash it seeded from, and the cold check states the commit hash it rendered from, and the two must match. A check that names no commit hash is not a verification of the commit.

## An empty probe result is not a pass

The RL fixes Phase 2 cold check on commit 1aa2c060 first reported 0 pipe characters and 0 glued labels, because hidden eq-whys return empty innerText, so the probe could not see the damage in stepped-card whys. The corrected counts found 16 stray bars, 16 glued mathematics labels, 3 fused Example labels and 28 stripped var wrappers.

The rule: a probe that cannot see the content reports untested, never zero. A mechanical text edit is verified by textContent counts plus stepped renders plus a screenshot of the edited text in place. Every probe states what it can and cannot see. A probe result of zero from a probe that cannot see the content is invalid, not a pass.

## Cap compliance does not certify a trim

RL fixes Phase 2, item 10, commit 1aa2c060: all 18 whys were at cap and display TeX was byte-identical, but the trim helper left reader-visible damage, including one sentence cut in half in rlaif Equation 2 line 0 why.

The rule: a trim is read whole after the cut. Caps passing and TeX matching are not a pass for the trimmed sentences. The reviewer reads every trimmed sentence in place and confirms each one is a whole sentence.

## Every number in a sourced claim needs its source

RL fixes Phase 2, item 4, muzero.html: the sentence sourced five settings to the appendices and carried a sixth number, 800 in board games, unsourced. The final build sourced it to Appendix G and the follow-up closed.

The rule: every number in a sourced claim needs its source. A sentence that sources five settings and carries a sixth number unsourced is not fully sourced. The reviewer counts the numbers in the sentence and checks each one against a named source.

## A later precedent governs over an earlier pilot ruling

Taught-in R3 adjudication, item 11, sarsa.html:849 and:855: the pilot S6 ruling had ruled the forward as X shows shape OUT, but items 5 and 8 later ruled the identical shape IN on other pages. The R3 adjudication ruled both sarsa instances IN and named S6 superseded for this shape.

The rule: the same form cannot be IN on three pages and OUT on another. Consistency with the later precedent governs, and the superseded ruling is named in the adjudication. A builder that finds an earlier ruling contradicting a later one follows the later one and records the earlier one as superseded. The adjudication lives in the sweep's build record: for the taught-in R3 case, ~/workspace/website-fix/taught-in-sweep/build/r3-ADJUDICATION.md item 11, which names the pilot S6 ruling superseded for this shape; the parent rulings it adjudicates live in ~/workspace/website-fix/taught-in-sweep/PARENT-ADDITIONS.md items 1 to 8.

## A symbol defined on an earlier card is a back-reference

Taught-in R3 adjudication, item 10, q-learning.html Equation 2 line 1 Mathematics block, "as in y*_t": the citation is by symbol rather than by number, but it points at Equation 1's target, so the reader must flip back to know what y*_t is.

The rule: citation by symbol counts the same as citation by number or by name. A symbol defined on an earlier card is a back-reference and goes. This is the difference from Policy Gradients Lines 4 and 5, ruled OUT, which cited the card's own lines, shown whole-first immediately above the why.

## Link move on cut

Taught-in R3 fixwave 1, dyna.html:1209-1210 and rl-model-based.html:923: when a cut clause carries the page's only link to a tutorial, the link moves onto the concept term the clause defines. When the link exists elsewhere on the page, it does not move. The fix shape lives in ~/workspace/website-fix/taught-in-sweep/PLAN-REVISED.md section 2.11 (F11).

The rule: cut the pointer, keep the concept link, moved onto the concept term when the cut clause carried the page's only link to it. The builder checks whether the link exists elsewhere on the page before deciding the move.

## A stepped tool must hold its last step a full dwell

Play pacing B3, gru.html, lstm.html and gru-lstm.html: baseline run_time showed gruPlay and lstmPlay running 3 by 2300 ms, not 4 by 2300, because the tick stopped immediately after showing the last panel, so the last step held about 0 s. The batch added a last-step hold mechanism to each tool; after the fix the runs are 4 by 3000 ms for gru and lstm and 8 by 3000 ms for triplePlay.

The rule: a run whose last step holds about 0 s fails the dwell rule, whatever the per-step constant says. The measurement counts the dwell of every step including the last, and the last step must hold a full dwell. A single pause/resume cycle cannot breach a dwell floor: it contributes at most one extra count increment, so the gap between adoptions stays at least 37 ticks (2035 ms). Two rapid cycles inside one dwell window could in theory breach it, but that needs the user to pause twice within about 2 s at exactly the adoption ticks while the text is frozen and readable, so it is a theoretical edge, not a defect. Measurement: run holdtimer.py (~/workspace/testing-tools/holdtimer.py) per Play pacing PLAN.md section 8 (`PYTHONPATH=/home/hatch/.local/lib/python3.12/site-packages python3 ~/workspace/testing-tools/holdtimer.py --site <worktree> --outdir ~/workspace/website-fix/play-pacing/evidence/holdtimer-<batch> --widths 390,360 --duration 16 <page> ...`) at 390 and 360 px; the last step's dwell is the target's finalOpenHold in holdtimer.json (the time from the last text change to the end of the run), and it must be at least one full class dwell (3000 ms for class S). run_time.py (~/workspace/website-fix/play-pacing/run_time.py) cross-checks the total run time from the button label changes: gruPlay and lstmPlay ran 3 by 2300 ms, not 4 by 2300, which is how the missing last hold showed. Hold mechanism: the step tick schedules one more dwell-length delay after showing the last panel before stopping, so the last panel holds a full dwell and then the run ends; that is the shape of the B1 svm fixwave (svm.html marginDemo; the cited 2205 ms before and 3006 ms after are the holds-array per-step dwells, minHold 2204 before and 3003 after against the 3000 ms class S bar, while marginDemo's finalOpenHold is 9411 ms before and 5336 ms after, both passing, so B1 fixed the per-step dwell and the last-step failure this rule catches is the B3 gru/lstm case, where the last step held about 0 s. A holdtimer measuring content persistence to the window end is not the run dwell this rule defines. The dwell is finalOpenHold, the time from the last text change to the end of the RUN. A dwell, or any hold, on a readout resets at a run boundary. The old run's verdict must not carry into a new run: adopt the new run's first computed verdict immediately when Play starts, and let the dwell govern changes after that. Measure text changes, not DOM mutations. A raw MutationObserver on a readout reads about 0 ms when the readout mutates continuously through the run. Re-measure sub-threshold timings at finer polling before calling a finding. A 60 ms poll can read 2.959 s where a 20 ms poll reads 3.015 to 3.016 s. The named buggy shape is makePlayer running tick() and then, if done, stop() in the same callback, so the last step holds 0 ms. That is the exact bug the rule was written for; evidence in ~/workspace/website-fix/play-pacing/build/evidence/b1-before and b1-after holdtimer.json).

## One shared step mechanism takes the strictest class bar

Play pacing B3, gru-lstm.html triplePlay: STEP_MS was 1500 and TEXT_MS was 2200 on one shared mechanism. The code comment treated frames 3 to 7 as pure visual steps, but the tool as a whole is a stepped tool with text-bearing steps, so the coordinator applied the class S bar of 3000 ms to every step.

The rule: when one shared step mechanism carries both text-bearing and pure visual steps, the strictest class bar applies to every step on that mechanism. FLAGGED: this is a coordinator judgment call, the parent may rule otherwise. A builder that disagrees does not settle it silently; it flags it for the parent. Until the parent rules, the proposed bar is treated as binding and any breach is flagged for review, not silently kept.

## A stale render server invalidates renders

Play pacing B3: the VM rebooted between the render probe and the regression run, and the port 8951 server had to be restarted with md5s re-asserted. The Play pacing plan already records the stale port 8901 server from B1.

The rule: before every measurement run, assert the served file md5 against the worktree file, and restart the server after a reboot. A render from a stale server is not evidence. The measurement run records the md5 it asserted. The assert command is `curl -s http://localhost:8951/<page> -o ~/.cache/<slug>-served.html && served=$(md5sum ~/.cache/<slug>-served.html | cut -d' ' -f1) && tree=$(md5sum <worktree>/<page> | cut -d' ' -f1) && [ "$served" = "$tree" ] || { echo "md5 mismatch: served $served worktree $tree"; exit 1; }`; it hashes each file into a variable, compares the two hashes, and exits 1 on mismatch, so a stale render fails the assert instead of passing silently. The server is the local static server, started with `python3 -m http.server 8951` from the site worktree root (B1's server ran on port 8901, B3's on 8951); after a reboot, restart it with that command and re-assert the md5s before any measurement run.

## An observation a batch does not fix gets a written adjudication

RL fixes Phase 2, item 9: three structural observations were not fixed in the batch. The coordinator adjudicated each with per-section reasons in the build report, and the final cold check verified the factual claims first hand (the five closings each teach directly, reward-models.html is byte-identical to the Phase 1 base and the 2 kinds of rewards distinction appears once).

The rule: an open observation is never silently passed. It gets a written adjudication with reasons, and the cold check verifies the adjudication's factual claims. The adjudication lives in the build report, not in a side comment.

## Fresh re-inventory governs, not old line numbers

Taught-in R3 verified by fresh re-inventory before any edit: line numbers in the plan and PARENT-ADDITIONS had shifted on the moved pages. R2 had found 26 extra form 4 instances the plan missed, so drift is expected.

The rule: a builder re-inventories a moved page fresh before editing it, and the fresh inventory governs. The old line numbers do not govern. A build that edits from stale line numbers is editing the wrong lines.

## The watch corrects the key

Play pacing B3, rnn gradPlay: the follow test key said the run ends "Vanished", but the watched end state is "Usable". At the default sliders the curve never leaves the usable band, 0.9 to the 27th is about 0.058, above the 0.01 vanish line.

The rule: a follow-test key written from prose is a prediction, and the watch corrects it. The key is fixed to the watched end state, not the other way round. A watched end state that contradicts the key is a key defect, not a tool defect. The follow test is Play pacing PLAN.md section 8.1 (~/workspace/website-fix/play-pacing/PLAN.md): before watching, the builder writes the key, three answers from the page's own prose, (1) what moves, (2) where it ends, (3) what the end state shows; the watcher watches the Play run at 390 and 360 px and answers all three from watching alone, without re-reading the prose; all three correct at both widths is a pass. The key is written in the batch report, the per-batch build note ~/workspace/website-fix/play-pacing/build/B<n>-BUILD-NOTE.md, under "Follow test keys (written from the pages' prose before watching)"; the same keys are tabulated with the classification in build/evidence/b<n>-classification-keys.md, which the note cites. PLAN.md section 8.1 defines the test only and holds no written key.

## A tool's rest state must not show its end state

Play pacing B3 carried defects, all pre-existing: cnn.html ksToy rests at the finished map before Play is pressed, because the reset builds the finished map and names the best match at load; cnn-receptive-fields.html archToy rests at step 18 of 18 before Play is pressed; gru-lstm.html tripleToy end state is pixel-identical to the pre-Play rest state.

The rule: a tool's rest state must not show its end state. The reset builds the start state, not the finished state, and names nothing of the end. A tool that rests at its answer at load fails, even when Play itself works.

## A Play button stays pausable mid-run

Play pacing B3 carried defect, gru-lstm.html tripleToy: the Play button is disabled while the run is playing, so the Pause label cannot be clicked and only Reset stops a run mid-way. The B3 regression run shows the same shape: 11 of the 12 toggle clicks timed out waiting for the button to enable.

The rule: a Play button stays pausable mid-run. The Play button is not disabled while the run is playing, so Pause can be clicked; a run that only Reset stops mid-way is a defect.

## A canvas-painted label is checked legible at 360 px by screenshot

Play pacing B3 carried defect, gru-lstm.html tripleToy: the canvas-painted "Step N" pill is illegible at phone widths. Verified first hand from the Graphic Designer 3x crops, round 2: at 390 px the 20 px box slices the tops of its letters in every state; at 360 px it overlaps the line above it and covers the end of "silence" so it reads "silen". The code comment claims the pill is clear of the header line at every frame, and the render contradicts it. The caption stays frozen for steps 3 to 7, so the pill is the only place the step number is written in that stretch. The B3 diff touches no badge line, so this is pre-existing and live today. Owner: the gru-lstm lane, badge redraw.

The rule: a canvas-painted label is checked legible at 360 px by screenshot, not by overflow alone. A canvas-painted step pill or label is screenshot-read at 360 px in every state, and a pill that slices its letters or covers the line above it fails. A code comment claiming clearance does not pass it; the render governs.

## The caption must describe the step showing

Play pacing B3 carried defect, gru-lstm.html tripleToy: the caption changes only at steps 1 and 2 and stays frozen for steps 3 to 7, about 12 of the 24 s run.

The rule: the caption must describe the step showing, not freeze for half the run. A caption that changes only at the start and stays frozen for the rest of the run fails.

## The button label must mark the run state and the end

Play pacing B3 carried defect, lstm.html sfToy: the button label never changes during the run, it reads "Play the sequence" throughout, so the words alone never mark the end.

The rule: the button label must mark the run state and the end. A button label that reads the same throughout the run never marks the end; the label changes with the run state and marks the end.

## Labels are checked against their neighbors at phone widths

Play pacing B3 carried defect, gru.html gruToy: in the step 4 panel the "old input" label crowds the edge of the "candidate" box in the reset-gate-open diagram, at 390 and 360 px.

The rule: labels are checked against their neighbors at phone widths, not just at desktop. A label that crowds the edge of its box at 390 and 360 px fails, even when it reads clean at desktop. The check is a screenshot read at phone widths, not a desktop read. The check measures the gap between the label's bounding box and its box edge with getBoundingClientRect at 390 and 360 px; a gap under 1 px, touching or overlapping, fails (proposed, flagged for the parent). The 1 px bar is proposed: it is the skill's own geometry tolerance, not pinned by the source, which states only that the "old input" label crowds the edge of the "candidate" box at 390 and 360 px and pins no wider positive clearance. Item 38 measures one dot's own width against its own height, not a label gap, so it is not evidence for this bar and is not cited here. Until the parent rules, the proposed bar is treated as binding and any breach is flagged for review, not silently kept.

## The readout must describe the run so far

Play pacing B3 carried defect, lstm.html sfToy: the readout and takeaway keep showing the rest-state verdict, "the tank holds mostly the door slam", all through the pour. The new outcome is written only once the pour ends, so mid-run the words describe the end, not the pour so far.

The rule: the readout must describe the run so far, not the end state in advance. A readout that keeps showing the rest-state verdict all through the run, with the new outcome written only once the run ends, describes the end, not the run so far, and fails.

## The default sliders must visit the zones the tool teaches

Play pacing B3 carried defect, rnn.html gradDemo: at the default sliders the curve never leaves the usable band, so a default Play run never visits the vanished or exploded zones. Only a slider change shows them.

The rule: the default sliders must visit the zones the tool teaches. A default Play run that never leaves the usable band, so only a slider change shows the zones the tool teaches, fails; the default sliders visit the zones.

## Timer-change regression

Play pacing B3 regression checks, plan section 7.4: 12 quick Play toggles on each of the 13 runs leave no stuck state. End-state readouts agree with the visual state on all 13 tools. Console errors: only "hljs is not defined", CDN blocked in the sandbox, on every page. Diff scope: 6 files, 30 insertions, 16 deletions, timer lines and comments plus the last-step hold mechanism only. No other page touched. One expected-by-design wrinkle: triplePlay disables its Play button while playing, so 11 of the 12 toggle clicks timed out waiting for the button to enable; the label after the toggles is Play and a full run completes afterwards, so there is no stuck state. Recorded as carried defect above (a Play button stays pausable mid-run).

The rule: after a timer change, 12 quick Play toggles on each run leave no stuck state, and end-state readouts agree with the visual state. The toggle test runs on every run the batch touched, and a button that disables mid-run is recorded as the pausable defect above, not passed over.

## Count badges are pinned to the right edge

Website feedback list 2, item M1, index.html .tut-group-btn. The website session relayed his phone report at 17:00 CET on 2026-11-30 as the five Tutorials group count badges zigzag on phone widths. Cause, verified first hand: the button is inline-flex with gap 0.4rem and the phone rule sets width 100 percent and justify-content space-between, so with three flex items the badge sat mid-button at a position that depended on the label length. Before, badge left edges at 360 px spread 198.1 to 238.5. Fix, one line: .tut-group-btn .count-badge with margin-left auto, so badge and chevron sit together at the right edge. After, every badge right edge is 299.4 at 360 px and 329.4 at 390 px, and desktop positions are byte-identical to before. Live as main 1344f9ea.

The rule: in a full-width flex row, a badge that must line up across rows is pinned to the right edge, never left to space-between to place it. A middle item in a space-between row moves with its neighbors, so badges across rows zigzag.

## Inner rows match a modern container

Website feedback list 2, item M2, index.html .tut-rows lines 373 to 395. The website session relayed his phone report at 17:00 CET on 2026-11-30 as the expanded panel rows look old school. Before: the group buttons had the modern pill treatment, but the panel inside was still a plain list, each row a block link with a title and a grey hook paragraph, separated by 1px rules, no hover background, no arrow, no card. Fix: rows are now soft cards matching the rest of the page, card background, border, radius, semibold title, right arrow in the primary colour, primary-tint hover. No tutorial title or hook changed, no panel JS changed. Live as main 1344f9ea.

The rule: a modern container opening a plain list is a mismatch, and the fix covers the rows, not only the button. A restyle that stops at the container leaves the inside reading as the old page.

## A brief is checked against the skill

Website feedback list 2, item M3. Build: NotebookLM placement of RL Basics and RL Method Families, live as main f49161d7. The parent brief said to change rl.html and rl-methods.html only, in a fresh worktree off origin/main. The placement procedure in references/notebooklm-placement.md says to edit one map line in podcast-player.js on branch podcasts and push podcast-player.js alone. The coordinator read the skill first, followed the skill, touched no page file, and named the disagreement in the build note.

The rule: the builder reads the governing skill before acting on a brief, and when the brief and the skill disagree the skill governs and the disagreement is named in the build note, not silently followed either way.

## A map URL swaps only as an ordered replacement

Website feedback list 2, item M4. The trigger is his order at 17:44 CET on 2026-11-30 to delete every old RL notebook now. Page: the NOTEBOOKLM map in podcast-player.js. The map comment, verified first hand, says "Do not edit the URLs here; a link that fails its check is reported, never swapped." Build: rl-methods.html old 6b1f6219 was deleted under his order, so the live link was broken until the new 4b2e3df1 went up; rl.html old 7b03075f went to new 7d39185d. Both new episodes were regenerated and verified first hand by the podcast session before placement. Live as main f49161d7.

The rule: swapping a map URL is allowed only as the ordered replacement of a regenerated, verified episode, when Ramin ordered the old notebook deleted. A link that fails its check on its own is reported, never swapped to a different notebook.

## Screenshots alone are not measurements

Website feedback list 2, item M5. Build: Play pacing B4 baseline holdtimer, killed by SIGTERM after about 17 minutes, before it wrote its summary. At the hold, the b4-before directory held 158 screenshots and no holdtimer.json and no holdtimer.md, so no measured dwell numbers existed for any tool. The resumed B4 coordinator re-ran the baseline and holdtimer.json and holdtimer.md now exist, dated 2026-11-30 17:37 CET, with measured holds, so the rule was followed in the resumed run.

The rule: screenshots alone are not measurements. A baseline interrupted before its summary is written is re-run in full on resume, and the partial screenshots stay only as a record of the killed run.

## A live defect jumps the queue

Website feedback list 2, item M6. No Ramin words ordering the jump. The website session decided it. Build: the homepage defects reported at 17:00 CET on 2026-11-30 jumped ahead of Play pacing B4, which was paused safely mid-baseline, with no edits made and its worktree left clean, and B4 resumed after the homepage fix went live as main 1344f9ea.

The rule: a live defect he reports from his phone jumps the queue ahead of scheduled batches. The batch in flight is paused safely, not closed, and resumes after the fix lands. FLAGGED: this is a website-session decision, the parent may rule otherwise. A builder that disagrees does not settle it silently; it flags it for the parent. Until the parent rules, the proposed bar is treated as binding and any breach is flagged for review, not silently kept.

## Stale lines a cold agent must not follow

`references/process.md` "Build reviews and convergence" item 1 still says reviewers judge "with four hats (software engineer, UX designer, ML scientist, teacher)" and its item 5 still says convergence iterates "until a full round finds zero instances of P1 to P82". Both are stale: the seven-persona order of 2026-11-25 and P101 govern (stage 5). The `.method` unit definition the restructure plan cites by bare name is `~/workspace/website-fix/rl-methods-rewrite/PLAN-STRUCT.md`; that directory is the only place the file exists. The patterns file carries two P88 blocks (lines 853 and 858) with different FAIL and PASS text; the later block governs (it adds the MathJax-v2, tool-readout and inline-symbol rules) and the file needs a dedup. The patterns file has no `## P86` heading: P1 to P39 are bullet entries under `###` group headings and only P40 onward are `##` headings, so navigate by pattern number and line, not by heading. P86 is an unheaded paragraph at line 844. The component files the references cite under `~/workspace/website-fix/apply-standard-2026-11-02/` (PREREQ-ROW.md, NUMBERING.md, CODE-SECTIONS.md) do not exist; that directory does not exist. The rules in the references themselves govern, and the component definitions are a missing piece. One check in the testing-craft standard tools depends on the missing files and cannot run as written: `prevnext_check.py` reads the PREV-NEXT CSS from `apply-standard-2026-11-02/PREREQ-ROW.md` (its line 31) and fails without it. `numbering_check.py` does not open the missing files: it cites `NUMBERING.md` and `CODE-SECTIONS.md` only in comments (lines 6 and 14) and implements the checks inline, so the missing files do not block it. In the round-10 cold read it failed instead on a missing `bs4` import, which is an environment dependency, not a spec-file block.
