# Page Contract (`page-contract.md`)

Single source of truth for tutorial structure, formatting, equations, figures, and tools. Every rule ID maps to `tools/audit_page.py` or a stage check.

## Modular Source Layout (`MOD-*`)
- **MOD-1:** Edit modular source folders (`tutorials/<category>/<slug>/` with `00-head.html`, `page.css`, `sections/*.html`, `figures/*.svg`, `scripts/*.js`) and compile via `build_page.py <slug> --verify` rather than hand-editing monolithic HTML files.
- **MOD-2:** Keep each section file focused and small (~50–150 lines). Keep shared CSS in `tutorial-base.css`, never duplicating 15–25 KB of boilerplate styles per page.
- **MOD-3:** Keep each SVG figure in `figures/*.svg` with semantic part `id`s, and each interactive demo script in `scripts/*.js` exposing idempotent `wtStep(ordinal)`.

## Skeleton (`SKEL-*`)
- **SKEL-1:** Include `<script src="tutorial-nav.js"></script>` right after `<p class="crumb">`.
- **SKEL-2:** Include `site.css` and `site-math.js` (KaTeX, never MathJax). Never emit doubled LaTeX backslashes (`\\frac`, `\\sum`) inside KaTeX spans (`MATH-2`).
- **NAV-1:** Never include a series-map chain (`nav.sermap` or `nav.aud-map`) above "Before you start".
- **PREREQ-1:** `<details class="prereq">` must include the `open` attribute at rest, and every prerequisite chip must carry a visible plain takeaway sentence at rest (never hidden inside a `title="..."` attribute). Expand acronyms (`GELU`, `tanh`, `ReLU`) and state setup/seed/conditions at rest **before** the demo or equation card they explain.

## Intuitive Teaching Order & Quality (`PED-*`, `ORD-*`, `REF-*`)
- **PED-1 (Architecture-inside, process-first):** Look inside the architecture—teach how the process works and why it helps using equations, plotted figures, and diagrams. Close end-to-end assembly on the page (do not leave parts disconnected at the edges), and open variants sections with the organizing contrast first.
- **PED-2 (No experiment numbers or bizarre trivia):** Tutorials explain how a mechanism works; they are not experiment reports. Cut benchmark scores, counts, sizes, cache totals, dates, and bizarre details unless a number teaches the mechanism (shows state changing, a contrast flipping a verdict, or a threshold crossing with `input -> intermediate -> output` visible and hand-checkable). If narration speaks a cut number, fix via surgical unit splice, never full re-synthesis.
- **ORD-1:** Follow strict top-to-bottom flow: **concrete running example → intuition & visual → equation → Intuition / Mathematics / Example → clarifying plot → code → interactive tool → variants → References last**.
- **ORD-2:** Show every figure, equation, or tool before explaining it in detail. Never stack more than 2 equation cards without a visual, diagram, or worked example between them.
- **ORD-3:** No forward/backward pointer crutches ("as taught in", "see above", "Equation 2 line 1", "below").
- **ORD-4:** Prose is the minority—ideas ride on equations, diagrams, and interactive tools. Default to shorter, sharper sentences where every sentence teaches one clear idea.
- **ORD-5 (Representation budget):** At most **3 distinct representation types** per section before the mechanism opens (e.g. prose + figure + equation); never overload one section with 4–5 representations.
- **ORD-6 (Say it once across all surfaces):** Never duplicate the same explanation across caption, diagram pill, adjacent prose, closed dropdown, and narration. Each unique fact lives on one surface.
- **ORD-7 (Heading scope & 3-surface sync):** H2 = crisp mechanism claim (`Before you start` and `References` exempt); H3 = short structural label (`D13`). Renaming an H2 updates `<h2>`, tab chip, and `aria-label`/`title` together.
- **REF-1 (References & zero filler list intros):** When a heading and first item already identify a list (`References`, etc.), go **heading → list directly**—zero filler intro sentences and **never explain what arXiv is**. Order references consistently (first mention or strict chronology) and use one uniform link form (prefer canonical `https://arxiv.org/abs/XXXX.XXXXX`; never mix PDFs and versioned HTML).

## Inline Formatting (`FMT-*`, canonical table in `components/inline-formatting.md`)
- **FMT-1:** Zero em dashes (`—`), en dashes (`–`), emojis, or label-and-colon lead-ins (`What:`, `Finding:`).
- **FMT-2:** First mention of a key technical term or technique uses `<strong>` in **dark text** right when defined, then plain text in consistent casing—never blue (`#2980b9`/`#007bff` is link-only).
- **FMT-3:** Use `<strong>`, not `<b>`, in prose. Use `<code>` only for code identifiers. Proper model/dataset/method names (`Transformer`, `ImageNet`, `AdamW`, `LoRA`) stay plain text in official Title Case.
- **FMT-4:** Wrap inline variables/math in `<var>\(...\)</var>` (preserve subscripts; never flatten) and teaching/computed values in `<var class="num">...</var>` (structural ordinals like `Figure 2` or `two layers` stay plain text). After any notation cleanup, run a rendered symbol and punctuation sweep (catch flattened subscripts or doubled periods).
- **FMT-5:** Keep one running example across the entire page; style recurring example entities consistently (e.g. `.tok-paris`, `.tok-the`, `.tok-london`) and match those exact colors in every diagram.
- **FMT-6:** Never mention Udacity, personal repos, or "learning rate" in visible prose/UI (code identifier `lr` is fine). No coined nicknames.
- **FMT-7 (Plain-English definition before first use):** Define every technical term (including foundational terms like `state` or `logit`) and every term inside a `<table>` in plain English **before or at first appearance**.

