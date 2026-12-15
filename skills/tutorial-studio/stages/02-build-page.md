# Stage 02: Build a New Tutorial Page

- **Read first:** `contracts/page-contract.md`, `components/inline-formatting.md`
- **Input:** Approved plan from Stage 01.
- **Output:** `<slug>.html` passing `audit_page.py` with 0 errors.

## Steps
1. Scaffold a 0-error starting page (already includes `site.css`, `site-math.js`, `tutorial-nav.js`, `tutorial-base.css`, Gen-4 `.eq-drop`, addressable SVG figure, and idempotent `wtStep(ordinal)` tool):
   ```bash
   python3 skills/tutorial-studio/tools/new_page.py <slug> --title "Your Title"
   ```
2. Fill in the sections in `ORD-1` order, duplicating the `.eq-card`, `<figure>`, and `.demo` blocks already in the file.
3. Run the one-command autofixer and auditor:
   ```bash
   python3 skills/tutorial-studio/tools/autofix_page.py <slug> --apply
   ```
4. Fix any remaining reported errors and re-run `audit_page.py <slug>` until it exits 0.

## Done when
- `audit_page.py <slug>` exits 0.

## Stop and ask the user if
- You need to install packages or download datasets/models.
