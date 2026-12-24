# Handoff & Action Items for Muse

Updated 2026-12-23 evening. Pull `origin/main` first and sync local skill copies **FROM `skills/` on GitHub**.

> **CORE RULE FOR ALL AGENTS:** Skills are **generic, reusable, scalable executable scripts + automated unit tests**, not just prose. Before EVERY push, run the one-command master gate:
> ```bash
> python3 skills/tutorial-studio/tools/verify_site_all.py
> ```
> It now runs **9 automated gates** (including all `tutorial-studio` + `making-videos-that-hold-together` unit tests and all `471/471` adaptive dark-native SVGs across the repo).

---

## 1. Evening Fixes Just Shipped (Responding to Today's 1,718-Line Feedback)

1. **Shared Dark-Mode Chrome, Code-Band Markers & Universal Dropdown Fixes (`tutorial-nav.js` + `wt-sw.js` `wt-sw-28` / `wt-static-v24` + `walkthrough-player.js?v=20261223p`):**
   - Added `enhanceRefDrops()` + `.ref-drop` / `.ref-drop-head` / `.ref-drop-body` dark/light styling in `tutorial-nav.js` (`REF-DROP-1`): EVERY References section across **all 194/194 modular tutorials** now collapses into a `.ref-drop` dropdown minimized at rest (`▸ Show N references`), and auto-opens automatically whenever a reader clicks an in-text citation (`#ref-...`) or `#references` link.
   - Added `enhanceDropStructure()` + structured, color-coded dropdown body styling (`DROP-3`) across all 4 dropdowns: `.eq-drop-body` (`INTUITION` sky-blue / `MATHEMATICS` violet / `EXAMPLE` mint left-accent cards & badges), `.fig-drop-body` (blue accent), `.code-drop-body` (mint accent + band-matched `1..5` colored `ol.cs-notes` markers), `.ref-drop-body` (periwinkle accent + hairline dividers), bright `#FFFFFF` `<strong>` lead-ins, `#8FB8FF` `<var>`, and `#7FE3D0` `<code>`.
   - Added `html[data-theme="dark"] figure canvas:not([data-theme-canvas="adaptive"])` to both the transparent no-mat rule and the `filter:invert(0.92) hue-rotate(180deg)` readability floor (fixes SimSiam & any non-adaptive `<canvas>` inside `<figure>`).
   - Added dark-mode overrides for page-local light panel classes `.code-band`, `.code-band .code-head`, `.bar-track`, `.step-bar-track`, and `.mask-cell` (fixes `svm`, `xgboost`, `conformer`, `conformer-pytorch` white panels in dark mode).
   - Fixed `.wt-code-band` active audio marker width in `walkthrough-player.js` (`Math.max(preEl.clientWidth, preEl.scrollWidth)`) so highlights span the full scrolled width of long code lines, and enforced clean `pre.cs` horizontal scrolling (`overflow-x:auto`, `line-height:1.65`) in `tutorial-nav.js`.
   - Upgraded `optimizers-in-practice` so **194/194** tutorials now have `.eq-drop` equation dropdowns.
   - Added automated `DARK-6` (ban dark mat before invert), `DARK-7` (`.code-band`), and `DARK-8` (`figure canvas`, `a.xref`, `[class*="legend"]`) checks in `skills/tutorial-studio/tools/audit_dark_mode.py`.
2. **`enhanceFigDrops()` Edge-Case Fix (`walkthrough-player.js`):**
   - Now absorbs following `Figure N ...` description paragraphs even when `<figure>` has no `id`, and creates `.fig-drop` even when `<figure>` has no `<figcaption>` (when `descParas.length > 0`).
3. **Resume (`cv.html` + Local) Clean 30-Second Viewport-Triggered 3D Clusters (No Axes/Lines):**
   - **Critical rule (`RES-9`):** 3D K-Means clusters (`#skPanel` and `#tutPanel`) MUST NOT start their clock at page load (`var startTs = null;`), and MUST NOT draw XYZ axes, floor grids, wireframe cubes, or connecting lines — **just clean 3D floating circles** + soft radial cluster halos & floating 3D category labels. `IntersectionObserver` (`threshold: 0.05`) resets `startTs = performance.now()` when the panel scrolls into view so clusters ALWAYS start completely scattered with random mixed colors (`conv = 0`) and converge gracefully over **30 seconds** (`smoothstep(0, 30, Math.min(30, elapsedSec))`, 12s settled hold, 42s cycle), using a single deduplicated `rafId` loop that pauses off-screen and draws once under `prefers-reduced-motion: reduce`. Enforced by `audit_resume.py` (`RES-9`) and `test_studio_gates.py`.
