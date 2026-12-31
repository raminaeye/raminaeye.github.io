# Narration Contract (`narration-contract.md`)

Single source of truth for walkthrough transcripts and Lily (second narrator) Q&A. Enforced by `tools/audit_transcript.py` and `tools/check_markers.py --pre`.

## Transcript Quality & Structure (`TR-*`)

- **TR-1:** Keep units to **`<= 200` words** (target guidance cap: split longer explanations cleanly at sentence boundaries during authoring and routed repairs).
- **TR-2:** Include `0` em/en dashes, `0` raw TeX (`\(`, `\frac`, `\sum`), `0` structural labels (`What`, `How`, `Why`), `0` production jargon (`"corrected to"`, `"setup unit"`, `"code listing"`, `"code snippet"`, `"equation card"` — `TR-JARGON`), and `0` raw code read aloud. Speak `"Intuition"`, `"Mathematics"`, and `"Example"` as one-word boundaries.
- **TR-PERS:** Include `0` possessive or external course/repo mentions (`"my repo"`, `"my GitHub"`, `"my banana collector"`, `"Udacity"`, `"Salesforce BLIP repository"`). Teach concepts only.
- **TR-REF:** Every spoken `"Figure N"`, `"Table N"`, or factual claim must match the current page (`0` removed tables — including pages with `0` remaining `<table>` elements — `0` off-page facts, and `0` verification hedges like `"check whether"`, distinguishing true mathematical diagnostics from page-uncertainty hedges). Freeze transcript locks only after final page bytes settle.
- **TR-3:** **Zero figure-to-prose double narration** (`< 70%` content-word overlap). The figure unit walks `[[part:ID]]`; the next prose unit advances the argument rather than re-describing the same visual.
- **TR-4:** Zero verbatim duplicate units (never paste `term` text into `Mathematics`).
- **TR-5:** Use `snake_case` unit fields (`paragraph_id`, `section_index`, `speaker: "narrator" | "questioner"`, `spoken`, `kind`, `element`, `elementRef` dict — never string `element_ref` — and `about`).
- **TR-6:** Keep verbatim prose & section titles (include intro before Section 1; exclude `Before you start` and `References`). Every sentence requires a finite main verb.
- **TR-7:** Open every figure with `"Let's take a look at figure N."` and walk its parts via `[[part:ID]]`.
- **TR-8 (Natural spoken math & identifiers — `examples/spoken-math.md`):**
  - Translate symbol chains into plain teacher speech (*"the new policy's chance for that move divided by the old policy's chance"*, never *"pi sub theta of a sub t..."*).
  - Keep `1` canonical spoken name per **domain-specific** variable across the tutorial (never define basic operators, brackets, fractions, Greek pronunciations, or pedantically re-explain obvious algebra in every unit; see `PED-3`).
  - Speak underscore identifiers and bracket keys as plain words (`hidden_size` -> *"hidden size"*, `state['v']` -> *"state entry v"*; `0` spoken `"underscore"` or bracket/quote syntax — checked by `TR-8a/b/c`).
  - Speak actual demo anchor values (never *"the readout prints values"*) and never state unshown computed values.
- **TR-9 (Equation choreography):** Multi-line cards open with a `groupTalk: true` overview walking `[[line:1]]..[[line:N]]`, then walk each line's terms (`[[term:KEY]]`), then `Intuition`, `Mathematics`, and `Example` while keeping `[[term:KEY]]` tags so the marker stays on the equation.
- **TR-10 (Interactive tool pacing):** Give each stage its own `[[step:N]]` tag (`1` stage per tag), announce transitions naturally, and end with a `tryIt` pause.
- **TR-11 (Monotonic direction, dependent values, swaps & UI chrome):** Check every directional or schedule claim (`rises`, `falls`, `faster`, `slower`, `warmer`, `cooler`, `higher`, `lower`) directly against page truth (e.g., an EMA blend rising toward `1` makes the teacher move **more slowly**, never faster). Whenever a number is cut or a word is mechanically swapped (e.g., removing `"illustrative"`), re-parse the full sentence in **both voices**, sweep dependent arithmetic, and never narrate UI chrome buttons (`Prev`, `Next`, `Reset`, `Play`) aloud (`TR-UI` / `TR-SWAP`).

