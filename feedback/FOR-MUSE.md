# Directions & Handoff for Muse

Updated 2026-12-25 morning (`HEAD` after `8547fe9e`). Pull `origin/main` first, sync local skills **FROM `skills/` on GitHub**, and run `python3 skills/tutorial-studio/tools/verify_site_all.py` (**10/10 checks**) before EVERY push!

> **MANDATORY RULES FOR EVERY LANE:**
> 1. **Before any multi-step build or video:** Build a structured `plan.json` (`skills/feedback-and-governance/references/what-real-planning-means.md`) and pass `python3 skills/feedback-and-governance/tools/audit_plan.py plan.json` (`PLAN-1..6`).
> 2. **Before EVERY push to `main`:** Run `python3 skills/tutorial-studio/tools/verify_site_all.py` (**10/10 checks**), and always recompute loader/cache tokens (`wt-sw.js`, `walkthrough-player.js`, `tutorial-nav.js`) `+1` past fresh `origin/main` at push time.
> 3. **Browser cleanup & upload watchdog:** Every headless Chrome call MUST use process-group cleanup (`start_new_session=True` + `os.killpg` in `finally:`, now enforced in `serve_and_check.py` & `audit_rendered_390.py`). Every R2 upload MUST use a hard timeout, kill hung jobs, single retry, and mandatory HTTP 200 + `Content-Length` + `sha256` readback before pushing registry changes.
> 4. **At `98%` weekly token usage (never wait for `100%`):** Stop new work immediately, wrap up, push ready packages serially, and clean branches (`skills/daily-wrap-and-limits/SKILL.md`).

---

## 1. Dec 25 Morning Root-Cause Fixes Just Landed by Gemini (`wt-sw-225` / `wt-static-v229` / `20261231l`)

1. **Repaired `audit_rendered_390.py` (Now Actually Runs `JS_PROBE` in Both Themes!):**
   - Assembles modular tutorials in-memory (`load_page_html`), injects & executes `JS_PROBE` in BOTH dark and light themes at `390×844`, kills Chrome process groups cleanly (`0` leaked processes), returns `UNTESTED` (never false `R390-4`) on crash/empty DOM/wrong `innerWidth`, and checks `overflowPx`, `codeScrollMax`, `codeFontPx`, `.hljs-*`, colored terms, zero `"means"` verb coloring, zero bold prose `<strong>`, collapsed `.ref-drop`, and `DISC-1`.
2. **Fixed Shared Chrome & Contrast Bugs (`tutorial-nav.js` + `audit_dark_mode.py`):**
   - Added `@media (max-width:480px){pre code{font-size:11px!important}}` so desktop `13px!important` no longer clobbers phone code sizing across all 194 tutorials.
   - Darkened `.cs-n` badges 2 (`#B45309`, 5.02:1) & 3 (`#047857`, 5.48:1) to pass WCAG AA 4.5:1 (`DARK-13`), and remapped light-mode equation green `#1e8449` -> `#0F766E` (>= 5.4:1).
   - Removed bare `'mean'` from `CATS.math` (`TERM-COLOR-3`) so plain English verb `"means"` is never painted purple; kept `'sample mean'` / `'arithmetic mean'` / `'mean squared error'`.
   - Added zero-span syntax-highlight fallback in `runHighlight()` for short call-only code blocks, and gave `splitEqDrops()` clean `Line N` labels (keeping `EQ-6` & `EQ-7` clean).
