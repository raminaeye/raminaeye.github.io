# Diagram & Interactive Figure Contract (`diagram-contract.md`)

Single source of truth for producing clean, publication-grade, overlap-free diagrams and interactive figures.

## Visual Craft & Clarity (`DIAG-*`)
- **DIAG-1 (One insight per figure):** Every figure teaches **one** concrete idea. If a figure tries to explain two mechanisms, split it into two focused figures (or a clean compact subplot grid such as `2×2` or `2×3` instead of a tall vertical stack).
- **DIAG-2 (Design tokens & contrast):** Use the light site palette directly as hex values (never `fill="var(...)"` in SVG attributes; see `examples/figure-visual-craft.md` for the full semantic token table):
  - Outer canvas: `#ffffff`; figure plate: `#fbfcfd` with `#e2e8f0` border (`rx="14"`)
  - All text ≥ 4.5:1 **composited** contrast across resting, dimmed, ghost, hover, disabled, and `<canvas>` states. Spotlight dims non-text shapes only; keep SVG `<text>` at full strength (`D12`).
  - Running-example entities and semantic colors stay consistent across every figure on the page.
- **DIAG-3 (Zero text overlap & zero visual disconnect at desktop & phone widths):**
  - Use a clean `viewBox="0 0 640 H"` with `>= 20px` outer margin and `font-size >= 12` user units (`D12`) so labels remain crisp at `390px` phone width.
  - Zero floating unattached boxes and zero labels wider than their containing box. Keep `>= 12px` padding inside every box, center labels with `text-anchor="middle"` and `dominant-baseline="central"`, and route arrows (`<path>` + `<marker>` with inline `style="fill:...;stroke:none"`) behind cards so lines never cross text.
  - Use white-haloed dots (`stroke="#ffffff" stroke-width="2.2"`) or hollow rings for points plotted on curves.
- **DIAG-4 (Group each visual part with a semantic `<g id="...">`):**
  - Wrap each conceptual unit (box + label, bar + value, curve + callout, arrow + caption) inside `<g id="fig-<name>-<part>">` so `walkthrough-player.js` centers the marker cleanly on the whole visual part.
  - Never leave a narrated SVG part at `0×0` size (`display:none` or empty `<path d="">`) at rest.
- **DIAG-5 (Collapsible `.fig-drop` notes):** Place walkthrough notes under every figure and interactive figure inside `.fig-drop` (`components/figure-svg.html`), minimized at rest. During audio, the marker follows the figure's `<g id="...">` parts (never the notes text).
- **DIAG-6 (Visual before code & equations):** Show the intuitive diagram *before* the dense equation or Python code that implements it.
- **DIAG-7 (Interactive figures):**
  - One live moving plot per tool (never a static slideshow behind Prev/Next); at most 2 controls.
  - Seeded deterministic RNG (`mulberry32`) so replays and walkthroughs match every time.
  - Never dim inactive labels below 4.5:1 contrast during Play.
- **DIAG-8 (Idempotent `wtStep(ordinal)`):** Every interactive `.demo` exposes `demoEl.wtStep = function(ordinal) { ... }` jumping directly to 0-based stage `ordinal` (never `step++`), so continuous playback and seeking both land on the exact frame.
- **DIAG-9 (No text-only figures):** Removing text from any `<figure>` SVG must leave real visual geometry (curves, bars, arrows, plotted data, physical diagrams). Never dress up text-in-boxes as a figure.
- **DIAG-10 (Publication visual craft & audio-safe upgrades):** Follow `examples/figure-visual-craft.md` (gold standard: `tutorials/rl/rl-policy-gradients/figures/*.svg`): `640px` rounded card canvas (`#fbfcfd`, `#e2e8f0` border, `>= 20px` outer margin), white plot panels, subtle card shadows, white-haloed dots, pill callouts, **per-figure `<defs>` ID prefixes (`fN-...`)** to prevent inline SVG collisions, and **100% preservation of existing part `id`s** when upgrading figures on pages with audio.
- **DIAG-11 (Load-bearing figure parts inventory):** Drawing, caption, and nearby prose are three separate lists. Every load-bearing drawn part (including paper `<img>` boxes via `alt` text) must be named in at least one of caption or nearby prose — **zero drawn parts named nowhere**.
- **DIAG-12 (Connector thickness, arrowhead & contact geometry — enforced by `audit_page.py`):**
  - **NEVER hand-code diagonal `<polygon>` arrowheads** (agents consistently skew leg lengths or swap start/end coordinates). Always define a **local per-figure prefixed** `<defs><marker id="fN-arr-..." viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 1 1.5 L 9 5 L 1 8.5 z" style="fill:#HEX;stroke:none"/></marker></defs>` inside the **same** `<svg>` (never rely on another SVG's global marker ID).
  - **Thin, crisp connector shafts:** Draw box-to-box connector lines at `stroke-width="1.5"`–`"2.2"` (so the line reads as a clean line, never a thick bar). Intentional thick marks (robot arm links, bell curves, progress bars, checkmarks) are exempt from shaft-width limits — judge visually in screenshots.
  - **Clean tip-to-edge contact:** Every connector starts at the source box edge and its arrowhead tip (`refX` at tip) touches the target box edge cleanly (no gap > 8 units, no overshoot past the edge, zero disconnected arrows).
  - Place connector `<line>`/`<path>` elements **before** box `<rect>`/`<g>` elements in SVG order so lines route cleanly behind cards and never cross labels. Note: SVG `getBBox()` height includes ~1.35× font padding, so confirm real text strikes in screenshots rather than bbox counts alone.
- **DIAG-13 (Visual density & grid/table clarity budget — enforced by `audit_page.py`):**
  - Keep every non-plot box diagram within **`<= 7` boxes** and **`<= 10` non-numeric labels** (split into two figures if exceeded), with `>= 16px` clear space at phone width, `>= 11px` rendered labels at `390px`, one flow direction, and zero arrow crossings.
  - Never split small grid cells into 4 unlabelled shaded triangles or render 4px-tall unlabelled barcode rows (like legacy Q-Learning Fig 3). Instead: enlarge **one** cell to show all 4 directions/scores explicitly, show **one** clear best-move arrow per cell across the grid, and show a legible 3–4 row sample table with numbers.
