# Transcript

Write the transcript from the final page and check it against that page before any synthesis. Nothing is generated until the tutorial and the transcript are both perfect and ready. Send it with the page md5 only after that check passes. Facts come from the page's words, not a paraphrase.

The audio adds what text does not show, as a teacher explaining a figure or equation would. Specificity stays at idea level. Default to less. Policy Gradients is the validated standard. Narrator male, Helio (avocado_v2:MAI_03), speed 101, calibration 175 words per minute, chunks at most 10 minutes with auto-advance, marker on the term read, voices talking over equations, marker meanings plain. Voice changes only at section boundaries.

## Order and coverage

Read the beginning. Cover all intro content before the first section, including paragraphs, lists, bullets, figures, tables, and code blocks. A code block's unit explains in plain words what the code does, since code is never read aloud. "Before you start" is a dropdown of prerequisite pills, not intro, and is not read. A skipped intro bullet fails.

Show each thing before talking about it and keep it on screen while explaining it. Never detail an equation, figure, term, code block, or tool before the listener can see it. Prose before its equation is a page-order defect. The transcript follows the fixed order. Motivation naming the thing and why it matters may come first. Cut an early detailed sentence or move it after the thing. Equation first, then figure, no jumping around. Before code running something visible, describe the game first in page order, marker on visual, then code.

Signal topic switches plainly and name the new method or family (2026-11-27). Never let "the network", "it", or "this" carry an unseen switch. Whenever deferring a topic, introducing a term before its home section, or brushing past something, reassure listeners to take this much for now because the walkthrough returns to it. That is not a back-reference and never uses a numbered pointer.

## Read or explain

Read prose and section titles verbatim. Explain equations, figures, diagrams, tables, and code by content, never a short naming label. Such a label is a defect. Figures get intuition in teacher words, never positions, locations, colors, legend entries, or caption text. Say what each part draws and teaches. Tables get each row and how rows compare. Code blocks are explained, never read aloud. References are excluded entirely.

Never read structural labels aloud (2026-11-27). What, How, Why, and scaffolding stay unspoken. Intuition, Mathematics, and Example are spoken one-word boundaries between equation parts.

Every sentence in a unit carries a finite main verb, narrator and questioner alike. A verbless fragment anywhere, opening or mid-unit, is a defect. Base-form verbs count. Check every sentence of every fresh unit, not only openings.

Introduce ordinary names plainly where used. Remove coined words and invented nicknames entirely, never explaining them into acceptance. Seven personas check every word is human-understandable, no coined words or jargon.

## Inline variables and spoken forms

Speak every inline variable in plain words where it appears, using the page's own name for it. Never drop one silently. One canonical, correct technical term per symbol, used consistently. S is always state, never spot or step. A is always action. Read the same term the same way every time, and never speak a bare letter without its plain word, as in state s and action a every time.

Start from plain words. Never lead with spelled symbols then translate, and never read a symbol by its literal name when the page names it plainly. Pi is never pee or pie, the dot is never dot, H is never "H of", and the bar is never a bare given. Read pi(a|s) as "the chance of a given s" (2026-11-27) or "conditioned on s", never "on s". The state is what the chance is conditioned on, not the action's location. A subscript the page names in plain words is read in plain words, not as sub. A name-part subscript keeps the sub reading, as in pi sub new and pi sub old. The entropy term reads as the entropy of the whole policy at this state. The state at step t reads as the state at step t. Sum and log are fine plain words because they name the operation. Read a placeholder as what it represents, never its literal name, explained where first read in that unit. The dot in pi of dot given s is the whole set of chances with actual values named. Plot-marker dots are a different sense.

Spoken names include V(s) "V of s", Q(s,a) "Q of s and a", Q star "Q star", gamma, epsilon, theta, phi, pi, delta, and eta by those names, and E as "E, the expectation". Read symbols by proper name, never phonetic respelling or literal spelling. A single-letter homophone of an ordinary word needs its gloss close by, ideally in the same unit.

