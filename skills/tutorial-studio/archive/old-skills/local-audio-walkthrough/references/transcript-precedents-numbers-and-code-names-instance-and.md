## Numbers and code names: instance and scope

The REINFORCE opening passage writes numbers and code names in plain text with no distinct formatting; in the redo the numbers are read as numbers and the code names as code, distinctly, so the listener can tell them apart from the prose. Code names in spoken text are always converted to spoken forms, never read literally with underscores or brackets, and the builder applies this to step_list and prose units, not just code units (MuZero units 124, 128, 129 and 130 precedent, in walkthrough-muzero-transcript.json (154 units) in the podcast work directory: "repr", "obs dim", "obs of t", "grad frac", "step weight", "a of t plus k").

Scope: the rule applies to new work immediately. The script fix rides with the Nov 30 redo, not now, and the live audio and script do not change now.

Important-name precedent: Paris and "The" are important names because they are tokens in the Policy Gradients Figure 6 example. Negative-number precedent: MuZero unit 69 reads "+1 for a win, 0 for a draw and -1 for a loss", three standalone values in one unit. Code-name spoken forms include "ale py" for ale_py and "the code name Categorical" for an ordinary-word code name.

## Gist echo: precedent

A gist or summary sentence must not share a word run over 3 words with any closing unit. The GRPO precedent is pre-fix wording, quoted in grpo-transcript-audit-name-fix-r2.md lines 14 to 33 (transcript walkthrough-grpo-transcript-new.json as audited there, 229 units, unit numbers 0-based): gist unit 159 shared a 4-word run with closing unit 160 ("by its answer's score") and a 7-word run with closing unit 103 ("the wording close to the starting model"), so the gist echoed the closings instead of summing up. The current file carries the fixed wording (audit r3: no shared run over 3 words remains).

## Pipeline figure: instance and scope

The REINFORCE setup passage is a wall of words walking through the pipeline, game, wrappers, frame stack, scaling, batch, network, move picker; it becomes an interactive figure, and the redo narrates the figure stage by stage with the figure lead-in, instead of reading the paragraph.

Scope: the rule applies to new work immediately. The script fix rides with the Nov 30 redo, not now, and the live audio and script do not change now.

## Read the beginning: instance and scope

The Actor-Critic page intro before section 1 carries a bullet, "Q-learning's target puts its own guess for the next state inside it; its TD (temporal difference) error is the target minus the current guess", and the walkthrough script has only three intro units and skips that bullet entirely. The transcript check flags any skipped intro content, by the Gate 2 intro-coverage check (Gate 2 rule 4), which compares every page intro element, paragraphs, lists, bullets, figures, tables and any other element before the first section, against transcript intro units; the Whisper script-to-audio check cannot detect a bullet missing from the script, so it does not carry this flag.

Scope: the rule applies to new work immediately. The audio fix, reading the intro bullet, rides with the Nov 30 redo, not now, and the live audio and script do not change now.

## Subheads, manifest fingerprints, and numbering

Subheads equal the manifest fingerprint exactly. The manifest is walkthrough-<slug>-manifest.json in the work directory, built by build-walkthrough-manifest.py, see `synthesis-no-duplicated-paragraphid-without-di.md, synthesis-step-list-segments-carry-their-manif.md, synthesis-the-sidecar-sourcefingerprint-is-the.md`. Copy glued or spaced form from the page h3 source, never normalize. RL Alignment is glued, '1.1Predicting text is not following instructions', because its h3 has no space after the secnum span. rl-continuous-actions is spaced, '1.1 A robot arm that turns at its joints', because its h3 has a space. Each form fails load on the other page. The fingerprint is truncated paragraph text, not a hash. find_subhead_manifest_unit in simulate-<slug>-load.py tries exact fingerprint equality first. Subheads over 64 chars cannot resolve as subheads because fingerprints truncate at 64. The load coordinator changes such a unit's kind to prose in the load copy only under `load-load-copy-lessons-each-proven-by-a-r-opening.md, load-load-copy-lessons-each-proven-by-a-r-middle.md, load-duplicate-id-collision-known-defect.md`. The transcript is unchanged.

Unit numbers here are 0-based segmentIndex values in the flattened transcript list. Precedents name their file version. Sidecar segment indices under item 59 are 0-based list positions, not unit numbers. Cite sidecar segments by sectionIndex and unitIndex together. unitIndex is per-section, so a flat position used as a unit number shifts units by earlier section sizes. Sidecar field numbering is pinned in `synthesis-no-duplicated-paragraphid-without-di.md, synthesis-step-list-segments-carry-their-manif.md, synthesis-the-sidecar-sourcefingerprint-is-the.md`.

## Play dwell sweep census

Scope: the rule applies to new work immediately. The rl-alignment full fix folds this rule in first, then a site-wide sweep measures and slows each tool's dwell first hand. The sweep starts from the live pages carrying a visible Play button: 96 pages, 140 buttons over the 197-page live index, measured 2026-11-30 at origin/main 9c9d2599 by the literal `>Play</button>` count; the play-btn class marks 36 of those pages (53 pages carry a play-btn button somewhere, and 17 carry it only on non-Play buttons) and other tools use other classes (qw-btn on rl.html). Five buttons carry longer Play labels (crossentropy-loss 'Play logit sweep', ctc-loss 'Play path build', lstm 'Play the sequence', quantization two 'Play:...' buttons), so the visible Play total is 140 plus those 5. All five sit on pages already in the 96, so the sweep covers 96 pages and 145 visible Play buttons.
