# Narration Contract (`narration-contract.md`)

Single source of truth for high-quality walkthrough transcripts and Lily (second narrator) Q&A. Checked by `tools/audit_transcript.py` and `tools/check_markers.py --pre`.

## Transcript Quality & Structure (`TR-*`)
- **TR-1:** Every unit is **≤ 200 words**. Split longer explanations before synthesis.
- **TR-2:** Zero em/en dashes, zero raw TeX (`\(`, `\frac`, `\sum`), zero structural labels (`What`, `How`, `Why`), zero production jargon (`"corrected to"`, `"setup unit"`, `"code listing"`, `"code snippet"`, `"equation card"` — `TR-JARGON`), zero raw code read aloud (explain code in plain words). Speak `"Intuition"`, `"Mathematics"`, `"Example"` as one-word boundaries.
- **TR-PERS:** Zero possessive or external course/repo references (`"my repo"`, `"my GitHub"`, `"my banana collector"`, `"Udacity"`, `"Salesforce BLIP repository"`). Teach concepts only.
- **TR-REF:** Every spoken `"Figure N"`, `"Table N"`, or factual claim must match an actual element/fact on the current page (never narrate removed tables or state facts absent from the page, and never use spoken hedging like `"check whether"`). Lock/freeze transcript edits only after the page is final.
- **TR-3:** **Zero figure→prose double narration** (< 70% content-word overlap). The figure unit walks the visual (`[[part:ID]]`) and teaches what each part means; the following prose unit must advance to the next idea instead of re-describing the same bars, curves, or arrows.
- **TR-4:** Zero verbatim duplicate units (never copy `term` text into `The mathematics.`).
- **TR-5:** Use `snake_case` schema (`paragraph_id`, `section_index`, `speaker: "narrator" | "questioner"`, `spoken`, `kind`, `element`, `elementRef` dict — never string `element_ref` — and `about`). See the copy-paste unit example in `stages/05-write-transcript.md`.
- **TR-6:** Verbatim prose & section titles (include intro before Section 1; exclude "Before you start" and References). Every sentence must have a finite main verb.
- **TR-7:** Open every figure with `"Let's take a look at figure N."` and walk its parts using `[[part:ID]]` tags.
- **TR-8 (Natural spoken math & identifiers — no subscript soup):** Translate dense symbol chains into plain teacher speech (see `examples/spoken-math.md`). Say *"the new policy's chance for that move divided by the old policy's chance"* instead of *"pi sub theta of a sub t given s sub t divided by pi sub theta old of a sub t given s sub t"*. Keep one canonical spoken name per symbol across the entire tutorial (`s` = state, `a` = action), **re-name every symbol in plain words inside every equation unit** (definitions do not carry across units), and **speak underscore identifiers and bracket-quoted dictionary keys as plain words** (`hidden_size` → *"hidden size"*, `state['v']` → *"state entry v"* — never say `"underscore"` or read brackets/quotes aloud; `audit_transcript.py` reports `TR-8a` char, `TR-8b` word, and `TR-8c` bracket-key counts per page). Speak actual demo anchor values (never *"the readout prints values"*) and never speak a computed value absent from the page.
- **TR-9 (Equation choreography):** For multi-line cards, start with a `groupTalk: true` overview walking `[[line:1]]`..`[[line:N]]`, then walk each line's terms (`[[term:KEY]]`), then Intuition, Mathematics, and Example—keeping `[[term:KEY]]` tags on the notes so the marker stays on the equation.
- **TR-10 (Interactive tool pacing):** Give each interactive step its own `[[step:N]]` tag (never cram two stages into one untagged unit), announce transitions naturally (*"Now step forward to see..."*), and end with a `tryIt` pause inviting the learner to experiment with the controls.

## Second Narrator — Lily (`LY-*`)
- **LY-1:** Every Lily turn (`speaker: "questioner"`) **must** carry an `"about"` target (`"term:KEY"`, `"part:ID"`, `"card:ID"`, `"line:N"`, or `"sentence:N"`) so the red-ring marker shows what she is asking about (`audit_transcript.py` error). Every tutorial walkthrough (`>= 15` units) must include Lily (`LY-0`).
- **LY-2:** Bare `"Does that make sense?"` → `"Yeah."` / `"Yeah, that makes sense."` / `"Got it."` check-ins are **banned across ALL speakers** (narrator and Lily).
- **LY-3 (Direct answer & no answer-leak discipline):** Every Lily question must be a genuine conceptual question from one of four high-value categories:
  1. **Why this math?** (*"Why take the log of a chance instead of pushing the chance directly?"*)
  2. **Sign-flip / boundary case:** (*"What happens if the advantage is negative and the ratio drops below the clip edge?"*)
  3. **Visual reading on a diagram:** (*"Why does the same surprise arrow feed into both the actor and the critic?"*)
  4. **One-more-time re-explanation** on the hardest mechanism in the section.
  Helio's immediately following unit **must directly answer the exact question she asked**, and **must NOT leak the answer in the unit BEFORE she asks it** (delete the leaking clause or rewrite her question — never just shift a marker).
- **LY-4:** Include Lily on **both** complex equations **and** complex diagrams—never leave an entire major section or all figures without her.
- **LY-5:** Never repeat the same explanation immediately after a Lily Q&A resolves it—cut any redundant standalone unit.
