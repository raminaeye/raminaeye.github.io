# Stage 03: Upgrade a Legacy Tutorial Page

- **Read first:** `DECISIONS.md`, `contracts/page-contract.md`, `contracts/diagram-contract.md`, `components/inline-formatting.md`, `components/eq-card.html`, `components/figure-svg.html`, `components/code-listing.html`, `components/interactive-tool.html`
- **Input:** Existing modular tutorial in `tutorials/<category>/<slug>/` on `main`.
- **Output:** Upgraded modular tutorial folder `tutorials/<category>/<slug>/` passing `audit_page.py` and `preflight.py` with `0` errors (and `0` stray root `<slug>.html` files left untracked).

## Steps
1. Locate the modular source folder at **`tutorials/<category>/<slug>/`** (`sections/`, `figures/`, `scripts/`, `page.css`). If root `<slug>.html` was edited directly since the last build, sync first:
   ```bash
   python3 skills/tutorial-studio/tools/split_page.py <slug> --sync
   ```
2. For mechanical fixes across the page (blue `<strong>`, Gen-4 `.eq-drop`, `<p class="eq-what">`, un-ID'd `<figure>`, duplicate term keys, unlabeled SVG part IDs), preview then apply, and re-sync modular files:
   ```bash
   python3 skills/tutorial-studio/tools/autofix_page.py <slug>
   python3 skills/tutorial-studio/tools/autofix_page.py <slug> --apply
   python3 skills/tutorial-studio/tools/split_page.py <slug> --sync
   ```
3. Make any targeted prose, diagram, or `wtStep(ordinal)` edits directly inside the small files in `tutorials/<category>/<slug>/`, then rebuild, refresh fingerprints, and verify in headless Chrome:
   ```bash
   python3 skills/tutorial-studio/tools/build_page.py <slug> --verify
   ```
4. Re-run `python3 skills/tutorial-studio/tools/audit_page.py <slug>` and `python3 skills/tutorial-studio/tools/preflight.py <slug>` until both exit `0`, then remove any temporary local root `<slug>.html` (`rm -f <slug>.html`) if git status shows it untracked.

## Done when
- `autofix_page.py <slug>` + `audit_page.py <slug>` + `preflight.py` exit 0.

## Stop and ask the user if
- Upgrading requires rewriting prose on a page that already has live audio.
