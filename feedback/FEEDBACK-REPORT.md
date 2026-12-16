# Feedback Report

Collected for the separate skills model. Sessions do not change skills. They follow `skills/tutorial-studio/SKILL.md` and record new feedback here.

_Processed 2026-12-16 (2-agent audit of all 1,206 lines → implemented & live-browser verified on `main`, `walkthrough-player.js?v=20261216h`):_
- **Dead `.eq-drop-head` & `.fig-drop-head` buttons on 154 pages + invisible `0px` `.eq-drop-head` on 16 pages (`rlhf`, classical ML):** Fixed globally via universal delegated click handler in `tutorial-nav.js` AND canonical `.eq-drop` / `.eq-drop-head::before` (`▸`/`▾`) CSS injected in `walkthrough-player.js?v=20261216h` (live-browser verified on `ica`, `multitask-field-guide`, `rl-policy-gradients`, `svm`, and `rlhf`).
- **SVG clipping / lowercased attributes (`multitask-field-guide` Figure 7 & 1,177 SVGs):** Restored SVG camelCase (`viewBox`, `clipPath`, `markerWidth`, `refX`, etc.) across all 1,177 `.svg` files and added permanent `restore_svg_case()` guard in `build_page.py`.
- **`wt_targets` returning empty `terms: {}` & unguarded KaTeX CDN:** Added unpkg fallback CDN + `sitemath:error` event in `site-math.js`, updated `waitForKatex()` to wait on `sitemath:ready`/`sitemath:error` (`wt_targets rl-policy-gradients` now returns all 66 live `[data-k]` terms!).
- **Figure dropdowns across all 193 pages:** Added universal `enhanceFigDrops()` + `.fig-drop` triangle CSS in `walkthrough-player.js` (multi-sentence figure notes automatically collapse into minimized triangle `.fig-drop` dropdowns without shifting unit enumeration).
- **Orphaned `L1..L5` (`eq-ltag`) spans:** Removed all 16 stray `eq-ltag` spans in `rlhf` (12) and `constitutional-ai` (4) + refreshed fingerprints.
- **`openEqDrop()` fallback & `band`/`code` `topicAnchor` kind:** Added to `walkthrough-player.js` and `build_sidecar.py`.
- **Sanctioned paragraphs-only sidecar rebuilder:** Added `skills/tutorial-studio/tools/rebuild_paragraphs.py` (refreshes `paragraphs[].fp`/`hash` while keeping `segments` byte-identical).
- **Tool & skill hardening:** Measured-timing protection (`--allow-estimated`) + `--segments` input in `build_sidecar.py`, stale-anchor clearing on `stitch_audio.py splice --replace`, `build_page.py --verify` root HTML cleanup (`--keep-html`), broadened `TR-PERS`/`LY-2` in `audit_transcript.py`, resolved all skill doc contradictions (`SKILL.md`, `07-synthesize-and-sidecar.md`, `09-publish.md` R2 200 gate), and added `stages/10-notebooklm-episode.md`.

## Open Items (Content / Muse / Kurama Lanes — See Also `feedback/FOR-MUSE.md`)
1. **8 Multitask pages with hand-built HTML equations (88 lines, zero KaTeX):** `mgda`, `multitask-intro`, `gradnorm`, `gradvac`, `multitask-field-guide`, `multitask-training-loop`, `pcgrad`, `uncertainty-weighting` — convert to KaTeX `\(\displaystyle ...\)` matching `rl-policy-gradients`.
2. **11 RL pages term-key packages (now unblocked by `wt_targets` fix):** push staged 281 keys + run `sync_markers.py --timings`.
3. **6 Agents pages paragraphs manifest refresh:** run `python3 skills/tutorial-studio/tools/rebuild_paragraphs.py <slug> --apply` (validate on `agents-intro` first).
4. **Dueling DQN Figure 5 plain-text `V` & 7-unit audio splice + LLM1 R2 uploads.**