Pre-teach a term in the nearest genuinely fresh unit when first used in a verbatim read. An appositive inside that sentence preserves sentence and unit count. A generated-text screen skips byte-identical page sentences, even in fresh units. Narration reads the citation and has no separate Code point. A settings entry names its parameter plainly first, states its value, and explains its trade-off in complete sentences with subject present, standing alone. It fails if any claim contradicts page definitions.

Build the conversion table from the page's TeX inventory, one spoken form per command, failing on unmapped commands. Convert spans rather than stripping tokens, longest-pattern-first, including bare TeX and both math forms. Checker mechanics are in `transcript-checks.md`.

## Numbers, code names, and compounds

Write negative numbers as numerals in new transcripts (2026-11-27), "-1 to 1", never the word minus. Narration reads the numeral as minus. Subtraction operators are exempt, as in "C minus 1". Existing scripts match pages until the deferred fix. Scan all units for spelled-out standalone "plus N" or "minus N", exempting operators, subscript indexes, combination signs, and exponents.

Read scientific notation as one number phrase, "two point five times ten to the minus four" for 2.5e-4. Standalone decimals stay digits, as in "0.99". Words or digits pass if the one-phrase shape holds. Enumerate code e-notation, TeX powers of ten, and unicode times-ten forms from the slug's own page. Discard a script candidate only when it never paints as a value. Greps, the rendered-or-not test, and dated precedents are in `transcript-values.md`.

Never bury numbers or important names, meaning token or value names in the worked example, in plain prose. They carry distinct formatting and color on the page. Read numbers as numbers, "two hundred fifty-five" for 255. Read important names literally, naming an ordinary word as a token when said. Verify rendered prose and fail any left plain.

Read inline code names in converted spoken form, no underscores or brackets, as in "unsqueeze zero" and "no grad". Name ordinary-word code names as code, as in "the code name Gymnasium", in step_list and prose alike. The code ban covers blocks, not names.

Write compounds closed, "n-step" and "32-frame", never spaced "n - step", which reads as a pause. Close the compound even where the page spaces it and flag the page instance to the website side. Verbatim governs words, not compound hyphen spacing. Scan shape and exclusions are in `transcript-checks.md`.

## No back-references

Never refer back in any of four forms, taught-in phrases, numbered pointers at earlier equations, figures, or tables, generic back-references, and parentheticals naming another tutorial, section, chapter, figure, diagram, or tool. State the idea directly. Numbered pointers violate even on the same page. Post-figure and post-table citations and lead-ins naming the next card stand. Fixes never point a stage label at an earlier equation by number. Short labels state step ideas, keeping order and diagram.

This binds spoken text and blocks a save. Never say something was taught earlier, cite an equation line by number, or number a step, line, or part carrying no screen number. Name the step by what happens there, marker on it. Figure N stands because the figure carries its number. Generic forms include "recall from", "we saw in", "you learned", "as shown before", "as discussed", "earlier", "previously", "as we saw", "as on", and "as in".

Never read a banned parenthetical aloud. The page drops it. A concept in flowing prose keeps its related-tutorial link. A tutorial name stays only naming the concept with its link, never pointing to where it was taught. If the page carries a back-reference the audio drops, state the idea and flag the page instance to the website side. Never drop silently. Page and audio agree.

Directional pointers go too. Never say "linked below", "see below", "above", "in the code below", or "as shown below". Audio has no below. The link sits on the naming words and narration names the thing. Citations go too. Never cite provenance, corroboration, or implementation mentions, and never say "et al.". The source is a page link only. Live cleanup is in `cleanup-and-repair.md`.

## Equations

Equation units come from the reviewed plan. Talk over a box's equations together first. Then each display line in page order, opening with the claim, what it says overall and what we are looking at, before any term. Never open on a term. Introduce any value plot after the claim, before the term walk, with the figure lead-in in page order. Explain a bit, then intuition, then more mathematics. Reworded maxima carry "at most".

