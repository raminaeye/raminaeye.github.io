# Stage 03: Upgrade a Legacy Tutorial Page

- **Read first:** `contracts/page-contract.md`, `components/inline-formatting.md`
- **Input:** Existing `<slug>.html` on a work branch.
- **Output:** Upgraded `<slug>.html` passing `audit_page.py` with 0 errors.

## Steps
1. Preview all mechanical fixes (blue `<strong>`, Gen-4 `.eq-drop`, `<p class="eq-what">`, un-ID'd `<figure>`, duplicate term keys, unlabeled SVG part IDs):
   ```bash
   python3 skills/tutorial-studio/tools/autofix_page.py <slug>
   ```
2. Apply them in one shot:
   ```bash
   python3 skills/tutorial-studio/tools/autofix_page.py <slug> --apply
   ```
3. Only fix what `audit_page.py` still flags (typically adding `\htmlData{k=...}` if a card had 0 keys, or adding `demoEl.wtStep(ordinal)` from `components/interactive-tool.html`).
4. Re-run `python3 skills/tutorial-studio/tools/audit_page.py <slug>` until it exits 0.

## Done when
- `audit_page.py <slug>` exits 0.

## Stop and ask the user if
- Upgrading requires rewriting prose on a page that already has live audio.
