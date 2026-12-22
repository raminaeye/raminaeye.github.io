# Agent Instructions (`raminaeye.github.io`)

## 1. Canonical Skill Fleet (`skills/` — Single Source of Truth on GitHub `main`)

All **12 active skills** live in **`skills/`** on GitHub `main` (zero local-only divergence). Always open the governing `SKILL.md` first and read **every** routed reference/stage/contract file in full before editing:

| Pillar | Skill Path | Use When |
|---|---|---|
| **1. Website, Tutorials & Resume** | [`skills/tutorial-studio/SKILL.md`](skills/tutorial-studio/SKILL.md) | Building, upgrading, auditing, or narrating interactive tutorials (`tutorials/<category>/<slug>/`), SVG diagrams, two-voice audio walkthroughs, markers, or NotebookLM episodes |
| | [`skills/interactive-resume/SKILL.md`](skills/interactive-resume/SKILL.md) | Designing, building, revising, or cold-verifying `cv.html` (Editorial dark/light tokens, 6-step scale, self-playing `10-14s` plates, `100%`-annotated k-means plots, pinned-scene scroll, exact `3`-page PDF print) |
| | [`skills/catalog-motion-design/SKILL.md`](skills/catalog-motion-design/SKILL.md) | Building or verifying dual-mode `GALLERY \| LIST` browsing, `?view=` URL sync, and `k ~= 2.4` damped scroll on `tutorial.html` and `index.html#tutorials` *(tutorial reading pages stay `100%` plain native scroll)* |
| **2. Video & Animation** | [`skills/making-videos-that-hold-together/SKILL.md`](skills/making-videos-that-hold-together/SKILL.md) | Planning, generating, auditing, or repairing chained multi-scene AI videos, separate audio stems, Scene Sound Maps, musical/SFX listening gates, and `ffmpeg` deliverables |
| | [`skills/manga-animate/SKILL.md`](skills/manga-animate/SKILL.md) | Deterministic pixel pan/zoom camera tours and floating dust animation on high-res manga/illustration stills (`bin/manga_animate.py`) |
| **3. Multi-Agent Ops & Quality Gates** | [`skills/github-hygiene/SKILL.md`](skills/github-hygiene/SKILL.md) | Serial single-slot `git pull --rebase` + push, `1280px`/`390px` post-reload proof, branch census, merged/empty branch cleanup, and dirty-worktree preservation |
| | [`skills/daily-wrap-and-limits/SKILL.md`](skills/daily-wrap-and-limits/SKILL.md) | `100%` weekly token-limit stop (GitHub hygiene only), `3:00-4:00 AM ET` daily hygiene wrap, `4:00 AM ET` full-speed resume, and VM CPU/RAM/`1`-heavy-lane load staggering |
| | [`skills/feedback-and-governance/SKILL.md`](skills/feedback-and-governance/SKILL.md) | Two-agent `work` vs `collect only` feedback loop (`feedback/FEEDBACK-REPORT.md` & `feedback/FOR-MUSE.md`), single canonical GitHub skill sync, `1`-by-`1` session transfer proof, `10`-round plan / `3`-round build cold review, and `4`-step Irreversible Destructive-Action Guard |
| | [`skills/skill-authoring-and-testing/SKILL.md`](skills/skill-authoring-and-testing/SKILL.md) | ASD-STE100 small-LLM authoring rules, two-pass no-loss skill refactors, `VERIFIED`/`FAILED`/`UNTESTED` rendered measurement traps, `7` cold-reviewer role cards, and `audit_skills.py` (`SK-1..SK-12`) |
| **4. Standalone Domain Playbooks** | [`skills/paper-deep-dive/SKILL.md`](skills/paper-deep-dive/SKILL.md) | Producing, repairing, verifying (`D1-D9`), and operating primary-paper deep-dive editions (`feed-controls`) |
| | [`skills/dashboard-build-test/SKILL.md`](skills/dashboard-build-test/SKILL.md) | Building and testing live data dashboards and recurring feed pipelines |
| | [`skills/keepa-price-verification/SKILL.md`](skills/keepa-price-verification/SKILL.md) | Verifying Amazon/Keepa price histories and product deal claims from first-hand records |

## 2. Where Tutorial Source Files Live & Core Commands

Every tutorial's editable source lives in **`tutorials/<category>/<slug>/`** (`page.css`, `sections/*.html`, `figures/*.svg`, `scripts/*.js`). Root `<slug>.html` files are gitignored build artifacts compiled automatically by `.github/workflows/static.yml` on push to `main`.

```bash
T=skills/tutorial-studio/tools
python3 $T/preflight.py                                   # 1. Run BEFORE every commit
python3 $T/build_page.py <slug> --verify                  # 2. Compile modular page + refresh hash + Chrome check
python3 $T/split_page.py <slug> --sync                    # 3. Sync external root HTML back into modular folder
python3 $T/new_page.py <slug> --title "Tutorial Title"    # 4. Scaffold a 0-error tutorial
python3 $T/autofix_page.py <slug> --apply                 # 5. Autofix formatting, .eq-drop, term keys, SVG IDs
python3 $T/sync_markers.py <slug> --timings w.json --apply # 6. Auto-tag, compile sidecar, verify markers in Chrome
python3 $T/audit_skills.py                                # 7. Verify all 12 skills pass SK-1..SK-12 (0 errors)
```

## 3. Non-Negotiable Quality Rules

- **Tutorials (`tutorial-studio`):** Process-first architecture teaching (`PED-1`), `0` experiment-report trivia (`PED-2`), runnable or `Sketch`-labeled code pieces (`CODE-1..5`), collapsible `.eq-drop` / `.fig-drop` / `.code-drop` notes where narration markers **always follow the equation, SVG part, tool step, or code band (never dropdown text)**, same-SVG `<marker orient="auto-start-reverse">` arrows (`DIAG-12`), `<= 7` boxes & `<= 10` labels (`DIAG-13`), valid `VALID_SEGMENT_KINDS` transcript JSON, natural spoken math (`TR-8`), monotonic direction checks (`TR-11`), and mandatory `tutorial-nav.js` `?v=` loader bumps whenever `walkthrough-player.js` or `podcast-player.js` changes (`D14`).
- **Resume (`interactive-resume`) & Catalog (`catalog-motion-design`):** `0` internal controls on resume plates, **`100%` of circles annotated at settled state on both `Skills` and `Tutorials` k-means plots**, native-scroll `position: sticky` pinned stages, exact `3`-page PDF print, and `193`-item `<a href>` parity across `GALLERY | LIST` catalog views.

## 4. Multi-Agent Ownership & Feedback Loop (`skills/feedback-and-governance/SKILL.md`)

- **Content & Audio Agent (Muse):** Owns `tutorials/<category>/<slug>/`, `podcasts/*-walkthrough-{script,sidecar}.json`, R2 audio uploads, and NotebookLM episodes. Check **`feedback/FOR-MUSE.md`**, append structured `work` / `collect only` items to **`feedback/FEEDBACK-REPORT.md`**, sync local VM skills from GitHub `skills/` on `main`, and never edit `skills/` directly.
- **Skills & Tooling Agent:** Owns `skills/`, `AGENTS.md`, `.github/workflows/static.yml`, studio tools, and shared player/chrome (`walkthrough-player.js`, `tutorial-nav.js`, `podcast-player.js`, `site.css`). Runs `audit_skills.py` (`12 skills checked, 0 errors`) + unit tests before pushing to `main`, leaves detailed handoffs in `feedback/FOR-MUSE.md`, and clears absorbed items from `feedback/FEEDBACK-REPORT.md`.
