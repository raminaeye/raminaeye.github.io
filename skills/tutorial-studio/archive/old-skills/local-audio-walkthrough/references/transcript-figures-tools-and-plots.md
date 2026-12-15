## Figures, tools, and plots

Introduce figures with Ramin's exact words (2026-11-27), "Let's take a look at figure N", page number, then explain. Vary only what follows. Before intuition, say what it shows, axes, marks, and setup plainly. Intuition interprets only that. Count words map to known numbers. Fresh demo elements are named for what they are. No loose sentence later prose restates. Never read plot values, including in prose follow-ups. Spoken axis matches marker axis. Late axis ids mean verbatim restoration, value cuts kept, cold re-review. See `transcript-checks-units-over-200-words-evidence-and-sp.md, transcript-checks-hyphen-scan-mechanics.md`.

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

Split transcripts over 10 minutes into chunks before going forward, under item 60 in `synthesis-no-duplicated-paragraphid-without-di.md, synthesis-step-list-segments-carry-their-manif.md, synthesis-the-sidecar-sourcefingerprint-is-the.md`. At most 10 minutes, target 10, hard cap 12. Split at section boundaries where possible, then unit boundaries, never mid-sentence.

Split unbroken units over 200 spoken words before load. They can stall synthesis. Verbatim splits fire only on this cap. Prose splits at the sentence nearest midpoint. Tables split by rows into halves under 200, recursively. Halves concatenate byte-identical. A table's second half loads as prose with the table row id, Route A in `load-load-copy-lessons-each-proven-by-a-r-opening.md, load-load-copy-lessons-each-proven-by-a-r-middle.md, load-duplicate-id-collision-known-defect.md` (u). Evidence in `transcript-checks-units-over-200-words-evidence-and-sp.md, transcript-checks-hyphen-scan-mechanics.md`.

Subheads equal the manifest fingerprint exactly, glued or spaced exactly as the page h3 source has it, never normalized. Fingerprints truncate at 64 chars, so a longer subhead becomes prose in the load copy only and the transcript is unchanged. Unit numbers here are 0-based segmentIndex values. Cite sidecar segments by sectionIndex and unitIndex together, never flat position. Manifest and numbering detail is in `transcript-precedents-subscript-and-superscript-precedents.md, transcript-precedents-numbers-and-code-names-instance-and.md`.

A step_list unit carries its number once as a leading "N. ", its 1-based position in its maximal consecutive step_list run in the section. Strip the page item's glued leading digit before prepending, or it reads twice. A leading digit that is not its own number is content and stays. Verify with check-steplist-numbers.py, see `transcript-checks-units-over-200-words-evidence-and-sp.md, transcript-checks-hyphen-scan-mechanics.md`.

A gist must not share a word run over 3 words with any closing unit. Gists start with "So ". Closings carry paragraph_id "eq-closing" or sit in the last section, section_title included. Verify with check-gist-echo.py. Tokenization, output, and dated precedents are in `transcript-checks-units-over-200-words-evidence-and-sp.md, transcript-checks-hyphen-scan-mechanics.md`.

## Gate 2 check

Gate 2 covers every transcript without audio yet. All six parts pass before synthesis. Inline variables spoken plainly, one term each, sub and super as required, prose checked against page paragraphs in either math form. Intuition and example segments carry their part paragraphId, term segments keep elementRef with no sidecar paragraphId, and group talk, drop-down, marker walk, and close stay in order. Depth, intro coverage, back-reference ban, and finite verbs all hold.

Also scan for doubled words, unmapped TeX, symbol misreadings and respelling variants, spelled-out standalone plus and minus values, spaced compound hyphens, scientific notation, step_list numbers, gist echo, and units over 200 words. Do the manual subscript and superscript scan and manual sign scan. No script implements either page-wide scan. Mechanics are in `transcript-checks-units-over-200-words-evidence-and-sp.md, transcript-checks-hyphen-scan-mechanics.md`, number enumeration in `transcript-values.md`, and dated instances and scope exceptions in `transcript-precedents-subscript-and-superscript-precedents.md, transcript-precedents-numbers-and-code-names-instance-and.md`.

## Detail Files

- `references/transcript-checks-units-over-200-words-evidence-and-sp.md, transcript-checks-hyphen-scan-mechanics.md` holds checker mechanics, scans, commands, sign classification, axis procedure, Play measurement, and 200-word evidence. Open it with `muse.read` for checker or scan work.
- `references/transcript-values.md` holds number-form enumeration and the rendered-or-not test. Open it with `muse.read` when deciding whether a script candidate is spoken.
- `references/transcript-precedents-subscript-and-superscript-precedents.md, transcript-precedents-numbers-and-code-names-instance-and.md` holds file versions, sign precedents, dated instances, scope exceptions, and manifest numbering. Open it with `muse.read` when a version or exception decides the work.
