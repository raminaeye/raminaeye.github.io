# Canonical Repository Skills (`skills/`)

This directory is the **single canonical home on GitHub `main`** for all **12 active skills**, verified mechanically by the 10-check master gate `python3 skills/tutorial-studio/tools/verify_site_all.py` (including `audit_skills.py` `SK-1..SK-12`, `audit_dark_mode.py`, `audit_catalog.py`, `audit_resume.py`, `gen_waveform.py`, `migrate_svg_dark.py`, `sync_manifest.py`, `audit_hygiene.py`, `audit_plan.py`, `audit_storyboard.py`, `audit_audio_stitch.py`, and all unit test suites).

## Skill Index by Pillar

### Pillar 1 — Website, Tutorials & Resume
1. **[`tutorial-studio/`](tutorial-studio/SKILL.md)** — Modular tutorials (`tutorials/<category>/<slug>/`), Distill-grade SVG diagrams (`DIAG-1..13`), two-voice audio walkthroughs (`Helio` + `Lily`), automatic markers, surgical audio stitching/splicing, and NotebookLM episodes *(consolidates legacy `local-tutorial-writing`, `local-tutorial-pipeline`, `local-audio-walkthrough`, and `local-notebooklm-episodes`)*.
2. **[`interactive-resume/`](interactive-resume/SKILL.md)** — Editorial dark/light resume design (`cv.html`), 6-step `Work Sans` + `IBM Plex Mono` scale, self-playing `10-14s` SVG plates, `100%`-annotated converging k-means plots (`Skills` & `Tutorials`), accessible `position: sticky` pinned-scene scroll, exact `3`-page `@media print`, and `tools/audit_resume.py` *(unifies and reconciles legacy `local-interactive-resume` + `local-resume-visual-design`)*.
3. **[`catalog-motion-design/`](catalog-motion-design/SKILL.md)** — Dual-mode `GALLERY | LIST` browsing for `tutorial.html` and `index.html#tutorials` with `?view=` URL sync, `k ~= 2.4` frame-rate-independent exponential damping, `< 80ms` release throw gate, `193`-item `<a href>` parity, and `tools/audit_catalog.py`.

### Pillar 2 — Video & Animation
4. **[`making-videos-that-hold-together/`](making-videos-that-hold-together/SKILL.md)** — Chained image-anchored multi-scene AI video generation, scale/room/prop/damage ledgers, choreography prompt vocabulary, refusal-wave `do-not-repeat` ledger, separate audio stems, musical quality & Scene Sound Map gates (`-16.01 LUFS`, `153`-event density, `~47 dB` cue-margin proofs), and copy-paste `ffmpeg`/`ffprobe` recipes *(unifies `making-videos-that-hold-together`, `local-anchored-chained-video-generation`, and generic vertical-montage rules)*.
5. **[`manga-animate/`](manga-animate/SKILL.md)** — Deterministic pixel pan/zoom camera tours and floating dust animation on high-res manga/illustration panels (`bin/manga_animate.py`).

### Pillar 3 — Multi-Agent Operations, Governance & Quality Gates
6. **[`github-hygiene/`](github-hygiene/SKILL.md)** — Serial single-slot `git pull --rebase` + push, unconditional `verify_site_all.py` pre-push gate, `tools/audit_hygiene.py` (forbidden-file & secret guard), `1280px` & `390px` post-reload verification, branch census, and dirty-worktree protection.
7. **[`daily-wrap-and-limits/`](daily-wrap-and-limits/SKILL.md)** — **`98%`** weekly token wrap trigger (do not wait for `100%`), `3:00-4:00 AM ET` hygiene wrap, `4:00 AM ET` full-speed resume, VM real-pressure (`load`/`CPU`/`PSI`/`swap`/`RSS`) + `1`-heavy-lane concurrency rules, and Memory/Storage/Cache report separation *(absorbs `local-parallel-load`)*.
8. **[`feedback-and-governance/`](feedback-and-governance/SKILL.md)** — Real planning validator (`tools/audit_plan.py` + `references/what-real-planning-means.md`, `PLAN-1..6`), structured `work` vs `collect only` feedback loop, single canonical GitHub skill ownership, `1`-by-`1` session transfer packets + routing probes, `10`-round plan / `3`-round build cold review, and `4`-step Irreversible Destructive-Action Guard.
9. **[`skill-authoring-and-testing/`](skill-authoring-and-testing/SKILL.md)** — ASD-STE100 small-LLM authoring rules, two-pass no-loss refactors, `VERIFIED`/`FAILED`/`UNTESTED` rendered verification traps, `7` cold-reviewer role cards, and `SK-1..SK-12` fleet gate *(unifies `local-authoring-skills`, `local-ste-writing`, and `local-testing-craft`)*.

### Pillar 4 — Standalone Domain Playbooks
10. **[`paper-deep-dive/`](paper-deep-dive/SKILL.md)** — Primary-paper deep-dive editions (`4-6` extracted paper figures, `1-3` teaching SVGs, Unicode notation gate, `D1-D9` fresh-render verification).
11. **[`dashboard-build-test/`](dashboard-build-test/SKILL.md)** — Live dashboard and data-feed construction, feed integrity rules, and rendered verification.
12. **[`keepa-price-verification/`](keepa-price-verification/SKILL.md)** — First-hand Keepa/Amazon price-history verification and deal-claim auditing.