## Canonical Transcript `kind` Schema Table (`VALID_SEGMENT_KINDS`)

Use **only** the 16 `kind` strings below (`"eq"` and `"question"` are **invalid** and fail `SIDECAR-KIND-1`! Lily questions use the target unit's `kind` — such as `"equation"`, `"figure"`, or `"prose"` — paired with `"speaker": "questioner"` and `"about"`):

| `kind` | Target Surface | Required / Typical Fields |
|---|---|---|
| `intro` | Lead prose before Section 1 | `paragraph_id`, `section_index: 0`, `spoken` |
| `section_title` | `<h2>` section heading | `paragraph_id`, `section_index`, `spoken` |
| `subhead` | `<h3>` subheading | `paragraph_id`, `section_index`, `spoken` |
| `prose` | Body `<p>` paragraph (or Lily question on prose) | `paragraph_id`, `section_index`, `spoken` (+ `about` if Lily) |
| `step_list` | Ordered/unordered conceptual list | `paragraph_id`, `section_index`, `spoken` |
| `table` | HTML `<table>` walkthrough | `paragraph_id`, `section_index`, `element`, `spoken` |
| `figure` | Full `<figure>` walkthrough (or Lily question on figure) | `element: "<fig-id>"`, `elementRef: {"figure": "<fig-id>"}`, `[[part:ID]]` |
| `figure-part` | Single targeted part of a `<figure>` | `element: "<fig-id>"`, `[[part:ID]]` |
| `equation` | `.eq-card` overview, line walk, or Lily question on equation | `element: "<card-id>"`, `elementRef: {"card": "<card-id>", "line": 1}`, `[[term:KEY]]` |
| `term` | Dedicated term-by-term `.eq-card` walk | `element: "<card-id>"`, `elementRef`, `[[term:KEY]]` |
| `eqwhy` | Equation motivation / derivation note | `element: "<card-id>"`, `elementRef`, `[[term:KEY]]` |
| `intuition` | `.eq-drop` Intuition block | `element: "<card-id>"`, `elementRef`, `[[term:KEY]]` |
| `example` | `.eq-drop` or worked numeric Example block | `element: "<card-id>"`, `elementRef`, `[[term:KEY]]` |
| `tool` | Interactive `.demo` tool walkthrough | `element: "<demo-id>"`, `[[step:N]]`, `tryIt: true` on final unit |
| `code` | `<pre class="cs">` code band walkthrough | `element: "<pre-id>"`, `[[line:N]]` (1-based band index) |
| `code-narration` | Follow-up explanation tied to `<pre class="cs">` | `element: "<pre-id>"`, `[[line:N]]` |

## Second Narrator — Lily (`LY-*`)

- **LY-0 / LY-1:** Every walkthrough (`>= 15` units) must include Lily (`LY-0`), and every Lily turn (`speaker: "questioner"`) **must** carry `"about"` (`"term:KEY"`, `"part:ID"`, `"card:ID"`, `"line:N"`, or `"sentence:N"`) so the purple ring marks her question target (`LY-1`).
- **LY-2:** Bare `"Does that make sense?"` / `"Yeah"` / `"Got it"` check-ins are **banned across all speakers**.
- **LY-3 (Direct answer & setup-withholds-answer test):** Every Lily question asks a real conceptual question (1. *Why this math?*, 2. *Sign-flip / boundary case*, 3. *Visual reading on a diagram*, or 4. *One-more-time on the hardest step*). Read `[setup unit, Lily question, Helio answer]` together as one triad:
  - Setup **must not leak** the answer before Lily asks.
  - Helio's answer opening must match her question grammar (`How/Why` questions never open with `"Yes,"`) and answer directly (`0` opening hedges).
- **LY-4 / LY-5:** Include Lily on **both** complex equations and complex diagrams (`LY-4`), and cut any redundant unit that repeats an explanation right after her Q&A (`LY-5`).
