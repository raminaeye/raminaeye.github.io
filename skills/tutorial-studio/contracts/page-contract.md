# Page Contract (`page-contract.md`)

Single source of truth for tutorial HTML, formatting, equations, figures, and tools. Every rule ID maps to `tools/audit_page.py` or a stage check.

## Skeleton (`SKEL-*`)
- **SKEL-1:** Include `<script src="tutorial-nav.js"></script>` right after `<p class="crumb">`.
- **SKEL-2:** Include `site.css` and `site-math.js` (KaTeX, never MathJax).

## Intuitive Teaching Order (`ORD-*`)
- **ORD-1:** Follow strict top-to-bottom flow: **running example → intuition & visual → equation → Intuition / Mathematics / Example → clarifying plot → code → interactive tool → variants**.
- **ORD-2:** Show every figure, equation, or tool before explaining it in detail. Never stack >2 equation cards without a visual or concrete example between them.
- **ORD-3:** No forward/backward pointer crutches ("as taught in", "see above", "Equation 2 line 1", "below"). References always last.

## Inline Formatting (`FMT-*`)
- **FMT-1:** Zero em dashes (`—`), en dashes (`–`), emojis, or label-and-colon lead-ins (`What:`, `Finding:`).
- **FMT-2:** First mention of a key technical term uses `<strong>` in **dark text**—never blue (`#2980b9`/`#007bff` is link-only).
- **FMT-3:** Use `<strong>`, not `<b>`, in prose. Use `<code>` only for code identifiers.
- **FMT-4:** Wrap inline variables/math in `<var>\(...\)</var>` and upright inline numbers in `<var class="num">...</var>`.
- **FMT-5:** Keep one running example across the page; style recurring example entities consistently (e.g. `.tok-paris`, `.tok-the`, `.tok-london`).
- **FMT-6:** Never mention Udacity, personal repos, or "learning rate" in visible prose/UI (code identifier `lr` is fine). No coined nicknames.

## Equation Cards (`EQ-*`)
- **EQ-1:** Every `.eq-card` has a unique `id`.
- **EQ-2:** Every `.eq-line` sits **inside** a Gen-4 `.eq-drop` (`components/eq-card.html`), minimized by default, with all equation lines visible together (never hidden). Inside `.eq-drop-body`, include three `.eq-why-part` divs: `data-part="intuition"`, `"mathematics"`, `"example"`. During narration, the marker **follows the equation** (`termAnchors`/`lineAnchors`/`.eq-line`), never the notes text below it.
- **EQ-3:** Use `<div class="eq-what">`, never `<p class="eq-what">`.

## Figures & Interactive Tools (`FIG-*`, `TOOL-*`)
- **FIG-1:** Every `<figure>` has a unique `id` and sequential `Figure N` caption.
- **FIG-2:** Light palette on `#ffffff` (plate `#fbfcfd`, accent `#455CE9`, body `#2c3e50`, small text `#1d4e89`, ≥4.5:1 contrast). Zero label overlap at 1280px and 390px.
- **FIG-3:** Every `<svg>` figure narrated part-by-part must have unique semantic `id`s on every named part (run `tools/suggest_part_ids.py`).
- **FIG-4:** Notes under every figure and interactive figure sit inside a collapsible `.fig-drop` (`components/figure-svg.html`, `components/interactive-tool.html`), minimized by default and auto-opened by narration. During narration, the marker **follows the figure/tool** (`partAnchors`/`wtStep`/SVG), never the notes text below it.
- **TOOL-1:** Every interactive `.demo` exposes an **idempotent** `demoEl.wtStep = function(ordinal) { ... }` (see `components/interactive-tool.html`) and uses a deterministic seeded RNG. One moving plot per tool; at most 2 controls.
