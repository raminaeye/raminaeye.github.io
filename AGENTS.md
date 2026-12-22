# Agent Instructions (`raminaeye.github.io`)

## 1. How to Read the Skills (Start Here)
There are **two** active skills for this repository:
- **[skills/tutorial-studio/SKILL.md](skills/tutorial-studio/SKILL.md)** for tutorials
- **[skills/making-videos-that-hold-together/SKILL.md](skills/making-videos-that-hold-together/SKILL.md)** for videos

**How to use them:**
1. **For tutorials:** Read `skills/tutorial-studio/SKILL.md` first (concise routing hub), use its Routing Table to open **only** the 1 stage card (`stages/01..10`) and contract(s) listed for your task, and run the tools in `skills/tutorial-studio/tools/`. **Done means the validator scripts exit 0 AND rendered checks pass.**
2. **For videos & animations:** Read `skills/making-videos-that-hold-together/SKILL.md` and follow every visual, audio-stem, and transition-sync gate before rendering final cuts.

## 2. Where Tutorial Source Files Live & The Core Commands
Every tutorial's editable source lives in **`tutorials/<category>/<slug>/`** (`page.css`, `sections/*.html`, `figures/*.svg`, `scripts/*.js`). Root tutorial `<slug>.html` files are **build outputs** compiled automatically by `.github/workflows/static.yml` (`build_page.py --all`) when deploying to GitHub Pages (and gitignored locally so the repo root stays clean).

**Always edit the small files inside `tutorials/<category>/<slug>/`**, then run `build_page.py <slug> --verify` locally to test and refresh fingerprints before pushing.

Run from the repo root:

```bash
T=skills/tutorial-studio/tools

# 1. Edit modular files in tutorials/<category>/<slug>/, then rebuild + refresh hash + verify in Chrome
python3 $T/build_page.py <slug> --verify

# 2. If root <slug>.html was edited directly, sync it back into tutorials/<category>/<slug>/ first
python3 $T/split_page.py <slug> --sync

# 3. Scaffold a new tutorial (0 errors on line 1)
python3 $T/new_page.py <slug> --title "Tutorial Title"

# 4. Autofix formatting, dark <strong>, Gen-4 .eq-drop, duplicate term keys, and SVG part IDs
python3 $T/autofix_page.py <slug> --apply

# 5. Auto-tag markers, compile sidecar with word timestamps, and verify EVERY marker in headless Chrome
python3 $T/sync_markers.py <slug> --timings <words.json> --apply
```

## 3. Non-Negotiable Quality Rules
- **Pedagogy, code & references:** Look inside the architecture (process-first, why it helps); cut experiment scores/counts/dates/bizarre trivia unless a number teaches a mechanism; split code by section into annotated runnable/`Sketch` pieces (`CODE-1..5`); follow `components/inline-formatting.md` consistently; zero filler list intros and never explain what arXiv is (`REF-1`).
- **Equations & figures:** Notes under every equation live in `.eq-drop`; notes under every figure/interactive figure live in `.fig-drop` (minimized at rest). **During audio, the marker ALWAYS follows the equation or figure/tool, never the dropdown notes text below it.**
- **Diagrams:** Follow `skills/tutorial-studio/contracts/diagram-contract.md` (one insight per figure, ≥4.5:1 contrast, zero text overlap, grouped `<g id="...">` parts, per-figure `<marker orient="auto-start-reverse">` arrowheads connecting exact source→target edges with zero hand-coded diagonal `<polygon>` triangles (`DIAG-12`), idempotent `wtStep(ordinal)` on interactive tools).
- **Transcriptions:** Follow `skills/tutorial-studio/contracts/narration-contract.md` and `examples/spoken-math.md` (natural spoken math, zero figure→prose repetition, real conceptual Lily Q&A on equations and figures, never `"Does that make sense? / Yeah."`).

## 4. Multi-Agent Ownership & Feedback Loop
- **Content & Audio Agent (Muse):** Owns tutorial source in `tutorials/<category>/<slug>/`, `podcasts/*-walkthrough-{script,sidecar}.json`, and audio/R2 uploads. Check **`feedback/FOR-MUSE.md`** for handoff items from the Skills agent, and log all user comments and session feedback in **`feedback/FEEDBACK-REPORT.md`**. Do **not** edit `skills/` or `walkthrough-player.js` directly (`refresh_fingerprint.py --apply` is the only sanctioned write to the player hash registry).
- **Skills & Tooling Agent:** Owns `skills/`, `AGENTS.md`, `.github/workflows/static.yml`, and shared player/chrome files (`walkthrough-player.js`, `tutorial-nav.js`, `site.css`). Turns every feedback item and observed mistake into a detector, autofix, test, and `contracts/failure-modes.md` row, runs `python3 skills/tutorial-studio/tools/audit_skills.py` before pushing skill edits, and prunes addressed items from `feedback/FEEDBACK-REPORT.md`.
- **Standing Session Rules:**
  - Read `skills/tutorial-studio/SKILL.md` and the routed stage/contract files carefully before editing.
  - Whenever the user asks a design or architecture question, **plan carefully** before editing.
  - Always run `python3 skills/tutorial-studio/tools/preflight.py` before committing.
  - Work directly on `main` (single-branch workflow). Always run `git pull --rebase origin main` before pushing one verified package at a time; never ask for push approval and never revert another agent's commits.
