# Directions & Handoff for Muse

Updated 2027-01-01 (`HEAD` after `babd43167`, **13 active skills**, **208 tutorials**, **`workers=1`**). Pull `origin/main` first, **sync local `skills/` cleanly FROM `skills/` on GitHub** (`sync_local_skills.py` now runs a built-in secret scan before `--apply`), and run `python3 skills/tutorial-studio/tools/verify_site_all.py` (**12/12 checks**, including `SK-1..13`, `HYG-1..4`, and `skill-guard-tests`) before EVERY push!

> **JAN 1 SKILL, TOOL & TUTORIAL SYNC (ABSORBED `2027-01-01 11:15 EST` FEEDBACK COLLECT):**
> - **Resolved all standing skill & doc contradictions:**
>   - **3-review bar for tutorials & audio walkthroughs:** Reconciled `skills/tutorial-studio/stages/05-write-transcript.md`, `stages/07-synthesize-and-sidecar.md`, `skills/feedback-and-governance/SKILL.md`, `references/default-review-and-safety.md`, `skills/README.md`, and `AGENTS.md` to **3 proven reviews** (stop at `3`, not `10`; `10` applies only to first-time architecture plans).
>   - **Skill index parity (`13` active skills):** Fixed duplicate `#6` numbering in `skills/README.md` (`1..13`) and added `friends-seek-and-find-book` to `AGENTS.md` (`13` skills).
>   - **Audio splice & R2 upload rules (`stages/07-synthesize-and-sidecar.md`):** Encoded fresh-origin census + smallest touch-up ladder (fingerprint refresh → sidecar/marker repair → part splice), full unit binding tuple (`slug`, `unit_index`, `paragraph_id`, `element`, `speaker`, `occurrence`, full `sha256`, index base), and exact R2 filename rule (`<slug>-walkthrough.mp3` before dashboard upload + HTTP 200 / `Content-Length` / `sha256` readback).
>   - **Scoped `tutorial-studio` gate (`steps.json`):** Scoped `preflight` gate to `python3 skills/tutorial-studio/tools/preflight.py <slug>`.
>   - **Security & art audit hardening:** Added built-in `scan_secrets()` pre-apply check to `sync_local_skills.py`, and added `--blank` template mode + `joey_chandler_ref` & `zoomed_crop_paths` checks to `skills/friends-seek-and-find-book/tools/audit_art_deliverable.py`.
> - **Hardened `TR-SWAP` & fixed every site-wide tutorial, transcript, and sidecar defect found in the collect:**
>   - `audit_transcript.py`: `TR-SWAP` now blocks broken `"are example."` / `"is examples"` / `"example:."` swaps as **errors** (allowing valid `"example scales"`).
>   - **14 tutorials fixed (`0` remaining):** Fixed all `3` `"are example"` HTML grammar bugs (`mixture-of-experts`, `multitask-field-guide`, `loop-transformers`) and all `13` dropdown-head space-before-comma/apostrophe (` ,` / ` ’`) bugs across `11` tutorials (`audio-features`, `audio-signals`, `wiener-filter`, `backpropagation`, `multitask-intro`, `pcgrad`, `grpo`, `rl-policy-gradients`, `rl`, `rlhf`, `sliding-window-attention`).
>   - **9 walkthrough transcripts + `feedback/SPLICE-QUEUE.json` synced (`0` `TR-SWAP` errors):** Fixed `"are example"` / `"example:."` in `attention-masks`, `cross-attention`, `loop-transformers`, `lstm`, `optimizers`, `regularization`, `rl-alignment`, `squeeze-excitation`, and `transformers`, and updated their `new_text` entries in `feedback/SPLICE-QUEUE.json` (`QUEUE-2/3` PASS).
>   - **49 `SIDECAR-KIND-1` warnings cleared (`0` remaining across all sidecars):** Normalized `47` heading segments (`sN-title`: `prose` → `section_title`) and `2` `generative-models` segments (`mathematics` → `intuition`, matching all other sidecars; zero audio/timestamp edits).
>   - All four classes are now guarded against regression by `test_jan1_tr_swap_blocking_dropdown_punctuation_and_sidecar_kind_zero_regressions` in `skills/tutorial-studio/tests/test_studio_gates.py`.