3. **Fixed Tooling Bugs (`serve_and_check.py`, `check_code_reflow.py`, `build_page.py`, `split_page.py`, `check_markers.py`, `audit_page.py`, `audit_storyboard.py`):**
   - `serve_and_check.py`: Added `start_new_session=True` + `os.killpg` cleanup + short `/tmp` user-data-dir (`0` leaked Chrome processes).
   - `check_code_reflow.py`: Fixed `\bcs\b` -> `(?<![-\w])cs(?![-\w])` so `class="cs-out"` is never matched as `pre.cs`.
   - `build_page.py` (`save_page_html`): Always syncs back to modular `tutorials/*/<slug>/` when `manifest.json` exists (fixes `autofix_page.py` leaving `page.css` stale).
   - `split_page.py`: Preserves existing `figures/*.svg` filenames when bytes match (zero needless renames).
   - `check_markers.py --pre`: Uses `load_page_html()` so `MK-EL-1` runs on modular-only pages too.
   - `audit_page.py`: Fixed `DIAG-14` lowercase `viewbox` + `matrix(...)` parsing, fixed `FIG-3` for `div`-box figures (`adapter` `fig-2`), widened `DISC-1` to `aria-label` + 7 disclaimer phrases.
   - `audit_storyboard.py`: Added `SB-11` stitch-joint continuity gate (bans `< 2.0s` micro-stitches; requires `pre_joint_ok` & `post_joint_ok`).

---

## 2. Clear Prioritized Directions for Muse

1. **Direction 1 — Audio Part-Splices Owed for Removed Disclaimers (Part-Only, No Unapproved Full Re-Synthesis):**
   - **Original 8:** `generative-models`, `optimizers` (u4), `regularization` (u6, 49), `rl-alignment`, `rlhf`, `td3`, `toolformer`, `transformers` (sec 5 prose + u8, 39, 43, 61, 67).
   - **Newly verified overnight:** `lr-schedules` (u17, 55), `gradient-clipping` (u4, 26), `beam-search` (u29, 59 + resolve 3 shift collisions `s4-p3`, `s9-p3`, `s9-p6`), `decoding` (u25, 38), `batch-normalization` (u45), `layer-normalization` (u29, 43), `group-normalization` (u35, 48), `optimizers-in-practice` (u15), `dropout` (u43), `mixup` (u31), `rmsprop` (u35), `l1-l2-regularization` (u47), `adamw` (u32), `class-imbalance` (u23, 54), `adam` (u41, 59), `attention-masks` (u19), `adagrad` (u17, 28), `cross-attention` (u60), `cnn` (2 inserts after u60).
   - **Bundled HTML + audio still holding:** `adapter` (`03-3-compacter...`) and `lora` (`02-2-rank-sets...`, parked).
2. **Direction 2 — Preexisting Sidecar Repairs & Remainder Paper-Crop Redraws:**
   - Repair sidecars: `td3` (segs 213, 214, 217, 218 targeting removed `s7-t1`/`s7-t2`), `rl-model-based` (segs 74, 75), `wordpiece` (stale hashes `s4-p3`, `s5-p2`), plus remaining missing `paragraphId` sidecars (`generative-models`, `q-learning`, `loop-transformers`, `fewer-calls`, `judging-tools`, `search-rl`, `torl`, `tool-r1`).
   - Redraw remaining multitask paper-crop PNGs as adaptive SVGs (matching `pcgrad` Fig 3): `cagrad` (`cagrad-fig3.png`), `gradvac` (`gradvac-fig5a.png`, `gradvac-fig5b.png`), `uncertainty-weighting` (`uncertainty-fig7-full.png`).
3. **Direction 3 — Ear/Phone Marker Verification & Governance Discipline:**
   - Complete ear/phone marker movement verification on landed packages; ask shared dropdown/color/table/caption rulings **once** with multi-slug examples; stamp every census with origin SHA + date; never record absent counts as `0`.
4. **Direction 4 — Held Items (Do NOT Touch Without Explicit Ramin Go-Ahead):**
   - **Encrypted Full Resume on R2 (`cv.html:11235` is ALREADY wired — DO NOT re-upload or reset URL):** Re-encrypt only when Ramin provides his password.
   - **NotebookLM stop before Attention** (88/193), **video verdicts** (Atlas V26, Pishi 150s), **feed rebuild scope**, **contrastive-learning missing transcript folder**, and **Meta title confirmation** stay held for Ramin.
