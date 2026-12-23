# Plates, K-Means Plots, and Pinned-Scene Motion Contract

## Contents

- [Role Plates and Architecture Plate](#role-plates-and-architecture-plate)
- [Six-Pair Zero-Overlap Gate and Phone SVG Floor](#six-pair-zero-overlap-gate-and-phone-svg-floor)
- [K-Means Convergence Plots (Skills and Tutorials)](#k-means-convergence-plots-skills-and-tutorials)
- [Pinned-Scene Scroll Enhancement](#pinned-scene-scroll-enhancement)

## Role Plates and Architecture Plate

Every role plate and the Summary Architecture/Transformer plate is a self-playing visual proof of the candidate's engineering work—never generic decoration and never an interactive widget.

| Parameter | Required Value / Invariant |
|---|---|
| Internal controls | **`0` controls** (`0` buttons, `0` sliders, `0` text fields, `0` `.fig-drop` drawers) |
| Loop cadence | **`10-14s` continuous loop** through intermediate states (`0` static timer slideshows, `0` frozen hold beats) |
| Single insight | `<= 20` words, visually clear with all numbers covered (passes cover test) |
| Plate header strip | Uppercase `10px` nominal mechanism title strip naming the mechanism and stage count (unique plate numbers across page) |
| Stage ordering | Numbered stage badges (`1`, `2`, `3`...) inside the SVG flow |
| State caption | `<= 1` plain full sentence (`<= 22` words) carrying the insight verb and taught terms (`0` paragraph walls, `0` ghost-caption line collisions) |
| Visual encoding | Distinct module colors encoding relationships, recessed 2-rect chips, individualized per-plate radial glow and `18-28px` dot-grid pitch |
| Viewport lifecycle | Runs via `IntersectionObserver` when in view; renders settled static frame under `prefers-reduced-motion: reduce` and `@media print` |

### Architecture / Transformer Plate Rules

- **Placement and phone height cap:** Place inside or immediately below `Summary` (never above Candidate Name). Total rendered container height (including padding and output chip band) must measure **`<= 220px` at `390px` phone width** via a dedicated vertical-stack phone SVG composition.
- **Model structure and token cadence:** Input work divides sequentially into patches and deeper pixel representations (`0` boxes drawn over the raw input logo) feeding a dense multi-layer neural web where patch-to-patch and pixel-to-patch attention vary visibly by stroke weight and brightness in motion.
- **Next-token output:** Keep `IN` and `OUT` tags (`0` `"job in / skills out"` copy) and emit record-backed output skill tokens one at a time at a **`0.6-1.0s` token cadence**.

## Six-Pair Zero-Overlap Gate and Phone SVG Floor

Run geometric collision probes after `document.fonts.ready` across the **entire animation cycle** (including worst-case intermediate travel, never rest-frame only) at `1280px` and `390px` in dark and light themes.

1. **Six mandatory `0px` overlap pairs:**
   - `label-label`: `0px` bounding-box intersection (`< 2px` clearance penalized in solver).
   - `label-caption`: `0px` intersection against any visible stage or category caption.
   - `caption-caption`: `0px` intersection between active and preview captions.
   - `label-dot`: `0px` intersection between label text and any circle, node, or active connector stroke (halos never excuse a stroke crossing).
   - `dot-edge`: `0px` protrusion past panel bounds.
   - `label-edge`: `0px` protrusion past panel bounds (solve via inward placement, never word-splitting wrap caps alone).
2. **Phone SVG rendered text floor (`>= 11.6px`):**
   - At `390px` viewport width, every visible SVG `<text>` node must satisfy:
     `nominal_px * (rendered_svg_width / viewBox_width) >= 11.6`
   - Ship a paired narrow vertical-stack SVG composition for `390px` rather than scaling a wide desktop `viewBox` below `11.6px`, keeping all factual values identical across both SVGs.

## K-Means Convergence Plots (Skills and Tutorials)

Both `Skills` and `Tutorials` render live embedding-style k-means scatter plots (inspired by t-SNE / UMAP projections: borderless soft-hued dots, static `0.22`-opacity structural guides, `0` prose legend or readout block underneath).

| Invariant | Specification |
|---|---|
| Convergence cycle | **`25-45s`** continuous cycle from lattice spread seed (minimizing path crossings) to gently drifting organic cluster centroids, short settled hold, then seamless re-seed |
| **100% circle annotation** | **Mandatory on BOTH `Skills` and `Tutorials` plots:** labels accumulate progressively during convergence and **`100%` of circles in both plots MUST carry their visible text annotation at the settled state (`0` unannotated circles)** |
| **Fixed label side (`0` flips)** | **Settled owner requirement:** each label's side/quadrant relative to its circle (e.g., top-left, bottom-right) stays **fixed for the entire cycle** (`0` side flips during travel, convergence, selection, or restart; verified by rendered label-side census) |
| **Converging circle colors** | **Settled owner requirement (BOTH plots):** on the start frame, every circle starts with a **very different distinct color**, smoothly transitioning into its **cluster color** as circles converge, settling `100%` cluster-colored (`prefers-reduced-motion` renders settled cluster colors immediately) |
| Continuity | Once shown in a cycle, a label tracks its own dot continuously on its fixed side and never blinks out; cross-cycle boundary preserves visible labels without snapping count to `0` |
| Resting label floor | **`0.55` minimum opacity** for non-spotlight labels (never hide crowded labels; resolve via repulsion/leader placement passing the 6-pair `0px` gate at live runtime width) |
| Spotlight rotation | `1` slightly enlarged spotlight label per beat using a seeded shuffle + cross-cycle non-repeating history (never repeats until the full visible pool cycles) |
| Selection & dim | Tap, hover, or keyboard activation dims unselected clusters to **`0.25` opacity** while keeping the selected cluster at `1.0` with a selection ring `>= 6px` wider than dot diameter |
| Action semantics & zero visible hints | First press selects (`Skills` highlights matching roles/plates; `Tutorials` highlights item/category); second press on a `Tutorials` circle opens its tutorial URL. **Zero visible instruction or hint lines on the page** — keep action hints strictly inside `aria-label` / `aria-live` |
| Reduced motion | Renders the settled **`100%`-annotated, fully cluster-colored** frame immediately and locks the timer so observers or selection resets never clear annotations |

## Pinned-Scene Scroll Enhancement

Pinned-scene stages hold a clean viewport stage (such as a role timeline beat or Summary plate) while native vertical scroll scrubs gentle layered transitions—never delaying recruiter scanning or trapping facts.

1. **Native scroll + CSS `position: sticky` only:** Use a `.pin-track` (`150-250vh` desktop; `120-160vh` or unpinned static flow on `390px` phone whenever stage content is tall) containing a `position: sticky` stage. Never hijack `wheel` events, lock scroll, use decorative WebGL, or load smooth-scroll libraries that alter `Ctrl/Cmd+F` or keyboard scroll steps.
2. **Single DOM truth & real raw-HTML numbers:** Every role, bullet, metric, and date exists **once** in normal document flow. **Raw HTML must contain real numbers at byte 0** (never `0` waiting for a JavaScript counter).
3. **Compositor budget (`transform` and `opacity` only):** Smooth progress with either `0.6-1.0s` scrub or `0.08-0.12` per-frame damping (never both stacked), tight parallax (`0.85x` back, `1.0x` mid, `1.1x` fore), `60-120ms` card stagger, still reading beats at pin entry/exit, and jump-free release refreshed after `document.fonts.ready`.
4. **Instant navigation & keyboard parity:**
   - Screen 1 delivers Name, Role, Summary hook, and Contact immediately with `0` theatrical scroll gate.
   - Visible skip-scene controls and `#anchor` links land directly in the exact target pin state with `scroll-margin-top` clearing sticky chrome (`0px` clipped headings).
   - `Tab`, `Shift+Tab`, `Home`, `End`, `PageDown`, `PageUp`, and Arrow keys work cleanly with visible `:focus-visible` outlines. Toggle `inert` on offstage layers so focus **never** lands inside hidden (`opacity: 0`) content.
5. **Mandatory fallbacks:**
   - `prefers-reduced-motion: reduce`: unpins stages into plain stacked sections.
   - `@media print`: unpins and expands all stages into the exact 3-page print layout.
   - JavaScript disabled: base CSS renders all stages unpinned at `opacity: 1; transform: none` so the complete resume reads top to bottom.
