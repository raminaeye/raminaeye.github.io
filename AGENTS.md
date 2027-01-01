# Agent Instructions (`raminaeye.github.io`)

## 0. Mandatory 4-Step Workflow for Every Agent (Do Not Skip)

`preflight.py` mechanically blocks commits unless you run `skill_guard.py` first (`SKILL-GUARD-1`) and blocks per-page browser-default CSS spam (`CSS-NOOP-1`). Follow these 4 steps on every task:

```bash
# 1. Print the short rules, steps, and ACK TOKEN for your skill:
python3 skills/skill-authoring-and-testing/tools/skill_guard.py start <skill>
# 2. Save your receipt before editing any file (required by preflight.py):
python3 skills/skill-authoring-and-testing/tools/skill_guard.py ack <skill> <token>
# 3. For tutorials, print exact broken lines and plain-English fixes (or --find-work):
python3 skills/tutorial-studio/tools/doctor.py <slug>
# 4. Run your skill gate + the 12-check master gate before pushing:
python3 skills/skill-authoring-and-testing/tools/skill_guard.py gate <skill> [--set slug=<slug>]
python3 skills/tutorial-studio/tools/verify_site_all.py
```

- **Sync local VM skill copies in 1 command (never run drifted local copies):**
  `python3 skills/skill-authoring-and-testing/tools/sync_local_skills.py --dest <local-skills-dir> --apply`
- **No busywork commits (`CSS-NOOP-1`):** Never append browser-default `direction`, `unicode-bidi`, `writing-mode`, or `text-orientation` lines to individual `page.css` files. Shared CSS lives in `tutorial-nav.js` / `site.css`. Use `doctor.py --find-work` to pick real tutorial defects.

## 1. Canonical Skill Fleet (`skills/` — Single Source of Truth on GitHub `main`)

All **13 active skills** live in **`skills/`** on GitHub `main` (zero local-only divergence). Always open the governing `SKILL.md` first and read the files that skill routes for the current task before editing:

| Pillar | Skill Path | Use When |
|---|---|---|
| **1. Website, Tutorials & Resume** | [`skills/tutorial-studio/SKILL.md`](skills/tutorial-studio/SKILL.md) | Building, upgrading, auditing, or narrating interactive tutorials (`tutorials/<category>/<slug>/`), SVG diagrams, two-voice audio walkthroughs, markers, or NotebookLM episodes |
| | [`skills/interactive-resume/SKILL.md`](skills/interactive-resume/SKILL.md) | Designing, building, revising, or cold-verifying `cv.html` (Editorial dark/light tokens, 6-step scale, self-playing `10-14s` plates, `100%`-annotated k-means plots, pinned-scene scroll, exact `3`-page PDF print) |
| | [`skills/catalog-motion-design/SKILL.md`](skills/catalog-motion-design/SKILL.md) | Building or verifying dual-mode `GALLERY \| LIST` browsing, `?view=` URL sync, and `k ~= 2.4` damped scroll on `tutorial.html` *(homepage `index.html` has no inline tutorials section; tutorial reading pages stay `100%` plain native scroll)* |
| **2. Video, Art & Animation** | [`skills/making-videos-that-hold-together/SKILL.md`](skills/making-videos-that-hold-together/SKILL.md) | Planning, generating, auditing, or repairing chained multi-scene AI videos, separate audio stems, Scene Sound Maps, musical/SFX listening gates, and `ffmpeg` deliverables |
| | [`skills/manga-animate/SKILL.md`](skills/manga-animate/SKILL.md) | Deterministic pixel pan/zoom camera tours and floating dust animation on high-res manga/illustration stills (`bin/manga_animate.py`) |
| | [`skills/friends-seek-and-find-book/SKILL.md`](skills/friends-seek-and-find-book/SKILL.md) | Hand-drawn character faces, `~5.5`-head locked model sheets, landscape seek-and-find spreads, multi-panel comics, and local-only art gates (`audit_art_deliverable.py`) |
| **3. Multi-Agent Ops & Quality Gates** | [`skills/github-hygiene/SKILL.md`](skills/github-hygiene/SKILL.md) | Serial single-slot `git pull --rebase` + push, `1280px`/`390px` post-reload proof, branch census, merged/empty branch cleanup, and dirty-worktree preservation |
| | [`skills/daily-wrap-and-limits/SKILL.md`](skills/daily-wrap-and-limits/SKILL.md) | `98%` weekly token-limit stop (GitHub hygiene only), `3:00-4:00 AM ET` daily hygiene wrap, `4:00 AM ET` full-speed resume, and VM CPU/RAM/`1`-heavy-lane load staggering |
| | [`skills/feedback-and-governance/SKILL.md`](skills/feedback-and-governance/SKILL.md) | Two-agent `work` vs `collect only` feedback loop (`feedback/FEEDBACK-REPORT.md` & `feedback/FOR-MUSE.md`), single canonical GitHub skill sync, `1`-by-`1` session transfer proof, `3`-review tutorial/audio bar, and `4`-step Irreversible Destructive-Action Guard |
| | [`skills/skill-authoring-and-testing/SKILL.md`](skills/skill-authoring-and-testing/SKILL.md) | ASD-STE100 small-LLM authoring rules, two-pass no-loss skill refactors, `VERIFIED`/`FAILED`/`UNTESTED` rendered measurement traps, `7` cold-reviewer role cards, and `audit_skills.py` (`SK-1..SK-13`) |
| **4. Standalone Domain Playbooks** | [`skills/paper-deep-dive/SKILL.md`](skills/paper-deep-dive/SKILL.md) | Producing, repairing, verifying (`D1-D9`), and operating primary-paper deep-dive editions (`feed-controls`) |
| | [`skills/dashboard-build-test/SKILL.md`](skills/dashboard-build-test/SKILL.md) | Building and testing live data dashboards and recurring feed pipelines |
| | [`skills/keepa-price-verification/SKILL.md`](skills/keepa-price-verification/SKILL.md) | Verifying Amazon/Keepa price histories and product deal claims from first-hand records |

