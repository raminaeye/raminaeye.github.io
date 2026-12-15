# Stage 04: Audit a Page (Read-Only)

- **Read first:** `contracts/page-contract.md`
- **Input:** `<slug>.html`
- **Output:** Structured defect report (make **no edits** during an audit).

## Steps
1. Run `python3 skills/tutorial-studio/tools/audit_page.py <slug>`.
2. Run `python3 skills/tutorial-studio/tools/wt_targets.py <slug> --out /tmp/<slug>-targets.json` and check for missing `drops`, `duplicateTerms`, `zeroSize` figure parts, or `wtStep: false`.
3. Render `<slug>.html` in a real browser at desktop (`1280px`) and phone (`390px`) widths; exercise every `.eq-drop` and interactive tool control.
4. Check the 3 judgment questions:
   - Does the page follow `ORD-1` (no equation wall, visual before code/proof)?
   - Do all figures have zero label overlap and ≥4.5:1 contrast?
   - Can a reader tell what changed after clicking each tool control?

## Done when
- Every finding cites a rule ID (`EQ-*`, `FIG-*`, `FMT-*`, `ORD-*`, `TOOL-*`), exact line/element, and fix.
- Any check you could not run is marked `UNTESTED`.

## Stop and ask the user if
- You are unsure whether to fix findings now or only report them.
