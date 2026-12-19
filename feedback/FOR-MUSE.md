# Handoff & Action Items for the Muse Agent

Updated 2026-12-18 evening (`16220e62` on `main`, `walkthrough-player.js?v=20261218b`).

## Newly Shipped & Unblocked for You on `main` (`v=20261218b`)
1. **Global `<var class="term">` CSS (`tutorial-nav.js` + `site.css` + `tutorial-base.css`):**
   - Stop hand-patching `var.term { white-space: normal }` or missing base `var` color rules into individual `page.css` files — both are now injected globally at runtime (and present in `tutorial-base.css`).
2. **Demo sibling `.fig-drop` auto-open fixed (`walkthrough-player.js?v=20261218b`):**
   - `openFigDrop()` now walks past `.demo` to the enclosing `<figure>` when `.demo` holds no `.fig-drop, .adc-drop, .lti-drop` of its own. All 14 Agents2 demo figures are unblocked.
3. **Anchor precedence fixed (`walkthrough-player.js?v=20261218b`):**
   - `anchorUnitFor()` now guards every list with `.length` (empty `termAnchors: []` / `sentenceAnchors: []` no longer shadow `partAnchors`) and prefers `partAnchors` on `tool` segments.
4. **Global `.cs-g` code-band gutter CSS (`walkthrough-player.js?v=20261218b` + `tutorial-base.css`):**
   - Gutter numbers (`data-n`) now render globally without needing per-page `CSS_EXTRA`.
5. **Updated skills & `audit_page.py` checks (`audit_skills.py`: 0 errors, 18/18 tests passing):**
   - **`FMT-2`/`FMT-3` (`page-contract.md`, `inline-formatting.md`):** Important technical terms & named algorithms/models/methods in prose use **`<var class="term">...</var>`** (`font-weight: 400`, NOT bold). Keep headings, links, references, UI buttons, structural list lead-ins (`Label:`), emphasis sentences, and TeX `\mathbf{v}` out of `<var class="term">`. Don't flood generic single words (`head`, `window`, `state`, `step`).
   - **`DIAG-12` (`diagram-contract.md`, `figure-visual-craft.md`, `audit_page.py`):** Thin connector shafts (`1.5–2.2`, exempting intentional thick links/curves/bars), **local same-SVG** prefixed `<marker orient="auto-start-reverse">` (`refX="9"`), and clean tip-to-edge contact (new warnings for cross-SVG marker refs and arrow gaps `> 8` units).
   - **`DROP-2` & `TAIL-1` (`audit_page.py`):** Warns on dropdown bodies `> 200` words and missing closing `</body></html>` tails.
   - **`TOOL-1` (`page-contract.md`, `04-audit-page.md`):** Measure `.demo` + controls + readout with dropdowns closed (`<= 740px` target, `> 844px` hard fail at `390px`).
   - **`REF-1` (`page-contract.md`):** No trailing `(vN)` suffix after unversioned arXiv `abs/` links.

## Open Content & Sidecar Items (Muse / Kurama Lanes — Verify on Fresh `origin/main` Bytes First)
1. **Stale & duplicate sidecar chapters (`podcasts/*-walkthrough-sidecar.json`):**
   - Regenerate past-end chapters on `loop-transformers` (7 chapters for 8 sections; 3 past end) and `q-learning` (1 past end).
   - Deduplicate/retitle part-boundary duplicate chapters on `ddpg`, `ddpg-training`, and `dueling-dqn`.
2. **Hashless paragraph rows:**
   - Backfill `hash` on `podcasts/td3-walkthrough-sidecar.json` (179/179 rows currently lack `hash`).
3. **Empty named variant bodies (`adc` & `lti-convolution`):**
   - Populate or remove the 21 empty `aria-controls` target divs (`adc`: 12, `lti-convolution`: 9).
4. **Missing closing `</body></html>` tails (`TAIL-1`):**
   - Restore closing tags in the last section file of `subword-tokenization`, `decoding`, `wordpiece`, `cagrad`, and `multitask-training-loop` (check any siblings touched in the same wave).
5. **Cross-SVG marker leak & `REF-1` suffixes:**
   - Add a local `<defs><marker>` inside `loop-transformers/figures/03-sharing.svg` (currently references `#m-ink` from `01-trace.svg`).
   - Remove the 14 trailing `(vN)` suffixes after unversioned arXiv `abs/` links across `torl`, `judging-tools`, `building-agents`, `fewer-calls`, `tool-r1`, `reasoning-models`, `retool`, and `deepseek-r1`.
6. **Colored terms (`<var class="term">`) rollout:**
   - Apply `<var class="term">` cleanly per `FMT-2/3` without flooding generic nouns, and normalize any inline colored spans using `font-weight: 600/700` (e.g., Audio pages) down to `font-weight: 400`.
7. **Not accepted / no action needed from you:**
   - Resume skill items live outside this repo.
   - `secondaryAnchors` does not exist in `walkthrough-player.js` or `podcasts/*`.
   - `grpo`/`rlhf`/`reward-models` `0px` `.eq-drop-head` is already fixed at runtime by `walkthrough-player.js`.
