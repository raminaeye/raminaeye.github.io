# Figure Visual-Craft Guide (`figure-visual-craft.md`)

How to turn flat, cramped textbook SVGs into clean, Distill.pub-grade diagrams **without changing the story, colors, numbers, or audio markers**. Gold-standard references: `tutorials/rl/rl-policy-gradients/figures/*.svg` and `tutorials/rl/grpo/figures/*.svg`.

---

## 1. The Audio-Safe Upgrade Rule (Non-Negotiable)
When upgrading an existing figure on a page with audio:
1. **Preserve 100% of existing `id="..."` attributes** (`old_ids.issubset(new_ids)`). Never rename or delete a part ID that `podcasts/<slug>-walkthrough-sidecar.json` targets.
2. **Preserve the exact visual story** spoken in the walkthrough (same running-example entities, same order left→right / top→bottom, same semantic colors, same numerical takeaways).
3. **Prefix every `<defs>` ID per figure** (`id="f9-shadow"`, `id="f9-arr-violet"`). All SVGs on a page are inlined into one HTML document — unprefixed `id="arrow"` or `id="grad"` causes silent cross-figure collisions!
4. After editing, capture **Before and After rendered screenshots at `1280px` and `390px`**, verify the **10-second Cold Reader Test** (`contracts/diagram-contract.md`), and run:
   ```bash
   python3 skills/tutorial-studio/tools/audit_page.py <slug> --strict-density
   python3 skills/tutorial-studio/tools/rebuild_paragraphs.py <slug> --apply
   python3 skills/tutorial-studio/tools/refresh_fingerprint.py <slug> --apply
   python3 skills/tutorial-studio/tools/check_markers.py --post <slug>
   ```
   Done means **0 errors, 0 density violations, updated paragraph hashes, and 0 marker failures**.

---

## 2. Canonical Canvas, Surfaces & Typography
- **Canvas size:** `viewBox="0 0 640 H"` with `style="max-width:640px;width:100%;height:auto;font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, Roboto, sans-serif"`. Never use cramped `340px` canvases, wasted right-hand whitespace (`x=300..440` blank), or text within `20px` of the edge.
- **Avoid legacy `stat-svg` mobile font blowups:** Drop legacy `stat-svg` / `.ntitle` / `.nsub` classes on upgraded figures (older `page.css` `@media (max-width: 600px)` rules blow `.ntitle` up to `22px`, overflowing cards). Use self-contained `class="mtd-svg"` with explicit `font-size` attributes (`12`–`15.5`).
- **Outer card plate:**
  ```xml
  <rect x="1" y="1" width="638" height="H-2" rx="14" style="fill:var(--fig-bg);stroke:var(--fig-border);stroke-width:1.2px"/>
  ```
- **Inner plot / comparison panels:** `style="fill:var(--fig-panel);stroke:var(--fig-border)" rx="10"`, faint horizontal gridlines `style="stroke:var(--fig-grid);stroke-dasharray:3 4"`. New and redesigned figures are dark-native (`data-theme-svg="adaptive"`). Do not paint a white figure background.
- **Normal Figure Typography (`DIAG-14` — NEVER bold, NEVER huge):**
  - Keep every `<figure>` SVG `<text>` and `<tspan>` at **normal weight (`font-weight="400"`, never `600`/`700`/`bold`)** and **effective desktop size `12–13.5px`** (headings/takeaways `<= 14px`) after accounting for both `viewBox` ratio and any ancestor `<g transform="scale(...)">` (`effective_px = raw_font_size * ancestor_scale * (rendered_w / viewBox_w)`).
  - Always set `max-width` on narrow `viewBox` SVGs (`viewBox_w < 480`) so they never blow up 2×–4× on desktop, and verify readable, zero-overlap rendering at `390px` phone width after reload.
  - Math symbols: `font-family="Georgia, 'Times New Roman', serif" font-style="italic"`

---

## 3. Semantic Color Tokens (WCAG ≥ 4.5:1 Text Contrast)

| Role | Stroke / Bar | Soft Fill Tint | Text Ink |
|---|---|---|---|
| Entity 1 (`Paris`) / Critic / `λ=1` | `var(--fig-blue)` | `var(--fig-blue-fill)` | `var(--fig-blue)` |
| Entity 2 (`The`) / Actor / `λ=0.5` | `var(--fig-amber)` | `var(--fig-amber-fill)` | `var(--fig-amber)` |
| Entity 3 (`London`) / World / Neutral | `var(--fig-muted)` | `var(--fig-panel)` | `var(--fig-ink)` |
| Positive (`+`) / Push Up / Real Reward | `var(--fig-teal)` | `var(--fig-teal-fill)` | `var(--fig-teal)` |
| Negative (`−`) / Push Down / Loss | `var(--fig-rose)` | `var(--fig-rose-fill)` | `var(--fig-rose)` |
| TD Error (`δ`) / Bracket / Average / `λ=0` | `var(--fig-violet)` | `var(--fig-violet-fill)` | `var(--fig-violet)` |

Use these shared `--fig-*` tokens for every fill, stroke, and label. Keep text contrast at `>= 4.5:1` in dark and light themes.

---

## 4. Copy-Paste `<defs>` Building Blocks (Always Prefix `fN-`!)