## 2. Site-Wide File Ownership & Change Map (Where Everything Lives)

| Surface | Editable Source File(s) | How to Change & Key Invariants |
|---|---|---|
| **Homepage** | `index.html` | Dark-default (`data-theme="dark"`, synced via `localStorage['site-theme']`), floating glass island topnav. **NO inline tutorials section** — topnav & hero `Tutorials` link to `tutorial.html?view=gallery`; `Resume` links to `cv.html`. High-level `AI Research Scientist · Meta` allowed, **ZERO confidential Meta details**. |
| **Tutorials Catalog** | `tutorial.html` + `tutorials.json` | Curved Gallery Corridor (`?view=gallery` default, `GALLERY \| LIST` toggle, dark-default, floating glass topnav). Plaques MUST set `draggable="false"`, `14px` drag deadzone, and centered `z-index: 200` so direct clicks open tutorials (`audit_catalog.py` exit `0`). |
| **208 Tutorial Pages** | `tutorials/<category>/<slug>/` (`sections/`, `figures/`, `page.css`, `scripts/`) | Root `<slug>.html` files are gitignored build artifacts compiled by `.github/workflows/static.yml` (or locally via `build_page.py <slug>`). Reference gold examples: `moco`, `simclr`, `simsiam` (`audit_page.py --strict-density` `0` errors). |
| **All-Tutorials Theme & Nav** | `tutorial-nav.js` + `wt-sw.js` | `tutorial-nav.js` injects the unified **dark-default editorial theme** + floating glass island topnav (`#08090C` ground, `#141922` cards, **transparent colored-font `<var>` & `:not(pre)>code` with ZERO highlight boxes**, generous `11px 22px` Prev/Next `nav.tut-seq a` pills, `--fig-*` dark/light CSS variables for `data-theme-svg="adaptive"` native dark SVGs + `#F8FAFC` fallback mat for legacy un-migrated SVGs, runtime `fixDarkModeInlineColors()`, `Resume` link, `Light`/`Dark` toggle) across all 208 tutorials. **Whenever `tutorial-nav.js` changes, bump `WT_SW_VERSION` & `STATIC_CACHE` in `wt-sw.js` (`cache: 'no-cache'`, keep `AUDIO_CACHE`/`MUSIC_CACHE`)** and run `audit_dark_mode.py`. |
| **Public Resume** | `cv.html` | Dramatic split-curtain (candidate name only) + continuous native-scroll sticky zoom stages (`.pin-track`/`.pin-stage`, zero trapped inner scrollbars) + crisp obsidian plates + **interactive mouse/touchpad-orbitable 3D `(x, y, z)` k-means converging over 30 seconds** (`.tsne3d-canvas`) + passcode-gated `Full Resume` template (`encrypt_resume.py`) + exact 3-page print. **PRIVACY RULE (`RES-7`):** High-level `Meta` role title allowed, **ZERO confidential Meta details/bullets/plates/metrics** (`audit_resume.py --html cv.html --public-site` exit `0`). Full detailed Meta resume stays strictly in local HTML (`~/Desktop/resume-modern.html`). |
| **Publications** | `pubs.html` | Unified dark-default editorial theme, topnav (`Tutorials` → `tutorial.html?view=gallery`, `Resume`, `Publications`, `About`, `Light`/`Dark` toggle). |

