# Resolved Decisions (`DECISIONS.md`)

Every past contradiction between skills and live code is settled once here. Do not re-litigate these during a task.

| ID | Topic | Decision |
|---|---|---|
| **D1** | Equation, figure, interactive-figure & code dropdowns + marker target | **Required for all four.** Notes under equations sit in `.eq-drop`; notes under figures/interactive figures sit in `.fig-drop`; notes under code (`ol.cs-notes`) sit in `.code-drop` (minimized at rest, auto-opened by narration). **The marker ALWAYS follows each part of the equation, figure/tool, or code band (`.wt-code-band`), NEVER the dropdown text below it.** |
| **D2** | Reader-opened/closed dropdowns during audio | **Reader's choice wins** across forward boundaries AND reverse seeks until the reader toggles that dropdown again (or closes the player). Enforced in `walkthrough-player.js` + `tutorial-nav.js` (`data-wt-reader`). |
| **D3** | Audio delivery | **One MP3 per page** hosted on Cloudflare R2 (`WALKTHROUGHS` in `walkthrough-player.js`). |
| **D4** | Interactive tools during audio | **Narration drives `wtStep(ordinal)`** via `[[step:N]]` tags, plus a `tryIt` pause at the end. Player never clicks Play for a tool. |
| **D5** | Page edited after audio built | **Never hide a walkthrough on fingerprint mismatch.** Player logs a warning and plays anyway. Refreshing `fingerprint` / `paragraphs` is a maintenance task for marker accuracy (`refresh_fingerprint.py` + `rebuild_paragraphs.py`), never a playback gate. |
| **D6** | Legacy `mtd-fig` / single-SVG figures | **Allowed** on existing pages (gold page `rl-policy-gradients.html` uses them). New figures follow `components/figure-svg.html`. |
| **D7** | Transcript field naming | **`snake_case`** (`paragraph_id`, `section_index`, `speaker: "narrator" | "questioner"`). Compiler maps `"questioner"` → `"student"` in sidecar. |
| **D8** | `"Does that make sense? / Yeah"` check-ins | **Banned (`LY-2`) across all speakers.** Every Lily turn must be a real conceptual question with an `about` target (`LY-1` error). |
| **D9** | Equation dropdown shape (`EQ-2`) | **One named `.eq-drop` per `.eq-line`** on multi-line/stepped cards (matching `rl-policy-gradients.html`); single-line cards use one bare triangle-only `▸` `.eq-drop` with `aria-label` (never a named text head on a single-line card, and never stacked bare triangles `EQ-6`). Resolve keep-or-cut of repeated equation lines before writing `.eq-drop` markup so 1 line = 1 drop always holds. |
| **D10** | Git push workflow | **Work directly on `main` and push verified packages directly** after `git pull --rebase origin main` (never ask for push approval; never revert another agent's commits). |
| **D11** | NotebookLM title & link | Exact bracketed title **`[Category][Number]Exact Tutorial Title`** on both notebook and Studio audio (from catalog + page `<title>`, never note brackets); top-of-page link reads **`Listen on NotebookLM`** with no redundant `"Opens in NotebookLM."` sub-line (`podcast-player.js`). |
| **D12** | SVG label floor & spotlight contrast | Author SVGs at `font-size >= 12` user units in `viewBox="0 0 640 H"` and verify legible, zero-overlap rendering at `390px` phone width. Spotlight dims non-text shapes only; keep SVG `<text>` at full strength (`>= 4.5:1` composited contrast). |
| **D13** | Heading scope & 3-surface sync | H2 section headings state mechanism claims (`Before you start` and `References` exempt); H3 subheadings stay short structural labels. Any H2 rename updates `<h2>`, tab chip, and `aria-label`/`title` in one pass (plus a spoken splice if audio exists). |
