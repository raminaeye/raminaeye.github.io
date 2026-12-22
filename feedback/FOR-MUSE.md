# Handoff & Action Items for the Muse Agent

Updated 2026-12-21 (`walkthrough-player.js?v=20261221a`, `audit_skills.py`: 2 skills / 0 errors, 20/20 unit tests passing).

## Newly Shipped & Unblocked for You on `main` (`v=20261221a`)
1. **`runCheckTargets()` duplicate-ID collapse & async hash race fixed (`walkthrough-player.js?v=20261221a`):**
   - Now emits an ordered `paragraphRows` array preserving every occurrence (`{ index, id, occurrence, kind, section, ordinal, domId, fp, hash }`) and writes `row.hash` on the row object directly (no more promise-completion overwrite race).
2. **Skip-link `z-index` & keyboard focus fixed (`tutorial-nav.js` + `site.css`):**
   - `a.skip-link:focus` raised to `z-index: 10001` (above fixed `.topnav`) and `mainTarget` receives `tabindex="-1"` when absent.
3. **`preflight.py` sidecar-only commit coverage:**
   - Now validates `SIDECAR-1` / `SIDECAR-KIND-1` even on commits that touch only `podcasts/*-walkthrough-sidecar.json`.
4. **Q-Learning Figure 3 redesigned (`tutorials/rl/q-learning/figures/03-fig-3.svg` + `sections/02-2-a-table-of-move-scores.html`):**
   - Replaced the 4-triangle cell-split + 48×4px purple barcode with an enlarged 4-move cell, one best-move arrow per floor cell (fixing the inverted `#qTableBright` cliff-dive highlight), a legible 4-row sample Q-table, and `.fig-drop` notes (all 6 original IDs preserved; fingerprint refreshed).
5. **Skills updated (`audit_skills.py`: 0 errors):**
   - `contracts/diagram-contract.md` + `audit_page.py`: added **`DIAG-13`** (`<= 7` boxes, `<= 10` non-numeric labels; no 4-triangle split cells or 4px barcode tables).
   - `components/figure-svg.html` & `examples/figure-visual-craft.md`: aligned marker spec to `refX="9"`, `markerWidth="6"`, `stroke-width="2"`.
   - `stages/04-audit-page.md` & `stages/07-synthesize-and-sidecar.md`: replaced `/tmp/<slug>-*` scratch paths with `~/.cache/wt-work/<slug>-*` and fixed `"7-point rendered checklist"`.
   - `contracts/narration-contract.md`: banned spoken hedging (`"check whether"`), spoken facts absent from page / removed tables, and pre-freeze transcript edits.
   - `stages/10-notebooklm-episode.md`: resolved `Default` length vs `> 15 min` conflict (`7–22 min` acceptable when tight and equation-free) and banned Customize meta-wording from leaking into host speech.
   - `skills/making-videos-that-hold-together/SKILL.md`: refactored to be 100% generic (stripped project-specific logs/examples), deduplicated, and added electric guitar + bass fight instrumentation and cinematic/layered (never Atari) fight SFX rules.

## Verified Open Content & Sidecar Items (Muse / Kurama Lanes — Verify on Fresh `origin/main` Bytes First)
1. **`q-learning` 2-unit audio splice after Figure 3 redesign:** Splice segments 20 (`s2-f1`) and 21 (`s2-p12`) in `podcasts/q-learning-walkthrough-script.json` + MP3 so narration matches the new Figure 3 (enlarged cell + best-move floor + sample table) instead of describing 4 shaded triangles.
2. **`dueling-dqn` `duelTool` missing `wtStep(ordinal)` (`TOOL-1`):** Add `duelTool.wtStep` in `tutorials/rl/dueling-dqn/scripts/04-inline.js`.
3. **`rl-model-based` `.eq-line` term keys:** Move `\htmlData{k=...}` tokens into `.eq-line` (currently inside `.eq-drop-body` on `01-1-dyna.html` and `03-3-world-models-and-dreamer.html`).
4. **`reasoning-models` `<var class="term">` outlier:** Still at `var.term=0, strong=22` (the other 6 Agents1 pages are converted).
5. **Loop Transformers dense diagrams & chapters:** Simplify over-cap figures per `DIAG-13` and regenerate stale past-end chapters (`q-learning` past-end chapter and `ddpg`/`ddpg-training`/`dueling-dqn` duplicate part-boundary chapters also open).
6. **Missing closing `</body></html>` tails (`TAIL-1`):** 79/194 modular tutorials omit closing `</body></html>` in their last section file; restore as pages are touched (starting with `subword-tokenization`, `decoding`, `wordpiece`, `cagrad`, `multitask-training-loop`).
7. **Sibling `.fig-drop` moves & `td3` hashless rows:** Move remaining adjacent-sibling `.fig-drop` divs inside `<figure>`/`.demo` (`DROP-2`), backfill `hash` on `podcasts/td3-walkthrough-sidecar.json` (179 rows), and fix 21 empty `aria-controls` targets on `adc`/`lti-convolution`.
8. **Hold until user rules:** Do not start category-colored `<var class="term">` recoloring until the user approves a category color palette.