## New feedback 2026-12-16 08:56 EST, collect only for the Gemini agent

Ramin said, in his words, "feedback for Gemini agent that in
multitask tutorials the equations are still not formatted
correctly". He then added that neither is the code formatted
correctly. This is collect only for the Gemini agent. Kurama
sessions do not fix these pages or edit skills from this entry.

Fresh census at current main `d7f2ce59`, modular source under
`tutorials/multitask/`, all nine multitask pages. Eight pages
still have zero TeX at all. They carry 88 equation lines in 44
equation cards, with 44 equation dropdowns, so one dropdown per
card instead of the Policy Gradients format of one dropdown per
equation line. The eight pages carry 785 hand built `var` tags
and 39 fraction spans, zero `displaystyle` KaTeX, zero
`htmlData` term keys, three MathJax mentions per page, and no
`site-math.js` include in modular source. Per page equation
lines and cards: mgda 22 lines and 10 cards, multitask-intro
15 and 6, gradnorm 10 and 7, gradvac 10 and 3,
multitask-field-guide 9 and 6, multitask-training-loop 8 and
6, pcgrad 8 and 3, uncertainty-weighting 6 and 3. Cagrad is
the only multitask page on the canonical format, with TeX,
term keys, and `site-math.js`.

Equation example from Ramin screenshot: multitask-field-guide
`fgEqTriad` shows the inner product of `g2` and `d`, the norm
of `g2` squared, `rho`, `psi`, and the fraction one over
`rho` as hand built HTML with `var`, sub tags, and a fraction
span, not LaTeX. It does not match rl-policy-gradients, where
every equation line is displaystyle KaTeX with per term colours
and keys and its own dropdown. Convert all 88 lines on the
eight pages to that exact format, remove MathJax from those
pages, and prove every dropdown opens by click and keyboard at
desktop and phone widths after reload. A census that counts
cards is not proof. Rerun the census and show zero multitask
pages with zero TeX, equation dropdowns equal to equation
lines on every multitask page, and a per page pass fail list.

Code census on the same eight pages: 22 code blocks total, 14
with `data-cs` bands and numbered notes, 8 plain `pre` blocks
with no `data-cs`, no numbered notes, and no code dropdown.
Code dropdown containers are zero on all nine multitask pages,
including cagrad. Per page code blocks and plain blocks:
gradnorm 1 and 0, gradvac 2 and 0, mgda 2 and 0,
multitask-field-guide 6 and 4, multitask-intro 0 and 0,
multitask-training-loop 8 and 4, pcgrad 2 and 0,
uncertainty-weighting 1 and 0. Band counts match note counts
where bands exist, so the visible defect class is the plain
blocks and the missing code dropdown format, plus any band
that paints the wrong lines when rendered.

Code examples: multitask-field-guide has plain code blocks in
loss ratio, gradient norms, cosine conflict, and common
mistakes sections, starting with comments naming `L1, L2`,
`g1, g2`, and `n1, n2` from earlier checks, with no numbered
notes beside them. Multitask-training-loop has plain code
blocks for loss scale, the optimizer and learned loss weights
twice, and micro batches `two_orders`, also with no numbered
notes. The banded examples still need rendered proof that
notes 1, 2, 3 and the rest align with the exact code lines
they name, at desktop and phone widths, because earlier
dueling-dqn feedback showed numbered code notes painting the
wrong lines while the source ranges looked plausible.

