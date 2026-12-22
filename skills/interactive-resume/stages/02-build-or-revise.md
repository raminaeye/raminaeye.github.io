# Stage 02: Build or Revise `cv.html`

- **Read first:** `contracts/design-tokens.md`, `contracts/copy-and-structure.md`, `contracts/plates-and-motion.md`
- **Input:** Verified record files + approved visual direction.
- **Output:** Updated `cv.html` + before/after claim ledger passing `tools/audit_resume.py` and exact `3`-page PDF print check.

## Steps

1. **Build the before/after claim ledger against verified record files:**
   - Trace every role date, metric, system name, skill circle, publication, and patent count to a verified record file.
   - Apply record-verb priority (`contracts/copy-and-structure.md`), rotate opening verbs so no verb repeats inside a role, check `0` 7-word overlap between `Summary` and role prose, and write quantities as numerals.
2. **Apply Editorial tokens, closed-surface hooks, and progressive reveals:**
   - Keep `1` `<style>` block and `1` `@media print` block (`components/resume-tokens.css`).
   - Show real hooks at rest on every section (`Summary`, `Experience`, `Skills`, `Tutorials`, `Research`, `Patents`, `Education`) and use short action/count labels (`Show N details`) with `0` narrative preview teasers.
3. **Wire self-playing plates, converging k-means plots, and optional pinned scenes:**
   - Role plates: `10-14s` continuous loop, `0` internal controls, uppercase mechanism header, numbered stage badges, `<= 22`-word state caption, `>= 11.6px` rendered SVG font at `390px` (dedicated vertical phone SVG `<= 220px` tall for Architecture/Transformer plate).
   - Both k-means plots (`Skills` and `Tutorials`): wire `components/kmeans-converge.js` so **`100%` of circles in BOTH plots receive visible annotations during the `25-45s` convergence (`0` unannotated circles at settled state)** while clearing the 6-pair `0px` overlap gate at `1280px` and `390px`.
   - Pinned scenes (`components/pinned-scene.html`): native scroll + `position: sticky` + `transform`/`opacity` only, real numbers in raw HTML, `inert` toggled on offstage layers, instant skip/anchor jumps, and clean reduced-motion/JS-off/print unpinning.
4. **Run the automated validator and print pagination check:**
   ```bash
   python3 skills/interactive-resume/tools/audit_resume.py --html cv.html
   ```
   - Confirm `0` errors across static + headless Chrome gates, `24-96px` bottom gap, `>= 2` words on every multi-word final line, and `page_count == 3` on the generated print PDF.

## Done When

- `tools/audit_resume.py --html cv.html` exits `0`, claim ledger is complete, and Stage 03 cold review begins.
