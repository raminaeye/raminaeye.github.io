---
name: tutorial-studio
description: Build, upgrade, audit, and narrate interactive tutorials with synchronized two-voice audio walkthroughs and deterministic markers on raminaeye.github.io. Use for new tutorials, upgrading legacy pages, writing/auditing walkthrough transcripts, compiling/checking markers and sidecars, and publishing.
---

# Tutorial Studio (`raminaeye.github.io`)

Single skill for tutorials, audio walkthroughs, and markers. **Code does the mechanical work; you follow one stage card and fix every error the scripts report.**

## Routing Table (Read ONLY the files listed for your task)

| If the task is… | Read exactly | Done when |
|---|---|---|
| Plan a new tutorial | `stages/01-intake-and-plan.md`, `contracts/page-contract.md` | Plan approved |
| Build a new tutorial page | `stages/02-build-page.md`, `contracts/page-contract.md`, `components/` | `audit_page.py` exits 0 |
| Upgrade or fix an existing page | `stages/03-upgrade-legacy-page.md`, `contracts/page-contract.md` | `audit_page.py` exits 0 |
| Audit a page | `stages/04-audit-page.md`, `contracts/page-contract.md` | Report written (no edits) |
| Write or tag a walkthrough transcript | `stages/05-write-transcript.md`, `contracts/narration-contract.md`, `examples/` | `audit_transcript.py` and `check_markers.py --pre` exit 0 |
| Audit a transcript | `stages/06-audit-transcript.md`, `contracts/narration-contract.md` | Report written (no edits) |
| Compile sidecar & markers (post-audio) | `stages/07-synthesize-and-sidecar.md`, `ENV.md` | `build_sidecar.py` + `check_markers.py --post` exit 0 |
| Verify playback & visual polish | `stages/08-verify-playback.md`, `contracts/marker-contract.md` | `--post` exits 0 + visual checks pass |
| Publish to GitHub Pages | `stages/09-publish.md`, `ENV.md` | Ramin approved push + live verified |
| Anything else | **Stop and ask Ramin** | — |

## Global Stop Rules

1. **Never push to `main` or delete files without Ramin's explicit approval.** Work on a branch.
2. **Never install packages or download models/datasets without asking Ramin first.**
3. **Never ship a walkthrough if `check_markers.py --post` exits non-zero.** If a check cannot run, report `UNTESTED`—never round it up to pass.
4. **Never invent marker IDs or hand-type anchor timestamps.** Always dump `targets.json` via `wt_targets.py`, put `[[...]]` tags in the transcript, and compile with `build_sidecar.py`.
5. **Never edit `archive/`.** Historical incident logs and old skill snapshots live in `archive/` and are never read during normal tasks.

## Quick Command Reference (run from repo root)

```bash
T=skills/tutorial-studio/tools
python3 $T/audit_page.py <slug>                          # Check HTML, CSS, eq-drop, term keys, figures
python3 $T/wt_targets.py <slug> --out /tmp/targets.json  # Dump exact marker target menu from live player
python3 $T/check_markers.py --pre <slug>                 # Verify [[...]] tags BEFORE audio synthesis
python3 $T/build_sidecar.py <slug> --script <s> --targets /tmp/targets.json --out <out.json>
python3 $T/check_markers.py --post <slug>                # Verify every marker in headless Chrome
python3 $T/audit_all.py <slug>                           # Run all checks in one command
```
