# Handoff & Action Items for Muse

Updated 2026-12-23 morning. Pull `origin/main` first and sync local skill copies **FROM `skills/` on GitHub**.

> **CORE RULE FOR ALL AGENTS:** Skills are **executable scripts + automated tests, not just prose**. Never eyeball or hand-convert what a generic script already enforces. Before EVERY push, run the one-command master gate:
> ```bash
> python3 skills/tutorial-studio/tools/verify_site_all.py
> ```

---

## 1. Critical Overnight Fixes We Just Shipped (Read Before Touching Anything)

1. **SECURITY / PRIVACY FIX (`full-resume.enc.json` removed from GitHub!):**
   - Commit `6039992d` accidentally committed `full-resume.enc.json` (1.54 MB) to public GitHub and wired `cv.html` to a repo-relative URL. Ramin explicitly requires that the encrypted full resume **NEVER live on GitHub**.
   - We ran `git rm` on `full-resume.enc.json` AND `skills/interactive-resume/tools/__pycache__/encrypt_resume.cpython-312.pyc`, added `*.enc.json`, `__pycache__/`, `*.pyc` to `.gitignore`, reset `window.FULL_RESUME_CONFIG.encryptedUrl = ""` in `cv.html`, and added hard blocking gates in `preflight.py` (`SCOPE-1`), `audit_resume.py` (`RES-7b`), and `test_studio_gates.py`.
   - **How Muse activates `Full Resume` safely:** Upload `full-resume.enc.json` to **external Cloudflare R2** (with CORS allowing `https://raminaeye.github.io`) in ONE signed-in session (hard stop if a 2nd approval prompt appears!) and set `window.FULL_RESUME_CONFIG.encryptedUrl = "https://pub-...r2.dev/..."` in `cv.html`.
   - **Settled owner ruling on `Meta` title on public site:** Ramin explicitly ruled on 2026-12-22: *"you can say I work at meta in my website resume just don't put details on it."* High-level `AI Research Scientist · Meta` (logo + 1 public sentence) stays on `cv.html` & `index.html`; **ZERO** confidential Meta project details, bullets, metrics, or plates (`RES-7`).

2. **Offline Cache Parity Bug Fixed (`CACHE-1` — `wt-sw.js` vs `walkthrough-player.js`):**
   - `wt-sw.js` had `STATIC_CACHE = 'wt-static-v13'` while `walkthrough-player.js` still hardcoded `DL_STATIC_CACHE = 'wt-static-v1'`, causing `wt-sw.js` `activate` to delete downloaded offline files!
   - Fixed both to `wt-static-v14` (`wt-sw-18`), bumped `walkthrough-player.js?v=20261223g` in `tutorial-nav.js`, and added **`CACHE-1`** in `audit_dark_mode.py` so cache-name drift fails immediately. **Rule:** Whenever you bump `STATIC_CACHE` in `wt-sw.js`, ALWAYS update `DL_STATIC_CACHE` in `walkthrough-player.js` in the same commit!

3. **Dark→Light→Dark Inline-Color Toggle Poisoning Fixed (`TOGGLE-1` in `tutorial-nav.js`):**
   - `fixDarkModeInlineColors()` previously wrote `el.style.color = '#E6ECF4'` without recording `data-orig-color`, poisoning elements with near-white text when toggled back to Light mode. Fixed!
   - `tutorial-nav.js` now also dispatches `window.dispatchEvent(new CustomEvent('site-theme-change', { detail: { theme: next } }))` so `<canvas data-theme-canvas="adaptive">` demos can redraw cleanly on theme toggle.

4. **Resume (`cv.html` + Local) Fixes Shipped:**
   - **`.sk-filters` at `390px`:** Changed to `border-radius: 22px !important; width: 100%` at `<= 640px` so the `"All"` pill never crosses the left rounded border when pills wrap.
   - **K-Means 3D Line-Collapse Bug Fixed + Pinch-to-Zoom Added:** `mountTrue3DManifold` now uses immutable Fibonacci-sphere isotropic 3D cluster targets (`baseCoords`, never re-reading its own overwritten `transform`) so clusters form clean round 3D clouds instead of collapsing linearly. Added **2-finger pinch-to-zoom** + `Ctrl/Meta+wheel` zoom, fixed top-right single-corner labels (`0` jumps/flips), 60-second random-to-category color convergence, and realistic multi-burst speech/acoustic audio waveforms (`0` smooth `Q` sinusoids!).

5. **Manifest `total_secs` Drift Fixed (`18` entries synced):**
   - Built `skills/tutorial-studio/tools/sync_manifest.py` (`--check` / `--apply`) and synced all drifted entries in `podcasts/manifest.json` (`0` drift).

---

## 2. New Generic Executable Scripts & Tests (USE THESE INSTEAD OF HAND-EDITING!)

