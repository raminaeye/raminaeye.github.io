# Stage 04: Audit a Page (Read-Only)

- **Read first:** `contracts/page-contract.md`
- **Input:** `<slug>.html`
- **Output:** Structured defect report (make **no edits** during an audit).

## Steps
1. Record provenance at the top of your report: exact `git rev-parse --show-toplevel` and `git rev-parse --short HEAD`.
2. Run `python3 skills/tutorial-studio/tools/audit_page.py <slug>` and `python3 skills/tutorial-studio/tools/wt_targets.py <slug> --out /tmp/<slug>-targets.json` (if KaTeX fails to load, mark `UNTESTED`, never report 400 bogus anchor errors).
3. Render `<slug>.html` in a real browser at desktop (`1280px`) and phone (`390px`) widths; click every `.eq-drop`, `.fig-drop`, `.code-drop`, and interactive tool control.
4. Run the **6-point rendered checklist** (concrete pass/fail thresholds):
   1. **Mobile fit (`390px`):** every interactive `.demo` fits in one phone screen (`height <= 740px`, fail `> 844px`), and tables have zero horizontal clipping (`scrollWidth <= clientWidth`).
   2. **Contrast (`>= 4.5:1`):** check resting, `:disabled`, `.dim`, `.inactive`, section numbers, and nav links.
   3. **Prerequisites & symbols at rest:** `<details class="prereq">` is `open` with plain takeaways, and every equation symbol is named in plain words above any closed `.eq-drop`.
   4. **Real diagrams (`DIAG-9`):** removing text from any `<figure>` leaves real visual geometry (not text in boxes); zero label overlap; SVG text `>= 10px` rendered.
   5. **Truth against rendered visuals:** every number, count, quadrant, and claim in prose/captions matches the rendered figure, demo, and formula; dataset setup/seed/hyperparameters stated at rest.
   6. **Semantic code bands (`CODE-1..4`):** every executable line (including Practice blocks) is banded and note 1/2/3 matches the highlighted lines.

## Done when
- Report cites exact repo path + HEAD SHA, rule ID (`EQ-*`, `FIG-*`, `FMT-*`, `ORD-*`, `CODE-*`, `TOOL-*`), exact line/element, and fix.
- Any check you could not run is marked `UNTESTED`.
- Deletion verification checks assert **old text is absent** (never "skip if new text is present").

## Stop and ask the user if
- You are unsure whether to fix findings now or only report them.
