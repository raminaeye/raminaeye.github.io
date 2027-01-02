# Stage 02: Build a New Tutorial Page

- **Read first:** `DECISIONS.md`, `contracts/page-contract.md`, `contracts/diagram-contract.md`, `contracts/failure-modes.md`, `components/inline-formatting.md`, `components/eq-card.html`, `components/figure-svg.html`, `components/code-listing.html`, `components/interactive-tool.html`
- **Input:** Approved plan from Stage 01.
- **Output:** Modular tutorial folder `tutorials/<category>/<slug>/` passing `audit_page.py` and `preflight.py` with 0 errors.

## Steps
1. Scaffold a 0-error starting page (already includes `site.css`, `site-math.js`, `tutorial-nav.js`, `tutorial-base.css`, Gen-4 `.eq-drop`, `DIAG-10` SVG figure, and idempotent `wtStep(ordinal)` tool):
   ```bash
   python3 skills/tutorial-studio/tools/new_page.py <slug> --title "Your Title"
   ```
2. Fill in the sections in `ORD-1` order, duplicating the `.eq-card`, `<figure>`, and `.demo` blocks already in the file.
3. Run the autofixer, modularize into `tutorials/<category>/<slug>/`, remove the temporary root `<slug>.html`, and run `preflight.py`:
   ```bash
   python3 skills/tutorial-studio/tools/autofix_page.py <slug> --apply
   python3 skills/tutorial-studio/tools/split_page.py <slug> --sync
   rm -f <slug>.html
   python3 skills/tutorial-studio/tools/preflight.py <slug>
   ```
4. Fix any remaining reported errors until `audit_page.py <slug> --strict-density` and `preflight.py <slug>` exit 0, then verify rendered screens (`audit_rendered_390.py <slug>` and `audit_reader_visual.py`) across `390px`, `718px`, `820px`, and `1280px` in dark and light themes after reload.

## Done when
- `audit_page.py <slug> --strict-density`, `preflight.py <slug>`, and rendered dark/light visual proof all pass with zero overflow, clipping, or broken structure (static exit `0` alone is never done).

## Stop and ask the user if
- You need to install packages or download datasets/models.