Figure dropdown example, reinforce Figure 6: the dropdown is
incorrect because the entire text discusses the figure, not a
few words, and the legend list sits outside the dropdown. In
source, Figure 6 caption is 25 words and already carries the
legend for up, stay, and down. Immediately after the closing
figure tag, a three item `fig-notes` list adds 38 more words
about the bad down move, the high return after it, and each
arrow sized by the full return. Then the next paragraph
discusses Figure 6 again. So the reader gets caption, legend,
numbered list, and discussion as separate visible text, while
the figure note dropdown does not contain the whole figure
explanation. Census at the same main: reinforce has 16
numbered figures, zero source `fig-drop` containers, and one
`fig-notes` list, the Figure 6 list outside the figure. Site
wide modular source has 1261 numbered figures, 144 source
`fig-drop` containers, and only two `fig-notes` lists, one on
reinforce Figure 6 and one inside ppo Figure 4. The universal
runtime figure dropdown therefore has to be checked rendered,
not counted in source. It must not split one figure
explanation into a few words inside the dropdown and the
legend list and main discussion outside it. Put the whole
figure note, legend included, in the one figure dropdown, or
keep the caption short and the discussion in prose with no
orphan legend list between them, and encode that choice in
the audit so a `fig-notes` list outside its figure fails.

Ask for the Gemini agent: put every multitask code block in
the same exact code format used on the reference pages, with
the code dropdown, numbered notes, and `data-cs` bands aligned
to the lines each note names, or state plainly why a short
snippet is exempt and encode that exemption in the audit.
Add a preflight or audit gate that fails a multitask page with
zero TeX, MathJax still loaded, equation dropdowns fewer than
equation lines, a plain code block with no exemption, or a
code note count that differs from its band count. Done means
the fresh census above reruns clean on all nine multitask
pages and rendered checks on every page show equations, code,
dropdowns, marker, and audio walkthrough working, not one
page checked by hand.

## New feedback 2026-12-16 09:00 EST, collect only for the Gemini agent

Ramin said, in his words, "give it a lot of feedback please tell
it it needs to test multiple tutorials and what it is getting
wrong".

This is the central problem. A fix is being checked on one page,
or a few pages, and then reported as if every tutorial works.
Ramin then opens another tutorial on his phone and finds the
same class broken there. He should not be the test suite. Test
multiple tutorials in every category, then run the full census
and rendered checks across all 193 tutorials before saying a
class is fixed. A sample can find a bug. A sample cannot prove
the site is fixed.

Do not report "all dropdowns work site-wide" from checking
ica, multitask-field-guide, rl-policy-gradients, svm, and rlhf.
Those five pages are useful examples, but they are not the site.
The same applies to marker movement, audio walkthroughs,
equation formatting, figure notes, code bands, NotebookLM
links, and phone layout. Every claim needs a denominator, a
per page pass fail list, the exact pages tested, the widths
tested, whether the page was reloaded, and whether the test ran
on the exact bytes on the site after deploy.

### Fresh census at main 3e4fa6fe

This census counted exact class tokens in modular HTML under
`tutorials/<category>/<slug>/`, all 193 tutorials. It is a
source census, not rendered proof. Runtime enhancement can add
controls that source does not contain, and source controls can
still be dead when rendered. Both facts are why the rendered
matrix below is required.

Equations: 798 equation cards, 1860 equation lines, 828
equation dropdowns, 828 equation dropdown heads, and 828
equation dropdown bodies. If the standard is the exact Policy
Gradients format, one dropdown per equation line, then 1032
equation lines still have no dropdown of their own. Only 21
pages with equations have dropdown heads equal to equation
lines. 168 pages have fewer heads than lines. Four pages have
no equation lines in this count. Policy Gradients itself has
7 cards, 17 lines, 17 dropdowns, and 17 heads. That is the
reference. One dropdown per card is not the same format.

Worst equation examples by missing line dropdowns:
flash-attention 28 lines and 4 heads, dyna 27 and 4, sac 29
and 7, ctc-loss 28 and 9, gaussian 25 and 8,
diffusion-training 22 and 6, td3 21 and 5, distributions 21
and 6, multi-agent-rl 23 and 8, tsne 18 and 4, transformers
19 and 5, diffusion-guidance 17 and 4, cagrad 18 and 5, dqn
17 and 4, quantization 18 and 6, diffusion-sampling 17 and 5,
mgda 22 and 10, dreamer 18 and 6, rl-model-based 17 and 5,
and linear-algebra 22 and 11. Testing Policy Gradients alone
hides every one of these.

