# Resolved Decisions (`DECISIONS.md`)

Every past contradiction between skills and live code is settled once here. Do not re-litigate these during a task.

| ID | Topic | Decision |
|---|---|---|
| **D1** | Equation, figure, interactive-figure & code dropdowns + marker target | **Required for all four.** Notes under equations sit in `.eq-drop`; notes under figures/interactive figures sit in `.fig-drop`; notes under code (`ol.cs-notes`) sit in `.code-drop` (minimized at rest, auto-opened by narration). **The marker ALWAYS follows each part of the equation, figure/tool, or code band (`.wt-code-band`), NEVER the dropdown text below it.** |
| **D2** | Reader-opened `.eq-drop` during audio | **Reader's choice wins** until the narration leaves that dropdown. Enforced in `walkthrough-player.js` (`data-wt-reader`). |
| **D3** | Audio delivery | **One MP3 per page** hosted on Cloudflare R2 (`WALKTHROUGHS` in `walkthrough-player.js`). |
| **D4** | Interactive tools during audio | **Narration drives `wtStep(ordinal)`** via `[[step:N]]` tags, plus a `tryIt` pause at the end. Player never clicks Play for a tool. |
| **D5** | Page edited after audio built | **Hide walkthrough** until fingerprint/sidecar are updated (live `validateStale` behavior). |
| **D6** | Legacy `mtd-fig` / single-SVG figures | **Allowed** on existing pages (gold page `rl-policy-gradients.html` uses them). New figures follow `components/figure-svg.html`. |
| **D7** | Transcript field naming | **`snake_case`** (`paragraph_id`, `section_index`, `speaker: "narrator" | "questioner"`). Compiler maps `"questioner"` → `"student"` in sidecar. |
| **D8** | `"Does that make sense? / Yeah"` check-ins | **Banned (`LY-2`).** Every Lily turn must be a real conceptual question with an `about` target. |