Walk major terms one at a time in Mathematics order, the teaching order, not display order. A term is a symbol with subscripts and superscripts. Major means changing it changes the running-example claim. Say what each variable is and does, plainly with spoken form, sub and super named. Skip obvious sum, square, and equals. One relation clause per relation, at most 25 words, on how terms fit, form, scale, or condition. Then one gist sentence on the whole line and how it connects. Combination signs match the display line.

Speak naturally, not as a checklist. Never one flat sentence, recited lines, line numbers, or symbol-by-symbol reading. Expand explanation instead of dropping blocks. The 60-word and flat 20-second display-line caps are retired. Study time is the longer of term-walk and Mathematics reading time.

Then read Intuition, Mathematics, and Example verbatim, finishing with the equation-closing unit from `load.md` (a) and (b). Mathematics verbatim is the 2026-11-27 correction. The re-teach rule is struck. New tutorials carry this from the start. TD3, audio already synthesized under the old rule, ships as built unless Ramin wants a redo. Live fixes come after all tutorials.

An intuition or example segment carries its block part's manifest paragraphId. The eq-why div is the drop-down under its equation line holding the three blocks, manifest kind eqwhy. A term segment keeps elementRef and no sidecar paragraphId. The builder drops a transcript -math paragraphId. Per equation the drop-down opens, marker walks three parts, closes, and moves on.

Marker sits on the term span read, keyed and highlighted, equation visible. Cover every term by name and function. None skipped or unnamed. Review lists term keys and confirms each is named.

Check signs by hand per display line against each term's TeX operator, reading every sign-bearing sentence. Operator signs match the display line. Value signs, including "turns positive", match the source block statement. Both-halves sentences are checked against both sources. Verbatim reads are checked against their source block. A misstating block passes as a read, gets flagged for a page fix, and is never reworded in the transcript. Taxonomy and procedure are in `transcript-checks.md` and `transcript-precedents.md`.

## Figures, tools, and plots

Introduce figures with Ramin's exact words (2026-11-27), "Let's take a look at figure N", page number, then explain. Vary only what follows. Before intuition, say what it shows, axes, marks, and setup plainly. Intuition interprets only that. Count words map to known numbers. Fresh demo elements are named for what they are. No loose sentence later prose restates. Never read plot values, including in prose follow-ups. Spoken axis matches marker axis. Late axis ids mean verbatim restoration, value cuts kept, cold re-review. See `transcript-checks.md`.

Value change as a term varies is a plot, not prose (2026-11-27). Every parameter-dependent loss or equation gets one numbered diagram right after it for its key parameters, whether prose describes variation or not. None ships without it. Key parameters only, sharing one plot. A second plot is clutter. Use the lead-in and say what the reader learns. Its standard post-figure intuition paragraph is exempt from P82's one-sentence plot cap under the Job 2 override, Ramin's 2026-11-20 ruling allowing 2 to 4 sentences after figures and tables. P82 governs other plot prose. Every settings list gets an interactive slider plot right after it showing tweak effects in one visual, introduced with the lead-in, describing slider movement in page order.

A pipeline or setup passage is an interactive figure, not a paragraph. Narrate stage by stage, lead-in once at introduction, never per stage.

At every tool or figure step, name the part to look at, marker on its addressable element (2026-11-27). Every tool part carries an id. The marker sits on everything named, one at a time, inside figures on the part discussed. Explain carefully, then intuitively. Leave nothing unexplained. Never narrate an unmarked element or tell the reader to press Play or Next. A marker is never a bare number. It carries plain meaning, named by what it marks, on figures, equations, code, tools, and term spans.

Play dwell lets readers follow steps and find the named part before the next step (2026-11-28). Set it per tool by class under item 42, since each tool has its own timer. S stepped 3000 ms per step. C1 motion at least 10 seconds total, 200 ms smoothness bound. C2 discrete at least 800 ms per step, no total minimum. W demos 3000 ms per stage. Auto-play uses class dwell from load. Measure dwell first hand and watch full Play at 1280, 390, and 360 px. It passes when one viewing lets a reader name each step.

## Second voice, pacing, and pauses

