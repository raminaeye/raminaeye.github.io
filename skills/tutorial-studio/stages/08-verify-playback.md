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
   - **Gate 1 — Play & audio load:** Require an explicit **completion signal** (an empty console can mean the player never ran). Walkthrough play bar is visible (`DECISIONS.md` D5), audio loads without error, report **registry vs placed vs visible** separately, report **manifest warnings count**, and confirm `.wt-bar-spacer` keeps **leaf content bottom <= bar top at max scroll** (measure rendered position, not CSS padding, including taller load-failed state).
   - **Gate 2 — Marker movement:** Verify across **prose (early/mid/late)**, **equation `term` & `mathematics`**, **figure** (stays on visual/SVG parts, never caption or `.fig-drop-body`), and **code bands** (`.wt-code-band` aligned within ~2px in **1=blue, 2=orange, 3=green, 4=purple**).
   - **Gate 3 — Dropdown auto-open & reader choice:** Tap every `.eq-drop`, `.fig-drop`, and `.code-drop` twice and verify closed state by **screenshot + computed body height (`0px`)**, never class-closed alone. Report reader-choice proof (`D2`) as **4 separate observations**: recorded state, same-segment state, prose-boundary state (naming both current drop and landing segment identities), and reverse-seek state.
   - **Gate 4 — Term & SVG spotlight highlight:** Separate **tap spotlight** from **narration spotlight (`partAnchors`)**. Verify active `.eqt` yellow highlight and `.wt-svg-focus` / `.wt-part-active` glow by screenshot (not just CSS class count), confirm spotlight dims non-text shapes only with SVG `<text>` at full strength (`>= 4.5:1` composited contrast), **inspect every visible diagram in the screenshot for disconnected arrows or broken geometry (`DIAG-12`)**, verify Music `Mute`/`Unmute` control works beside the volume slider (in both top row and bottom sheet) and closes on minimize, check contrast in active/hover/focus/disabled states (not rest only), and confirm page/table/cell `scrollWidth <= clientWidth` at `360px` & `390px`.
   - **Live landing & `UNTESTED` honesty:** Follow `stages/04-audit-page.md` Census & Proof Discipline (3-leg fingerprint check, stop recount loops after stability). Verify live landings by content markers / site md5 on `https://raminaeye.github.io/<slug>.html`, never `git merge-base --is-ancestor`. Keep **page pushed**, **walkthrough ready**, and **marker movement verified** separate — R2 HTTP 200 + sidecar + registry do NOT prove markers move on a phone; if Chrome cannot verify markers in an environment, report `UNTESTED` plainly and never round up to verified.
3. If `walkthrough-player.js` changed, confirm `tutorial-nav.js` bumped `?v=...` so offline service workers (`wt-sw.js`) fetch the fresh player.

## Done when
- `audit_all.py <slug>` exits 0 and live rendered checks pass on desktop and phone width.

## Stop and ask the user if
- Marker checks report `UNTESTED` (no Chrome / offline KaTeX) and you cannot run live verification.