> **STOP WEAK-MODEL BYPASSES & CSS BUSYWORK — MANDATORY ENFORCEMENT NOW LIVE (`SKILL-GUARD-1` + `CSS-NOOP-1` + `doctor.py` + `sync_local_skills.py`):**
> 1. **Unblock local skill sync in 1 command (with automatic backup of differing files):**
>    `python3 skills/skill-authoring-and-testing/tools/sync_local_skills.py --dest ~/workspace/custom-skills --apply`
> 2. **`preflight.py` now enforces `SKILL-GUARD-1`:** Editing `tutorials/`, `podcasts/`, `cv.html`, `tutorial.html`, or `skills/` **fails `preflight.py`** unless the session first runs `skill_guard.py start <skill>` (which prints the short `MUST FOLLOW` cheatsheet!) and `skill_guard.py ack <skill> <token>`.
> 3. **`preflight.py` now blocks `CSS-NOOP-1` busywork:** **STOP** the `Checks900..960` loop appending browser-default `body <tag>{direction:ltr | unicode-bidi:isolate | writing-mode:horizontal-tb | text-orientation:mixed}` lines to `25` `page.css` files! Shared CSS lives in `tutorial-nav.js` / `site.css`, and browser defaults change nothing a reader sees.
> 4. **Use `doctor.py` so weak worker models fix REAL tutorial defects instead of guessing:**
>    - `python3 skills/tutorial-studio/tools/doctor.py <slug>` (prints exact broken figures/dropdowns/code bands/transcripts with 1-sentence plain-English `FIX:` lines)
>    - `python3 skills/tutorial-studio/tools/doctor.py --find-work --limit 15` (lists the top real open defects across all 208 tutorials)

