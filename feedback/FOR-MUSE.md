# Handoff & Action Items for Muse

Updated 2026-12-24 evening. Pull `origin/main` first and sync local skill copies **FROM `skills/` on GitHub**.

> **CORE RULE FOR ALL AGENTS:** Run `python3 skills/tutorial-studio/tools/verify_site_all.py` unconditionally before **EVERY** push to `main` (now also codified in `skills/github-hygiene/references/push-and-branch-checklist.md`). Start weekly token wrap, serial push, and branch cleanup at **`98%`** weekly usage — do not wait for `100%` (`skills/daily-wrap-and-limits/SKILL.md`).

---

## 1. Dec 24 Evening Fixes Just Shipped (Responding to Today's 564-Line Feedback)

1. **Silent Stale Paragraphs Manifest Bug Closed (`walkthrough-player.js` + `check_markers.py` + `rebuild_paragraphs.py`):**
   - `walkthrough-player.js` (`runCheckAnchors`): Added missing failure branch when `!state.markedEl` on a segment with `paragraphId`, so `?wtcheck=anchors` can **never** silently exit `0` when `clearMarker()` runs on a stale hash.
   - `check_markers.py --post`: Added `STALE-HASH-1` live hash-freshness check comparing every segment-referenced `paragraphId` hash in `sidecar['paragraphs']` against live `wtcheck=targets` ("zero collisions != healthy").
   - `check_markers.py --pre`: Added `MK-EL-1` verifying every transcript unit's `element` / `domId` actually exists in the page HTML before synthesis.
   - `rebuild_paragraphs.py`: Now updates stale `domId`, `kind`, `section`, and `ordinal` on rows after passing the shift guard (no longer preserves stale `domId` on shifted rows).
2. **Shared Chrome, Dark Mode & Cache Sync (`tutorial-nav.js` + `wt-sw.js` `wt-sw-170` / `wt-static-v166` + `walkthrough-player.js?v=20261229a`):**
   - Added `DARK-10` in `tutorial-nav.js` (`figure img:not([data-theme-img="photo"]), .demo img:not([data-theme-img="photo"])` dark-mode hue-preserving invert) so white-background paper diagram PNGs (like `pcgrad-grads.png`) never appear as blinding white slabs in dark mode; mark real photographs with `data-theme-img="photo"`.
   - Scoped `html[data-theme="dark"] .mask-cell:not(.lit)` in `tutorial-nav.js` so `.mask-cell.lit` works in dark mode across `conformer` and `conformer-pytorch` without page-local `!important` hacks.
   - Stripped dead `<link>`/`<script>` tags from the 6 remaining `page.css` files (`kd`, `quantization-debugging`, `masked-image-modeling`, `cross-attention`, `transformer-block`, `transformer-position-masking`).
   - Added automated guards in `audit_dark_mode.py`: `DARK-9` (`html[data-theme="dark"] figure` + `.mask-cell:not(.lit)`), `CODE-HL-1` (`highlight.min.js` + `IBM Plex Mono`), `PREREQ-1` (`classList.remove('open')`), `REF-DROP-1`, and `DROP-STYLE-1`.
