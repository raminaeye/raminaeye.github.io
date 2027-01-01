# Canonical Repository Skills (`skills/`)

This directory is the **single canonical home on GitHub `main`** for all **13 active skills**, verified mechanically by the **12-check** master gate `python3 skills/tutorial-studio/tools/verify_site_all.py` (including `audit_skills.py` `SK-1..SK-13`, `skill_guard.py selfcheck`, `audit_dark_mode.py`, `audit_catalog.py`, `audit_resume.py`, `gen_waveform.py`, `migrate_svg_dark.py`, `sync_manifest.py`, `sync_sidecar_speakers.py`, `audit_hygiene.py`, and every skill's unit test suite).

## Quick Start for Every Agent (Run This First)

Every skill has a machine-readable `steps.json` (short imperative steps `<= 20` words, short `NEVER` rules, and real Python gate commands) enforced by one shared runner:

```bash
python3 skills/skill-authoring-and-testing/tools/skill_guard.py list
python3 skills/skill-authoring-and-testing/tools/skill_guard.py start <skill>
python3 skills/skill-authoring-and-testing/tools/skill_guard.py ack <skill> <token>
python3 skills/skill-authoring-and-testing/tools/skill_guard.py gate <skill> [--set key=value] [--all]
python3 skills/skill-authoring-and-testing/tools/skill_guard.py status
```

1. Run `start <skill>` to print the `READ FIRST` list, `MUST FOLLOW` rules cheatsheet, `NEVER` rules, numbered steps, and `ACK TOKEN`.
2. Run `ack <skill> <token>` before editing anything (`preflight.py` and `gate` both exit non-zero via `SKILL-GUARD-1` if you skip `start`/`ack` or if the skill changed).
3. For tutorials, run `python3 skills/tutorial-studio/tools/doctor.py <slug>` (or `--find-work`) to get exact plain-English fixes; never push no-op browser-default CSS churn (`CSS-NOOP-1`).
4. To sync any local VM skill folder 1:1 with backup: `python3 skills/skill-authoring-and-testing/tools/sync_local_skills.py --dest <dir> --apply`.
5. Run `gate <skill>` before claiming done; every failing check prints the exact `FIX:` action.

## Zero-Improvisation Template -> Fill -> Gate Table (For Weak LLMs)

Never guess JSON schemas or audit checklists from prose. Emit the tool's `--template` / `--skeleton` first, fill every slot honestly, and pass the strict gate:

| Task | Emit Skeleton / Template First | Required Gate Before Delivering |
|---|---|---|
| **Any non-trivial plan** | `audit_plan.py --template` | `audit_plan.py plan.json` |
| **Image / Book / Comic art** | `audit_art_deliverable.py --template <face_sheet\|model_sheet\|spread\|comic_strip>` | `audit_art_deliverable.py report.json` |
| **AI Video storyboard & audio** | `audit_storyboard.py --template` (or `--revision-template`) + `audit_audio_stitch.py --template` | `audit_storyboard.py sb.json --max-cast 2 --strict` + `audit_audio_stitch.py --plan a.json --strict` |
| **Walkthrough transcript** | `audit_transcript.py <slug> --skeleton` | `audit_transcript.py <slug>` + `check_markers.py --pre <slug>` |
| **NotebookLM episode** | `audit_notebooklm.py --template` | `audit_notebooklm.py proof.json --repo .` |
| **Tutorial page edit** | `doctor.py <slug>` (or `--find-work`) | `build_page.py <slug> --verify` + `preflight.py` + `audit_rendered_390.py <slug>` |

## Skill Index by Pillar

### Pillar 1 - Website, Tutorials & Resume
1. **[`tutorial-studio/`](tutorial-studio/SKILL.md)** (`steps.json`, 46 Python tools, `tests/test_studio_gates.py`) - Modular tutorials (`tutorials/<category>/<slug>/`, `208` tutorials), Distill-grade SVG diagrams (`DIAG-1..25`), two-voice audio walkthroughs (`Helio` + `Lily`), automatic markers (`MK-1..14`), surgical audio stitching/splicing, and NotebookLM episodes.
2. **[`interactive-resume/`](interactive-resume/SKILL.md)** (`steps.json`, `tools/audit_resume.py`, `tools/gen_waveform.py`, `tools/encrypt_resume.py`) - Editorial dark/light resume design (`cv.html`), 6-step `Work Sans` + `IBM Plex Mono` scale, self-playing `10-14s` SVG plates, `100%`-annotated `30s` converging interactive 3D k-means plots (`Skills` & `Tutorials`), accessible `position: sticky` scroll, and exact `3`-page `@media print`.
3. **[`catalog-motion-design/`](catalog-motion-design/SKILL.md)** (`steps.json`, `tools/audit_catalog.py`) - Dual-mode `GALLERY | LIST` browsing for `tutorial.html` with `?view=` URL sync, `k ~= 2.4` exponential damping, `< 80ms` release throw gate, `100%` `<a href>` catalog parity, and dark-default click guards.

### Pillar 2 - Video & Animation
4. **[`making-videos-that-hold-together/`](making-videos-that-hold-together/SKILL.md)** (`steps.json`, `tools/audit_storyboard.py`, `tools/audit_audio_stitch.py`, `tests/test_video_tools.py`) - Chained image-anchored multi-scene AI video generation, scale/room/prop/damage ledgers, surgical revision locks (`SB-12`), separate audio stems, anti-noise Foley & Scene Sound Map gates (`AUD-1..9`), and copy-paste `ffmpeg`/`ffprobe` recipes.
5. **[`manga-animate/`](manga-animate/SKILL.md)** (`steps.json`, `bin/manga_animate.py`, `tools/audit_manga_clip.py`, `tests/test_manga_clip.py`) - Deterministic pixel pan/zoom camera tours and floating background dust animation on high-res manga/illustration panels (`MANGA-1..4`).
6. **[`friends-seek-and-find-book/`](friends-seek-and-find-book/SKILL.md)** (`steps.json`, `tools/audit_art_deliverable.py`, `tests/test_art_deliverable.py`, 9 references) - Hand-drawn cute cartoon character faces, `~5.5`-head locked model sheets, famous-scene landscape seek-and-find spreads, multi-panel Friends comics, and text-only GitHub sync (`ART-FACE`, `ART-MODEL`, `ART-SPREAD`, `ART-COMIC`).

### Pillar 3 - Multi-Agent Operations, Governance & Quality Gates
7. **[`github-hygiene/`](github-hygiene/SKILL.md)** (`steps.json`, `tools/audit_hygiene.py`) - Serial single-slot `git pull --rebase` + push, unconditional `verify_site_all.py` pre-push gate, forbidden-file & secret guard, `1280px` & `390px` post-reload verification, branch census, and dirty-worktree protection.
8. **[`daily-wrap-and-limits/`](daily-wrap-and-limits/SKILL.md)** (`steps.json`, `tools/check_wrap_and_load.py`, `tests/test_wrap_and_load.py`) - **`98%`** weekly token wrap trigger (`WRAP-1..4`), `3:00-4:00 AM ET` hygiene window, `4:00 AM ET` full-speed resume, VM real-pressure (`LOAD-1..7`) + `1`-heavy-lane concurrency rules, and Memory/Storage/Cache report separation.
9. **[`feedback-and-governance/`](feedback-and-governance/SKILL.md)** (`steps.json`, `tools/audit_plan.py`) - Real planning validator (`PLAN-1..6`), structured `work` vs `collect only` feedback loop, single canonical GitHub skill ownership, `1`-by-`1` session transfer packets + routing probes, `3`-review tutorial/audio bar (`10`-round cap for first-time architecture plans), and `4`-step Irreversible Destructive-Action Guard.
10. **[`skill-authoring-and-testing/`](skill-authoring-and-testing/SKILL.md)** (`steps.json`, `tools/skill_guard.py`, `tests/test_skill_guard.py`) - Shared weak-LLM skill runner (`skill_guard.py`), ASD-STE100 small-LLM authoring rules, two-pass no-loss refactors, `VERIFIED`/`FAILED`/`UNTESTED` rendered verification traps, `7` cold-reviewer role cards, and `SK-1..SK-13` fleet gate.

### Pillar 4 - Standalone Domain Playbooks
11. **[`paper-deep-dive/`](paper-deep-dive/SKILL.md)** (`steps.json`, `tools/audit_paper_edition.py`, `tests/test_paper_edition.py`, `scripts/run-standing-suites.sh`) - Primary-paper deep-dive editions (`4-6` extracted paper figures, `1-3` teaching SVGs, Unicode notation gate `PDD-1..6`, `D1-D9` fresh-render verification).
12. **[`dashboard-build-test/`](dashboard-build-test/SKILL.md)** (`steps.json`, `tools/audit_dashboard_report.py`, `tests/test_dashboard_report.py`) - Live dashboard and data-feed construction, feed integrity rules, 3-part Durable Fixes contract, and rendered verification (`DASH-1..4`).
13. **[`keepa-price-verification/`](keepa-price-verification/SKILL.md)** (`steps.json`, `tools/check_keepa_budget.py`, `tests/test_keepa_budget.py`) - First-hand Keepa/Amazon price-history verification, exact token budget math, UTC timestamp & `-1` sentinel filtering, separate price baselines, and API-key leak scanner (`KEEPA-1..4`).
