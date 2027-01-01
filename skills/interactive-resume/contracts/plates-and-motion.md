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
| Audio / waveform plates | **Real speech/acoustic waveforms ONLY — NEVER smooth sinusoids (`Q ... T ...` or `Math.sin(i)`).** Use dense bipolar sample polylines (`>= 44` samples) with 2–3 distinct syllabic amplitude bursts, quiet inter-syllable valleys, and high-frequency pitch/formant transients |
| Viewport lifecycle | Runs via `IntersectionObserver` when in view; renders settled static frame under `prefers-reduced-motion: reduce` and `@media print` |

### Architecture / Transformer Plate Rules

- **Placement and phone height cap:** Place inside or immediately below `Summary` (never above Candidate Name). Total rendered container height (including padding and output chip band) must measure **`<= 220px` at `390px` phone width** via a dedicated vertical-stack phone SVG composition.
- **Model structure and token cadence:** Input work divides sequentially into patches and deeper pixel representations (`0` boxes drawn over the raw input logo) feeding a dense multi-layer neural web where patch-to-patch and pixel-to-patch attention vary visibly by stroke weight and brightness in motion.
- **Next-token output & zero filler SVG text:** Use **zero filler text labels** (`IN`, `OUT`, `Q`, `QxK`, `SOFTMAX`) and **zero white panels** inside the compact Architecture/Transformer plate (`Patches attend; tokens emit 1 at a time` at a **`0.6-1.0s` token cadence**; `0px` overflow across `390px`, `718px`, and `820px` in dark and light themes).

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

## K-Means Convergence Plots (3D t-SNE / UMAP-Style Manifold on Skills and Tutorials)

Both `Skills` (`#skPanel`) and `Tutorials` (`#tutPanel`) render live **3D t-SNE / UMAP-style converging embedding manifolds** with perspective floor coordinate rings, subtle pointer-driven 3D camera orbit + ambient breathing, intra-cluster k-NN proximity filaments that emerge gracefully as clusters crystallize, specular 3D-shaded glowing orbs, and `0` prose legend or readout blocks underneath.

| Invariant | Specification |
|---|---|
| Convergence cycle | **`30s`** continuous graceful convergence starting fresh on viewport entry (`startTs = performance.now()` when `isIntersecting` becomes true; `smoothstep(0, 30, Math.min(30, elapsedSec % 42))`) from a wide un-clustered 3D scattered cloud to tight organic 3D cluster centroids, `12s` settled hold, then seamless re-seed |
| **Interactive 3D Word-Embedding Constellations** | Hide legacy flat 2D `<svg>` cluster hulls/spokes and static 2D `.skp-cap`/`.tut-cap`/`.skp-gcap`/`.tut-gcap` captions completely (`display: none !important`). Render a clean, uncluttered 3D word-embedding space on `.tsne3d-canvas` (auto-reattached if legacy layout rebuilds DOM): **zero floor grid, zero wireframe cube, zero `X/Y/Z` axes, and zero connecting lines** — just 3D-projected floating circles in space, uniform 3D sphere start cloud (`radius <= 0.84`, zero wall clamping), tight isotropic Fibonacci-sphere 3D cluster neighborhoods (~5× tighter than inter-cluster separation), soft 3D radial cluster halos, and depth-sorted floating 3D category labels rotating in lockstep. **Interactive controls:** mouse/touch drag to orbit, 2-finger pinch or `Ctrl/Meta+wheel` to zoom (`[0.65, 2.2]`), horizontal trackpad swipe to spin (`> 6px` drag deadzone preserves dot clicks). Hidden under `@media print` and calmed under `prefers-reduced-motion: reduce` |
| **100% circle annotation** | **Mandatory on BOTH `Skills` and `Tutorials` plots:** labels accumulate progressively during convergence and **`100%` of circles in both plots MUST carry their visible text annotation at the settled state (`0` unannotated circles)** |
| **Fixed single-corner labels (`0` jumps/flips)** | **Settled owner requirement:** every label stays permanently anchored to **ONE fixed corner** next to its circle (top-right: `left: 14px; top: -2px; transform: none;`) for the entire cycle — `0` left/right flips and `0` up/down vertical jumps (`lab-up`/`lab-dn`/`lab-l` disabled) |
| **Random-to-category 30s color convergence** | **Settled owner requirement (BOTH plots):** on the start frame, every circle starts with a **distinct random color** across the hue wheel (`i * 137.508°`), smoothly interpolating (`lerpRGB` locked to the `30s` convergence curve) so circles belonging to the same category converge to the **same category color** (`prefers-reduced-motion` renders settled category colors immediately) |
| Continuity | Once shown in a cycle, a label tracks its own dot continuously on its fixed side and never blinks out; cross-cycle boundary preserves visible labels without snapping count to `0` |
| Resting label floor | **`0.55` minimum opacity** for non-spotlight labels (never hide crowded labels; resolve via repulsion/leader placement passing the 6-pair `0px` gate at live runtime width) |
| Spotlight rotation | `1` slightly enlarged spotlight label per beat using a seeded shuffle + cross-cycle non-repeating history (never repeats until the full visible pool cycles) |
| Selection & dim | Tap, hover, or keyboard activation dims unselected clusters to **`0.25` opacity** while keeping the selected cluster at `1.0` with a selection ring `>= 6px` wider than dot diameter |
| Action semantics & zero visible hints | First press selects (`Skills` highlights matching roles/plates; `Tutorials` highlights item/category); second press on a `Tutorials` circle opens its tutorial URL. **Zero visible instruction or hint lines on the page** — keep action hints strictly inside `aria-label` / `aria-live` |
| Reduced motion | Renders the settled **`100%`-annotated, fully cluster-colored** frame immediately and locks the timer so observers or selection resets never clear annotations |