```xml
<defs>
  <!-- Subtle card elevation for flow/architecture boxes -->
  <filter id="fN-shadow" x="-6%" y="-6%" width="112%" height="124%">
    <feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="#0f172a" flood-opacity="0.08"/>
  </filter>
  <!-- Soft vertical bar gradient -->
  <linearGradient id="fN-blue" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="var(--fig-blue)"/><stop offset="100%" stop-color="var(--fig-blue)"/>
  </linearGradient>
  <!-- Clean arrowhead marker (ALWAYS use inline style="fill:..." to beat .mtd-svg path { fill: none } in page.css!) -->
  <marker id="fN-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
    <path d="M 1 1.5 L 9 5 L 1 8.5 z" style="fill:var(--fig-muted);stroke:none"/>
  </marker>
</defs>
```

> **CRITICAL CSS GOTCHA (`.mtd-svg path { fill: none }`):** Most tutorial `page.css` files set `.mtd-svg line, .mtd-svg path { fill: none; }`, which silently overrides SVG presentation attributes (`fill="..."`) on `<path>` elements — erasing `<marker>` arrowheads and shaded area fills under curves! **Always use inline `style="fill:...;stroke:none"`** on `<marker><path>` arrowheads and filled area `<path>` elements.

---

## 5. Six Visual-Craft Upgrades That Make Every Figure Easier to Read
1. **Highlight the takeaway zone:** Put the key conclusion (e.g. *Average push*, *Even (max)*, *n-step return*) in a softly tinted panel or pill (`var(--fig-violet-fill)` / `var(--fig-blue-fill)`) so the reader's eye lands on the lesson in 1 second.
2. **Use haloed dots on curves:** Draw plotted dots as `r="6"` colored fill with `stroke="var(--fig-panel)" stroke-width="2.2"` (or hollow rings filled with `var(--fig-panel)` at intersections) so data points pop cleanly off curves and axes.
3. **Route connectors cleanly behind cards & keep arrows thin and touching (`DIAG-12`):** Place `<line>` / rounded `<path Q ...>` connectors **before** card `<g>` elements in SVG order, with crisp `stroke-width="1.5"`–`"2.2"` shafts (exempting intentional thick marks like robot arm links, curves, and bars) and a **same-SVG** prefixed `<defs><marker id="fN-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 1 1.5 L 9 5 L 1 8.5 z" style="fill:var(--fig-muted);stroke:none"/></marker></defs>` — never hand-compute diagonal `<polygon>` triangle points. Check every arrow's tip lands cleanly on the target edge (no gap, no overshoot).
4. **Use pill callouts instead of floating bare text:** Wrap dense annotations (`move: The`, `Paris (2×)`, `δ is negative`) in rounded tinted pills (`rx="10"–"12"`) with short dashed leader lines when needed.
5. **No text-only boxes (`DIAG-9`):** Removing text must leave real visual geometry (bars, curves, arrows, tracks, number lines). If it's just text in boxes, cut the figure and write prose instead.
6. **Iterate visually on the live web (3 passes):** Never ship after a single code-only pass. Inspect rendered screenshots at both desktop (`1280px`) and phone (`390px`) widths, checking: (a) all `<marker>` arrowheads & area fills actually render, (b) zero leader lines or vertical reference lines slicing through text, (c) zero curve-over-pill or label-over-footer collisions, (d) physical contact alignment (wheels resting on rails, not sinking through), and (e) crisp 2px separation when a curve runs along an axis (`y = 0`).
7. **Reusable publication patterns (GRPO & Policy Gradients):**
   - **2D function/threshold plots:** Span the full `640px` card width (`x=76..600` plot panel), tint semantic quadrants/zones (positive emerald vs negative amber, clipped zone right of `clip edge`, translucent gradient area washes under growth curves), show dashed unclipped continuations where helpful, and place haloed dots at key anchors/kinks.
   - **Side-by-side architecture comparison (e.g. PPO vs GRPO):** Wrap each architecture in its own lane card (`fill:var(--fig-panel)`) with a top-left pill badge; mark removed components with a dashed amber card, translucent cross (`opacity="0.55"`), and a `"removed in ..."` pill so the title stays readable.
   - **Multi-step vertical pipelines (e.g. `grpoWalkSvg`):** Use numbered circular step badges (`1`–`N`), semantic stage color coding (blue=sample, emerald=score/advantage, purple=ratio, amber=clip/KL, slate=loop), and compact right-aligned micro-icons while preserving 100% of JS-animated `<g id="...">` IDs.

---

## 6. Automatic Audio-Synced & Interactive Spotlight (`walkthrough-player.js`)
Every `<svg class="mtd-svg">` with semantic part `id`s automatically gets **living interactive behavior** from the shared player (zero per-page JS needed):
- **Modern card elevation:** Subtle rounded card shadow (`0 2px 14px`) that lifts gently on hover.
- **Audio-synced spotlight:** When the walkthrough narrates `[[part:ID]]`, the active part glows (`wt-part-active`, blue glow, or a purple glow when Lily asks via `topicAnchor`) while non-active sibling non-text shapes gently soften (`opacity: 0.55`) and **SVG `<text>` stays at full strength (`opacity: 1`, `>= 4.5:1` composited contrast)** so the reader's eye locks straight onto the narrated piece without losing label readability.
- **Tactile click/tap exploration:** Even without audio playing, hovering or clicking/tapping any named `<g id="...">` / `<rect id="...">` / `<circle id="...">` / `<path id="...">` spotlights that part interactively (tap again or outside to clear).
- **Why semantic `<g id="...">` grouping matters:** Wrap each conceptual unit (box + label, bar + value, arrow + caption) inside ONE `<g id="...">` so the spotlight illuminates the whole concept cleanly!