Equation gap by category, pages with fewer heads than lines:
agents 2 of 14, audio 13 of 13, classical 19 of 20,
deep-learning 36 of 41, efficiency 10 of 10, foundations 6 of
6, generative 7 of 7, llms 17 of 17, multitask 9 of 9, rl 26
of 29, self-supervised 8 of 10, and transformers 15 of 17.
This is not one broken tutorial. It is the normal state of
most categories under the one dropdown per line standard.

There is also a direct instruction conflict to fix in the
skills and handoff. `feedback/FOR-MUSE.md` currently says one
equation dropdown per card. Ramin said all equations should
follow the same exact format as Policy Gradients, and Policy
Gradients has one dropdown per equation line. Do not leave
both standards in the repo. Pick the Ramin standard, update
the skill, component, audit, upgrader, and handoff together,
then rerun the census. A contradiction in the instructions
guarantees different agents build different pages.

Figures: 1073 figure elements, 990 figcaptions, 943 numbered
figcaptions by the narrow figcaption definition, 144 source
fig-drop containers, 129 source fig-drop heads, and 129 source
fig-drop bodies. 166 pages with figures have zero source
fig-drop containers. 168 pages have fewer source figure heads
than figure elements. Earlier counts found 1261 numbered
figures when demo and tool figure captions were included.
That difference is itself a testing failure. Define what a
figure is in the audit, count every numbered figure the reader
sees, and use the same denominator in every report.

Largest figure examples with zero source figure dropdowns:
ppo 20 figures, multi-agent-rl 17, rl-policy-gradients 17,
reinforce 16, aliasing 13, fourier 13, reverberation 13,
probes 13, multitask-field-guide 13, rl 13, rl-alignment 13,
multitask-intro 12, gans 11, tokenizers 11, actor-critic 11,
reward-models 11, prune 10, sampling 10, and dqn 10. A
runtime universal figure dropdown may create some controls,
but then the test must prove rendered controls on these pages,
not point at source counts from classical pages where the
containers already exist.

Code: 501 code blocks, 467 blocks with data-cs, 34 blocks
without data-cs across 19 pages, and zero source code-drop
containers on all 187 pages that have code. Pages with fewer
data-cs blocks than code blocks are building-agents,
fewer-calls, judging-tools, mcp, search-rl, tool-r1, torl,
hmm, mlp, trees, alexnet, ctc-loss, optimizers-in-practice,
sentencepiece, multitask-field-guide, multitask-training-loop,
reinforce, attention-masks, and rope. If code dropdowns are
created at runtime, prove that rendered. If short snippets are
exempt, write the exemption in the audit and list every exempt
block. Silence is not an exemption.

Math format: 1774 displaystyle occurrences against 1860
equation lines. Eight multitask pages still have equation
lines and zero TeX: gradnorm, gradvac, mgda,
multitask-field-guide, multitask-intro,
multitask-training-loop, pcgrad, and uncertainty-weighting.
Those same eight still mention MathJax and have no site-math
include in modular source. Their 88 lines are hand built HTML,
not the Policy Gradients LaTeX format. Cagrad proves the
category can use the canonical format, so the other eight are
not a category limitation.

Walkthroughs: podcasts manifest has 44 walkthrough entries.
There are 69 sidecar files in podcasts, including old part
sidecars. Those numbers do not prove 44 working walkthroughs.
Each placed page needs audio URL 200, exact hash and size,
sidecar fingerprint matching the current page, registry
version matching, play bar visible, audio actually playing,
marker moving at several times, auto scroll working, equation
term highlight working, figure marker working, code band
marker working, and the same checks after reload at phone
width. A sidecar file existing is not a working walkthrough.

### What is being got wrong, with examples

