---
name: tutorial-studio
description: Build, autofix, audit, and narrate interactive tutorials with synchronized two-voice audio walkthroughs and automatic markers on raminaeye.github.io. Use for new tutorials, upgrading legacy pages, writing/auditing walkthrough transcripts, syncing markers and sidecars, and publishing.
---

# Tutorial Studio (`raminaeye.github.io`)

Single canonical skill for tutorials, diagrams, two-voice audio walkthroughs, markers, and NotebookLM episodes. **Run the studio tools first—they handle formatting, equation dropdowns, figure IDs, marker tagging, and headless Chrome verification automatically.**

## Where to Edit Tutorials (All Tutorials Are Modularized)

Edit inside **`tutorials/<category>/<slug>/`** (`sections/*.html`, `figures/*.svg`, `scripts/*.js`, `page.css`), then run `build_page.py <slug> --verify`. Root tutorial `*.html` files are gitignored build artifacts compiled by `.github/workflows/static.yml` on push to `main` (remove any temporary local root `<slug>.html` before committing).

- **Shared dark-default theme & nav (`tutorial-nav.js` + `wt-sw.js`):** `tutorial-nav.js` injects the unified dark-default editorial theme (`#08090C` ground, `#141922` cards/dropdowns, transparent colored-font `var`/`.mvar`/`var.num`/`var.term` & `:not(pre)>code` with **zero highlight boxes**, generous `9px 18px` padding on `nav.tut-seq a` Prev/Next pills, `#F8FAFC` light mats behind SVGs/canvases, runtime `fixDarkModeInlineColors()` for KaTeX/inline dark colors, `Resume` nav link, and `Light`/`Dark` toggle) across all 194 tutorials. **Whenever `tutorial-nav.js` changes, bump `WT_SW_VERSION` and `STATIC_CACHE` in `wt-sw.js` (`cache: 'no-cache'`, preserving `AUDIO_CACHE` & `MUSIC_CACHE`)** and run `python3 skills/tutorial-studio/tools/audit_dark_mode.py --all` (`0` errors).
- **Gold-standard reference tutorials:** Study **`tutorials/self-supervised/moco/`**, **`simclr/`**, and **`simsiam/`** (`0 errors, 0 warnings` under `audit_page.py --strict-density`) for modern visual-first SVG craft (`font-weight: 400`, soft semantic tints with zero loud yellow highlights, `<= 7` boxes & `<= 10` labels, every arrow connected to a real box edge, and 100% banded `<pre class="cs">`).

## Core Commands (Run from Repo Root)

```bash
T=skills/tutorial-studio/tools
python3 $T/preflight.py                                   # 1. Pre-commit gate (run BEFORE every commit)
python3 $T/build_page.py <slug> --verify                  # 2. Compile modular page + refresh hash + Chrome check
python3 $T/audit_rendered_390.py --all --workers 4        # 3. Live CDP 390x844 dark & light sweep across all 194 tutorials
python3 $T/split_page.py <slug> --sync                    # 4. Sync external root HTML back into modular folder
python3 $T/new_page.py <slug> --title "My Title"          # 5. Scaffold a 0-error tutorial
python3 $T/autofix_page.py <slug> --apply                 # 6. Autofix formatting, .eq-drop, term keys, SVG IDs
python3 $T/fix_dropdown_heads.py --apply                  # 7. Populate empty/Line-N/generic dropdown heads with concept names
python3 $T/audit_transcript_sync.py [--apply --queue feedback/SPLICE-QUEUE.json] # 8. Keep transcripts synced with HTML & build part-splice queue
python3 $T/sync_markers.py <slug> [--timings w.json] --apply # 9. Auto-tag, compile sidecar, verify markers in Chrome
python3 $T/stitch_audio.py diff|stitch|splice <slug> ...  # 10. Per-unit WAV diff, stitch (-16 LUFS), or MP3 splice
```

## Routing Table (Read `DECISIONS.md` + ONLY the Files Listed for Your Task)

