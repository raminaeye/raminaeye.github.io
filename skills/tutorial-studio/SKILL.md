---
name: tutorial-studio
description: Build, autofix, audit, and narrate interactive tutorials with synchronized two-voice audio walkthroughs and automatic markers on raminaeye.github.io. Use for new tutorials, upgrading legacy pages, writing/auditing walkthrough transcripts, syncing markers and sidecars, and publishing.
---

# Tutorial Studio (`raminaeye.github.io`)

Single skill for tutorials, audio walkthroughs, and markers. **Run the scripts first—they do the formatting, equation dropdowns, figure IDs, marker tagging, and Chrome verification automatically.**

## Where to Edit Tutorials (All Tutorials Are Modularized)

Every tutorial's editable source lives in **`tutorials/<category>/<slug>/`**:
- `sections/*.html` — small section files (edit prose, equations, callouts here)
- `figures/*.svg` — standalone SVGs (edit diagrams and part `id`s here)
- `scripts/*.js` — standalone interactive tool scripts (`wtStep(ordinal)`)
- `page.css` — page-specific CSS

**Always edit inside `tutorials/<category>/<slug>/`, then run `build_page.py <slug> --verify`** locally to compile `<slug>.html`, refresh `fingerprint` + `contentFingerprint`, and verify every marker in headless Chrome. Root tutorial `*.html` files are gitignored build artifacts compiled automatically by `.github/workflows/static.yml` on every push to `main`.

## Core Commands (run from repo root)

```bash
T=skills/tutorial-studio/tools

# 1. Pre-commit gate (run BEFORE every commit — checks changed tutorials, root HTMLs, readiness)
python3 $T/preflight.py

# 2. Rebuild root <slug>.html after editing tutorials/<category>/<slug>/ + refresh hash + Chrome check
python3 $T/build_page.py <slug> --verify

# 3. Sync root <slug>.html back into tutorials/<category>/<slug>/ if edited externally
python3 $T/split_page.py <slug> --sync

# 4. Start a new tutorial (0 errors on line 1)
python3 $T/new_page.py <slug> --title "My Title"

# 5. Autofix formatting, dark <strong>, MATH-1/STRAY-1/EQ-5/CSS-1, Gen-4 .eq-drop, term keys, and SVG part IDs
python3 $T/autofix_page.py <slug> --apply

# 6. Auto-tag markers, compile sidecar with word + punctuation timestamps, and verify EVERY marker in Chrome
python3 $T/sync_markers.py <slug> [--timings <words.json>] --apply

# 7. Part-based audio diff, deterministic stitching, and surgical MP3 splicing (edit only changed units)
python3 $T/stitch_audio.py diff|stitch|splice <slug> ...
```

## Routing Table (Read ONLY the files listed for your task)

| If the task is… | Read exactly | Done when |
|---|---|---|
| Plan a new tutorial | `stages/01-intake-and-plan.md`, `contracts/page-contract.md` | Plan approved |
| Build a new tutorial page | `stages/02-build-page.md`, `contracts/page-contract.md`, `contracts/diagram-contract.md`, `contracts/failure-modes.md` | `preflight.py` + `audit_page.py` exit 0 |
| Upgrade or fix an existing page | `stages/03-upgrade-legacy-page.md`, `contracts/page-contract.md`, `contracts/diagram-contract.md`, `contracts/failure-modes.md` | `autofix_page.py` + `preflight.py` exit 0 |
| Polish / redesign figures visually (audio-safe) | `examples/figure-visual-craft.md`, `contracts/diagram-contract.md` | 100% part IDs preserved + `audit_page.py` + `check_markers.py --post` exit 0 + rendered desktop/phone check |
| Audit a page | `stages/04-audit-page.md`, `contracts/page-contract.md` | Report written (no edits) |
| Write or tag a walkthrough transcript | `stages/05-write-transcript.md`, `contracts/narration-contract.md`, `examples/` | `audit_transcript.py` + `check_markers.py --pre` exit 0 |
| Audit a transcript | `stages/06-audit-transcript.md`, `contracts/narration-contract.md`, `contracts/marker-contract.md` | Report written (no edits) |
| Sync markers & compile sidecar | `stages/07-synthesize-and-sidecar.md`, `contracts/marker-contract.md`, `ENV.md` | `sync_markers.py` exits 0 |
| Verify playback & visual polish | `stages/08-verify-playback.md`, `contracts/marker-contract.md`, `contracts/failure-modes.md` | `audit_all.py` exits 0 + live desktop/phone/reload check |
| Publish to GitHub Pages | `stages/09-publish.md`, `ENV.md` | R2 200 verified + `git pull --rebase` + pushed to `main` + live verified |
| Generate NotebookLM episode | `stages/10-notebooklm-episode.md`, `ENV.md`, `contracts/narration-contract.md` | Episode verified, linked (`Listen on NotebookLM`), and backed up per Stage 10 |
| Anything else | **Stop and ask the user** | — |

## Global Stop Rules

1. **Always run `python3 skills/tutorial-studio/tools/preflight.py` before every commit.** Do not commit if it reports blocking errors.
2. **Work directly on `main` (single-branch workflow); always `git pull --rebase origin main` before pushing one package at a time.** Never revert another agent's commits.
3. **Never install packages or download models/datasets without asking the user first.**
4. **Never ship audio if `sync_markers.py` or `check_markers.py --post` exits non-zero, or before R2 returns HTTP 200.** For non-audio pages, report the `preflight.py` readiness status (`READY` / `NOT READY`).
5. **Never hand-type anchor timestamps, overwrite measured timings with estimates, or write per-slug `build-<slug>-sidecar.py` scripts.** Always use `sync_markers.py` + `stitch_audio.py` + `rebuild_paragraphs.py`.
6. **Never edit `walkthrough-player.js` by hand** (`refresh_fingerprint.py --apply` is the only sanctioned write to the `WALKTHROUGHS` hash registry).