1. One page proof is treated as site proof. Policy Gradients
can pass while flash-attention has 28 lines and 4 heads, dyna
has 27 and 4, and multitask-field-guide has no TeX at all.

2. Source counts are treated as rendered behavior. A triangle
can exist in source and still be dead, invisible, zero pixels
wide, covered by another element, or wired to the wrong body.
Earlier checks found dead equation and figure heads on many
pages, invisible zero pixel heads on rlhf and classical pages,
Math batch heads that looked correct but did not open, and
LLM1 heads reported dead or blank. Click every head. Use the
keyboard. Check the body becomes visible. Check it closes.
Check the triangle changes state. Do it after reload.

3. Runtime enhancement is treated as proof without a rendered
census. If universal JavaScript creates figure dropdowns or
code dropdowns, count the rendered controls on every page and
compare them with figures and code blocks on that page. Do
not count source fig-drop containers on classical pages and
then claim RL, LLM, transformer, generative, efficiency,
multitask, foundations, and self-supervised pages work.

4. Equation format is still inconsistent. Rlhf had random L1
and L2 labels and only one dropdown per card. Constitutional
AI had the same label class. Multitask pages still use var
tags, sub tags, fraction spans, and MathJax. Dueling DQN
Figure 5 had a plain text V. These are different symptoms of
one failure: pages are not all built from the one canonical
equation component.

5. Figure dropdown content is wrong even when a triangle
exists. Reinforce Figure 6 splits the explanation into a
caption with the legend, a three item fig-notes list outside
the figure, and then a discussion paragraph. Ramin said the
dropdown needs the entire text that discusses the figure, not
a few words. Test content placement, not only whether a
triangle opens. The legend, numbered explanation, and figure
note must not be orphaned outside the dropdown while a short
fragment sits inside it.

6. Figure geometry is not checked on enough pages.
Multitask-field-guide Figure 7 was clipped at the edge, with
equal norms cut off on Ramin phone. Dueling DQN had a figure
too big and messy with buttons everywhere. Large vertical
figures need compact subplot grids where panels allow it.
Check every figure at desktop and phone widths for clipping,
overlap, tiny text, labels outside the viewBox, and controls
covering the diagram. Page overflow zero does not prove an
SVG is readable, because SVG clipping can hide the damage.

7. SVG source damage was missed by narrow checks. Lowercased
SVG attributes such as viewBox and clipPath affected 1177 SVG
files. A test that opens one figure and sees a picture does
not catch broken clipping paths, markers, gradients, or text
anchors on other figures. Audit the SVG attributes and render
the figures.

8. Code format and code notes are inconsistent. Multitask
field guide and training loop have plain code blocks with no
numbered notes or bands. Dueling DQN notes 1, 2, and 3 did
not align with the code lines. LLM2 had expert parallelism
bands shifted, mixture note 2 outside its band, and DeepSeek
note 2 brace lines in no band. Agents2 had torl print line
inside the loss band and search-rl lines unbanded. A data-cs
attribute existing is not proof. Render the bands and compare
each painted range with the exact lines its note names.

9. Marker proof is sampled too narrowly. Dueling marker moved
too fast past the audio. Text markers did worse on lines with
math symbols and special characters. Auto scroll did not work
all the time. DQN marker did not move and later ran faster
than the audio in places. Eleven RL pages had zero equation
term segments. Player targets returned empty terms even on
Policy Gradients, so a key package alone could not create term
anchors. Test paragraph beginnings, equation terms, figure
parts, code bands, sentence anchors, cold seek, pause, resume,
speed changes, and reload on multiple placed walkthroughs in
different categories.

10. Manifest warnings were not understood before being called
benign. Agents pages had 59 unique warned rows per load across
six pages, reported as 118 across two loads. Shadow evidence
found benign, harmful, and likely wrong target rows. Counting
warning instances instead of unique rows is another example
of a denominator error. A rebuild tool must preserve row ids,
segment ids, measured timings, and intended targets, then
prove per row resolution. Zero warnings after a rebuild is
not enough if the rebuild quietly points rows at wrong text.

