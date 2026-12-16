# Stage 08: Verify Playback, Visual Polish, and Live Render

- **Read first:** `contracts/marker-contract.md`, `contracts/failure-modes.md`
- **Input:** Compiled modular page + sidecar + audio.
- **Output:** Verified rendered page (desktop + phone width + after reload) with 0 marker or visual regressions.

## Steps
1. Run the full automated gate:
   ```bash
   python3 skills/tutorial-studio/tools/audit_all.py <slug>
   ```
2. **Never trust static HTML alone — verify the live rendered DOM in headless Chrome (desktop 1280px and phone 390px, including after reload):**
   - **Equations:** `.eq-line` renders in clean KaTeX (`1.05rem`, `font-weight: 400`, never bold/huge), sits **outside** `<button>`, has **one** clean triangle-only (`▸`) dropdown per card (minimized at rest), and the marker stays on the equation/terms (never inside `.eq-drop-body`).
   - **Code blocks:** `.code-drop` notes start minimized; side numbers `1, 2, 3, 4` and highlight bands align within ~2px of the actual code lines (after `highlight.js` + fonts settle) in canonical colors (**1 = blue, 2 = orange, 3 = green, 4 = purple**).
   - **Figures & tools:** interactive tools show exercised states cleanly (no clipped controls or spoiled picks), cold seeks replay the latest numeric `toolStep`, and markers stay on the visual (never `.fig-drop-body`).
   - **Mobile & player chrome:** tapping Play/dropdowns/buttons never kills auto-scroll; Music picker has Mute/Unmute and closes when minimizing the bar.
3. If `walkthrough-player.js` changed, confirm `tutorial-nav.js` bumped `?v=...` so offline service workers (`wt-sw.js`) fetch the fresh player.

## Done when
- `audit_all.py <slug>` exits 0 and live rendered checks pass on desktop and phone width.
