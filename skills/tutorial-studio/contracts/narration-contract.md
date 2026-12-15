# Narration Contract (`narration-contract.md`)

Single source of truth for walkthrough transcripts and Lily (second narrator) Q&A. Checked by `tools/audit_transcript.py` and `tools/check_markers.py --pre`.

## Transcript Rules (`TR-*`)
- **TR-1:** Every unit is **≤ 200 words**. Split longer explanations before synthesis.
- **TR-2:** Zero em/en dashes, zero raw TeX (`\(`, `\frac`, `\sum`), zero structural labels (`What`, `How`, `Why`), zero raw code read aloud (explain code in plain words). Speak `"Intuition"`, `"Mathematics"`, `"Example"` as one-word boundaries.
- **TR-3:** No figure→prose double narration (< 70% content-word overlap). Figure units explain what each part draws and teaches; the following prose unit must not re-describe the same figure.
- **TR-4:** Zero verbatim duplicate units (e.g. copying `term` text into `The mathematics.`).
- **TR-5:** Use `snake_case` schema (`paragraph_id`, `section_index`, `speaker: "narrator" | "questioner"`, `spoken`, `kind`, `element`, `elementRef`, `about`).
- **TR-6:** Verbatim prose & section titles (include intro before Section 1; exclude "Before you start" and References). Speak inline variables consistently using the page's canonical name (`s` = state, `a` = action). Every sentence must have a finite main verb.
- **TR-7:** Open every figure with `"Let's take a look at figure N."` and walk its parts using `[[part:ID]]` tags.

## Second Narrator — Lily (`LY-*`)
- **LY-1:** Every Lily turn (`speaker: "questioner"`) **must** carry an `"about"` target (`"term:KEY"`, `"part:ID"`, `"card:ID"`, `"line:N"`, or `"sentence:N"`) so the red-ring marker shows what she is asking about.
- **LY-2:** Bare `"Does that make sense?"` → `"Yeah."` / `"Got it."` check-ins and literal echo paraphrases are **banned**.
- **LY-3:** Every Lily question must be a real conceptual *"why / what if / which part"* question on an equation or diagram, and Helio's next unit must directly answer **the exact question she asked** (never answer a different term).
- **LY-4:** Include Lily on **both** complex equations and complex diagrams—never leave an entire major section or all figures without her.