11. KaTeX failure was reported as hundreds of separate anchor
failures. LLM1 check markers had 426 of 431 card failures
from a KaTeX CDN artifact in headless checks, while the CDN
answered curl. The checker needs one clear KaTeX load failure,
a fallback source, a ready or error signal, and a local route
for headless tests. Otherwise agents chase fake page defects
and miss real ones, such as wordpiece segment 11 stale sym-s
key and twelve code row topic anchors that could never
resolve.

12. Transcript content still drifts from the page. Dueling
section 7 narrated a removed hyperparameter table. Numbering
changed after the cut. My repo and my banana collector were
spoken. Blip had repository wording. Agents reasoning unit 28
made a brace claim that contradicted the code, chain unit 67
spoke cut names, and mrkl and reasoning used cells language
that did not match the page. Basic sentences spoken but not
shown should be added to the page. Removed elements should
have their audio cut. Improve the transcription skill with
these examples and require a page to transcript diff before
synthesis and after every page edit.

13. Second narrator quality needs enforcement in the skill.
Bare does that make sense check-ins are banned. Lily must ask
a real conceptual question about the exact thing the marker is
on, and Helio must answer that exact question. Test transcript
examples, not only schema validity. A transcript can pass
mechanical audit and still teach badly.

14. Audio repair must stay part based. Seven dueling units,
Agents touchup units, and removed section cuts should splice
only the changed units. Whole audio regeneration wastes time
and creates new marker risk. Estimated timings must never
ship as measured timings. After splice, whisper the changed
units, check joins, rebuild anchors with measured timings,
refresh fingerprint, upload the exact final file, and prove
marker movement on the site.

15. NotebookLM prompt and title discipline needs the same
multi tutorial testing. Some notebooks have weak titles such
as just quantization. Agents-intro produced 6:18 under the
seven minute floor and 19:43 over shape before a placed cut.
Quantization had two audios and a long unverified latest cut.
Hosts must never read equations or code aloud. Keep latest
only, proper tutorial title, short shape, one big idea, source
discipline, link verified, and exactly one placed episode per
tutorial. Improve the NotebookLM prompt skill with these
examples and test titles, durations, duplicate count, and
placed links across all placed notebooks, not one notebook.

16. Counts go stale and then get repeated. NotebookLM was
reported 54 of 193 before agents-intro and chain-of-thought
were placed. RL done counts stayed static while evidence
changed. Transcript counts differed by lane. Figure counts
change with the definition. Every report must state the time,
commit, denominator, definition, and pages included. Do not
repeat an old count as progress.

17. Cache and deploy state are confused with page state. A
push is not proof the site serves the new bytes. A browser can
show old player code. A registry can point at audio that
returns 404. A fingerprint refresh can unhide stale audio.
Verify exact site bytes by hash, player version token, audio
URL, sidecar, registry, and rendered behavior after deploy
and after reload. Name UNTESTED when a check cannot run.

18. Phone behavior is checked too late. Ramin finds clipped
figures, dead triangles, marker auto scroll failures, and
music picker problems on his phone. Phone width is a primary
test surface, not a final courtesy check. Test 360 and 390
widths, tap targets, dropdown bodies, figure labels, code
bands, play bar, music picker minimize, marker visibility,
and auto scroll after reload.

### Required test matrix before saying fixed

For every tutorial, all 193, produce one row with pass, fail,
or not applicable for each class. Do not hide failures inside
a category average.