> **DEC 30 NIGHT SKILL SYNC (ABSORBED `21:19 ET` 20-LANE COLLECT):**
> - **Resolved standing contradictions inside `skills/`:** `workers=1` is now uniform across `tutorial-studio/SKILL.md`, `steps.json`, and `daily-wrap-and-limits`; `D10` aligns with `github-hygiene` (work directly on `main`, land serially 1-by-1 through `main`'s slot); `feedback-and-governance` keeps `feedback/FEEDBACK-REPORT.md` open until phone confirmation; stale `"red-ring marker"` text in `audit_transcript.py` updated to `"purple topic-box marker (MK-12)"`; `push-and-branch-checklist.md` updated to `12` gates.
> - **New systemic rules encoded cleanly:** exact CSS class-token counting + head/denominator/shared-hash bounds (`rendered-testing-craft.md`), slot-syntax check + `git repack` stop + content-vs-token split + stop repeat refreshes on unchanged paths + backlog `>= 6` landing-support rule (`push-and-branch-checklist.md`), self-contained grant/decision safety + honest bounded reads (`feedback-loop.md`), `DIAG-2/12/13/17` dark-floor-vs-adaptive split, every-state arrow contact, floating tiles & strict-XML SVG checks (`diagram-contract.md`), `FMT-2/DISC-1/DROP-2/CODE-FIT-1` computed-color/closed-dropdown/hidden-scroller rules (`page-contract.md`), and audio pre-start gate + marginal LUFS miss rule (`07-synthesize-and-sidecar.md`).
> - **New mechanical gates + seeded unit tests:** fixed `audit_transcript.py` `TR-REF` bug so `0`-table pages (like `dpo`) now catch spoken `"Table 1"` as an error, added `TR-UI` (narrated UI buttons) & `TR-SWAP` (broken word swaps), and added `audit_transcript_sync.py --check-queue <path>` (`QUEUE-2/3` header-vs-entries guard).

> **NEW — WEAK-LLM SKILL GUARD & RUNNABLE VALIDATORS FOR ALL 13 SKILLS (USE IN EVERY WORKER SESSION):**
> - Every single skill under `skills/` now has a machine-readable `steps.json` (`<= 20`-word imperative steps, short `NEVER` rules, and real Python gate commands) enforced by `SK-13` in `audit_skills.py` and one shared runner:
>   - `python3 skills/skill-authoring-and-testing/tools/skill_guard.py list`
>   - `python3 skills/skill-authoring-and-testing/tools/skill_guard.py start <skill>`
>   - `python3 skills/skill-authoring-and-testing/tools/skill_guard.py ack <skill> <token>`
>   - `python3 skills/skill-authoring-and-testing/tools/skill_guard.py gate <skill> [--only <gate>] [--set key=value]`
> - `gate` exits `2` if an agent skips `start`/`ack` or if the skill changed, and prints exact `FIX:` lines on exit `1`. Use `--template` on `audit_plan.py`, `check_wrap_and_load.py`, `audit_dashboard_report.py`, and `audit_paper_edition.py` to print a ready-to-fill valid JSON skeleton before editing.
> - All 5 previously prose-only / CLI-only skills now also have stdlib Python validators + unit tests auto-run by `skill_guard.py selfcheck` (`verify_site_all.py` check 12/12):
>   - `skills/daily-wrap-and-limits/tools/check_wrap_and_load.py` (`WRAP-1..4`, `LOAD-1..7`)
>   - `skills/dashboard-build-test/tools/audit_dashboard_report.py` (`DASH-1..4`)
>   - `skills/keepa-price-verification/tools/check_keepa_budget.py` (`KEEPA-1..4`)
>   - `skills/paper-deep-dive/tools/audit_paper_edition.py` (`PDD-1..6`)
>   - `skills/manga-animate/tools/audit_manga_clip.py` (`MANGA-1..4`)
> - **For Muse:** Tell every worker session to start its turn with `skill_guard.py start <skill>` + `ack`, and require `skill_guard.py gate <skill>` exit `0` before accepting a worker's "done" report!

> **MANDATORY RULES FOR EVERY LANE:**
> 1. **Undergrad-Engineering Anti-Pedantry (`PED-3` + `EQ-ARITH-1` + `TBL-DEF-1` — READ FIRST, DO NOT OVER-EXPLAIN):** Assume undergraduate engineering math. **STOP** defining obvious algebra, operators, brackets, Greek pronunciations, or emitting trivial pure-arithmetic `.eq-line` cards (`20 = 10 \times 2`, now blocked by `EQ-ARITH-1`), and **NEVER** emit Settings / Defaults / Knob reference tables (`Knob, where it enters / Raise it / Lower it / Default`, `Setting / Default / Source` — now blocked by `TBL-DEF-1`). Explain key parameters in prose or dropdowns only.
> 2. **Before any multi-step build or video:** Build a structured `plan.json` (`skills/feedback-and-governance/references/what-real-planning-means.md`) and pass `python3 skills/feedback-and-governance/tools/audit_plan.py plan.json` (`PLAN-1..6`).
> 3. **Before EVERY push to `main`:** Run `python3 skills/tutorial-studio/tools/verify_site_all.py` (**12/12 checks**), and always recompute loader/cache tokens (`wt-sw.js`, `walkthrough-player.js`, `tutorial-nav.js`) `+1` past fresh `origin/main` at push time.
>    - **Zero-tolerance gates (`R390-1..R390-21` + `EQ-ARITH-1` + `TBL-DEF-1` + `DIAG-15` + `FIG-CAP-DROP-1` + `SPEAKER-SYNC-1` + `CONV-MARKER-1` + `audit_reader_visual.py`):**
>      - `R390-7`: Named Previous/Next top and bottom; `← All tutorials` (`a.seq-all`) top ONLY (`NAV-1/2`).
>      - `R390-10`: `0` `print()`/`assert`, `0` logging calls (`add_scalar`, `SummaryWriter`, `writer.`, `logging.`, `logger.`, `tensorboard`, `wandb.`, `mlflow.`), `0` plotting boilerplate (`plt.*`, `matplotlib`, `pyplot`), and `0` `.output` boxes in `<pre>` or div-code blocks. Code teaches the mechanism only; never split one-line statements for phone.
>      - `R390-16`: `0` uncolored OR monochrome-grey-only (`max(r,g,b)-min(r,g,b) < 25`) visible `.eq-line` KaTeX blocks, and `>= 4.5:1` WCAG contrast on visible dark-mode non-SVG text inside `figure`/`.demo`/`.diagram`.
>      - `R390-17` / `FIG-CAP-DROP-1`: `0` visible `<figcaption>`, `.paper-caption`, `.fig-cap`, or non-table `.caption` outside `.fig-drop-body`/`.wk-panel`; `0` bold text under figures; `0` `.wk-panel .wk-step-title` missing `Step N:`; `0` stepped demos without a visible step caption.
>      - `R390-18` / `R390-19`: Rendered `<figure>` fills `>= 85%` of content column centered (`<= 14px` off-center) at `390px`; rendered figure SVG `<text>` stays within `5.5–22px` effective size and `font-weight < 600` at `390px`.
>      - `SPEAKER-SYNC-1` / `MK-12`: Every second-narrator script unit carries `speaker: "student"` in its compiled sidecar (`sync_sidecar_speakers.py --check`), driving `.wt-topic-box` + spinning `.wt-topic-marker` through the whole back-and-forth exchange.
>    - **5-Item Proof Bar (MANDATORY before claiming any class fixed or clearing feedback):** (1) before census count + full page list, (2) shared mechanism fix **plus** removal of every page-local CSS rule that defeats it, (3) every instance fixed or remaining instances named page by page with reason, (4) error-level gate at Ramin's threshold covering every markup shape, (5) `audit_rendered_390.py --all` exit `0` + phone-width dark/light screenshots after reload with cache version named. Never clear `FEEDBACK-REPORT.md` or write `"done"`, `"zero remaining"`, or `"do not redo"` until Ramin confirms on phone.
> 4. **Browser cleanup & upload watchdog:** Every headless Chrome call MUST use process-group cleanup (`start_new_session=True` + `os.killpg` in `finally:`, now enforced in `serve_and_check.py` & `audit_rendered_390.py`). Every R2 upload MUST use a hard timeout, kill hung jobs, single retry, and mandatory HTTP 200 + `Content-Length` + `sha256` readback before pushing registry changes.
> 5. **At `98%` weekly token usage (never wait for `100%`):** Stop new work immediately, wrap up, push ready packages serially, and clean branches (`skills/daily-wrap-and-limits/SKILL.md`).

---

## 0. Latest Landed Fixes & Next Queue for Muse (2026-12-26–27, `wt-sw-260` → `wt-sw-268`)

**Cache/loader lockstep at `HEAD`:** `WT_SW_VERSION = 'wt-sw-268'`, `STATIC_CACHE = 'wt-static-v274'`, `DL_STATIC_CACHE = 'wt-static-v274'`, `walkthrough-player.js?v=20261231bc`. **Gates:** `verify_site_all.py` (**12/12**) + `audit_rendered_390.py --all --workers 1` (**`R390-1..R390-21`**, dark & light at `390px`, `208` tutorials).

### Already Fixed & Pushed (DO NOT regress)
- **Calm purple marker box & replay (`wt-sw-260` → `wt-sw-263`):** Removed all red/rose & cyan/blue flicker; single steady light transparent purple `.wt-topic-box` (`animation: none!important`) + spinning `.wt-topic-marker`. `updateForTime(t, fromSeek)` resets anchor/topic state on every seek (`isSeek`), verified across 3 consecutive replay passes. Backfilled all `115` missing `topicAnchor`s (`sync_sidecar_speakers.py --apply` → `0` remaining across `133` sidecars). Added `state.outlinedEl` / `topic.container` / `state.markedEl` fallbacks.
- **Auto-minimizing `.topnav` (`wt-sw-260`):** Hides fully off-screen (`translateY(calc(-100% - 24px))`, `opacity: 0`) on scroll down (`> 80px`) or walkthrough play; restores on scroll up or `Menu ▾` pill.
- **Raw LaTeX / KaTeX root causes (`wt-sw-260` → `wt-sw-262`, gate `R390-20`):** Closed missing `</style>` swallowing `site-math.js` on **8 RL tutorials** (`sarsa`, `dqn`, `double-dqn`, `dueling-dqn`, `q-learning`, `rl-methods`, `ddpg-training`, `multi-agent-rl`; guarded by `test_no_tutorial_swallows_site_math_in_unclosed_style`), removed 14 stray `&`/`&amp;` in 7 tutorials, fixed `fourier` truncated `\(N`, switched `site-math.js` to strict sequential load with 3-CDN fallback, and added offline KaTeX CDN caching in `wt-sw.js`.
- **Syntax coloring & responsive SVG hiding (`25bd2088a`, `wt-sw-264`, hardened `R390-3` & `R390-21`):** `runHighlight()` now always runs idempotent `enrichPython()` even after page-inline `hljs.highlightAll()` (plus `.tl-line` on `torl`). Removed `!important` from `figure>svg { display: block }` so `@media (max-width: 480px)` cleanly hides desktop/phone duplicate SVGs (`constitutional-ai` Fig 2, etc.).
- **Prose, split equations & SVGs (`25bd2088a` → `b3bbee9a7`, `wt-sw-264` → `wt-sw-268`):**
  - Cleaned all `12` `"wifi reply"` (`constitutional-ai`) and `8` `"key setting"` (`constitutional-ai`, `dpo`, `reinforce`) hits + `TD3 's` typo (`sac`).
  - Added reusable **`skills/tutorial-studio/tools/join_split_equations.py`** (`51` duplicate `.eq-ln` / `\quad` joins across `21` files → `0` dup `.eq-ln`, `0` `\quad` continuations), joined `2` `<br/>` splits (`constitutional-ai`), flattened `7` `=\\\begin{cases}` breaks (`fewer-calls`, `retool`, `search-rl`, `tool-r1`, `torl`), and joined trailing-`=`/leading-`+` rows (`dpo` Eq 4/5, `sacWalkEq` 9+10, `sacActorEq`, `td3CriticEq`, `wiener-filter`, `cagrad`).
  - Redid mandatory SVGs (dark-native adaptive, all IDs kept): **`ppo/04-fig-4.svg`** (removed `.pp-box opacity:.4`, moved `ol.fig-notes` inside `#fig-4-drop`, fixed truncated head), **`dpo/03-fig-3.svg`** & **`04-fig-4.svg`** subscripts, **`rlaif/05-fig-5.svg`**, **`06-fig-6.svg`**, **`03-fig-3.svg`** (`p₁`), **`agents-intro/01-fig-1.svg`**, **`constitutional-ai/02,03,07-fig-*.svg`**, **`multi-agent-rl/03,07,08-fig-*.svg`**, **`sac/05-fig-5.svg`** (removed stale `660×500` mobile y-restack in `sac/scripts/02-inline.js`), **`muzero/02,06,07`** dark tokens, **`rlhf/scripts/02-inline.js`** shape-only dimming (`opacity: 0.35`), and slimmed `10px` Reacher arm lines → `3.2px` on **`td3`, `sac`, `ddpg`, `ddpg-training`, `rl-continuous-actions`**.

### Next Queue for Muse (DO NOT mark done without `390px` dark/light proof)
1. **TD3 Figures 3–6 visual redos + `td3/scripts/02-inline.js` mobile restack** (check `td3`, `ddpg`, `dyna` mobile reposition scripts for stale coordinates like SAC had).
2. **Remaining wide-census text-only SVGs:** `qformer`, `building-agents`, `probes`, `dpo/02,05,07,08`, `tool-r1`, `quantization-ptq-qat`, `ddpg`, `loop-transformers`, `reward-models/08-rmwalksvg.svg`.
3. **Remaining multi-step/aligned equations:** `ctc-loss`, `sacWalkEq`, `td3WalkEq`, `ddpgWalkEq`, `cgStepEq`, and remaining `\begin{aligned}` non-`cases` blocks.
4. **Uncompiled sidecars:** `gaussian` and `svd` have walkthrough scripts with no sidecar/audio yet.
5. **Re-verify live phone reload after GitHub Pages deploys `wt-sw-268` + real-time audio ear playback.**

---

## 1. Dec 25 Evening Root-Cause Fixes & Rulings Just Landed by Gemini (`wt-sw-246` / `wt-static-v252` / `20261231ai`)

0. **All 8 Systemic Evening Feedback Classes Fixed & Guarded Site-Wide (194 Tutorials):**
   - **Class A — Visible equations & non-truncated dropdown heads (`EQ-VIS-1` + `R390-9`):** Shared CSS keeps `.eq-line` visible (`display: block!important; opacity: 1!important`) inside stepped walkthrough cards (`dyna`, `alphazero`, `reward-models`, etc.), eliminating hidden-equation blank gaps. `eqDropLabel()` now cuts on clean clauses and strips all trailing dangling stopwords/auxiliaries.
   - **Class B — Delicate non-bold tool controls & circular 26px step dots (`TOOL-STYLE-1`):** Buttons compact (`12px`, weight `400`, `5px 11px`), step dots round `26×26px` (`border-radius: 50%`, `font-size: 11px`, weight `400`, `flex-wrap: wrap` — zero squashed ovals).
   - **Class C — Smaller delicate captions & readouts (`FIG-CAP-1`) + `grpo` Fig 9 readability:** `figcaption`/`.caption`/`.demo-read`/`.step-outcome`/`.rl-out`/`.eq-note` set to `12.5px` weight `400`; `grpo` `09-fig-9.svg` pill/axis labels raised from `12.5–13.5px` to `18px`.
   - **Class D — Tool box label/value spacing (`TOOL-SPACE-1`):** Added `margin-left: 6px!important` on `strong+span` / `b+span` inside `.demo`/`.figure`/`.diagram` + explicit spaces in `mrkl` Fig 3 (`mkReq`, `mkRouter`, `mkExpert`, `mkAnswer`, `mkFallback`).
   - **Class E — Undergrad-engineering bar on equation legends (`prune_basic_legend_terms.py` + `EQ-LEG-1`):** Removed **101** basic operator/punctuation/standard-function entries (`=`, `+`, `-`, `/`, `sum`, `min`, `max`, `argmin`, `log`, `cos`, `sin`, `{}`, `||`, `:`, `;`) out of `769` legend items across 18 files while keeping all domain variables.
   - **Class F — Visible disclaimers (`clean_visible_disclaimers.py` + widened `R390-6`):** Cleaned **200 → 28** raw hits across 111 files (`0` visible prose disclaimers remaining; 28 raw hits are only JS/CSS comments and preserved `id=` attributes).
   - **Class G — Dynamic tool code syntax highlighting:** `runHighlight()` now re-runs after `.demo` clicks/inputs so dynamic code blocks inside tools stay syntax colored.
1. **Bidirectional Dark + Light Equation Contrast & Full Site-Wide Dropdown Cleanup (`EQ-LIGHT-1` + `fix_dropdown_heads.py`):**
   - `tutorial-nav.js` now enforces `>= 5.0:1` WCAG contrast in **BOTH** dark mode (lifting dark hexes like `#2471a3`/`#0e6b59`) AND light mode (darkening Muse's 1,834 pastel dark-first hexes like `#cb9673`, `#b894c6`, `#8b959f` after `data-orig-color` restore), plus `colorUncoloredEquations()` now colors standalone and partially colored `.eq-line` blocks on load and theme toggle.
   - Added reusable `skills/tutorial-studio/tools/fix_dropdown_heads.py` and finished the site-wide cleanup across all 194 tutorials (`81a0d84d` + `d94cac26`): **327 → 0** empty/`Line N` source `.eq-drop-head`, **651 → 0** generic `.fig-drop-head`, **522 → 0** generic `.code-drop-head`, **75** duplicate inline `#` comments cleaned across 56 files, **5** remaining split `.method()`/expression continuation lines joined (`actor-critic`, `ppo`, `reinforce`, `data-cs` bands remapped), **3** bold SVG text hits normalized (`cnn-receptive-fields` `05-fig-5.svg`, `transformer-architectures` `03-fig-3.svg`), **19** non-`intro` missing sidecar `elementId` targets fixed across 7 slugs (`alphazero`, `dueling-dqn`, `dpo`, `rl-alignment`, `rl-model-based`, `constitutional-ai`, `rlaif`), and symmetrical stacked bottom `Next →` pills (`flex-direction: column`).
2. **RULING — One-Line Code & Equations WINS Over Old 44-Char Phone Reflow (`ONE-LINE-1` / `R390-2`):**
   - Per Ramin's 10:47–10:48 EST order, **never split one-line code statements or one-line equations to fit phones.** Horizontal scroll stays *inside* `<pre>` / `.eq-line` while the page itself stays `0px` overflow.
   - `audit_rendered_390.py` `R390-2` no longer fails `codeScrollMax > 0`; instead it asserts `0` `<pre>` elements overflow past the `390px` viewport, and `audit_page.py` now enforces `ONE-LINE-1` (bans backslash continuations `\\\n` in `pre.cs`) alongside `CODE-3` (`data-cs` line bounds).
   - **Full 194/194 sweep (`audit_rendered_390.py --all --workers 4`)** now enforces **`R390-1..R390-8`** (page overflow, `<pre>` viewport containment, syntax highlighting, colored terms/no `"means"`/no bold prose, collapsed refs, disclaimers, **bottom `nav.tut-seq` with visible `.seq-t` titles (`R390-7`)**, and **zero empty / `Line N` / `Step N` / `Part N` `.eq-drop-head` labels (`R390-8`)**) — **194/194 PASSING** with `0` leaked Chrome processes!
2. **Fixed `loop-transformers` Missing from `ORDER`/`TITLES` + `nav.tut-seq-bottom .seq-t` Display Guard (`PREVNEXT-1`):**
   - Added `loop-transformers.html` to `ORDER` and `TITLES` in `tutorial-nav.js` (its top & bottom `nav.tut-seq` were empty — caught by `R390-7`!), and added `display:inline!important` to `nav.tut-seq-bottom .seq-t` so mobile `<575px` rules can never hide bottom Prev/Next titles.
3. **RULING — Math Dictionary Generic Words & Figure Dropdown Heads:**
   - **Generic English words (`length`, `query`, `key`, `value`, `joint`, `smoothing`, `mean`):** Do **NOT** color standalone ambiguous English words in the runtime term dictionary — only unambiguous multi-word technical phrases (`joint distribution`, `key-value cache`, `sample mean`, `Laplace smoothing`).
   - **Figure dropdown heads:** Replace generic `What Figure N shows` heads with concise concept names as you touch each page, and never emit `Line N` / `Step N` / `Part N` or empty `.eq-drop-head` labels (`R390-8`).
   - **Straight/orthogonal zigzag flow arrows:** Keep box-to-box flow arrows straight or orthogonal zigzag; plot vectors and curve label leaders may stay diagonal.
4. **Shared Chrome, Tooling & Video Gates Already Landed & Guarded (`audit_dark_mode.py` + `audit_storyboard.py`):**
   - `tutorial-nav.js`: `CODE-FIT-1..2`, `MOB-WRAP-1` (`.demo-btnrow` wrap), `DARK-13..14` (WCAG `.cs-n` badges + `.topnav` excluded from `fixDarkModeInlineColors`), `VAR-COLOR-1` (violet inline math vars), `PREVNEXT-1`, `CODE-HL-1..2`, `TERM-COLOR-1..3`, `NAV-MOB-1` (`tutorial.html` compact mobile topnav).
   - `build_page.py`: `load_page_html()` always prefers modular `tutorials/*/<slug>/` over stale root `<slug>.html`; `save_page_html()` always syncs modular `tutorials/*/<slug>/`.
   - `serve_and_check.py` & `audit_rendered_390.py`: Process-group Chrome cleanup (`0` leaked processes).
   - **`audit_storyboard.py` (`SB-11` + `SB-12` — MANDATORY FOR ALL VIDEO REVISIONS):**
     - `SB-11`: Bans `< 2.0s` micro-stitches; requires `pre_joint_ok` & `post_joint_ok`.
     - **`SB-12` (Surgical Revision Rule):** When Ramin asks to fix *one specific part* of a video, **NEVER regenerate untouched scenes or re-roll the whole cut.** Mark every untouched scene `locked: true` with byte-identical `asset_sha256 == previous_asset_sha256` (stream-copy via `-c:v copy` concat), and regenerate **only** the targeted scene(s) (`edit_targets`) anchored to the canonical `character_ref` sheet + exact neighbor boundary frame (`pre_anchor_frame` / `post_anchor_frame`) so face, outfit, lighting, and style never drift.

---

## 2. Clear Prioritized Directions for Muse

1. **Direction 1 — Audio Part-Splices Ready in `feedback/SPLICE-QUEUE.json` (Part-Only, NEVER Full Re-Synthesis):**
   - Gemini has ALREADY cleaned all **73 drifted spoken-disclaimer units across 44 `podcasts/*-walkthrough-script.json` transcripts** (preserving every `[[part:...]]` tag verbatim) so all 135 scripts now match the cleaned HTML text (`python3 skills/tutorial-studio/tools/audit_transcript_sync.py` exits `0`).
   - Read **`feedback/SPLICE-QUEUE.json`** for the exact machine-readable list of all 73 `(slug, script, loc, speaker, old_text, new_text)` units ready for part-only `stitch_audio.py splice` — do NOT re-synthesize unchanged units!
   - **Bundled HTML + audio still holding:** `adapter` (`03-3-compacter...`) and `lora` (`02-2-rank-sets...`, parked).
2. **Direction 2 — Preexisting Sidecar Repairs & Remainder Paper-Crop Redraws:**
   - Repair sidecars: `td3` (segs 213, 214, 217, 218 targeting removed `s7-t1`/`s7-t2`), `rl-model-based` (segs 74, 75), `wordpiece` (stale hashes `s4-p3`, `s5-p2`), plus remaining missing `paragraphId` sidecars (`generative-models`, `q-learning`, `loop-transformers`, `fewer-calls`, `judging-tools`, `search-rl`, `torl`, `tool-r1`).
   - Redraw remaining multitask paper-crop PNGs as adaptive SVGs (matching `pcgrad` Fig 3): `cagrad` (`cagrad-fig3.png`), `gradvac` (`gradvac-fig5a.png`, `gradvac-fig5b.png`), `uncertainty-weighting` (`uncertainty-fig7-full.png`).
   - **Mechanism-first visual redesign status (10 named diagrams updated; full 1,000+ figure audit across all 194 tutorials REMAINS OPEN — re-check any diagram that is still all-text, stacked-list, counting-circle, or bar-only):**
     - ~~`ppo` Fig 9~~ **DONE** — adaptive SVG clip-edge mechanism (solid dot stops at `1+ε = 1.2`, hollow unclipped dot keeps advancing, explanation in `#fig-9-drop`).
     - ~~`dreamer` Fig 3~~ **DONE** — full-width adaptive orthogonal imagined-rollout diagram (`ŝₜ → ŝₜ₊₁ → ŝₜ₊₂ → horizon H`, vertical actor torque & critic value bars, zero diagonal arrows).
     - ~~`rl-alignment` tool~~ **DONE** — lifted `.it-dot` off label, fixed `.it-stage` overflow clipping, moved abbreviations into `#pipeline-fig-drop`.
     - ~~`reward-models` tools~~ **DONE** — `#rmRank` now shows live score bars, rank badges, and `k(k−1)/2` pair count pill; `08-rmwalksvg.svg` upgraded to adaptive `--fig-*` tokens with unclipped `1 batch element` frame and crisp `12px` pair labels.
     - ~~`rlhf` tool~~ **DONE** — `06-fig-6.svg` upgraded to adaptive `--fig-*` tokens; `02-inline.js` now keeps future stages dimly visible (`opacity: 0.22`) instead of `visibility: hidden` so step 0 shows the full pipeline blueprint instead of an empty dark void.
     - ~~`rlaif` Fig 6~~ **DONE** — clean 2-column adaptive SVG `viewBox="0 0 640 420"` preserving all 11 IDs `rlaifWkG1..11`.
     - ~~`dpo` Fig 4~~ **DONE** — adaptive visual preference-margin strip (chosen vs rejected log-prob bars, frozen reference, implicit reward, margin bar, gradient push; explanation in `#dpo-walkthrough-drop`).
     - ~~`toolformer` Fig 4~~ **DONE** — exact percentage-positioned `0–3.0` axis, single shared full-height dashed threshold line `τ`, `½τ` pills on Translation/Calculator, moved note to `#fig-4-drop`.
     - ~~`reasoning-models` Fig 2~~ **DONE** — fixed broken caption/button (`"Training rounds The bar is."`), cleaned `"invented for the drawing"` in `#fig-2-drop`, replaced generic placeholder text with concrete nested square-root trace (`√(3+√(5+x))=2` → wrong `x=1` → check → aha pause → verified `x=−4`).
     - ~~`torl` Fig 2~~ **DONE** — added visual `used / C` sandbox call-slot meter and replaced plain text `div` code with syntax-colored inline-comment `<pre><code class="language-python">` blocks (zero `print()` clutter).
3. **Direction 3 — Ear/Phone Marker Verification & Governance Discipline:**
   - Complete ear/phone marker movement verification on landed packages; ask shared dropdown/color/table/caption rulings **once** with multi-slug examples; stamp every census with origin SHA + date; never record absent counts as `0`.
4. **Direction 4 — Held Items (Do NOT Touch Without Explicit Ramin Go-Ahead):**
   - **Encrypted Full Resume on R2 (`cv.html:11235` is ALREADY wired — DO NOT re-upload or reset URL):** Re-encrypt only when Ramin provides his password.
   - **NotebookLM stop before Attention** (88/193), **video verdicts** (Atlas V26, Pishi 150s), **feed rebuild scope**, **contrastive-learning missing transcript folder**, and **Meta title confirmation** stay held for Ramin.
