---
name: tutorial-studio
description: Build, autofix, audit, and narrate interactive tutorials with synchronized two-voice audio walkthroughs and automatic markers on raminaeye.github.io. Use for new tutorials, upgrading legacy pages, writing/auditing walkthrough transcripts, syncing markers and sidecars, and publishing.
---

# Tutorial Studio (`raminaeye.github.io`)

Single skill for tutorials, audio walkthroughs, and markers. **Run the scripts first—they do the formatting, equation dropdowns, figure IDs, marker tagging, and Chrome verification automatically.**

## The 3 Commands That Do 90% of the Work (run from repo root)

```bash
T=skills/tutorial-studio/tools

# 1. Start a new tutorial (0 errors on line 1)
python3 $T/new_page.py <slug> --title "My Title"

# 2. Autofix formatting, blue <strong>, Gen-4 .eq-drop, duplicate term keys, and SVG part IDs
python3 $T/autofix_page.py <slug> --apply

# 3. Auto-tag markers, compile sidecar with timestamps, and verify EVERY marker in Chrome
python3 $T/sync_markers.py <slug> [--timings <words.json>] --apply

# 4. Modular editing (split giant HTML into small section/SVG/JS files, then rebuild + verify)
python3 $T/split_page.py <slug>                  # Byte-exact split -> tutorials/<category>/<slug>/
python3 $T/build_page.py <slug> --verify         # Inline bundle -> <slug>.html + refresh hash + Chrome check
```

## Routing Table (Read ONLY the files listed for your task)

| If the task is… | Read exactly | Done when |
|---|---|---|
| Plan a new tutorial | `stages/01-intake-and-plan.md`, `contracts/page-contract.md` | Plan approved |
| Build a new tutorial page | `stages/02-build-page.md`, `contracts/page-contract.md`, `contracts/diagram-contract.md` | `audit_page.py` exits 0 |
| Upgrade or fix an existing page | `stages/03-upgrade-legacy-page.md`, `contracts/page-contract.md`, `contracts/diagram-contract.md` | `autofix_page.py` + `audit_page.py` exit 0 |
| Audit a page | `stages/04-audit-page.md`, `contracts/page-contract.md` | Report written (no edits) |
| Write or tag a walkthrough transcript | `stages/05-write-transcript.md`, `contracts/narration-contract.md`, `examples/` | `audit_transcript.py` + `check_markers.py --pre` exit 0 |
| Audit a transcript | `stages/06-audit-transcript.md`, `contracts/narration-contract.md` | Report written (no edits) |
| Sync markers & compile sidecar | `stages/07-synthesize-and-sidecar.md`, `ENV.md` | `sync_markers.py` exits 0 |
| Verify playback & visual polish | `stages/08-verify-playback.md`, `contracts/marker-contract.md` | `audit_all.py` exits 0 |
| Publish to GitHub Pages | `stages/09-publish.md`, `ENV.md` | User approved push + live verified |
| Anything else | **Stop and ask the user** | — |

## Global Stop Rules

1. **Never push to `main` or delete files without explicit user approval.** Work on a branch.
2. **Never install packages or download models/datasets without asking the user first.**
3. **Never ship if `sync_markers.py` or `check_markers.py --post` exits non-zero.** If a check cannot run, report `UNTESTED`.
4. **Never hand-type anchor timestamps or write per-slug `build-<slug>-sidecar.py` scripts.** Always use `sync_markers.py`.
5. **Never edit or read `archive/` during normal tasks.**