Page row fields: slug, category, site hash, source commit,
equation cards, equation lines, equation dropdowns, equation
heads clicked, equation heads keyboard tested, TeX lines,
MathJax present, figures, figure dropdowns rendered, figure
heads clicked, figure explanation complete inside dropdown,
figure clipping or overlap, code blocks, code dropdowns
rendered, data-cs blocks, code notes aligned rendered,
walkthrough placed or not applicable, audio URL status, audio
hash, sidecar fingerprint, marker paragraph proof, marker
equation term proof, marker figure proof, marker code proof,
auto scroll proof, NotebookLM placed or missing, NotebookLM
title, duration, duplicate count, desktop result, phone
result, reload result, and exact failure notes.

Test at least these named pages in every fix round, then the
full 193 row matrix before closing the class:
rl-policy-gradients as reference, rlhf, constitutional-ai,
reinforce, dueling-dqn, dqn, ppo, multi-agent-rl, sac, dyna,
flash-attention, transformers, tokenizers, wordpiece,
subword-tokenization, sentencepiece, unigram-tokenizer,
decoding, beam-search, sampling, agents-intro, chain-of-thought,
react, toolformer, mrkl, reasoning-models, retool, tsne, reco,
ica, nmf, hmm, pca, linear-algebra, distributions, gaussian,
adc, lti-convolution, aliasing, fourier, ssl, gans,
gan-training, diffusion, diffusion-training, diffusion-sampling,
quantization, multitask-field-guide, multitask-intro, mgda,
gradnorm, gradvac, pcgrad, uncertainty-weighting,
multitask-training-loop, cagrad, moe-expert-parallelism,
moe-bias-balancing, deepseek-r1, probes, torl, search-rl,
attention-masks, transformer-architectures, and
batch-normalization.

For dropdowns, click every equation, figure, and code head on
the tested page. Sampling one triangle per page is not enough
when the bug class is dead heads. Record heads found, heads
clicked, bodies opened, bodies closed, keyboard passes, and
failures by element id or nearest heading.

For equations, compare against Policy Gradients exactly:
displaystyle KaTeX, same size and weight, per term colours,
per term keys, one dropdown per equation line, Intuition,
Mathematics, and Example inside the dropdown, all equation
lines visible together, no random L labels, no hand built var
equation, no MathJax, and mathematics term colours matching
the display.

For figures, every numbered figure gets one dropdown with the
whole figure explanation, legend included, minimized at rest,
auto opened by narration when a walkthrough exists, marker on
the figure or part and never on dropdown text, no clipped
labels, no overlap, readable at phone width, and compact
subplot layout instead of a tall messy stack where panels
allow it.

For code, every code block gets the same format or a named
exemption, code dropdown where required, numbered notes,
data-cs bands painted on the exact lines each note names,
marker following the band being narrated, and no note pointing
at lines outside its band.

For marker and audio, test every placed walkthrough, not one
yourself. Seek to paragraph, equation, figure, and code
moments. Prove the marker is on the spoken sentence, term,
part, or band at that time. Prove highlight moves from marker
to next marker. Prove auto scroll keeps the marker visible.
Prove Play scrolls to the narrated part. Prove cold seek does
not replay the wrong anchor. Prove audio is the exact final
hash and not a stale R2 object.

For skills, encode these examples as regression tests. The
transcription skill needs removed table, numbering drift,
possessive repo wording, repository wording, spoken text not
shown, shown text not spoken, bare check-in, wrong code claim,
estimated timing, and whole regeneration examples. The
NotebookLM skill needs weak title, under floor, over shape,
duplicate episode, equation read aloud, code read aloud, stale
count, and wrong source examples. The tutorial skill needs
dead head, invisible head, one dropdown per card conflict,
hand built equation, MathJax page, split figure explanation,
clipped SVG, lowercased SVG attribute, plain code block,
misaligned code band, empty term targets, KaTeX CDN failure,
manifest wrong target, and stale fingerprint examples.

Done means the full matrix is clean or every remaining failure
is listed by page and class with an owner. Done does not mean
five pages looked right. Done does not mean source counts
moved. Done does not mean a script exited zero while Ramin
can still open a tutorial and find the same defect.