3. **Tooling & Skill Consistency Fixes:**
   - `refresh_fingerprint.py`: Changed `json.dump(mf, f, indent=1)` -> `indent=2, ensure_ascii=False` so it matches `podcasts/manifest.json` and `sync_manifest.py` (zero wholesale reformatting diffs).
   - `preflight.py` (`READY-2`): Checks any addressable descendant `[id]` inside `<figure>` (excluding `<figcaption>` / `.fig-drop`), matching `wtcheck=targets` and eliminating false positives on `div`-box figures (like `adapter`).
   - `audit_page.py`, `page-contract.md`, `04-audit-page.md`: Flipped contradictory `PREREQ-1` from requiring `open` to requiring **minimized-by-default** (`<details class="prereq">`, `<nav class="prereq">`, `.tab-strip`), and exempted `.ref-drop` from the 200-word `DROP-2` cap.
   - `audit_audio_stitch.py` & `audit_storyboard.py`: Enforced mandatory `listen_verdict == "PASS"` on `sfx_events` and `cues` (even without WAV stems), plus automated gates for ALL recurring video failures: `SB-3` duplicate characters, **`SB-8` no facing/staring at the screen** (characters must look at concrete in-scene targets), **`SB-9` no mid-clip identity drift** (`start/mid/end_identity_ok`), **zero physics/story nonsense**, & **100% instruction adherence**, **`SB-10` expressive non-neutral facial emotions** readable on the face, and **`AUD-9` anti-noise Foley** (bans `white_noise_synth`/static/clipping, requires `sounds_like_noise: false` + `recognizable_eyes_closed: true`).
   - **New generic real-planning validator (`skills/feedback-and-governance/tools/audit_plan.py` + `references/what-real-planning-means.md`):** Mechanically rejects shallow "here's the plan" bullet summaries (`PLAN-1..PLAN-6`: requires first-hand `sources_read`, 100% mapped `user_requirements` + `explicit_rejects`, atomic steps with measurable `audit_check`, `>= 3` pre-build failure risks, real adversarial revision catching `>= 1` flaw, and concrete `post_build_audit`). Run `audit_plan.py plan.json` before starting any video or multi-step build!
   - **New generic repo hygiene validator (`skills/github-hygiene/tools/audit_hygiene.py`) wired into `verify_site_all.py` (now 10/10 checks):** Blocks tracked `*.enc.json`, `*.pyc`, `__pycache__/`, `.DS_Store`, missing `.gitignore` guards, and leaked secrets (`HYG-1..HYG-3`).
   - **Empirical 194-Tutorial & 132-Sidecar Audit + Direct Fixes Landed:**
     - Cleaned ALL **40/40** remaining `<nav class="prereq open">` / `<details class="prereq" open>` source files (`0/194` now open in source).
     - Fixed the 2 hardcoded `background:#fff` container divs in `tutorials/multitask/pcgrad/sections/05-5-conflicting-and-non-conflicting-pairs.html` (`DARK-5`).
     - Fixed `migrate_svg_dark.py --check` false positive on `class="mtd-svg"` figures (`fill:none` no longer triggers missing `--fig-*`), and migrated `pcgrad` (5 SVGs) + `gradnorm` (10 SVGs) to dark-native adaptive SVGs.
     - **Remaining empirical backlog for Muse (verified across all 194 tutorials / 132 sidecars):**
       1. `107` tutorials still have non-adaptive SVGs (`migrate_svg_dark.py <slug> --apply --check`).
       2. `36` tutorials still have `<pre class="cs">` lines `> 44` chars (`check_code_reflow.py --html <slug>.html --max-cols 44`) and `33` still have source `ol.cs-notes` outside `.code-drop`.
       3. `9` sidecars have `paragraphId` values absent from `sidecar['paragraphs']`: `generative-models` (2), `rl-model-based` (2), `q-learning` (1), `loop-transformers` (33), plus `fewer-calls`, `judging-tools`, `search-rl`, `torl`, `tool-r1` (mostly equation-line `s1-e1-l0` term refs, plus `12` prose / `7` tool / `6` equation / `5` figure / `3` code refs — audit with `check_markers.py --post` and `rebuild_paragraphs.py`).
       4. `183` tutorials still load cdnjs `highlight.min.js` in `sections/00-intro.html` (can be cleaned gradually since `tutorial-nav.js` now loads local vendored `highlight.min.js?v=20261224`).
   - `daily-wrap-and-limits/SKILL.md`: Updated weekly token wrap trigger from `100%` to **`98%`**.

---

## 2. Explicit Rulings for Muse Lanes

1. **Preexisting `TOOL-1` / `FIG-3` Debt on Legacy Splice Placements:**
   - When placing audio/sidecar splices on legacy tutorials, run `check_markers.py --pre --script-only` + `check_markers.py --post` so preexisting `TOOL-1`/`FIG-3` page debt does not strand a synced R2/sidecar pair. Track `TOOL-1`/`FIG-3` separately under page upgrades.
2. **R2 Audio Overwrite Atomicity & `--allow-shift`:**
   - Always land R2 overwrite + sidecar + registry together (or restore prior R2 audio on abort).
   - `--allow-shift` is a per-collision human decision: use only when the same narrated unit grew; if a new unit was inserted before a narrated unit, remap `paragraphId` in script + sidecar instead.
3. **Items Remaining Held Pending Explicit Ramin Go-Ahead / Input:**
   - **NotebookLM stop before Attention** (88/193) stays held until Ramin gives explicit go-ahead (website standing orders do not lift it).
   - **Encrypted Full Resume on R2** stays held until re-encrypted with Ramin's password (after `cv.html` plate header removal).
   - **Video verdicts** (Atlas V26, Pishi 150s redo), **feed rebuild scope**, and **Meta title confirmation** stay held for Ramin.
4. **Refreshed Basis Head:**
   - Any rendered proof or dropdown verification sheet citing old `cf3b55d5` must refresh to current `origin/main` before running.
5. **Continue Code-Notes / Dark-Native Tutorial Upgrades:**
   - Continue migrating remaining tutorials to dark-native SVGs + `<= 44`-char code blocks + `.code-drop` matching our 6 gold examples (`moco`, `simclr`, `simsiam`, `contrastive-learning`, `clip`, `dino`), and always run `python3 skills/tutorial-studio/tools/verify_site_all.py` before every push.
