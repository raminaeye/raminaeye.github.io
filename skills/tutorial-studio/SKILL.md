---
name: tutorial-studio
description: Build, autofix, audit, and narrate interactive tutorials with synchronized two-voice audio walkthroughs and automatic markers on raminaeye.github.io. Use for new tutorials, upgrading legacy pages, writing/auditing walkthrough transcripts, syncing markers and sidecars, and publishing.
---

# Tutorial Studio (`raminaeye.github.io`)

Single canonical skill for tutorials, diagrams, two-voice audio walkthroughs, markers, and NotebookLM episodes. **Run the studio tools first—they handle formatting, equation dropdowns, figure IDs, marker tagging, and headless Chrome verification automatically.**

## Where to Edit Tutorials (All Tutorials Are Modularized)

Edit inside **`tutorials/<category>/<slug>/`** (`sections/*.html`, `figures/*.svg`, `scripts/*.js`, `page.css`), then run `build_page.py <slug> --verify`. Root tutorial `*.html` files are gitignored build artifacts compiled by `.github/workflows/static.yml` on push to `main` (remove any temporary local root `<slug>.html` before committing).

- **Shared theme & nav (`tutorial-nav.js` + `wt-sw.js`):** Injects the dark-default editorial theme (`#08090C` ground, `#141922` cards, transparent colored-font variables/inline code with zero highlight boxes, `Light`/`Dark` toggle, `Resume` link, and runtime contrast guards) across all 194 tutorials. **Whenever `tutorial-nav.js` changes, bump `WT_SW_VERSION` & `STATIC_CACHE` in `wt-sw.js` (`cache: 'no-cache'`, keep `AUDIO_CACHE` & `MUSIC_CACHE`)** and run `audit_dark_mode.py --all`.
- **Reference tutorials:** `tutorials/self-supervised/moco/`, `simclr/`, and `simsiam/` (`0` errors/warnings under `audit_page.py --strict-density`).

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
python3 $T/prune_basic_legend_terms.py --apply            # 8. Prune basic undergrad ops/punctuation from .eq-legend
python3 $T/clean_basic_math_pedantry.py --apply           # 9. Remove basic-algebra/bracket/filler pedantry (PED-3)
python3 $T/clean_visible_disclaimers.py --apply           # 10. Remove visible made-up/illustrative/not-measured disclaimers
python3 $T/move_figcaptions_to_drops.py --apply           # 11. Move all <figcaption> & figure .caption into .fig-drop + Step N: prefix
python3 $T/fix_svg_min_font.py --apply                    # 12. Raise tiny SVG <text>/<tspan> (<7.6px phone) across all figure SVGs
python3 $T/sync_sidecar_speakers.py --apply               # 13. Sync second-narrator speaker/topicAnchor from scripts to sidecars (SPEAKER-SYNC-1)
python3 $T/audit_transcript_sync.py [--apply --queue feedback/SPLICE-QUEUE.json] # 14. Keep transcripts synced with HTML & build part-splice queue
python3 $T/sync_markers.py <slug> [--timings w.json] --apply # 15. Auto-tag, compile sidecar, verify markers in Chrome
python3 $T/stitch_audio.py diff|stitch|splice <slug> ...  # 16. Per-unit WAV diff, stitch (-16 LUFS), or MP3 splice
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
7. **Generalize systemic fixes:** Fix class-level bugs once in `tutorial-nav.js`/shared tools, guard them in `audit_dark_mode.py` + `test_studio_gates.py`, and run `audit_rendered_390.py --all --workers 4`.
8. **Code, equations, arrows & nav (`ONE-LINE-1` / `R390-2,7,8,10`):** Never split one-line code/equations for phones (scroll inside `<pre>`/`.eq-line`, `0px` page overflow). Code teaches mechanism only: zero `print()`, `assert`, logging (`add_scalar`, `writer.`, `logging.`, `wandb.`, `tensorboard`), or plotting boilerplate (`plt.*`, `matplotlib`). Keep short comments inline. Flow arrows straight or orthogonal zigzag; never emit mismatched `<path></line>` (`DIAG-15`). `.eq-drop-head` uses concept names (never empty or `Line/Step/Part N`), one equation per dropdown. Register every tutorial in `tutorial-nav.js` `ORDER`/`TITLES`: top `nav.tut-seq` includes `← All tutorials`, bottom `nav.tut-seq-bottom` has `Prev`/`Next` only (`R390-7`).
9. **Sync transcripts (`audit_transcript_sync.py`):** Update `podcasts/<slug>-walkthrough-script.json` (preserving `[[part:...]]` tags) and `feedback/SPLICE-QUEUE.json` whenever prose/disclaimers change so Muse splices parts only.
10. **Mechanism-first visuals & undergrad-engineering bar (`PED-3` / `EQ-ARITH-1` / `TBL-DEF-1` / `TOOL-STYLE-1` / `FIG-CAP-1` / `TOOL-SPACE-1` / `EQ-LEG-1` / `EQ-VIS-1` / `R390-9`):** Ban text-only stacked boxes, counting-dot toys, list-only tools, trivial pure-arithmetic `.eq-line` cards (`20 = 10 \times 2`, `EQ-ARITH-1`), and Settings/Defaults/Knob tables (`TBL-DEF-1`). Keep buttons, `26px` step dots, readouts, `.fignum`, `.wk-step-title`, and captions compact and `font-weight: 400`. Place stepped interactive `.wk-panel` captions directly under `.wk-dots` above `<figure>` with explicit `Step N:` titles. Never define basic algebra, operators, brackets, Greek names, or pad with overly cautious filler — run `prune_basic_legend_terms.py` + `clean_basic_math_pedantry.py`. Keep stepped `.eq-line` visible (`opacity: 1`) with non-truncated dropdown heads.
11. **Proof & Verification Bar (`R390-1..R390-19` + `SPEAKER-SYNC-1`):** Remove page-local CSS rules that defeat shared styles instead of only layering `!important`. Enforce `EQ-LEG-1`, `PED-3`, `EQ-ARITH-1`, `TBL-DEF-1`, `DIAG-15`, `FIG-CAP-DROP-1`, and `SPEAKER-SYNC-1` as hard **errors** (no silent `try/except pass`). Require `<= 28px` step dots (`26px` source), `>= 8px` `pre.cs` gutter gap, div-code syntax/print/logging/`plt.*` checks, closed-dropdown disclaimer scans, dark SVG `stroke-width:0`, live `.eqt-active` `box-shadow` probes, chromatic `.eq-line` coloring, `>= 4.5:1` dark-mode tool/figure text contrast (`R390-16`), `0` visible figure captions outside `.fig-drop` + stepped-demo caption coverage (`R390-17`), full-width centered figures (`R390-18`), and readable non-bold SVG font bounds at `390px` (`R390-19`). Never clear `feedback/FEEDBACK-REPORT.md` or claim done/zero until all 194 tutorials pass and phone-width dark/light post-reload screenshots confirm it.
