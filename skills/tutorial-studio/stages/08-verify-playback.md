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
| **2. Marker movement & replay** | Verify continuous playback AND 3-pass seek/back replay motion in reading order across **prose (early/mid/late)**, **equation `term` & `mathematics`** (persists when play bar minimizes — `MK-13`), **figure** (SVG `<g id>` parts only), **interactive tool (`wtStep`)**, and **code bands** (`.wt-code-band` within `~2px`). |
| **3. Dropdowns & reader choice** | Tap every `.eq-drop`, `.fig-drop`, and `.code-drop` twice; confirm closed body height is `0px` by computed style + screenshot. Record reader-choice (`D2`) across **4 observations**: immediate toggled state, settled same-segment state, prose-boundary crossing (naming drop + landing segment), and reverse-seek state. |
| **4. Calm purple spotlight & mobile fit** | Verify steady light transparent purple `.wt-topic-box` + spinning `.wt-topic-marker` (`MK-12`: zero red/blue blink, `animation: none` on box) stays constant across question/answer turns and seconds later; confirm non-text shapes dim to `0.55` while SVG `<text>` stays `1.0` (`>= 4.5:1` contrast); confirm `scrollWidth <= clientWidth` at `360px`, `390px`, `718px`, `820px` and idle `Menu` pill never covers prose. |

3. **Loader cache-bust & `UNTESTED` honesty (`D14`):**
   - Whenever `walkthrough-player.js` or `podcast-player.js` changed (including new `WALKTHROUGHS` or `NOTEBOOKLM` entries), verify `tutorial-nav.js` bumped the corresponding `?v=...` query token so returning browsers and `wt-sw.js` fetch the new registry!
   - Keep **page pushed**, **walkthrough placed**, and **rendered marker proof** strictly separate; mark any unrun browser check `UNTESTED`.

## Done When

- `audit_all.py <slug>` exits `0`, `tutorial-nav.js` loader `?v=` matches current player bytes, and all 4 rendered gates pass at desktop and phone widths.