## Equation Cards (`EQ-*`)
- **EQ-1:** Every `.eq-card` has a unique `id`.
- **EQ-2:** Every `.eq-card` uses clean KaTeX (`1.05rem`, `font-weight: 400`, never bolded or oversized). Multi-line and stepped cards give **each `.eq-line` its own named `.eq-drop`** (`D9`, matching `tutorials/rl/rl-policy-gradients/`); single-line cards use one triangle-only `▸` `.eq-drop` with `aria-label`. All `.eq-line` equations stay **outside** `<button>`.
- **EQ-6 / EQ-7:** Never stack multiple bare unlabeled `▸` triangles (`EQ-6`) or leave stepped/multi-line `.eq-drop-head` unlabeled (`EQ-7`). Name every symbol in plain words at rest above any closed dropdown. During narration, the marker follows the equation (`D1`, `MK-11`).
- **EQ-3:** Use `<div class="eq-what">`, never `<p class="eq-what">`.
- **DROP-1:** Never ship an empty `.eq-drop-body`, `.fig-drop-body`, or `.code-drop-body` — every visible dropdown button must open real, non-empty content (enforced by `audit_page.py` `DROP-1` and `pruneEmptyDrops()` in `walkthrough-player.js`).
- **DROP-2 (Explicit ownership & per-dropdown cap):** Every `.eq-drop`, `.fig-drop`, `.code-drop`, and tool/what-if drop must sit inside its explicit owner container (never orphan drops attached only by adjacency, and never page-local dropdown toggle scripts — `DROP-OWNER-1`). Cap **every individual dropdown body** at **`<= 200` words** (target `<= 150`) so bloat cannot hide inside a passing page total.

## Figures & Interactive Tools (`FIG-*`, `TOOL-*`, see also `contracts/diagram-contract.md`)
- **FIG-1:** Every `<figure>` has a unique `id` and sequential `Figure N` caption.
- **FIG-2:** Keep `<figcaption>` to one concise visual takeaway sentence (`<= 45` words is a **ceiling, not a target**; short `<img>` paper credit fits under the cap); move longer explanatory notes into a collapsible `.fig-drop` (`components/figure-svg.html`). Follow `DIAG-2` / `DIAG-3` / `DIAG-11` for light palette, ≥4.5:1 **composited** contrast in every exercised state (resting, dimmed, ghost, disabled, hover, settled, `<canvas>`), zero label overlap at 1280px and 390px, and zero load-bearing drawn parts named nowhere.
- **FIG-DUP:** Say it **once** for every figure, like code. Never repeat the `<figcaption>` setup in an immediately following `"Figure N shows..."` paragraph — merge caption and setup into one clear caption or discussion block without losing unique teaching.
- **FIG-3:** Every `<svg>` figure narrated part-by-part must have unique semantic `id`s on every named part (run `tools/suggest_part_ids.py`).
- **FIG-4 / FIG-5:** Dropdowns everywhere — notes and discussion under every figure and interactive figure sit inside a collapsible `.fig-drop` (`FIG-4`), minimized at rest, with no duplicate discussion paragraph outside the dropdown. Never leave an orphan `<ol class="fig-notes">` outside `<figure>` (`FIG-5`). During narration, the marker follows the figure/tool (`D1`, `MK-11`).
- **DIAG-9:** No text-only `<figure>` ("text in boxes"). Removing the text must leave real visual geometry (curves, bars, arrows, plotted data); otherwise cut the figure and teach in prose.
- **TOOL-1 / PLAY-1:** Every interactive `.demo` exposes an **idempotent** `demoEl.wtStep = function(ordinal) { ... }` (see `components/interactive-tool.html`), uses a deterministic seeded RNG, and fits within one phone screen (`<= 740px` height at `390px` width). Text-bearing `Play` steps must hold **`>= 2000 ms`** per step (quiet `aria-live` during Play, announce settled state `aria-live="polite"` **per readout**). Custom sliders must be `>= 24px` target height with a visible focus ring and printed ends at rest. One moving plot per tool; at most 2 controls.
- **TOOL-2 (DOM reveal gating for predictions & what-ifs):** Any prediction or what-if prompt must gate its revealing answer/figure in the DOM (closed dropdown or reveal button—never print the answer immediately below where a reader scrolls past without committing) and live inside the section whose question it closes.

## Code Listings (`CODE-*`)
- **CODE-1:** Split code **by section into focused, annotated pieces** (never one giant unbroken listing of constants + helpers + model + loop). Mark logical parts of every `<pre class="cs">` listing (including Practice blocks; use `data-cs-allow-unbanded` only for explicit non-walked snippets) with `data-cs="a-b,c-d,..."` (`components/code-listing.html`) so each part gets a numbered band (`1`=blue, `2`=orange, `3`=green, `4`=purple).
- **CODE-2:** Place the `<ol class="cs-notes">` explanation notes below each code block inside a collapsible `.code-drop` dropdown (minimized at rest; `walkthrough-player.js` also auto-wraps legacy `ol.cs-notes`). The number of `data-cs` ranges must match `ol.cs-notes li`. During narration, the marker and `.wt-code-band` highlight step through each part of the code itself, never the dropdown notes text below it.
- **CODE-3 / CODE-4:** All `data-cs` line numbers must stay within the `<pre>` line count (`CODE-3`), cover all executable non-comment lines (`CODE-4`), and be semantically checked in a rendered view so note 1/2/3 matches the highlighted lines.
- **CODE-5 (Runnable or explicit `Sketch` + truthful notes):** Every snippet must either (a) be runnable with imports and one constants line right after imports, OR (b) carry **`Sketch`** in its title plus a first-line comment naming all assumed objects, shapes, and initial values. Code notes may **only claim what the snippet actually contains**.
