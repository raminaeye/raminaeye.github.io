# Resolved Decisions (`DECISIONS.md`)

Every past contradiction between skills and live code is settled once here. Do not re-litigate these during a task.

| ID | Topic | Decision |
|---|---|---|
| **D1** | Equation, figure, interactive-figure & code dropdowns + marker target | **Required for all four.** Notes under equations sit in `.eq-drop`; notes under figures/interactive figures sit in `.fig-drop`; notes under code (`ol.cs-notes`) sit in `.code-drop` (minimized at rest, auto-opened by narration). **The marker ALWAYS follows each part of the equation, figure/tool, or code band (`.wt-code-band`), NEVER the dropdown text below it.** |
| **D2** | Reader-opened `.eq-drop` during audio | **Reader's choice wins** until the narration leaves that dropdown. Enforced in `walkthrough-player.js` (`data-wt-reader`). |
| **D3** | Audio delivery | **One MP3 per page** hosted on Cloudflare R2 (`WALKTHROUGHS` in `walkthrough-player.js`). |
| **D4** | Interactive tools during audio | **Narration drives `wtStep(ordinal)`** via `[[step:N]]` tags, plus a `tryIt` pause at the end. Player never clicks Play for a tool. |
| **D5** | Page edited after audio built | **Never hide a walkthrough on fingerprint mismatch.** Player logs a warning and plays anyway. Refreshing `fingerprint` / `paragraphs` is a maintenance task for marker accuracy (`refresh_fingerprint.py` + `rebuild_paragraphs.py`), never a playback gate. |
| **D6** | Legacy `mtd-fig` / single-SVG figures | **Allowed** on existing pages (gold page `rl-policy-gradients.html` uses them). New figures follow `components/figure-svg.html`. |
| **D7** | Transcript field naming | **`snake_case`** (`paragraph_id`, `section_index`, `speaker: "narrator" | "questioner"`). Compiler maps `"questioner"` → `"student"` in sidecar. |
| **D8** | `"Does that make sense? / Yeah"` check-ins | **Banned (`LY-2`) across all speakers.** Every Lily turn must be a real conceptual question with an `about` target (`LY-1` error). |
| **D9** | Equation dropdown shape (`EQ-2`) | **One named `.eq-drop` per `.eq-line`** on multi-line cards (matching `rl-policy-gradients.html`); single-line cards use one triangle-only `▸` `.eq-drop`. Never stack multiple bare unlabeled triangles under one card (`EQ-6`). |
| **D10** | Git push workflow | **Work directly on `main` and push verified packages directly** after `git pull --rebase origin main` (never ask for push approval; never revert another agent's commits). |
| **D11** | NotebookLM title & link | Exact bracketed title **`[Category][Number]Exact Tutorial Title`** on both notebook and Studio audio (from catalog + page `<title>`, never note brackets); top-of-page link reads **`Listen on NotebookLM`** with no redundant `"Opens in NotebookLM."` sub-line (`podcast-player.js`). |
