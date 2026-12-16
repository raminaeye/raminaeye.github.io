# Page Contract (`page-contract.md`)

Single source of truth for tutorial structure, formatting, equations, figures, and tools. Every rule ID maps to `tools/audit_page.py` or a stage check.

## Modular Source Layout (`MOD-*`)
- **MOD-1:** Edit modular source folders (`tutorials/<category>/<slug>/` with `00-head.html`, `page.css`, `sections/*.html`, `figures/*.svg`, `scripts/*.js`) and compile via `build_page.py <slug> --verify` rather than hand-editing monolithic HTML files.
- **MOD-2:** Keep each section file focused and small (~50–150 lines). Keep shared CSS in `tutorial-base.css`, never duplicating 15–25 KB of boilerplate styles per page.
- **MOD-3:** Keep each SVG figure in `figures/*.svg` with semantic part `id`s, and each interactive demo script in `scripts/*.js` exposing idempotent `wtStep(ordinal)`.

## Skeleton (`SKEL-*`)
- **SKEL-1:** Include `<script src="tutorial-nav.js"></script>` right after `<p class="crumb">`.
- **SKEL-2:** Include `site.css` and `site-math.js` (KaTeX, never MathJax).

## Intuitive Teaching Order & Quality (`ORD-*`)
- **ORD-1:** Follow strict top-to-bottom flow: **concrete running example → intuition & visual → equation → Intuition / Mathematics / Example → clarifying plot → code → interactive tool → variants → References last**.
- **ORD-2:** Show every figure, equation, or tool before explaining it in detail. Never stack more than 2 equation cards without a visual, diagram, or worked example between them.
- **ORD-3:** No forward/backward pointer crutches ("as taught in", "see above", "Equation 2 line 1", "below").
- **ORD-4:** Prose is the minority—ideas ride on equations, diagrams, and interactive tools. Default to shorter, sharper sentences where every sentence teaches one clear idea.

## Inline Formatting (`FMT-*`)
- **FMT-1:** Zero em dashes (`—`), en dashes (`–`), emojis, or label-and-colon lead-ins (`What:`, `Finding:`).
- **FMT-2:** First mention of a key technical term uses `<strong>` in **dark text**—never blue (`#2980b9`/`#007bff` is link-only).
- **FMT-3:** Use `<strong>`, not `<b>`, in prose. Use `<code>` only for code identifiers.
- **FMT-4:** Wrap inline variables/math in `<var>\(...\)</var>` and upright inline numbers in `<var class="num">...</var>`.
- **FMT-5:** Keep one running example across the entire page; style recurring example entities consistently (e.g. `.tok-paris`, `.tok-the`, `.tok-london`) and match those exact colors in every diagram.
- **FMT-6:** Never mention Udacity, personal repos, or "learning rate" in visible prose/UI (code identifier `lr` is fine). No coined nicknames.

## Equation Cards (`EQ-*`)
- **EQ-1:** Every `.eq-card` has a unique `id`.
- **EQ-2:** Every `.eq-card` uses clean KaTeX (`1.05rem`, `font-weight: 400`, never bolded or oversized) with **one** Gen-4 `.eq-drop` per card (unless each line has a distinct named heading like `rl-policy-gradients`): all `.eq-line` equations stay **outside** `<button>` (untouched and always visible), followed by **one** triangle-only `<button type="button" class="eq-drop-head" aria-expanded="false" aria-label="Toggle equation explanation"></button>` and **one** minimized `.eq-drop-body` holding the `.eq-why-part` notes (`intuition`, `mathematics`, `example`). Never wrap `.eq-line` inside `<button>`. During narration, the marker **follows the equation** (`termAnchors`/`lineAnchors`/`.eq-line`), never the notes text below it.
- **EQ-3:** Use `<div class="eq-what">`, never `<p class="eq-what">`.

## Figures & Interactive Tools (`FIG-*`, `TOOL-*`, see also `contracts/diagram-contract.md`)
- **FIG-1:** Every `<figure>` has a unique `id` and sequential `Figure N` caption.
- **FIG-2:** Light palette on `#ffffff` (plate `#fbfcfd`, accent `#455CE9`, body `#2c3e50`, small text `#1d4e89`, ≥4.5:1 contrast). Zero label overlap at 1280px and 390px.
- **FIG-3:** Every `<svg>` figure narrated part-by-part must have unique semantic `id`s on every named part (run `tools/suggest_part_ids.py`).
- **FIG-4:** Notes under every figure and interactive figure sit inside a collapsible `.fig-drop` (`components/figure-svg.html`, `components/interactive-tool.html`), minimized by default and auto-opened by narration. During narration, the marker **follows the figure/tool** (`partAnchors`/`wtStep`/SVG), never the notes text below it.
- **TOOL-1:** Every interactive `.demo` exposes an **idempotent** `demoEl.wtStep = function(ordinal) { ... }` (see `components/interactive-tool.html`) and uses a deterministic seeded RNG. One moving plot per tool; at most 2 controls.

## Code Listings (`CODE-*`)
- **CODE-1:** Mark logical parts of every `<pre class="cs">` listing with `data-cs="a-b,c-d,..."` (`components/code-listing.html`) so each part gets a numbered band (`1`, `2`, `3`, ...).
- **CODE-2:** Place the `<ol class="cs-notes">` explanation notes below each code block inside a collapsible `.code-drop` dropdown (minimized at rest; `walkthrough-player.js` also auto-wraps legacy `ol.cs-notes`). During narration, the marker and `.wt-code-band` highlight step through each part of the code itself, never the dropdown notes text below it.
