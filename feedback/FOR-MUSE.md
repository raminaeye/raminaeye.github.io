# Directions & Handoff for Muse

Updated 2026-12-25 morning (`HEAD` after `8547fe9e`). Pull `origin/main` first, sync local skills **FROM `skills/` on GitHub**, and run `python3 skills/tutorial-studio/tools/verify_site_all.py` (**10/10 checks**) before EVERY push!

> **MANDATORY RULES FOR EVERY LANE:**
> 1. **Before any multi-step build or video:** Build a structured `plan.json` (`skills/feedback-and-governance/references/what-real-planning-means.md`) and pass `python3 skills/feedback-and-governance/tools/audit_plan.py plan.json` (`PLAN-1..6`).
> 2. **Before EVERY push to `main`:** Run `python3 skills/tutorial-studio/tools/verify_site_all.py` (**10/10 checks**), and always recompute loader/cache tokens (`wt-sw.js`, `walkthrough-player.js`, `tutorial-nav.js`) `+1` past fresh `origin/main` at push time.
> 3. **Browser cleanup & upload watchdog:** Every headless Chrome call MUST use process-group cleanup (`start_new_session=True` + `os.killpg` in `finally:`, now enforced in `serve_and_check.py` & `audit_rendered_390.py`). Every R2 upload MUST use a hard timeout, kill hung jobs, single retry, and mandatory HTTP 200 + `Content-Length` + `sha256` readback before pushing registry changes.
> 4. **At `98%` weekly token usage (never wait for `100%`):** Stop new work immediately, wrap up, push ready packages serially, and clean branches (`skills/daily-wrap-and-limits/SKILL.md`).

---

## 1. Dec 25 Morning Root-Cause Fixes Just Landed by Gemini (`wt-sw-226` / `wt-static-v230` / `20261231m`)

1. **Full 194/194 Live `390×844` Dark & Light Sweep (`audit_rendered_390.py --all --workers 4`):**
   - Rewrote `audit_rendered_390.py` to drive headless Chrome via pure-stdlib CDP (`Emulation.setDeviceMetricsOverride` `390×844` mobile), run `JS_PROBE` in **both dark and light** themes, kill Chrome process groups in `finally:` (`0` leaked processes), return `UNTESTED` (never false `R390-4`) on crash/empty DOM/wrong `innerWidth`, and support `--all --workers 4` across all 194 tutorials (**194/194 passing**).
   - **Rule:** Whenever a single-tutorial check exposes a pattern (`.demo-btnrow` overflow, `.hljs` padding, `.topnav` contrast, etc.), DO NOT patch it one page at a time — fix it generically once in `tutorial-nav.js` / shared tools, add a guard to `audit_dark_mode.py`, and run `audit_rendered_390.py --all --workers 4`.
2. **Fixed Shared Chrome, Mobile Layout & Contrast Bugs (`tutorial-nav.js` + `tutorial.html` + `audit_dark_mode.py`):**
   - Added `@media (max-width:480px){pre code{font-size:11px!important}}` (`CODE-FIT-1`), `pre code.hljs,pre.cs code{padding:0!important;box-sizing:border-box!important}` (`CODE-FIT-2`, killing 22px phantom scrollbars from highlight.js `1em` padding), and `.demo-btnrow{flex-wrap:wrap!important;max-width:100%!important}` (`MOB-WRAP-1`, fixing `audio-features` & `clip` overflow).
   - Excluded `.topnav` from `fixDarkModeInlineColors()` (`DARK-14`) so white `.nav-toggle span` hamburger bars are never darkened to `#141922` in dark mode across all 194 tutorials.
   - Compacted `tutorial.html` mobile topnav (`@media max-width:600px`, `NAV-MOB-1`) so brand, `GALLERY | LIST`, `LIGHT`, and `Menu` all fit inside `390px` with `0` clipping.
   - Darkened `.cs-n` badges 2 (`#B45309`, 5.02:1) & 3 (`#047857`, 5.48:1) (`DARK-13`), remapped light-mode equation green `#1e8449` -> `#0F766E`, removed bare `'mean'` from `CATS.math` (`TERM-COLOR-3`), expanded `runHighlight()` zero-span fallback to cover pure-assignment blocks (`CODE-HL-2`, fixing `sarsa`), and gave `splitEqDrops()` clean `Line N` labels (`EQ-6` & `EQ-7`).
3. **Fixed Tooling & Video Gates (`serve_and_check.py`, `check_code_reflow.py`, `build_page.py`, `split_page.py`, `check_markers.py`, `audit_page.py`, `audit_storyboard.py`):**
   - `serve_and_check.py`: Process-group cleanup (`start_new_session=True` + `os.killpg` + `/tmp` profile, `0` leaked Chrome processes).
   - `check_code_reflow.py`: Exact class token `cs` (never matches `pre.cs-out`).
   - `build_page.py`: `load_page_html()` always prefers modular `tutorials/*/<slug>/` over stale root `<slug>.html`; `save_page_html()` always syncs back to modular `tutorials/*/<slug>/`.
   - `split_page.py`: Preserves existing `figures/*.svg` filenames when bytes match.
   - `check_markers.py --pre`: Uses `load_page_html()` so `MK-EL-1` runs on modular-only pages too.
   - `audit_page.py`: Fixed `DIAG-14` lowercase `viewbox` + `matrix(...)`, fixed `FIG-3` for `div`-box figures, widened `DISC-1` to `aria-label` + 7 disclaimer phrases.
   - **`audit_storyboard.py` (`SB-11` + `SB-12` — MANDATORY FOR ALL VIDEO REVISIONS):**
     - `SB-11`: Bans `< 2.0s` micro-stitches; requires `pre_joint_ok` & `post_joint_ok`.
     - **`SB-12` (Surgical Revision Rule):** When Ramin asks to fix *one specific part* of a video, **NEVER regenerate untouched scenes or re-roll the whole cut.** Mark every untouched scene `locked: true` with byte-identical `asset_sha256 == previous_asset_sha256` (stream-copy via `-c:v copy` concat), and regenerate **only** the targeted scene(s) (`edit_targets`) anchored to the canonical `character_ref` sheet + exact neighbor boundary frame (`pre_anchor_frame` / `post_anchor_frame`) so face, outfit, lighting, and style never drift.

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
