# Stage 08: Verify Playback, Visual Polish, and Live Render

- **Read first:** `DECISIONS.md`, `contracts/marker-contract.md`, `contracts/failure-modes.md`
- **Input:** Compiled modular page + sidecar + R2 audio.
- **Output:** Verified rendered page (`1280px` desktop + `390px`/`360px` phone + post-reload) with `0` marker or visual regressions.

## Steps

1. Run the full automated gate (setting `WT_CHROME` explicitly if Playwright Chromium is installed outside `$PATH`):
   ```bash
   python3 skills/tutorial-studio/tools/audit_all.py <slug>
   ```
2. Verify all **4 rendered playback gates** in a real browser at `1280px`, `390px`, and `360px` (fresh load and after reload):

| Gate | Required Rendered Proof |
|---|---|
| **1. Bar load & clearance** | Require an explicit completion signal (never an empty console). Confirm play bar is visible (`D5`), audio returns HTTP `200`, report **registry vs placed vs visible** and **manifest warnings count** separately, and verify `.wt-bar-spacer` keeps leaf content bottom `<=` bar top at max scroll. *(Note: shared player Music `Mute` vs volume-only chrome simplification is a held shared-player decision — record current shared state as-is without inventing page-local hides.)* |
| **2. Marker movement** | Verify marker motion in reading order across **prose (early/mid/late)**, **equation `term` & `mathematics`**, **figure** (stays on SVG `<g id>` parts, never caption or `.fig-drop-body`), **interactive tool (`wtStep`)**, and **code bands** (`.wt-code-band` within `~2px` in `1`=blue, `2`=orange, `3`=green, `4`=purple). |
| **3. Dropdowns & reader choice** | Tap every `.eq-drop`, `.fig-drop`, and `.code-drop` twice; confirm closed body height is `0px` by computed style + screenshot. Record reader-choice (`D2`) across **4 observations**: immediate toggled state, settled same-segment state, prose-boundary crossing (naming drop + landing segment), and reverse-seek state. |
| **4. Spotlight & mobile fit** | Verify `.eqt` yellow highlight and `.wt-part-active` SVG spotlight by screenshot (separating tap spotlight from `partAnchors` narration spotlight); confirm non-text shapes dim to `0.55` while SVG `<text>` stays `1.0` (`>= 4.5:1` contrast); inspect visible diagrams for `DIAG-12` arrow contact; confirm `scrollWidth <= clientWidth` at `360px` & `390px`. |

3. **Loader cache-bust & `UNTESTED` honesty (`D14`):**
   - Whenever `walkthrough-player.js` or `podcast-player.js` changed (including new `WALKTHROUGHS` or `NOTEBOOKLM` entries), verify `tutorial-nav.js` bumped the corresponding `?v=...` query token so returning browsers and `wt-sw.js` fetch the new registry!
   - Keep **page pushed**, **walkthrough placed**, and **rendered marker proof** strictly separate; mark any unrun browser check `UNTESTED`.

## Done When

- `audit_all.py <slug>` exits `0`, `tutorial-nav.js` loader `?v=` matches current player bytes, and all 4 rendered gates pass at desktop and phone widths.
