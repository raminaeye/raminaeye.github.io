# Stage 02: Build a New Tutorial Page

- **Read first:** `contracts/page-contract.md`, `components/eq-card.html`, `components/figure-svg.html`, `components/interactive-tool.html`, `components/inline-formatting.md`
- **Input:** Approved plan from Stage 01.
- **Output:** `<slug>.html` passing `audit_page.py` and `wt_targets.py`.

## Steps
1. Copy the page chrome (`<p class="crumb">` + `<script src="tutorial-nav.js"></script>`, `site.css`, `site-math.js`) from `rl-policy-gradients.html`.
2. Include `components/tutorial-base.css` styles so `var`, `var.num`, dark `strong`, and `.eq-drop` match the standard.
3. Build every equation card by copying `components/eq-card.html` (Gen-4 `.eq-drop` + unique namespaced `\htmlData{k=...}`).
4. Build every SVG figure by copying `components/figure-svg.html` with unique `id`s on every part narration will reference.
5. Build every interactive tool by copying `components/interactive-tool.html` with idempotent `demoEl.wtStep(ordinal)`.
6. Run:
   ```bash
   python3 skills/tutorial-studio/tools/audit_page.py <slug>
   python3 skills/tutorial-studio/tools/wt_targets.py <slug> --out /tmp/<slug>-targets.json
   ```
7. Fix every reported error and re-run until `audit_page.py` exits 0.

## Done when
- `audit_page.py <slug>` exits 0.
- `wt_targets.py <slug>` lists every card, figure part, and `wtStep: true` tool.

## Stop and ask Ramin if
- You need to install packages or download datasets/models.
