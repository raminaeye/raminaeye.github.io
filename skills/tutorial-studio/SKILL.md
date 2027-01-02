---
name: tutorial-studio
description: Build, autofix, audit, and narrate interactive tutorials with synchronized two-voice audio walkthroughs and automatic markers on raminaeye.github.io. Use for new tutorials, upgrading legacy pages, writing/auditing walkthrough transcripts, syncing markers and sidecars, and publishing.
---

# Tutorial Studio (`raminaeye.github.io`)

## Quick Start (Run First)

```bash
python3 skills/skill-authoring-and-testing/tools/skill_guard.py start tutorial-studio
python3 skills/skill-authoring-and-testing/tools/skill_guard.py ack tutorial-studio <token>
python3 skills/tutorial-studio/tools/doctor.py <slug>      # or --find-work
python3 skills/skill-authoring-and-testing/tools/skill_guard.py gate tutorial-studio --set slug=<slug>
```

Single canonical skill for tutorials, diagrams, two-voice audio walkthroughs, markers, and NotebookLM episodes. **Run the studio tools first—they handle formatting, equation dropdowns, figure IDs, marker tagging, and headless Chrome verification automatically.**

## Where to Edit Tutorials (All Tutorials Are Modularized)

Edit inside **`tutorials/<category>/<slug>/`** (`sections/*.html`, `figures/*.svg`, `scripts/*.js`, `page.css`), then run `build_page.py <slug> --verify`. Root tutorial `*.html` files are gitignored build artifacts compiled by `.github/workflows/static.yml` on push to `main` (remove any temporary local root `<slug>.html` before committing).

- **Shared theme & nav (`tutorial-nav.js` + `wt-sw.js`):** Injects dark-default theme (`#08090C` ground, `#141922` cards, transparent terms/inline code, icon-only theme/nav/restore/demo transport controls under `ICON-CTRL-1`, contrast guards). **When `tutorial-nav.js` changes, bump `WT_SW_VERSION` & `STATIC_CACHE` in `wt-sw.js` (`cache: 'no-cache'`, keep `AUDIO_CACHE` & `MUSIC_CACHE`)** and run `audit_dark_mode.py --all`.
- **Reference tutorials:** `tutorials/self-supervised/moco/`, `simclr/`, and `simsiam/` (`0` errors/warnings under `audit_page.py --strict-density`).

## Core Commands (Run from Repo Root)

```bash
T=skills/tutorial-studio/tools
python3 $T/preflight.py                                   # 1. Pre-commit gate (BEFORE every commit)
python3 $T/build_page.py <slug> --verify                  # 2. Compile + refresh hash + Chrome check
python3 $T/audit_rendered_390.py --all --workers 1        # 3. CDP 390x844 dark & light sweep (R390-1..21)
python3 $T/audit_reader_visual.py --repo . --out /tmp/rv <slug> # 4. 390/718/820 reader visual audit
python3 $T/split_page.py <slug> --sync                    # 5. Sync root HTML into modular folder
python3 $T/new_page.py <slug> --title "My Title"          # 6. Scaffold 0-error tutorial
python3 $T/autofix_page.py <slug> --apply                 # 7. Autofix formatting, .eq-drop, keys, IDs
python3 $T/fix_dropdown_heads.py --apply                  # 8. Concept names on dropdown heads
python3 $T/join_split_equations.py --apply                # 9. Join split .eq-ln rows
python3 $T/prune_basic_legend_terms.py --apply            # 10. Prune basic ops from .eq-legend
python3 $T/clean_basic_math_pedantry.py --apply           # 11. Remove basic-algebra pedantry (PED-3)
python3 $T/clean_visible_disclaimers.py --apply           # 12. Remove visible disclaimers
python3 $T/move_figcaptions_to_drops.py --apply           # 13. Move captions into .fig-drop + Step N:
python3 $T/fix_svg_min_font.py --apply                    # 14. Raise tiny SVG labels
python3 $T/sync_sidecar_speakers.py --apply               # 15. Sync student speaker & topicAnchor
python3 $T/audit_transcript_sync.py [--apply --queue feedback/SPLICE-QUEUE.json] # 16. Transcript sync
python3 $T/sync_markers.py <slug> [--timings w.json] --apply # 17. Auto-tag, sidecar, verify markers
python3 $T/stitch_audio.py diff|stitch|splice <slug> ...  # 18. Per-unit WAV diff, stitch, or splice
python3 $T/audit_transcript.py <slug> --skeleton          # 19. Emit snake_case transcript skeleton
python3 $T/audit_notebooklm.py [--template | proof.json --repo .] # 20. Validate NotebookLM proof
```

