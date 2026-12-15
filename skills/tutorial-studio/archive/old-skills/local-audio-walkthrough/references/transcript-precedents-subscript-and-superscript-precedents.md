# Transcript precedents and scope exceptions

Open this file when a unit number, file version, dated instance, or scope exception decides the work. Unit numbers are 0-based segmentIndex values in the named transcript file version. The standing rules are in `transcript-order-and-coverage.md, transcript-figures-tools-and-plots.md`; dated instances here do not override them. Scope notes record the position when written in late November 2026. Check the current page and audio before acting on one.

## Subscript and superscript precedents

Backslash-command arguments count as subscripts and superscripts, such as the RL and SFT in pi^RL_phi and pi^SFT (RLHF unit 67 precedent: in the version that was flagged, pi^RL_phi and pi^SFT read without "super" or "sub"; the current file, walkthrough-rlhf-transcript-new.json (169 units), reads them with "super" and "sub" at index 67 ("pee super are ell sub fee", "pee super ess eff tee"). Policy Gradients segments 150 and 152 precedent: in the version that was flagged, pi_new and pi_old read without "sub", where segment 152 is page verbatim, so the page's own Mathematics block also reads without "sub"; the current file, rl-policy-gradients-walkthrough-transcript.json (194 units, in the podcast work directory), reads them with "sub" at indices 150 and 152 ("pee sub new", "pee sub old"). These are historical flagged violations: each precedent states the reading that failed, and the current files read the sub and super forms correctly. The pi sound in the quoted readings is pi, never pee or pie: the quoted pee forms are the readings before the refinement, and the correct readings are pi sub new, pi sub old, pi super are ell sub phi, and pi super ess eff tee.)

## Transcript file versions behind unit numbers

Transcript file versions, read before following any unit number in this paragraph: the live scripts are ~/workspace/tutorial-podcasts/inbox/<slug>-walkthrough-script.json, except the precedents that live in the podcast work directory ~/workspace/goals/tutorial-podcasts-in-the-research-notebook/hidden_files/work/: the PPO precedent uses walkthrough-ppo-transcript-r2.json and walkthrough-ppo-transcript-new.json there, the Policy Gradients units 150 and 152 precedent uses rl-policy-gradients-walkthrough-transcript.json (194 units) there, and the RLHF unit 67 precedent uses walkthrough-rlhf-transcript-new.json (169 units) there; the inbox Policy Gradients file has only 144 units, so the Policy Gradients units do not exist in the inbox file; the inbox RLHF file now holds 169 units, byte-identical to the new 169-unit transcript (SHA-256 bf1278b5), so the RLHF unit-67 precedent now exists in the inbox file too, not only in the work-directory file. The -new file is walkthrough-ppo-transcript-new.json, which differs from the r2 transcript at indices 47, 116 and 148; ppo-walkthrough-transcript-new.json is a different file that agrees with the r2 transcript at those units, so it is not the -new file. The inbox PPO script is byte-identical to the r2 transcript (same md5 91ca6f18632d0679ce2d6c09c348ad16), and walkthrough-ppo-transcript-r2-pre-refresh.json carries identical spoken text to r2 at all 193 units (its file md5 differs only in the metadata md5 field).

## Sign-bearing sentences: forms and precedents

A sign-bearing sentence is a sentence that states a term's sign: a term-walk combination sentence or a relation clause joining terms with plus or minus; a sentence stating the sign with a verb (such as "subtracts", "adds", or "flips", the forms the live transcripts use: REINFORCE unit 106 "subtracts a small bonus for staying undecided", GRPO unit 155 "Beta times K L sub tee subtracts the price of drifting from the reference pi sub ref" (the wording "subtracts the price of drifting" also occurs at units 98, 100, 127 and 157, so the Beta-times opening is the anchor: units 98, 100 and 157 read "The minus sign subtracts the price of drifting", and unit 127 reads "the update step takes the smaller of the two pushes and subtracts the price of drifting from the reference"), reward-models units 60 and 63, PPO unit 155 and REINFORCE unit 67 use "flips"; the listed verbs count in any form, flip, flips, flipping, flipped, and likewise subtract and add in any form, and a verb of change counts too, "turns positive", "turns negative", "goes positive", "goes negative", "becomes positive", "becomes negative" (the list is exemplary: any verb of change in either direction counts)); a sentence stating a term's value sign with an adjective ("positive" or "negative" applied to a term, with or without a copula: "the top is positive", "A hat sub t positive"); a sentence stating a term's value is zero ("is zero", "is 0", "cancels to zero", "comes to zero", "falls to zero", "crosses zero", "0 when ...", a zero noun phrase such as "a zero spread", or "vanishes" / "vanish" where the term or its picture goes to zero: GRPO unit 218 "the advantage is zero, nothing is pushed", Dueling DQN unit 30 "the advantages come to zero" and "the expected advantage cancels to zero", GRPO KL units 98, 100, 157 "never negative, zero when the two agree", RL-alignment unit 143 in walkthrough-rl-alignment-transcript-corrected2.json "The advantage is zero on prompt tokens" (that file only: 4,875 words, superseded, does not match the manifest script_sha256; the live inbox script, 149 units, 6,377 words, does not contain the phrase at all, and its unit 143 is a code-narration unit), RLAIF unit 81 "the marker is 0", rl-model-based unit 33 "every value is 0", REINFORCE unit 99 "falls to zero as it commits", GRPO unit 165 "An all-equal group gives a zero spread", GRPO unit 175 "the arrows vanish", GRPO unit 46 "the advantage crosses zero and turns positive" (unit 45 also reads "crosses zero", in the figure read "crosses zero at the group mean", so the anchor is the "turns positive" wording, not the bare phrase; this unit is dual-classified, a zero statement and a verb-of-change sentence, and is listed under the zero form)); a sentence stating a term sits above or below zero ("above zero", "below zero", "far below zero", "just below zero", "goes below zero", "can go below zero": PPO unit 62, the figure read with the advantage above and below zero ("a move whose advantage is above zero", "a move whose advantage is below zero"); rl-policy-gradients unit 57, "Paris sits above zero" (unit 58 reads "Paris’s sits above zero", so the anchor is the exact "Paris sits above zero" wording); reward-models unit 74, "its log-chance sits far below zero"; constitutional-ai units 45 and 51 ("the lean sits far below zero", "for (A) far below zero", the full clause reading "its log for (B) sits near zero and for (A) far below zero"); SAC unit 152, "the average surprise, the entropy, can go below zero"; q-learning unit 91 and sarsa units 109 and 112 ("every real score is below zero", "On this floor every value is below zero");

Neither reward-models anchor is inbox-only: 'flips' is at inbox units 60 and 63, the same units as in the -new file, and 'its log-chance sits far below zero' is at inbox unit 74, the same wording as the -new file's unit 74. The full phrase "log sigma of its gap, sits far below zero" occurs nowhere in the inbox file; "log sigma" alone survives at -new units 60 and 63 ("Log sigma is the log of the sigmoid of the score gap."), which are also the flips anchors; the unit numbers in this paragraph are the inbox file's unless a work file is named.

## Equation correction scope (2026-11-27)

Correction 2026-11-27 (Ramin, listening to the RL Method Families walkthrough at the model equation): the Mathematics block is read verbatim as written, like Intuition and Example. The earlier rule that the walk never reads a Mathematics sentence verbatim and re-teaches the Mathematics definitions in the narrator's own short sentences is struck. Scope: new tutorials from now on get this in their transcripts from the start (SAC, Dyna, MuZero, Dreamer, Multi-Agent RL). TD3 was built under the old rule and its audio is already synthesized, so it ships as is; a TD3 redo rides with the Nov 30 quality redo if he wants it. The live walkthroughs get fixed later, after all tutorials are done.

Relation-clause precedent, GRPO Equation 1: "The advantage is the answer's reward minus the group mean, the average of the group's rewards, divided by the group standard deviation."

## Figure lead-in scope

Scope: new transcripts from SAC onward. TD3 ships as is under the old rules. The live walkthroughs get fixed later, after all tutorials are done.

## Structural labels: live instance

Scope: the live RL Method Families walkthrough reads the labels today, and its audio fix rides with the Nov 30 redo, not the taught-in cleanup (podcast session decision 2026-11-27: the cleanup is cut-only and the labels sit inside prose units in 51 places, and the page rewrite changes the transcript beyond just the labels); the Nov 30 date gate has passed (tokens reset 2026-11-30 03:39 CET), so the redo is no longer date-blocked.

The Intuition, Mathematics, and Example boundary practice was established across 28 walkthroughs without complaint when recorded. The boundary is a single transition word, not a label read as content.

## Topic switch: instance and landed fix

The instance: REINFORCE walkthrough section 2 unit 1: "Value methods such as Q-Learning and Deep Q-Networks (DQN) learn how good every move is, then play the best one. The network learns the choice itself: one chance per move on each screen." The first sentence is about value methods; the second jumps to the policy network with no signal and "the network" unnamed. Scope: the rule applies to new transcripts immediately. The REINFORCE script fix is landed: the rebuilt script section 2 unit 1 reads "Policy methods do it differently: a policy network learns the choice itself" (inbox reinforce-walkthrough-script.json, verified 2026-12-01).

## Show before talk: landed instance

The instance, landed: REINFORCE section 4 prose talks at length about the log before the loss equation with the log appears; on the rebuilt page the loss equation sits with the cross-entropy prose, before "Why the log?" (live reinforce.html md5 b1757d03, verified 2026-12-01), so the equation is on screen while the narration talks about the log. The redo script follows the new order.

Scope: the rule applies to new transcripts immediately. The REINFORCE page and script fixes are landed.

## Conditioned on and high-level picture: landed instances

The instance, landed: Equation 2 Mathematics now reads "the log chance of the move given state s_t"; "on screen" occurs 0 times on the live page.

The instance, landed: the Equation 2 Mathematics now opens with the whole statement, "L_G(theta) is the REINFORCE loss for the weights theta", before the terms.

## Term readings: instance

The instance: the same symbol is read two different ways on one page, and the narration moves faster than the listener can follow from words to symbols. The listener cannot figure out what is being read and how it maps to the equation.

Scope when recorded: the term-reading rule applied to new work immediately and the script fix rode with the deferred redo.

## No invented names: instances

The instances, REINFORCE parts landed: "edge" on REINFORCE ("the push follows the edge, not the raw return") is gone, 0 occurrences on the live page; "Screen" is gone too, 0 occurrences of "screen" on the live page, including the section 1 introduction ("The state is the screen, a stack of the last few frames"). "Ledge" is the RL Basics warehouse robot example's name for the strip of floor between the start and the dock, carried into Q-Learning, DQN, SARSA and the rest; it is a real word on the site, and it still goes away under this order.

Scope when recorded: the no-invented-names rule applied to new work immediately, the REINFORCE instances had landed at live reinforce.html md5 b1757d03 verified 2026-12-01, and the Ledge instances rode with deferred feedback fixes.

## Value-variation plots: dated status

Job 2 is the website-side job in ~/workspace/website-fix/category-reorder-fig-explain/PLAN.md. Scope when recorded: the plots did not exist yet; they land with the deferred page fixes. When the redo is briefed from the fixed page, the narrator introduces each new plot with the figure lead-in. It rides with the Nov 30 redo, not now, and the live audio and script do not change now.

## Narrator names the part: instance and scope

The REINFORCE narration steps through the tool without saying which piece or which scene to look at. A tool or a figure that shows several pieces at once is not navigable by narration alone; the narrator has to guide the eye to the piece being discussed at each step, and the marker has to be on the addressable element for it. A step that talks about a piece without naming it and without the marker on the addressable element for it leaves the listener lost among the pieces.

Scope: the rule applies to new work immediately. The narration fix rides with the Nov 30 redo, not now, and the live audio and script do not change now.