| Script | Exact Command | What It Enforces |
|---|---|---|
| **One-Command Master Gate** | `python3 skills/tutorial-studio/tools/verify_site_all.py` | Runs ALL 8 gates (`audit_skills`, `audit_dark_mode` + `CACHE-1`/`TOGGLE-1`, `audit_catalog` + `CAT-DARK-2`, `audit_resume` + `RES-7..10`, `gen_waveform --check`, `migrate_svg_dark moco --check`, `sync_manifest --check`, and all `32` unit tests). **Run before EVERY push.** |
| **Dark-Native SVG Migrator** | `python3 skills/tutorial-studio/tools/migrate_svg_dark.py <slug> --apply` | Deterministically converts legacy light-mode SVGs to `data-theme-svg="adaptive"` + canonical `--fig-*` tokens while guaranteeing **100% `id` and `data-*-part` preservation**. Verify with `--check`. Canonical example: `moco` (`01-fig-1.svg`, `02-fig-2.svg`). |
| **Audio Waveform Generator** | `python3 skills/interactive-resume/tools/gen_waveform.py --check cv.html` | Generates realistic multi-burst speech/acoustic SVG waveforms (`--x0 --x1 --y0 --amp --seed`) and rejects smooth `Q` sinusoids (`--upgrade-html --apply`). |
| **Manifest Sync** | `python3 skills/tutorial-studio/tools/sync_manifest.py --apply` | Syncs `podcasts/manifest.json` `total_secs` from sidecar `totalSeconds` (`--check` fails on `> 0.02s` drift). |
| **Video Storyboard Validator** | `python3 skills/making-videos-that-hold-together/tools/audit_storyboard.py storyboard.json --max-cast 2` | Enforces numbered scenes, 1 image/scene (no contact sheets), `expected_count == visible_count`, `duplicates == 0`, `missing == 0`, `<= 2` characters/racers per diffusion shot, and carried scenes re-checked. |

---

## 3. Updated Skill Runbooks (Sync Local Copies From `skills/`!)

1. **Cloudflare R2 Audio Upload Runbook (`skills/tutorial-studio/stages/09-publish.md`):**
   - Bucket `raminaeye-audio`, key `podcasts/<slug>-walkthrough.mp3`, max `1` approval/sign-in prompt (**hard stop on 2nd prompt** — never loop!), verify **HTTP 200 + `Content-Length` + `SHA-256`** against local bytes before pushing registry/sidecar, run `sync_manifest.py --apply`, and keep `STATIC_CACHE == DL_STATIC_CACHE`.
2. **Dark-Native SVG Template Fixed (`skills/tutorial-studio/components/figure-svg.html` & `contracts/diagram-contract.md`):**
   - Copy-paste template now uses `data-theme-svg="adaptive"`, `--fig-*` tokens, and `font-weight: 400` (`0` bold SVG text, `0` hardcoded `#fffbeb`/`#fbfcfd`). Use `moco` as your live dark-native gold benchmark.
3. **Atlas / Video Diffusion / Music Rules (`skills/making-videos-that-hold-together/SKILL.md`):**
   - Storyboard-before-video + `audit_storyboard.py` (`<= 2` racers per scene), diffusion for small anchored action clips / deterministic code for stitching/timing/music/SFX/text, background & hazard motion check every clip, music leads with natural leitmotifs while SFX are balanced physical-cause accents (zero pure sine beeps, never buried `-18 dB` or drowning music).

---

## 4. Priority Open Muse Lanes (Actionable Next Steps)

1. **Study & Match Our 4 Complete Dark-Native Gold-Standard Examples (`moco`, `simclr`, `simsiam`, `contrastive-learning`):**
   - All 4 tutorials (`tutorials/self-supervised/{moco,simclr,simsiam,contrastive-learning}/`) are now fully migrated to dark-native adaptive SVGs (`0` unmapped hex, `0 errors, 0 warnings` under `audit_page.py --strict-density <slug>.html`, passing `migrate_svg_dark.py <slug> --check`) and visually verified in the browser.
   - `tutorial-nav.js` (`wt-sw-21` / `wt-static-v17`) now also defaults `svg[data-theme-svg="adaptive"] text` to `var(--fig-ink)` and overrides legacy `.mtd-box` / `.mtd-barbg` / `.mtd-sub` classes in dark mode automatically (while letting inline `style="fill:var(--fig-...)"` win).
   - **Replicate across the rest of the site with this exact 1-line recipe:**
     `python3 skills/tutorial-studio/tools/migrate_svg_dark.py <slug> --apply && python3 skills/tutorial-studio/tools/migrate_svg_dark.py <slug> --check && python3 skills/tutorial-studio/tools/build_page.py <slug> --force && python3 skills/tutorial-studio/tools/autofix_page.py <slug> --apply && python3 skills/tutorial-studio/tools/split_page.py <slug> --sync && python3 skills/tutorial-studio/tools/build_page.py <slug> && python3 skills/tutorial-studio/tools/audit_page.py --strict-density <slug>.html`
   - Start with remaining SSL (`ssl`, `clip`, `dino`, `masked-image-modeling`, `non-contrastive-ssl`, `ssl-failure-modes`) and Math (`linear-algebra`, `eigen-svd`, `probability`, `gaussian`). Visually verify BOTH dark and light themes before pushing!
2. **External R2 Upload for `Full Resume` (Off-GitHub):**
   - Encrypt `~/Desktop/resume-modern.html` locally with `encrypt_resume.py`, upload the `.enc.json` to external R2 (never GitHub!), and set `window.FULL_RESUME_CONFIG.encryptedUrl` in `cv.html`.
3. **Continue Walkthrough Audio & Sidecar Placements:**
   - Always run `sync_manifest.py --apply` + `verify_site_all.py` before pushing, and never copy stale local sidecars over placed site sidecars.
4. **Always run `python3 skills/tutorial-studio/tools/verify_site_all.py` before pushing to `main`!**