| Task | Read Exactly | Done When |
|---|---|---|
| Plan a new tutorial | `DECISIONS.md`, `stages/01-intake-and-plan.md`, `contracts/page-contract.md` | Plan approved |
| Build a new tutorial page | `DECISIONS.md`, `stages/02-build-page.md`, `contracts/page-contract.md`, `contracts/diagram-contract.md`, `contracts/failure-modes.md`, `components/inline-formatting.md` | `preflight.py` + `audit_page.py --strict-density` exit `0` |
| Upgrade or fix an existing page | `DECISIONS.md`, `stages/03-upgrade-legacy-page.md`, `contracts/page-contract.md`, `contracts/diagram-contract.md`, `contracts/failure-modes.md`, `components/inline-formatting.md` | `autofix_page.py` + `audit_page.py` + `preflight.py` exit `0` |
| Redesign or polish SVG figures | `DECISIONS.md`, `examples/figure-visual-craft.md`, `contracts/diagram-contract.md`, `components/figure-svg.html` | `100%` part IDs kept + `audit_page.py --strict-density` + `check_markers.py --post` exit `0` + `1280px`/`390px` before/after screenshots |
| Audit a page (read-only) | `DECISIONS.md`, `stages/04-audit-page.md`, `contracts/page-contract.md`, `contracts/diagram-contract.md` | Structured report written (`0` file edits) |
| Write or tag a walkthrough transcript | `DECISIONS.md`, `stages/05-write-transcript.md`, `contracts/narration-contract.md`, `examples/spoken-math.md`, `examples/lily-questions.md`, `examples/equation-walkthrough.md`, `examples/figure-walkthrough.md`, `examples/tool-walkthrough.md` | `audit_transcript.py` + `check_markers.py --pre` exit `0` |
| Audit a transcript (read-only) | `DECISIONS.md`, `stages/06-audit-transcript.md`, `contracts/narration-contract.md`, `contracts/marker-contract.md` | Structured report written (`0` file edits) |
| Synthesize, stitch/splice & sync sidecar | `DECISIONS.md`, `stages/07-synthesize-and-sidecar.md`, `contracts/marker-contract.md`, `ENV.md` | `sync_markers.py` + `check_markers.py --post` exit `0` (`measured` timings preserved) |
| Verify playback & rendered polish | `DECISIONS.md`, `stages/08-verify-playback.md`, `contracts/marker-contract.md`, `contracts/failure-modes.md` | `audit_all.py` exits `0` + `1280px` & `390px` post-reload browser proof |
| Publish to GitHub Pages | `DECISIONS.md`, `stages/09-publish.md`, `ENV.md`, `../github-hygiene/SKILL.md` | R2 HTTP `200` + loader `?v=` bumped if player changed + rebased & pushed serially to `main` |
| Generate NotebookLM episode | `DECISIONS.md`, `stages/10-notebooklm-episode.md`, `ENV.md`, `contracts/narration-contract.md` | `7-22 min` verified (`0` meta/math/direction errors), exact `[Cat][N]Title`, link + Drive backup read-back |
| Anything else | **Stop and ask the user** | User clarifies scope |

## Component Templates & Worked Examples Index

- **HTML/CSS Components:** `components/eq-card.html` (Gen-4 `.eq-card` + `.eq-drop`), `components/figure-svg.html` (`<figure>` + `.mtd-svg` + `.fig-drop`), `components/code-listing.html` (`<pre class="cs" data-cs>` + `.code-drop`), `components/interactive-tool.html` (`.demo` + idempotent `wtStep(ordinal)`), `components/inline-formatting.md` (`FMT-1..7` tags), `components/tutorial-base.css` (shared CSS).
- **Narration & Visual Examples:** `examples/figure-visual-craft.md`, `examples/spoken-math.md`, `examples/lily-questions.md`, `examples/equation-walkthrough.md`, `examples/figure-walkthrough.md`, `examples/tool-walkthrough.md`.

## Global Stop Rules

1. **Run `python3 skills/tutorial-studio/tools/preflight.py` before every commit.** Never commit across a blocking error.
2. **Work directly on `main`; always `git pull --rebase origin main` before pushing 1 verified package at a time** (`../github-hygiene/SKILL.md`). Never revert another agent's commits.
3. **Never install packages or download models/datasets without asking the user first.**
4. **Never ship audio before R2 returns HTTP `200` and `check_markers.py --post` exits `0`.** Whenever `walkthrough-player.js` changes (including `WALKTHROUGHS` additions), bump `walkthrough-player.js?v=...` in `tutorial-nav.js` in the same commit (`D14`).
5. **Never hand-type anchor timestamps, degrade a fuller `measured` sidecar with estimated dry-run output, or write per-slug sidecar builders.**
6. **Never edit `walkthrough-player.js` logic by hand** outside sanctioned registry updates (`refresh_fingerprint.py --apply`).
7. **Generalize every systemic bug into shared chrome + tests:** Whenever a single-tutorial audit exposes a class-level issue (e.g. `.demo-btnrow` overflow, `.hljs` padding scroll, `.topnav` dark-mode contrast, pure-assignment highlighting, or stale root HTML shadowing modular source), fix it **once generically** in `tutorial-nav.js` / shared tools, add an automated guard in `audit_dark_mode.py` + `test_studio_gates.py`, and run `audit_rendered_390.py --all --workers 4` to prove all 194 tutorials pass.
8. **One-line code & equations, inline comments, straight/zigzag arrows, bottom Prev/Next & named dropdowns:**
   - **One-line stays one-line (`ONE-LINE-1` / `R390-2`):** NEVER split one-line code statements or one-line equations into multiple lines to fit phones (no backslash continuations, no gratuitous phone wrapping). Keep one statement per line and scroll horizontally *inside* `<pre>` / `.eq-line` (`0px` page overflow).
   - **Comments inline:** Put short comments on the same line next to the code they explain (no comment-only lines above code, no comments on `print()`).
   - **Straight or orthogonal zigzag arrows:** Box-to-box flow arrows in SVGs must be straight or orthogonal zigzag with right-angle bends (only data plot vectors and curve label leaders may stay diagonal).
   - **Named equation dropdowns (`R390-8`) & bottom Prev/Next (`R390-7`):** Every `.eq-drop-head` must carry an actual concept name (NEVER empty, NEVER `Line N` / `Step N` / `Part N`), each equation sits in its own dropdown right below its explanation, and every catalog tutorial must render both top and bottom `nav.tut-seq` rows with visible `.seq-t` titles at `390px` (register every new tutorial in `tutorial-nav.js` `ORDER` and `TITLES`).
9. **Keep walkthrough transcripts synced with tutorial text (`audit_transcript_sync.py`):** Whenever tutorial prose/captions/disclaimers change, update the matching `podcasts/<slug>-walkthrough-script.json` units immediately (preserving `[[part:...]]` tags verbatim) and append/refresh `feedback/SPLICE-QUEUE.json` so Muse can run part-only `stitch_audio.py splice` without full re-synthesis.
