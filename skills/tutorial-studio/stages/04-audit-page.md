# Stage 04: Audit a Page (Read-Only)

- **Read first:** `contracts/page-contract.md`
- **Input:** `<slug>.html`
- **Output:** Structured defect report (make **no edits** during an audit).

## Steps
1. Record provenance at the top of your report: exact `git rev-parse --show-toplevel` and `git rev-parse --short HEAD`.
2. Run `python3 skills/tutorial-studio/tools/audit_page.py <slug>` and `python3 skills/tutorial-studio/tools/wt_targets.py <slug> --out /tmp/<slug>-targets.json` (if KaTeX fails to load, mark `UNTESTED`, never report 400 bogus anchor errors).
3. Render `<slug>.html` in a real browser at desktop (`1280px`) and phone (`390px`) widths; click every `.eq-drop`, `.fig-drop`, `.code-drop`, and interactive tool control.
4. Run the **6-point rendered checklist** (concrete pass/fail thresholds):
   1. **Mobile fit (`390px` / `360px`):** every interactive `.demo` fits in one phone screen (`height <= 740px`, fail `> 844px`), tables have zero cell overflow (`scrollWidth <= clientWidth`) and no mid-word breaks, and every custom slider is `>= 24px` tall with a visible focus ring and printed ends at rest.
   2. **Composited contrast (`>= 4.5:1`):** check resting, `:disabled`, `.dim`, ghost, `:hover`, settled states, `<canvas>` `fillText`/washes, section numbers, and nav links.
   3. **Prerequisites, setup & symbols at rest:** `<details class="prereq">` is `open` with visible plain takeaway text (never `title="..."`), acronyms (`GELU`, `tanh`, `ReLU`) and setup/seeds/conditions are stated at rest **before** the demo/card, and every equation symbol is named in plain words above any closed `.eq-drop`.
   4. **Real diagrams & single-say captions (`DIAG-9`, `FIG-DUP`):** removing text from any `<figure>` leaves real visual geometry (not text in boxes); zero label overlap at extremes; SVG text `>= 10px` rendered; caption + next paragraph say the figure setup **once** (not twice).
   5. **Truth against rendered visuals & Play pacing (`PLAY-1`):** every number, count, quadrant, and claim matches the rendered figure, demo extremes, and formula; text-bearing `Play` steps hold `>= 2000 ms` (quiet `aria-live` during Play, `aria-live="polite"` per readout on settled state).
   6. **Dropdowns & semantic code bands (`DROP-1`, `EQ-7`, `CODE-1..4`):** tap every `.eq-drop`, `.fig-drop`, `.code-drop` at phone width across **every step state** (including step 1 where no line lights) — every button is visibly labeled and opens real text; every executable code line (including Practice) is banded and matches notes 1/2/3.

## Done when
- Report cites exact repo path + HEAD SHA, rule ID (`EQ-*`, `FIG-*`, `FMT-*`, `ORD-*`, `CODE-*`, `TOOL-*`), exact line/element, and fix.
- Any check you could not run is marked `UNTESTED`.
- Deletion verification checks assert **old text is absent** (never "skip if new text is present").

## Stop and ask the user if
- You are unsure whether to fix findings now or only report them.
