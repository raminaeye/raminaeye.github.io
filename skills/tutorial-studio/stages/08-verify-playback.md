# Stage 08: Verify Playback, Visual Polish, and Live Render

- **Read first:** `contracts/marker-contract.md`, `contracts/failure-modes.md`
- **Input:** Compiled modular page + sidecar + audio.
- **Output:** Verified rendered page (desktop + phone width + after reload) with 0 marker or visual regressions.

## Steps
1. Run the full automated gate:
   ```bash
   python3 skills/tutorial-studio/tools/audit_all.py <slug>
   ```
2. **Never trust static HTML alone — verify all 4 separate playback gates in a real browser (desktop 1280px and phone 390px / 360px, including after reload):**
   - **Gate 1 — Play & audio load:** Walkthrough play bar is visible (`DECISIONS.md` D5), audio loads without error, report **registry vs placed vs visible** separately, report **manifest warnings count**, and confirm `.wt-bar-spacer` keeps bottom content/references clear of `.wt-bar` at max scroll (including taller load-failed state).
   - **Gate 2 — Marker movement:** Verify across **prose (early/mid/late)**, **equation `term` & `mathematics`**, **figure** (stays on visual/SVG parts, never caption or `.fig-drop-body`), and **code bands** (`.wt-code-band` aligned within ~2px in **1=blue, 2=orange, 3=green, 4=purple**).
   - **Gate 3 — Dropdown auto-open & reader choice:** Tap every `.eq-drop`, `.fig-drop`, and `.code-drop` twice (rest hidden → open with visible non-empty body → closed), confirm narration auto-opens closed dropdowns, and confirm reader-chosen open/closed state (`data-wt-reader`) survives segment boundaries.
   - **Gate 4 — Term & SVG spotlight highlight:** Verify active `.eqt` yellow highlight and `.wt-svg-focus` / `.wt-part-active` glow by screenshot (not just CSS class count), confirm dimmed contrast `>= 4.5:1`, confirm Music picker is **volume slider only** (closes on minimize), and confirm page/table/cell `scrollWidth <= clientWidth` at `360px` & `390px`.
   - **Live landing & `UNTESTED` honesty:** verify live landings by content markers / site md5 on `https://raminaeye.github.io/<slug>.html`, never `git merge-base --is-ancestor`. Keep **page pushed**, **walkthrough ready**, and **marker movement verified** separate — R2 HTTP 200 + sidecar + registry do NOT prove markers move on a phone; if Chrome cannot verify markers in an environment, report `UNTESTED` plainly and never round up to verified.
3. If `walkthrough-player.js` changed, confirm `tutorial-nav.js` bumped `?v=...` so offline service workers (`wt-sw.js`) fetch the fresh player.

## Done when
- `audit_all.py <slug>` exits 0 and live rendered checks pass on desktop and phone width.

## Stop and ask the user if
- Marker checks report `UNTESTED` (no Chrome / offline KaTeX) and you cannot run live verification.
