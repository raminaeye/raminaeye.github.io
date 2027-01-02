# Dual-Mode Gallery and List Catalog Contract

## View Architecture and URL Sync

1. **Segmented `GALLERY | LIST` control (say `Gallery`, never `3D`):** Render an accessible two-button segmented control (`role="group"`, `aria-label="Catalog view mode"`) using `aria-pressed="true" | "false"` on `GALLERY` and `LIST`. In all visible labels, eyebrows, buttons, and links, say **`Gallery`** (never `"3D"` or `"3D Gallery"`).
2. **URL state sync (`?view=gallery|list`):**
   - Read `?view=` on load (`list` or `gallery`; default deterministically when absent).
   - Update `?view=` via `history.replaceState` on toggle so deep links, browser back/forward, and hard reloads preserve the chosen mode.
3. **Position preservation across mode switches:** Before flipping between `GALLERY` and `LIST`, record the `data-slug` (or `data-category`) nearest the viewport center and scroll its counterpart into view in the newly active layout (`0` disorienting jump back to item 1).
4. **100% catalog parity (`tutorials.json`):**
   - Every entry in `tutorials.json` (all `208` tutorials across all categories) must exist as a real `<a href="<slug>.html">` anchor with visible title, category index/badge, and keyboard focus ring in **both** modes (or in one shared DOM list restyled cleanly by `[data-catalog-view="gallery|list"]`).
   - Never virtualize away offscreen anchors in a way that breaks `Ctrl/Cmd+F` browser text search on the catalog page.

## Gallery Mode Invariants

- **Direct plaque click-to-open (`CAT-CLICK-1`):** Every `.gal-plaque` anchor MUST set `draggable="false"` (plus `dragstart` `preventDefault`) and use a **`>= 14px` horizontal drag deadzone** so trackpad micro-movements never cancel a click. Keep the centered plaque on top (`z-index: 200`): clicking a flanking plaque glides it smoothly to center; clicking the centered plaque opens its tutorial URL immediately with zero double-navigation.
- **Dark-default editorial theme (`CAT-DARK-1`):** Default `html[data-theme="dark"]` synced via `localStorage['site-theme'] || 'dark'` (with `?theme=light|dark` override and topnav `Light`/`Dark` toggle).
- **Homepage navigation rule:** `index.html` carries **no inline tutorials section**; its top-nav `Tutorials` link opens `tutorial.html?view=gallery` directly.
- **Active category heading sync:** Track the card whose center sits closest to the viewport reading focal line and update the active category pill/heading continuously (`aria-current="true"` on the active category chip).
- **Category jump chips:** Clicking or pressing `Enter`/`Space` on a category chip glides (or jumps immediately under `prefers-reduced-motion: reduce`) to the first card of that category.
- **Alphabetical category order (`CAT-ALPHA-1`):** Order all catalog categories strictly alphabetically by display name (A -> Z) across `tutorials.json`, the Gallery jump bar, and List View while preserving pedagogical tutorial order inside each category.
- **Matching subtle dynamic per-category colors & logos (`CAT-COLOR-1`, `CAT-ICON-1`):** Every category owns a distinct base hue (`--cat-h` via `data-cat`) and custom inline SVG logo (`CAT_ICONS`). The Gallery page background, ambient particles, plaque cards, category jump pills, List View category headers, and every individual tutorial reading page (`tutorial-nav.js`) share the exact same category hue family, gently shifting within that category's narrow `±13–14°` hue range (disabled under `prefers-reduced-motion: reduce`).
- **Zero redundant buttons or filler text (`CAT-ICON-1`):** Never duplicate actions or spell out obvious icon functions: omit `Open Tutorial` buttons completely, use compact icon-only Prev/Next arrows raised higher so category pills move up, use an arrow-only open icon on cards (zero `"Read tutorial"` words), omit redundant `"Tutorial Gallery"` eyebrows, and use an icon-only theme button with accessible `aria-label`.
- **List View dark/light readability (`CAT-LIST-CONTRAST-1`):** Style the real rendered DOM selectors (`.card h2 a`, `.card p`, `h3.sub-head`, `.sub-count`, `.cat-caret`) at `>= 4.5:1` (`>= 7:1` for titles/headings) in both dark and light themes at `390px`, `718px`, `820px`, and `1280px`.
- **Phone ergonomics (`390px`):** Cards fit cleanly inside `390px` width (`scrollWidth <= clientWidth` on `documentElement`), touch targets measure `>= 38-44px` on view toggles, step arrows, and category chips, and native vertical touch scrolling is never trapped.

## List Mode Escape Hatch and Fallbacks

| Requirement | Mandatory Behavior |
|---|---|
| **Native scroll** | `100%` native browser scroll (`0` wheel interception, `0` `rAF` scroll hijacking) |
| **Keyboard navigation** | `Tab`, `Shift+Tab`, `Home`, `End`, `PageDown`, `PageUp`, `ArrowUp`, `ArrowDown` work natively with visible `:focus-visible` outlines |
| **Sticky header clearance** | Set `scroll-padding-top` / `scroll-margin-top` `>= sticky_header_height + 16px` so `#category` and focus jumps have **`0px` clipped headings** |
| **Reduced motion** | `prefers-reduced-motion: reduce` disables momentum throw, card hinge tilt, and stagger delays immediately |
| **No-JS fallback** | Base HTML renders the complete clickable `<a href>` catalog list at `opacity: 1; transform: none` when JavaScript is disabled |