```bash
T=skills/tutorial-studio/tools
python3 $T/verify_site_all.py                             # 0. ONE-COMMAND master gate (run before EVERY push!)
python3 $T/preflight.py [<slug>]                          # 1. Scoped slug or changed-set pre-commit gate (blocks *.enc.json & __pycache__)
python3 $T/build_page.py <slug> --verify                  # 2. Compile modular page + refresh hash + Chrome check
python3 $T/split_page.py <slug> --sync                    # 3. Sync external root HTML back into modular folder
python3 $T/new_page.py <slug> --title "Tutorial Title"    # 4. Scaffold a 0-error tutorial
python3 $T/autofix_page.py <slug> --apply                 # 5. Autofix formatting, .eq-drop, term keys, SVG IDs
python3 $T/migrate_svg_dark.py <slug> --apply             # 6. Generic ID-preserving dark-native SVG migrator (--check)
python3 $T/sync_manifest.py --check                       # 7. Verify/sync podcasts/manifest.json total_secs (--apply)
python3 $T/sync_markers.py <slug> --timings w.json --apply # 8. Auto-tag, compile sidecar, verify markers in Chrome
python3 skills/interactive-resume/tools/gen_waveform.py --check cv.html
python3 skills/making-videos-that-hold-together/tools/audit_storyboard.py storyboard.json
```

## 3. Non-Negotiable Quality Rules

- **Tutorials (`tutorial-studio`):** Process-first architecture teaching (`PED-1`), `0` experiment-report trivia (`PED-2`), runnable or `Sketch`-labeled code pieces (`CODE-1..5`), collapsible `.eq-drop` / `.fig-drop` / `.code-drop` notes where narration markers **always follow the equation, SVG part, tool step, or code band (never dropdown text)**, same-SVG `<marker orient="auto-start-reverse">` arrows (`DIAG-12`), `<= 7` boxes & `<= 10` labels (`DIAG-13`), valid `VALID_SEGMENT_KINDS` transcript JSON, natural spoken math (`TR-8`), monotonic direction checks (`TR-11`), and mandatory `tutorial-nav.js` `?v=` loader bumps whenever `walkthrough-player.js` or `podcast-player.js` changes (`D14`).
- **Resume (`interactive-resume`) & Catalog (`catalog-motion-design`):** `0` internal controls on resume plates, **`100%` of circles annotated at settled state on both `Skills` and `Tutorials` 3D k-means plots**, native-scroll `position: sticky` Danilo zoom stages, exact `3`-page PDF print, and `208`-item `<a href>` parity across `GALLERY | LIST` catalog views.

## 4. Multi-Agent Ownership & Feedback Loop (`skills/feedback-and-governance/SKILL.md`)

- **Content & Audio Agent (Muse):** Owns `tutorials/<category>/<slug>/`, `podcasts/*-walkthrough-{script,sidecar}.json`, R2 audio uploads, and NotebookLM episodes. Check **`feedback/FOR-MUSE.md`**, append structured `work` / `collect only` items to **`feedback/FEEDBACK-REPORT.md`**, sync local VM skills from GitHub `skills/` on `main`, and never edit `skills/` directly.
- **Skills & Tooling Agent:** Owns `skills/`, `AGENTS.md`, `.github/workflows/static.yml`, studio tools, and shared player/chrome (`walkthrough-player.js`, `tutorial-nav.js`, `podcast-player.js`, `site.css`). Runs `audit_skills.py` (`13 skills checked, 0 errors`) + unit tests before pushing to `main`, leaves detailed handoffs in `feedback/FOR-MUSE.md`, and keeps `feedback/FEEDBACK-REPORT.md` open until phone confirmation.