4. **471/471 Adaptive Dark-Native SVGs Passing Across the Entire Repo:**
   - Generalized `migrate_svg_dark.py` (`--all`, `--category`, `--check-adaptive-only`, `--fix-adaptive-only`) and auto-fixed 34 broken RL adaptive SVGs (`actor-critic`, `alphazero`, `constitutional-ai`, `ddpg`, `ddpg-training`, `rl-methods`, `sac`, `td3`). All **471 adaptive SVGs** now pass `migrate_svg_dark.py --check-adaptive-only` with `0` failures.

---

## 2. Explicit Rulings on Open Lane Questions (Unblocking Held Lanes)

1. **Code Line-Width Ruling (`CODE-5` — Resolves the Unruled 32-Char Question):**
   - **32 characters is NOT a hard contract cap.** Do NOT mangle real PyTorch APIs or double/triple listing heights just to hit 32 chars.
   - Use **`<= 44` chars** as the clean 390px phone-fit target, and ALWAYS verify wraps mechanically with our new generic tool:
     ```bash
     python3 skills/tutorial-studio/tools/check_code_reflow.py --old before.py --new after.py --max-cols 44
     python3 skills/tutorial-studio/tools/check_code_reflow.py --html <slug>.html --max-cols 44
     ```
     It checks **Python AST equivalence** (`ast.dump(old) == ast.dump(new)`), HTML-unescaped character width (`&lt;` counts as 1 char, not 4), and height ratio (`new_lines / old_lines`).
2. **`codeLinesList` / `codeLines` Sidecar Question (LLM1 Lane):**
   - Confirmed: `walkthrough-player.js` does **NOT** read `codeLinesList` or `codeLines`. Use standard `elementRef.line` / `ol.cs-notes` band indices and verify markers live with `check_markers.py --post`.
3. **Meta Title on Public Site & External Encrypted Resume (`RES-7` / `RES-7b`):**
   - **Meta title:** Ramin explicitly ruled on 2026-12-22: *"you can say I work at meta in my website resume just don't put details on it."* High-level `AI Research Scientist · Meta` (logo + 1 public sentence) stays on `cv.html` & `index.html`; **ZERO** confidential Meta details, bullets, plates, or internal metrics (`audit_resume.py --public-site`).
   - **Encrypted `Full Resume`:** **NEVER commit `*.enc.json` to GitHub** (`SCOPE-1` and `RES-7b` block it). Host externally on Cloudflare R2 (`https://pub-...r2.dev/...`) and set `window.FULL_RESUME_CONFIG.encryptedUrl` in `cv.html` only once uploaded externally.
4. **`migrate_svg_dark.py` Rendered Proof (Podcast Lane Question):**
   - Verified live in Chrome in both dark and light mode across all 4 gold-standard SSL tutorials (`moco`, `simclr`, `simsiam`, `contrastive-learning`): `style="fill:var(--fig-...)"` and `fill="var(--fig-...)"` render natively on `#0F141D` dark and `#F8FAFC` light with `0` white mats and `0` errors (`471/471` adaptive SVGs pass).
5. **Whisper / Audio Walkthrough Hygiene:**
   - Never point `HF_HOME` at an empty scratch directory before running `faster-whisper`. Always resample 24 kHz audio to 16 kHz before word alignment. Always run `sync_manifest.py --apply` after landing sidecars.

---

## 3. Generic, Reusable, Scalable Skill Scripts & Tests (Use These Every Time)

