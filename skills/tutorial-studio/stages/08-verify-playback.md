# Stage 08: Verify Playback, Visual Polish, and Live Render

- **Read first:** `contracts/marker-contract.md`, `contracts/failure-modes.md`
- **Input:** Compiled modular page + sidecar + audio.
- **Output:** Verified rendered page (desktop + phone width + after reload) with 0 marker or visual regressions.

## Steps
1. Run the full automated gate:
   ```bash
   python3 skills/tutorial-studio/tools/audit_all.py <slug>
   ```
2. **Never trust static HTML alone — verify the live rendered DOM in a real browser (desktop 1280px and phone 390px, including after reload):**
   - **Equations:** `.eq-line` renders in clean KaTeX (`1.05rem`, `font-weight: 400`, never bold/huge), sits **outside** `<button>`, uses one named `.eq-drop` per line on multi-line cards (matching `rl-policy-gradients`) or one `▸` `.eq-drop` on single-line cards (minimized at rest, visible `▸` triangle with `height > 0`), and the marker stays on the equation/terms (never inside `.eq-drop-body`).
   - **Code blocks:** `.code-drop` notes start minimized; side numbers `1, 2, 3, 4` and highlight bands align within ~2px of the actual code lines (after `highlight.js` + fonts settle) in canonical colors (**1 = blue, 2 = orange, 3 = green, 4 = purple**).
   - **Figures & tools:** interactive tools fit within one phone screen (`<= 740px` at `390px`), show exercised states cleanly (no clipped controls or spoiled picks), cold seeks replay the latest numeric `toolStep`, and markers stay on the visual (never `.fig-drop-body`).
   - **Mobile & player chrome:** tapping Play/dropdowns/buttons never kills auto-scroll; Music picker is **volume slider only** (no mute button) and closes when minimizing the bar; walkthrough play bar is visible and clickable even if a page was edited (`DECISIONS.md` D5: never hide on fingerprint mismatch).
   - **Live landing & `UNTESTED` honesty:** verify live landings by content markers / site md5 on `https://raminaeye.github.io/<slug>.html`, never `git merge-base --is-ancestor`. Keep **page pushed**, **walkthrough ready**, and **marker movement verified** separate — R2 HTTP 200 + sidecar + registry do NOT prove markers move on a phone; if Chrome cannot verify markers in an environment, report `UNTESTED` plainly and never round up to verified.
3. If `walkthrough-player.js` changed, confirm `tutorial-nav.js` bumped `?v=...` so offline service workers (`wt-sw.js`) fetch the fresh player.

## Done when
- `audit_all.py <slug>` exits 0 and live rendered checks pass on desktop and phone width.

## Stop and ask the user if
- Marker checks report `UNTESTED` (no Chrome / offline KaTeX) and you cannot run live verification.