At equations, diagrams, and complex material, a female second voice, clearly different from the narrator, joins where she adds understanding. She asks why, what parts are, and for more until clear, interrupting mid-explanation at a natural pause with the listener's question. He answers in detail. Turns are complete thoughts, never mid-sentence overlap. Script carries speaker turns, sidecar speaker tags.

For a box of complex equations, talk over its coverage in the answering. She asks what parts are and how they connect. He relates and sums up, no page text needed. Restate a late key link to the page part up front, keeping the old sentence only for a new link. Direct answers carry the key link, never deferring past a follow-up. First answer sentence states the reason asked for. Answer the key phrase on its own terms.

Check-ins are real back and forth. She asks a real sum-up or intuition question, he explains more and verifies understanding before moving on. Never bare "does that make sense?" and "yeah", awkward pauses, or shallow "no, can you explain again." Explain one specific thing more, not everything again (F-1164, superseding the old check-in shape and extending F-1108).

Normal pace throughout, equations term by term, complex terms slower. Mark and honor pauses after terms, equations, complex terms, and major points. Breathe after sentences, longer after paragraphs and long sentences, at commas and clause breaks inside them. Pauses breaking phrases or terms are defects.

## Units, chunks, and manifest ids

Split transcripts over 10 minutes into chunks before going forward, under item 60 in `synthesis.md`. At most 10 minutes, target 10, hard cap 12. Split at section boundaries where possible, then unit boundaries, never mid-sentence.

Split unbroken units over 200 spoken words before load. They can stall synthesis. Verbatim splits fire only on this cap. Prose splits at the sentence nearest midpoint. Tables split by rows into halves under 200, recursively. Halves concatenate byte-identical. A table's second half loads as prose with the table row id, Route A in `load.md` (u). Evidence in `transcript-checks.md`.

Subheads equal the manifest fingerprint exactly, glued or spaced exactly as the page h3 source has it, never normalized. Fingerprints truncate at 64 chars, so a longer subhead becomes prose in the load copy only and the transcript is unchanged. Unit numbers here are 0-based segmentIndex values. Cite sidecar segments by sectionIndex and unitIndex together, never flat position. Manifest and numbering detail is in `transcript-precedents.md`.

A step_list unit carries its number once as a leading "N. ", its 1-based position in its maximal consecutive step_list run in the section. Strip the page item's glued leading digit before prepending, or it reads twice. A leading digit that is not its own number is content and stays. Verify with check-steplist-numbers.py, see `transcript-checks.md`.

A gist must not share a word run over 3 words with any closing unit. Gists start with "So ". Closings carry paragraph_id "eq-closing" or sit in the last section, section_title included. Verify with check-gist-echo.py. Tokenization, output, and dated precedents are in `transcript-checks.md`.

## Gate 2 check

Gate 2 covers every transcript without audio yet. All six parts pass before synthesis. Inline variables spoken plainly, one term each, sub and super as required, prose checked against page paragraphs in either math form. Intuition and example segments carry their part paragraphId, term segments keep elementRef with no sidecar paragraphId, and group talk, drop-down, marker walk, and close stay in order. Depth, intro coverage, back-reference ban, and finite verbs all hold.

Also scan for doubled words, unmapped TeX, symbol misreadings and respelling variants, spelled-out standalone plus and minus values, spaced compound hyphens, scientific notation, step_list numbers, gist echo, and units over 200 words. Do the manual subscript and superscript scan and manual sign scan. No script implements either page-wide scan. Mechanics are in `transcript-checks.md`, number enumeration in `transcript-values.md`, and dated instances and scope exceptions in `transcript-precedents.md`.

## Detail Files

- `references/transcript-checks.md` holds checker mechanics, scans, commands, sign classification, axis procedure, Play measurement, and 200-word evidence. Open it with `muse.read` for checker or scan work.
- `references/transcript-values.md` holds number-form enumeration and the rendered-or-not test. Open it with `muse.read` when deciding whether a script candidate is spoken.
- `references/transcript-precedents.md` holds file versions, sign precedents, dated instances, scope exceptions, and manifest numbering. Open it with `muse.read` when a version or exception decides the work.
