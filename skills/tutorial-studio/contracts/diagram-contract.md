# Diagram & Interactive Figure Contract (`diagram-contract.md`)

Single source of truth for clean, publication-grade, overlap-free diagrams and interactive figures. Enforced by `tools/audit_page.py`, `tools/audit_reader_visual.py`, and rendered desktop/phone checks.

## Contents

- [Visual Craft & Clarity (`DIAG-1..25`)](#visual-craft--clarity-diag-)
- [Dense-Diagram Fail-to-Remedy Table (`DIAG-13`)](#dense-diagram-fail-to-remedy-table-diag-13)

## Visual Craft & Clarity (`DIAG-*`)

- **DIAG-1 (One insight per figure):** Every figure teaches `1` concrete mechanism. Split multi-mechanism figures into two focused figures or a compact `2x2` / `2x3` subplot grid.
- **DIAG-2 (Dark-Native Adaptive Theme Tokens & Contrast):**
  - **Every new or redesigned figure MUST be dark-native** (no white-background figure sitting on a dark page!). Put `data-theme-svg="adaptive"` on the `<svg>` tag and style fills/strokes/text via the shared `--fig-*` CSS custom properties injected by `tutorial-nav.js` and `tutorial-base.css` (using inline `style="fill:var(--fig-...);stroke:var(--fig-...)"` or a scoped `<style>` block inside the SVG; never hardcode `#ffffff`, `#f8fafc`, `#1e293b`, `#2c3e50`, or `#334155` on adaptive SVGs):
    - Surfaces & inks: `--fig-bg` (`#0F141D` dark / `#F8FAFC` light), `--fig-panel` (`#161D29` / `#FFFFFF`), `--fig-border` (`#2C3748` / `#CBD5E1`), `--fig-grid` (`#222B3A` / `#E2E8F0`), `--fig-ink` (`#E6EAF0` / `#1E293B`), `--fig-muted` (`#98A4B3` / `#64748B`).
    - Semantic accents (line/text + soft fill): `--fig-blue` / `--fig-blue-fill`, `--fig-amber` / `--fig-amber-fill`, `--fig-teal` / `--fig-teal-fill`, `--fig-violet` / `--fig-violet-fill`, `--fig-rose` / `--fig-rose-fill`.
  - **Generic migration & verification CLI (NEVER convert hex colors by hand):** Run `python3 skills/tutorial-studio/tools/migrate_svg_dark.py <slug> --apply` (guarantees `100%` `id` and `data-*-part` preservation) and verify with `python3 skills/tutorial-studio/tools/migrate_svg_dark.py <slug> --check`.
  - **Legacy fallback & `.canvas-wrap` rule:** Un-migrated SVGs *without* `data-theme-svg="adaptive"` receive a temporary dark-mode readability floor in `tutorial-nav.js` until migrated. As soon as you migrate a figure with `migrate_svg_dark.py` (including SVGs inside `.demo` or `.canvas-wrap`, which automatically drops any legacy mat via `:has(svg[data-theme-svg="adaptive"])`; for dark-native `<canvas>` demos, add `data-theme-canvas="adaptive"` on the `<canvas>` and listen to `window` event `site-theme-change`), the figure blends natively into `#0F141D` dark mode AND `#F8FAFC` light mode with `>= 4.5:1` contrast in both themes. **Canonical verified dark-native example:** `tutorials/self-supervised/moco/figures/01-fig-1.svg` & `02-fig-2.svg`.
  - Spotlight dims non-text shapes only (`opacity: 0.55`); SVG `<text>` stays at `opacity: 1` (`D12`).
- **DIAG-3 (Normal figure typography — NEVER bold, NEVER huge — `DIAG-14`):**
  - **Figure text is NEVER huge and NEVER bold:** Author all `<figure>` SVG `<text>` and `<tspan>` elements at **normal weight (`font-weight="400"`, never `600`/`700`/`bold`)** and **effective desktop size `12–13.5px`** (headings/takeaways `<= 14px`), accounting for both `viewBox` scale and any ancestor `<g transform="scale(...)">` (`effective_desktop_px = raw_font_size * ancestor_scale * (rendered_desktop_w / viewBox_w) <= 14.0`).
  - Never leave narrow `viewBox` SVGs (`viewBox_w < 480`) without an explicit `max-width` cap (prevents 2×–4× text blowups on desktop), and verify legible, zero-overlap rendering at both `1280px` and `390px` phone width after reload.
  - Keep `>= 20px` outer margin, `>= 12px` inner box padding, `text-anchor="middle"` + `dominant-baseline="central"`, white-haloed curve dots (`stroke="#ffffff" stroke-width="2.2"`), and `0` floating unattached boxes or overflowing labels.
- **DIAG-4 (Semantic `<g id="...">` parts):** Wrap each conceptual unit (`box + label`, `bar + value`, `curve + callout`) inside `<g id="fig-<name>-<part>">` with non-zero bounding box at rest.
- **DIAG-5 (`.fig-drop` notes):** Place walkthrough notes inside `.fig-drop` (`components/figure-svg.html`), minimized at rest. Narration markers follow SVG `<g id="...">` parts, never `.fig-drop` text.
- **DIAG-6 (Visual before math/code):** Place the intuitive figure *before* dense equations or code listings.
- **DIAG-7 / DIAG-8 (Interactive `.demo` tools & idempotent `wtStep`):** One live plot per tool, `<= 2` controls, deterministic seeded RNG (`mulberry32`), `>= 4.5:1` active/inactive contrast, and idempotent `demoEl.wtStep = function(ordinal) { ... }` jumping directly to 0-based stage `ordinal`.
- **DIAG-9 (No text-only figures):** Removing text from any `<figure>` must leave real geometry (curves, bars, arrows, tracks, plotted points).
- **DIAG-10 (Publication craft & audio-safe ID preservation):** Prefix every `<defs>` ID per figure (`fN-...`), use inline `style="fill:#HEX;stroke:none"` on `<marker><path>` and area fills (beating `.mtd-svg path { fill: none }`), and preserve **`100%` of existing `id`s** (`old_ids.issubset(new_ids)`) on pages with audio.
- **DIAG-11 (Load-bearing parts inventory):** Every load-bearing drawn part (including paper `<img>` boxes via `alt`) must be named in caption or nearby prose (`0` drawn parts named nowhere).
- **DIAG-12 (Arrowhead & tip-to-edge contact — `audit_page.py` error):**
  - Never hand-code diagonal `<polygon>` arrowheads. Use a same-SVG prefixed `<defs><marker id="fN-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 1 1.5 L 9 5 L 1 8.5 z" style="fill:#HEX;stroke:none"/></marker></defs>`.
  - Use crisp `stroke-width="1.5"`-`"2.2"` connector shafts placed **before** card `<g>` elements in SVG order, starting on the source edge and touching the target edge cleanly (`<= 8` units gap, `0` disconnected arrows).
- **DIAG-13 (Visual density budget & 10-second cold-reader test — `audit_page.py`):**
  - Non-plot box diagrams must stay within **`<= 7` card boxes** and **`<= 10` non-numeric labels**, `>= 16px` clear gap at `390px`, `>= 11px` rendered phone text, `1` flow direction, and `0` arrow crossings. Never split small grid cells into `4` unlabelled shaded triangles or `4px` barcode rows.
  - `audit_page.py` warns when `boxes > 7` **or** `(boxes >= 4 and non_numeric_labels > 10)` on legacy sweeps, and promotes `DIAG-13` to a **blocking exit-`1` error under `--strict-density`** (mandatory for all new or redesigned figures).
  - **10-Second Cold Reader Test & Before/After Proof:** A cold reader viewing the figure at `390px` for `10` seconds must state its `1` takeaway without zooming. Every diagram redesign requires **Before and After rendered screenshots at both `1280px` and `390px`**.
- **DIAG-15 (Valid SVG closing tags, full content width, and compact legend SVGs):**
  - Never emit mismatched `<path ...></line>` closing tags (breaks the HTML SVG parser and truncates the diagram; hard error in `audit_page.py`).
  - Figures fill the full content width centered (`margin-left:0;margin-right:0` in `tutorial-nav.js`, never squeezed by browser default `40px` `<figure>` margins); legend arrow SVGs stay compact inline (`<= 52px`, never full-width boxes).
- **DIAG-16 (Exact numbers out of diagrams):** Exact architecture numbers with no learning meaning come out of diagrams. A number stays only where it teaches, such as a threshold crossing, a contrast flipping a verdict, or a plotted axis and readout value the reader must compare.
- **DIAG-17 (Straight arrow is the default, align boxes first):** Straight vertical or horizontal is the default route between boxes. Move or resize boxes and labels to align centres before routing, never zigzag around misaligned boxes.
  - A zigzag, bent jog, diagonal, or curved connector is a defect when aligning boxes can make it straight. Only a true return or self loop may stay bent, justified on a rendered screenshot naming why straight is impossible.
  - Small heads touch the target edge centre, no line through box or text, return destination clear, annotation leader touching the mark. Proof is a before and after census of multi segment, diagonal, and curved connectors, zero unjustified bent routes after, rendered 390, 718, and 820 dark and light after reload.
- **DIAG-18 (Foldable cap and full viewport proof):** Cap figure and tool width and height so unfolded foldable widths do not make plots huge. Tall stacked panels become horizontal subplots. Prove folded `390px` and unfolded `718px` and `820px`, dark and light, after reload, with full viewport shots beside element shots, because element shots crop and hide page overflow.
- **DIAG-19 (Compact comparable architecture format):** Architecture diagrams use one compact comparable original format in the same visual grammar across models, whole stack first then zoom, so how models differ is visible in one frame with differing parts highlighted. Similar in quality to the praised reference, never copies of its layout, palette, icons, labels, or assets.
- **DIAG-20 (Flow charts and true plots):** Some flow charts are fine where flow is the mechanism and the compact format shows the difference. A quantitative mechanism needs a true plot beyond a flow chart, where one control visibly changes the mechanism geometry and the readout recomputes. Every step and control visibly changes the scene, a highlight only change is a defect, and an all text flow chart is redone as a real mechanism or removed.
- **DIAG-21 (Real media representations & no fake placeholders):** Image and video inputs MUST show real frames, patch grids, scene details, and time progression; audio inputs MUST show a waveform or spectrogram. Plain colored boxes, fake horizontal placeholder bars, and check/cross doodles teach no mechanism and are banned. Removing labels must still leave a recognizable mechanism.
- **DIAG-22 (Breathing room, shaft length, scale honesty & unit match):** Compact comparable layouts NEVER mean crammed: keep visible gaps between boxes, arrow shafts `>= 24` viewBox units (`>= 18` rendered) touching target centres cleanly, and uncluttered residual rails. Draw comparable magnitudes to scale (add a labeled zoom inset when a capped term shrinks to a sliver beside a growing term). Drawn unit counts MUST match readout counts exactly.
- **DIAG-23 (Delicate strokes, no giant lines & label proximity):** Non-plot diagram segments, connectors, and link/robot arms stay delicate (`<= 3.5px` rendered at `390px`; never `6-10px+` giant lines). Park labels close to the joint, bar, or curve they name (or attach a thin leader line). Never rotate SVG text or touch bar ends/figure edges where labels fail legibility checks.
- **DIAG-24 (Runtime mobile restack & Play-state non-occlusion):** Whenever a figure `viewBox` or geometry changes, remove or recompute any stale JS `max-width: 480px` coordinate-repositioning script so labels never smash onto inner boxes, curves, bars, or equations on phone. Initial rest state matches Step 1 (never all parts piled on at once), and every Play state keeps `>= 4.5:1` composited contrast without dimming text unreadable.
- **DIAG-25 (Unknown stays unknown & cropped canvas bounds):** Undisclosed values render as `?` with no difference tick (`unknown` vs `unknown` is never a known difference). Crop empty outer whitespace (`content cover >= 0.55`) and verify `<canvas>` demos render non-blank ink across both themes (`audit_reader_visual.py`).

## Dense-Diagram Fail-to-Remedy Table (`DIAG-13`)

| Fail Condition | Mechanical Fix | Action |
|---|---|---|
| `> 7` boxes in one diagram | **`split`** | Split into 2 sequential figures (`Overview` + `Zoomed Step`) |
| `> 10` non-numeric text labels | **`cut` / `rename`** | Move prose sentences to `.fig-drop`; shorten box labels to `1-3` words |
| Rendered text `< 11px` at `390px` | **`respacing`** | Narrow `viewBox` (`0 0 420 H`, `font >= 13`) or raise `font-size >= 18` in `640`-wide SVG |
| Crossing or wrap-around arrows | **`reroute`** | Reorder nodes into `1` top-to-bottom or left-to-right spine; route `<path>` behind cards |
| Disconnected or skewed `<polygon>` arrow | **`reroute`** | Replace `<polygon>` with `<marker orient="auto-start-reverse">`; snap endpoints to box edges |
| Text-in-boxes with zero visual encoding | **`cut`** | Delete `<figure>` and express as clean prose or a `3-4` row HTML table |
| Cramped multi-cell `4`-triangle / barcode grid | **`split`** | Show `1` enlarged 4-direction callout cell + `1` best-move arrow per grid cell + `3-4` row sample table |
| Duplicate caption + first prose sentence | **`cut`** | State setup once (`FIG-DUP`); advance immediately to the mechanism insight |
| Missing `id` after visual upgrade | **`rename`** | Restore `100%` of sidecar-targeted `id`s (`check_markers.py --post` must exit `0`) |

A dense-figure redesign keeps the teaching geometry. Split a two-mechanism figure into sequential figures, or into two SVGs inside the same figure when renumbering would desync a spoken figure number. Move legend sentences into the `.fig-drop` caption. A shaded class region drawn as a large polygon counts as a box, so a panel plus its region can pass `7` boxes only after the figure is split. Joining wrapped labels is not a redesign. Keep every narrated `id` on the drawing the walkthrough still points at.