## Routing Table (Read `DECISIONS.md` + ONLY the Files Listed for Your Task)

| Task | Read Exactly | Done When |
|---|---|---|
| Plan a new tutorial | `DECISIONS.md`, `stages/01-intake-and-plan.md`, `contracts/page-contract.md`, `contracts/diagram-contract.md` | Source sheet + inventories + coverage map + reviews clean + approved |
| Build a new tutorial page | `DECISIONS.md`, `stages/02-build-page.md`, `contracts/page-contract.md`, `contracts/diagram-contract.md`, `contracts/failure-modes.md`, `components/inline-formatting.md` | `preflight.py` + `audit_page.py --strict-density` exit `0` |
| Upgrade or fix an existing page | `DECISIONS.md`, `stages/03-upgrade-legacy-page.md`, `contracts/page-contract.md`, `contracts/diagram-contract.md`, `contracts/failure-modes.md`, `components/inline-formatting.md` | `autofix_page.py` + `audit_page.py` + `preflight.py` exit `0` |
| Redesign or polish SVG figures | `DECISIONS.md`, `examples/figure-visual-craft.md`, `contracts/diagram-contract.md`, `components/figure-svg.html` | `100%` part IDs kept + `audit_page.py --strict-density` + `check_markers.py --post` exit `0` + `1280px`/`390px` before/after screenshots |
| Audit a page (read-only) | `DECISIONS.md`, `stages/04-audit-page.md`, `contracts/page-contract.md`, `contracts/diagram-contract.md` | Structured report written (`0` file edits) |
| Write or tag a walkthrough transcript | `DECISIONS.md`, `stages/05-write-transcript.md`, `contracts/narration-contract.md`, `examples/spoken-math.md`, `examples/lily-questions.md`, `examples/equation-walkthrough.md`, `examples/figure-walkthrough.md`, `examples/tool-walkthrough.md` | `audit_transcript.py` + `check_markers.py --pre` exit `0` |
| Audit a transcript (read-only) | `DECISIONS.md`, `stages/06-audit-transcript.md`, `contracts/narration-contract.md`, `contracts/marker-contract.md` | Structured report written (`0` file edits) |
| Synthesize, stitch/splice & sync sidecar | `DECISIONS.md`, `stages/07-synthesize-and-sidecar.md`, `contracts/marker-contract.md`, `ENV.md` | `sync_markers.py` + `check_markers.py --post` exit `0` (`measured` timings preserved) |
| Verify playback & rendered polish | `DECISIONS.md`, `stages/08-verify-playback.md`, `contracts/marker-contract.md`, `contracts/failure-modes.md` | `audit_all.py` exits `0` + `1280px` & `390px` post-reload browser proof |
| Publish to GitHub Pages | `DECISIONS.md`, `stages/09-publish.md`, `ENV.md`, `../github-hygiene/SKILL.md` | R2 HTTP `200` + loader `?v=` bumped if player changed + rebased & pushed serially to `main` |
| Generate NotebookLM episode | `DECISIONS.md`, `stages/10-notebooklm-episode.md`, `ENV.md`, `contracts/narration-contract.md` | `audit_notebooklm.py proof.json --repo .` exits `0` (`7-22 min`, exact `[Cat][N]Title`, `0` meta/math/direction errors, Drive read-back) |
| Anything else | **Stop and ask the user** | User clarifies scope |

## Component Templates & Worked Examples Index

- **HTML/CSS Components:** `components/eq-card.html` (Gen-4 `.eq-card` + `.eq-drop`), `components/figure-svg.html` (`<figure>` + `.mtd-svg` + `.fig-drop`), `components/code-listing.html` (`<pre class="cs" data-cs>` + `.code-drop`), `components/interactive-tool.html` (`.demo` + idempotent `wtStep(ordinal)`), `components/inline-formatting.md` (`FMT-1..7` tags), `components/tutorial-base.css` (shared CSS).
- **Narration & Visual Examples:** `examples/figure-visual-craft.md`, `examples/spoken-math.md`, `examples/lily-questions.md`, `examples/equation-walkthrough.md`, `examples/figure-walkthrough.md`, `examples/tool-walkthrough.md`.