## Pinned-Scene Scroll Enhancement (Scroll-in-Place Zoom Pattern)

Inspired by modern editorial storytelling portfolios (scroll-in-place depth transitions — inspiration only, never copied literally), pinned-scene and zoom stages give the resume tactile architectural depth as the reader scrolls naturally, without ever delaying recruiter scanning or trapping facts.

1. **Native scroll + CSS `position: sticky` only:**
   - **Floating chapter rail (`.chapter-nav`):** Pin a sleek translucent chapter pill nav (`position: sticky; top: 12px; z-index: 60;`) with direct `#anchor` pills for every section and a live horizontal scroll-progress bar. Because `.chapter-nav` serves as the sticky orientation header, set `.sec-head { position: static; }` so section headers never collide with or slide over the floating nav.
   - **Scroll-scrubbed zoom-in / zoom-out cards (`.z-card`):** Map each section/role card's viewport focal progress `v ∈ [-1, 1]` through a damped `requestAnimationFrame` native-scroll loop (`lerp ≈ 0.12–0.14`) to a **3-zone curve**:
     - *Entering bottom (`v` from `+1.0` to `+0.42`):* zoom in smoothly (`scale(0.925) → scale(1.0)`, `translate3d(0, 22px, 0) → 0`, `opacity: 0.56 → 1.0`).
     - *Reading sweet spot (`|v| <= 0.42`):* **flat still reading plateau** at exact `scale(1.0); opacity: 1.0; transform: none`.
     - *Exiting top (`v` from `-0.42` to `-1.0`):* zoom out softly (`scale(1.0) → scale(0.925)`, `translate3d(0, -14px, 0)`, `opacity: 1.0 → 0.56`).
     - *Zero empty frames:* Enforce an **opacity floor `>= 0.48`** everywhere so fast scrolling, `PageDown`, or `End` never lands on a blank/black/blue frame.
     - *Subtle multi-layer parallax:* Keep foreground logo chips (`.tile`) within `±7px` (`~1.06x` relative to the card) so motion feels sculptural without seasickness.
   - **Sticky pinned showcase tracks (`.pin-track` / `.pin-stage`):** On desktop (`>= 900px`), wrap showcase sections (`Hero + Summary`, `Skills`, and `Tutorials`) in a `148–200vh` `.pin-track` with a `position: sticky;` `.pin-stage` that zooms and layers smoothly in place while scrolling naturally, then releases jump-free into normal document flow. **NEVER** trap full resume chapters inside a `100vh; overflow: hidden` deck with nested internal scrollbars (`overflow-y: auto`), which breaks natural vertical scrolling. Unpin cleanly (`position: static; min-height: auto`) at `<= 899px` phone widths so tall content never clips.
   - Never hijack `wheel` events, lock scroll, use decorative WebGL, or load smooth-scroll libraries that alter `Ctrl/Cmd+F` or keyboard scroll steps.
2. **Single DOM truth & real raw-HTML numbers:** Every role, bullet, metric, and date exists **once** in normal document flow. **Raw HTML must contain real numbers at byte 0** (never `0` waiting for a JavaScript counter).
3. **Compositor budget (`transform` and `opacity` only):** Never animate `top`, `left`, `width`, or `height`. Refresh geometry after `document.fonts.ready` and `resize`.
4. **Instant navigation & keyboard parity:**
   - Screen 1 delivers Name, Role, Summary hook, and Contact immediately with `0` theatrical scroll gate.
   - Floating `.chapter-nav` pills and `#anchor` links land directly on the target section with `scroll-margin-top >= 76px` clearing sticky chrome (`0px` clipped headings).
   - `Tab`, `Shift+Tab`, `Home`, `End`, `PageDown`, `PageUp`, and Arrow keys work cleanly with visible `:focus-visible` outlines. On `focusin`, snap the focused card/stage immediately to `scale(1.0); opacity: 1.0`. Toggle `inert` on any offstage layer if a multi-slide pin hides inactive steps.
5. **Mandatory fallbacks:**
   - `prefers-reduced-motion: reduce`: disables all zoom/parallax transforms and unpins all `.z-pin-track` stages (`transform: none !important; opacity: 1 !important`).
   - `@media print`: hides `.chapter-nav` and `.z-stage-meter`, unpins and expands all stages with `transform: none !important; opacity: 1 !important`, preserving the exact 3-page print layout.
   - JavaScript disabled (`html.no-js`): base CSS renders all stages unpinned at `opacity: 1; transform: none` so the complete resume reads top to bottom.
