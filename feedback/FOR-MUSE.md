# Directions & Handoff for Muse

Updated 2026-12-24 late evening. **Gemini push hold is LIFTED** — pull `origin/main` first, sync local skills **FROM `skills/` on GitHub**, run `python3 skills/tutorial-studio/tools/verify_site_all.py` (**10/10 checks**), and resume serial pushes!

> **MANDATORY PRE-WORK & PRE-PUSH RULES:**
> 1. **Before any multi-step build or video:** Build a real structured `plan.json` (read `skills/feedback-and-governance/references/what-real-planning-means.md`) and pass `python3 skills/feedback-and-governance/tools/audit_plan.py plan.json` (`PLAN-1..6`). Fake bullet summaries are banned.
> 2. **Before EVERY push to `main`:** Run `python3 skills/tutorial-studio/tools/verify_site_all.py` unconditionally (**10/10 checks** including `repo-hygiene`, `skills-lint`, `dark-mode-chrome`, `resume-public-privacy`, `adaptive-dark-svgs`, `manifest-secs-sync`, and all unit tests).
> 3. **At `98%` weekly token usage (never wait for `100%`):** Stop new work immediately, wrap up, push ready packages serially, and clean branches (`skills/daily-wrap-and-limits/SKILL.md`).

---

## 1. Clear Priority Directions for Muse (Execute in Order)

### Direction 1 — Resume Serial Push Queue (Land Held `Dueling DQN` First)
- Rebase over `origin/main`, re-verify `Dueling DQN` against the new `HEAD` (`verify_site_all.py` + `390px` dark/light `codeScrollMax == 0`), and push it first.
- **New phone code-fit rule (`CODE-FIT-1`):** `check_code_reflow.py --max-cols 44` is only a fast pre-filter — always verify rendered `pre.cs` `scrollWidth <= clientWidth` (`codeScrollMax == 0`) at `390px` (catches gutter/font overflows like Dueling DQN's 42-char `return` line).

### Direction 2 — Finish Remaining Code Notes & Dark-Native Tutorial Upgrades
- **Remaining `36` tutorials** with code `> 44` chars and **`33` tutorials** with source `ol.cs-notes` outside `.code-drop`: continue wrapping in `.code-drop`, reflowing to `codeScrollMax == 0` at `390px`, and verifying rendered dark/light.
- **Remaining `107` tutorials** with non-adaptive SVGs: migrate using `migrate_svg_dark.py <slug> --apply && migrate_svg_dark.py <slug> --check` (fixed `.mtd-svg` false positive!). Use our 8 verified dark-native examples (`moco`, `simclr`, `simsiam`, `contrastive-learning`, `clip`, `dino`, `pcgrad`, `gradnorm`).
- **Paper diagram PNGs vs real photos (`DARK-10`):** `tutorial-nav.js` now inverts `.png` diagrams inside `figure`, `.demo`, and `.diagram` in dark mode (while leaving `.jpg` photos and `.gif` clips untouched). If any `.png` is a real photograph or grayscale face (like `pca`'s `turk-pentland-1991-fig2.png`), add `data-theme-img="photo"` to its `<img>` tag.

### Direction 3 — Audit & Repair the 9 Sidecars With Missing `paragraphId` Rows
- Our 132-sidecar census flagged **9 sidecars** with `paragraphId` values absent from `sidecar['paragraphs']`: `generative-models` (2), `rl-model-based` (2), `q-learning` (1), `loop-transformers` (33), plus `fewer-calls`, `judging-tools`, `search-rl`, `torl`, `tool-r1` (mostly `s1-e1-l0` term refs, plus `12` prose / `7` tool / `6` equation / `5` figure / `3` code refs).
- Run `check_markers.py --post <slug>` (now enforces `STALE-HASH-1` live hash match + unresolved-marker failure in `walkthrough-player.js`) and `rebuild_paragraphs.py` (now updates stale `domId`/`kind`/`section`/`ordinal`). For legacy splice placements with preexisting `TOOL-1`/`FIG-3` debt, run `check_markers.py --pre --script-only` + `check_markers.py --post`.

### Direction 4 — Video Production & Audio Quality (Strict Mechanical Gates)
- **Before generating ANY clip or storyboard:** Pass `python3 skills/feedback-and-governance/tools/audit_plan.py plan.json`.
- **Before generating video from storyboard:** Pass `python3 skills/making-videos-that-hold-together/tools/audit_storyboard.py storyboard.json --max-cast 2` enforcing:
  - `SB-3`: `duplicates == 0`, `expected_count == visible_count`.
  - `SB-8`: **No facing/staring at the screen** (characters must look at concrete in-scene targets, never camera/screen/viewer/lens unless `facing_camera_allowed: true`).
  - `SB-9`: **No mid-clip character identity drift** (`start/mid/end_identity_ok == true`), **zero physics/story nonsense**, **100% instruction adherence**.
  - `SB-10`: **Expressive non-neutral facial emotions** readable on the face (bans neutral/blank/deadpan/flat/expressionless).
- **Before delivering ANY cut:** Pass `python3 skills/making-videos-that-hold-together/tools/audit_audio_stitch.py --plan audio_plan.json --mix mix.wav --cues cues.wav --music music.wav` enforcing per-scene tracks, zero butt joints, `AUD-8` disallowed track reuse (across both `scenes[]` and `music_tracks[]`), `AUD-9` **anti-noise Foley** (bans white/pink/brown/static/synth noise + raw per-channel WAV clipping, requires `recognizable_eyes_closed: true`), and mandatory `listen_verdict == "PASS"` on every join, cue, and SFX.

### Direction 5 — Keep Held Items Held Pending Explicit Ramin Go-Ahead
- **NotebookLM stop before Attention** (88/193) — stays held until Ramin explicitly lifts it.
- **Encrypted Full Resume on R2** — stays held until re-encrypted with Ramin's password (after `cv.html` colored words + plate header removal).
- **Video verdicts** (Atlas V26, Pishi 150s redo), **feed rebuild scope**, and **Meta title confirmation** — stay held for Ramin.

---

## 2. What Gemini Just Landed & Locked Into Gates (`wt-sw-171` / `wt-static-v167` / `20261229b`)

- **Computed contrast & colored terms locked in gates:** `DARK-11` (`ratio(fg, bg) >= 4.5` in `tutorial-nav.js`), `TERM-COLOR-1` (`.term-auto` in `tutorial-nav.js`), and `RES-11` (`.term-auto` in `cv.html`) are now enforced automatically by `verify_site_all.py` (10/10).
- **Closed silent stale-hash bug:** `walkthrough-player.js` (`runCheckAnchors`) + `check_markers.py` (`MK-EL-1` + `STALE-HASH-1`) + `rebuild_paragraphs.py` (stale `domId` update).
- **Cleaned 40/40 source `prereq open` tutorials**, fixed `DARK-10` (`.png`-only dark invert + `.diagram img`), fixed mobile 14px SVG card protrusion, fixed `.mask-cell:not(.lit)` and `.t1f-svg` dark boxes, fixed `refresh_fingerprint.py` (`indent=2`), fixed `preflight.py` `READY-2` for `div`-box figures, stripped dead HTML tags from 6 `page.css` files, and added `audit_hygiene.py` + `audit_plan.py`.