## Global Stop Rules

1. **Run `python3 skills/tutorial-studio/tools/preflight.py` before every commit.** Never commit across a blocking error.
2. **Work directly on `main`; route verified packages serially 1-by-1 through `main`'s push slot (`git pull --rebase origin main`, conflict scan, `verify_site_all.py`)** (`../github-hygiene/SKILL.md`). Worker sessions never push outside `main`; never revert another agent's commits.
3. **Never install packages or download models/datasets without asking the user first.**
4. **Audio gate first (`stages/05-write-transcript.md`). Never ship audio before R2 returns HTTP `200` and `check_markers.py --post` exits `0`.** When a tutorial has no sidecar yet, `check_markers.py --post` validates DOM targets via `wtcheck=targets` instead of 404ing. Whenever `walkthrough-player.js` changes (including `WALKTHROUGHS` additions), bump `walkthrough-player.js?v=...` in `tutorial-nav.js` in the same commit (`D14` / `LOADER-1`).
5. **Never hand-type anchor timestamps, degrade a fuller `measured` sidecar with estimated dry-run output, or write per-slug sidecar builders.**
6. **Never edit `walkthrough-player.js` logic by hand** outside sanctioned registry updates (`refresh_fingerprint.py --apply`).
7. **Generalize systemic fixes:** Fix class-level bugs once in `tutorial-nav.js`/shared tools, guard them in `audit_dark_mode.py` + `test_studio_gates.py`, and run `audit_rendered_390.py --all --workers 1`.
8. **Code, equations, arrows & nav (`ONE-LINE-1` / `DIAG-15,17` / `ICON-CTRL-1` / `R390-2,7,8,10`):** Keep one-line code/equations unsplit (scroll inside block, `0px` overflow). Mechanism-only code: zero `print()`, `assert`, logging, or plotting. Straight arrows (`DIAG-17`); never `<path></line>` (`DIAG-15`). Concept names on `.eq-drop-head`, one equation per drop. Register in `tutorial-nav.js`: icon-only arrows/transport (`ICON-CTRL-1`), named titles bottom, Tutorials top only.
9. **Sync transcripts (`audit_transcript_sync.py`):** Update `podcasts/<slug>-walkthrough-script.json` (keeping `[[part:...]]` tags) and `feedback/SPLICE-QUEUE.json` whenever prose changes.
10. **Mechanism-first visuals (`PED-3` / `EQ-ARITH-1` / `TBL-DEF-1` / `DIAG-INSET-1` / `DIAG-18..25`):** Ban text-only stacked boxes, fake placeholder lines, plain-box media, counting dots, trivial arithmetic `.eq-line` cards, Settings/Knob tables, tiny `<160px` inset plots, and empty reserved canvas bands (use two equal horizontal subplots with `>= 13px` normal-weight text). Real frames/patches/waveforms for media; `<= 3.5px` strokes; compact `26px` dots (`font-weight: 400`). Stepped `.wk-panel` captions above `<figure>` (`Step N:`). Keep `.eq-line` visible (`opacity: 1`), heads and `aria-label`s untruncated (`DROP-HEAD-ARIA`), and important words colored inside `.demo`/`.fig-drop-body`/`.eq-why-part` too.
11. **Proof bar (`R390-1..R390-21` + `SPEAKER-SYNC-1` + `audit_reader_visual.py`):** Delete page-local CSS defeating shared rules (`NAV-3`, `CHROME-PRINT-1`). Enforce `R390-1..21` (incl. `enrichPython`, `0` raw LaTeX, `0` duplicate responsive SVGs, `0` captions outside `.fig-drop`, readable SVG fonts, `>= 4.5:1` dark contrast, `SPEAKER-SYNC-1`). Never claim done until all tutorials pass and `390/718/820` phone shots confirm.
12. **Structure first (`stages/01`, `DIAG-26`):** Primaries first-hand; source-sheet claims; inventory structure pre-drawing; first figure = actual structure; parts drawn/plotted/cut. Acknowledgement ≠ adoption (rule + file + rendered proof).
13. **Reader judgment first:** Gates are a floor. Judge full screens folded (`390`)/unfolded (`718`/`820`), both themes. Blank/crowded/cut/overlapping fails on sight. Fix root causes everywhere.
