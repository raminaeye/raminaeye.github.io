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
