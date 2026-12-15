# Agent Instructions (`raminaeye.github.io`)

## 1. How to Read the Skills (Start Here)
There is **one** active skill for this repository:
- **[skills/tutorial-studio/SKILL.md](skills/tutorial-studio/SKILL.md)**

**How to use it:**
1. Read `skills/tutorial-studio/SKILL.md` first (under 400 words).
2. Use its **Routing Table** to open **only** the 1 stage card (`skills/tutorial-studio/stages/01..09`) and the contract(s) listed for your task.
3. Follow the numbered steps and run the Python tools in `skills/tutorial-studio/tools/`. **Done means the validator scripts exit 0.**

## 2. The 3 Commands That Do Most of the Work
Run from the repo root:

```bash
T=skills/tutorial-studio/tools

# 1. Scaffold a new tutorial (0 errors on line 1)
python3 $T/new_page.py <slug> --title "Tutorial Title"

# 2. Autofix formatting, dark <strong>, Gen-4 .eq-drop, duplicate term keys, and SVG part IDs
python3 $T/autofix_page.py <slug> --apply

# 3. Auto-tag markers, compile sidecar with word timestamps, and verify EVERY marker in headless Chrome
python3 $T/sync_markers.py <slug> --timings <words.json> --apply

# 4. Split giant HTML into small modular files (sections, SVGs, JS) and rebuild safely
python3 $T/split_page.py <slug>
python3 $T/build_page.py <slug> --verify
```

## 3. Non-Negotiable Quality Rules
- **Equations & figures:** Notes under every equation live in `.eq-drop`; notes under every figure/interactive figure live in `.fig-drop` (minimized at rest). **During audio, the marker ALWAYS follows the equation or figure/tool, never the dropdown notes text below it.**
- **Diagrams:** Follow `skills/tutorial-studio/contracts/diagram-contract.md` (one insight per figure, ≥4.5:1 contrast, zero text overlap, grouped `<g id="...">` parts, idempotent `wtStep(ordinal)` on interactive tools).
- **Transcriptions:** Follow `skills/tutorial-studio/contracts/narration-contract.md` and `examples/spoken-math.md` (natural spoken math, zero figure→prose repetition, real conceptual Lily Q&A on equations and figures, never `"Does that make sense? / Yeah."`).

## 4. Multi-Agent Ownership & Feedback Loop
- **Content & Audio Agent:** Owns tutorial `*.html` pages, `podcasts/*-walkthrough-{script,sidecar}.json`, and audio/R2 uploads. Log all user comments and session feedback in **`feedback/FEEDBACK-REPORT.md`**. Do **not** edit `skills/` or `walkthrough-player.js` directly.
- **Skills & Tooling Agent:** Owns `skills/` and shared player/chrome files (`walkthrough-player.js`, `tutorial-nav.js`, `site.css`), and updates them from `feedback/FEEDBACK-REPORT.md`.
- **Git hygiene:** Always run `git pull --rebase origin main` before committing and pushing.