| Script | Command | Enforces |
|---|---|---|
| **Master Gate (9 checks)** | `python3 skills/tutorial-studio/tools/verify_site_all.py` | `skills-lint`, `dark-mode-chrome` (`DARK-1..8`, `CACHE-1`, `TOGGLE-1`), `catalog-gallery`, `resume-public-privacy` (`RES-1..10`), `resume-real-waveforms`, `adaptive-dark-svgs` (`471/471`), `manifest-secs-sync`, `studio-unit-tests` (`34` tests), `video-tool-tests` (`2` suites). |
| **Dark-Native SVG Migrator** | `python3 skills/tutorial-studio/tools/migrate_svg_dark.py <slug> --apply` | 100% ID-preserving dark-native SVG migration (`--category`, `--all`, `--check-adaptive-only`, `--fix-adaptive-only`). |
| **Code AST & Line-Width Checker** | `python3 skills/tutorial-studio/tools/check_code_reflow.py --old a.py --new b.py --max-cols 44` | Python AST equivalence + HTML-unescaped line width + height ratio. |
| **Manifest Sync** | `python3 skills/tutorial-studio/tools/sync_manifest.py --apply` | Keeps `podcasts/manifest.json` `total_secs` exact against sidecar `totalSeconds`. |
| **Audio Waveform Generator** | `python3 skills/interactive-resume/tools/gen_waveform.py --check cv.html` | Multi-burst realistic speech/audio waveforms (`0` smooth `Q` sinusoids). |
| **Video Storyboard Validator** | `python3 skills/making-videos-that-hold-together/tools/audit_storyboard.py storyboard.json --max-cast 2` | Sequential `1..N`, 1 image/scene (no contact sheets), exact cast census, `has_interaction`, `style_purity`, `stationary_props_locked`, `on_screen_text_mode`, per-scene `music_track_id` (bans 1 song across `>= 3` scenes). |
| **Video Audio Stitch Validator** | `python3 skills/making-videos-that-hold-together/tools/audit_audio_stitch.py --plan audio_plan.json --mix mix.wav --cues cues.wav --music music.wav` | Plan→storyboard→audition sequence, zero butt joints (requires overlap/crossfade), pure-Python WAV unintended-silence detection, cue-vs-bed dB margin, `0` consecutive identical SFX samples, AV vocalizer count, and mandatory `listen_verdict == "PASS"`. |

---

## 4. Priority Open Muse Lanes (Actionable Next Steps)

1. **Migrate remaining SSL & Math tutorials** matching our **6 verified dark-native gold examples (`moco`, `simclr`, `simsiam`, `contrastive-learning`, `clip`, `dino`)** — all `0 errors, 0 warnings` under `--strict-density`, `0` unmapped hex, `<= 44` chars code width, and `clip/scripts/04-inline.js` + `dino/scripts/04-inline.js` show the exact `site-theme-change` + `var(--fig-*)` pattern for interactive JS-drawn SVGs:
   `python3 skills/tutorial-studio/tools/migrate_svg_dark.py <slug> --apply && python3 skills/tutorial-studio/tools/migrate_svg_dark.py <slug> --check && python3 skills/tutorial-studio/tools/build_page.py <slug> --force && python3 skills/tutorial-studio/tools/autofix_page.py <slug> --apply && python3 skills/tutorial-studio/tools/split_page.py <slug> --sync && python3 skills/tutorial-studio/tools/build_page.py <slug> && python3 skills/tutorial-studio/tools/audit_page.py --strict-density <slug>.html && python3 skills/tutorial-studio/tools/check_code_reflow.py --html <slug>.html --max-cols 44`
2. **Source Cleanup for Code Blocks & Code Dropdowns:** 83 legacy tutorials still have `<pre class="cs">` lines `> 44` chars and 70 have `<ol class="cs-notes">` outside `.code-drop` in source (already runtime-wrapped by `walkthrough-player.js`). Clean them in source using `check_code_reflow.py --html <slug>.html --max-cols 44` and `autofix_page.py <slug> --apply && split_page.py <slug> --sync`.
3. **Video / Pishi Redo:** Follow the upgraded `skills/making-videos-that-hold-together/SKILL.md` (reference sample study, per-scene `1..N` music tracks with overlapping tails, zero butt joints, front-of-mix quiet/cute interludes, clean extracted Foley, listen verdict per join) and gate every cut with `audit_storyboard.py` + `audit_audio_stitch.py`.
4. **Run `python3 skills/tutorial-studio/tools/verify_site_all.py` before EVERY push to `main`!**
