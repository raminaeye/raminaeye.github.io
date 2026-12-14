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

Build the conversion table from the page's TeX inventory, one spoken form per command, failing on unmapped commands. Convert spans rather than stripping tokens, longest-pattern-first, including bare TeX and both math forms. Checker mechanics are in `transcript-checks-units-over-200-words-evidence-and-sp.md, transcript-checks-hyphen-scan-mechanics.md`.

## Numbers, code names, and compounds

Write negative numbers as numerals in new transcripts (2026-11-27), "-1 to 1", never the word minus. Narration reads the numeral as minus. Subtraction operators are exempt, as in "C minus 1". Existing scripts match pages until the deferred fix. Scan all units for spelled-out standalone "plus N" or "minus N", exempting operators, subscript indexes, combination signs, and exponents.

Read scientific notation as one number phrase, "two point five times ten to the minus four" for 2.5e-4. Standalone decimals stay digits, as in "0.99". Words or digits pass if the one-phrase shape holds. Enumerate code e-notation, TeX powers of ten, and unicode times-ten forms from the slug's own page. Discard a script candidate only when it never paints as a value. Greps, the rendered-or-not test, and dated precedents are in `transcript-values.md`.

Never bury numbers or important names, meaning token or value names in the worked example, in plain prose. They carry distinct formatting and color on the page. Read numbers as numbers, "two hundred fifty-five" for 255. Read important names literally, naming an ordinary word as a token when said. Verify rendered prose and fail any left plain.

Read inline code names in converted spoken form, no underscores or brackets, as in "unsqueeze zero" and "no grad". Name ordinary-word code names as code, as in "the code name Gymnasium", in step_list and prose alike. The code ban covers blocks, not names.

Write compounds closed, "n-step" and "32-frame", never spaced "n - step", which reads as a pause. Close the compound even where the page spaces it and flag the page instance to the website side. Verbatim governs words, not compound hyphen spacing. Scan shape and exclusions are in `transcript-checks-units-over-200-words-evidence-and-sp.md, transcript-checks-hyphen-scan-mechanics.md`.

## No back-references

Never refer back in any of four forms, taught-in phrases, numbered pointers at earlier equations, figures, or tables, generic back-references, and parentheticals naming another tutorial, section, chapter, figure, diagram, or tool. State the idea directly. Numbered pointers violate even on the same page. Post-figure and post-table citations and lead-ins naming the next card stand. Fixes never point a stage label at an earlier equation by number. Short labels state step ideas, keeping order and diagram.

This binds spoken text and blocks a save. Never say something was taught earlier, cite an equation line by number, or number a step, line, or part carrying no screen number. Name the step by what happens there, marker on it. Figure N stands because the figure carries its number. Generic forms include "recall from", "we saw in", "you learned", "as shown before", "as discussed", "earlier", "previously", "as we saw", "as on", and "as in".

Never read a banned parenthetical aloud. The page drops it. A concept in flowing prose keeps its related-tutorial link. A tutorial name stays only naming the concept with its link, never pointing to where it was taught. If the page carries a back-reference the audio drops, state the idea and flag the page instance to the website side. Never drop silently. Page and audio agree.

Directional pointers go too. Never say "linked below", "see below", "above", "in the code below", or "as shown below". Audio has no below. The link sits on the naming words and narration names the thing. Citations go too. Never cite provenance, corroboration, or implementation mentions, and never say "et al.". The source is a page link only. Live cleanup is in `cleanup-and-repair-generate-once-only.md, cleanup-and-repair-rlaif-repair-refinements.md`.

## Equations

Equation units come from the reviewed plan. Talk over a box's equations together first. Then each display line in page order, opening with the claim, what it says overall and what we are looking at, before any term. Never open on a term. Introduce any value plot after the claim, before the term walk, with the figure lead-in in page order. Explain a bit, then intuition, then more mathematics. Reworded maxima carry "at most".

Walk major terms one at a time in Mathematics order, the teaching order, not display order. A term is a symbol with subscripts and superscripts. Major means changing it changes the running-example claim. Say what each variable is and does, plainly with spoken form, sub and super named. Skip obvious sum, square, and equals. One relation clause per relation, at most 25 words, on how terms fit, form, scale, or condition. Then one gist sentence on the whole line and how it connects. Combination signs match the display line.

Speak naturally, not as a checklist. Never one flat sentence, recited lines, line numbers, or symbol-by-symbol reading. Expand explanation instead of dropping blocks. The 60-word and flat 20-second display-line caps are retired. Study time is the longer of term-walk and Mathematics reading time.

Then read Intuition, Mathematics, and Example verbatim, finishing with the equation-closing unit from `load-load-copy-lessons-each-proven-by-a-r-opening.md, load-load-copy-lessons-each-proven-by-a-r-middle.md, load-duplicate-id-collision-known-defect.md` (a) and (b). Mathematics verbatim is the 2026-11-27 correction. The re-teach rule is struck. New tutorials carry this from the start. TD3, audio already synthesized under the old rule, ships as built unless Ramin wants a redo. Live fixes come after all tutorials.

An intuition or example segment carries its block part's manifest paragraphId. The eq-why div is the drop-down under its equation line holding the three blocks, manifest kind eqwhy. A term segment keeps elementRef and no sidecar paragraphId. The builder drops a transcript -math paragraphId. Per equation the drop-down opens, marker walks three parts, closes, and moves on.

Marker sits on the term span read, keyed and highlighted, equation visible. Cover every term by name and function. None skipped or unnamed. Review lists term keys and confirms each is named.

Check signs by hand per display line against each term's TeX operator, reading every sign-bearing sentence. Operator signs match the display line. Value signs, including "turns positive", match the source block statement. Both-halves sentences are checked against both sources. Verbatim reads are checked against their source block. A misstating block passes as a read, gets flagged for a page fix, and is never reworded in the transcript. Taxonomy and procedure are in `transcript-checks-units-over-200-words-evidence-and-sp.md, transcript-checks-hyphen-scan-mechanics.md` and `transcript-precedents-subscript-and-superscript-precedents.md, transcript-precedents-numbers-and-code-names-instance-and.md`.

