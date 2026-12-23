# Resume Design Tokens Contract

## Contents

- [Editorial Dark and Light Surfaces](#editorial-dark-and-light-surfaces)
- [Active Required Borders](#active-required-borders)
- [Six-Step Typography Scale](#six-step-typography-scale)
- [Per-Role Era Accents and Official Logos](#per-role-era-accents-and-official-logos)
- [Ambient Background Gradient](#ambient-background-gradient)

## Editorial Dark and Light Surfaces

Judge visual hierarchy from rendered screenshots at `1280px` and `390px` in both themes, never from token names alone. Every `<canvas>`, `<svg>`, and open reveal panel must follow the active theme with `0` hardcoded dark slabs in light mode.

| Token Role | CSS Variable | Dark Value | Light Value | Contrast / Usage Rule |
|---|---|---|---|---|
| Ground surface | `--bg-ground` | `#08090C` | `#F7F6F2` | Page ground (`>= 18.07:1` dark body contrast) |
| Panel surface | `--bg-panel` | `#1A2027` | `#FFFFFF` | Role cards and open reveal containers |
| Tile surface | `--bg-tile` | `#2E3742` | `#E9EDF1` | Nested chips, badges, and recessed figure tiles |
| Heading text | `--text-heading` | `#FFFFFF` | `#111418` | `19.91:1` on dark ground; `12.06:1` on dark tile |
| Body text | `--text-body` | `#F2F4F7` | `#1A2027` | `18.07:1` on dark ground; `>= 15.0:1` mid-page floor |
| Muted metadata | `--text-muted` | `#B8C0CC` | `#4E5D6C` | `10.86:1` on dark ground; dates/tags only, never body (`#999D9E` banned) |
| Primary UI accent | `--accent-ui` | `#455CE9` | `#455CE9` | Dark: large text, fills, rules, indicators only (banned on `#2E3742` tile) |
| Small accent text | `--accent-text` | `#A9B8FF` | `#455CE9` | Clears `>= 6.31:1` across dark tones; `>= 4.51:1` across light tones |

## Active Required Borders

Flat dark or light pages without explicit boundaries fail visual QA. Structural separation requires flat surface color steps paired with solid `1px` borders (plus a `2px` top rule on major sections).

| Border Token | CSS Variable | Hex | Minimum Measured Contrast | Status |
|---|---|---|---|---|
| Dark active border | `--border-dark` | `#7A8899` | `>= 3.34:1` on `#2E3742` tile (`4.54:1` panel, `5.51:1` ground) | Required |
| Light active border | `--border-light` | `#66788A` | `>= 3.86:1` on `#E9EDF1` tile (`4.20:1` ground, `4.55:1` panel) | Required |
| Legacy dark hairline | — | `#4A5768` | `1.64:1` to `2.71:1` (fails `3:1` UI floor) | **Banned** |
| Legacy light hairline | — | `#8A97A5` | `2.53:1` to `2.98:1` (fails `3:1` UI floor) | **Banned** |

- Never use gradients as layout dividers.
- Never remove a divider without adding a measured replacement border and surface step in the same edit.
- On screen, number role bullets in the role's era accent with visible vertical spacing so bullets never merge into a paragraph block. Under `@media print`, use standard list dots.
- **Modern button & text-boundary clearance:** Every interactive control (`.rr` reveal rows, `.exp-all-btn`, `.sk-f` filter pills, `.deck-tab` plate tabs, `.contact a`, `.chapter-nav a`) uses sleek rounded pill/capsule styling with generous internal padding (`>= 8px 16px`, `min-height >= 38–46px`) and `overflow-wrap: break-word` so text **never** touches or clips against a border at `1280px` or `390px`. Clamp 3D k-means projected orb coordinates inside `[28px, width-28px]` × `[24px, height-24px]` so orbs and labels never touch panel boundaries.

## Six-Step Typography Scale

Use `Work Sans` for headings, numerals, and body prose. Use `IBM Plex Mono` strictly for UI labels, dates, chapter indices, and numeric tags.

- **Banned fonts:** `Inter` and `Space Grotesk` are strictly banned everywhere.
- **Local font delivery:** Vendor font files locally next to the page (`0` font 404s, `document.fonts.check` verified true before wrap measurements; never double-load local files and a remote CDN).
- **Zero scale stragglers:** Audit every visible element via `getComputedStyle`. Only the 6 computed sizes below may exist without explicit user approval.

| Step | Element Scope | Desktop (`1280px`) | Phone (`390px`) | Family & Weight | Layout Rule |
|---|---|---|---|---|---|
| 1 | Candidate Name (`h1`) | `48px` | `28px` | `Work Sans`, `800`, `-0.035em` | Fits on `1` single line at `1280px` and `390px` with right-edge clearance |
| 2 | Section Heading (`h2`) | `28px` | `28px` | `Work Sans`, `700` | One-word headings only |
| 3 | Role Title & Standfirst | `22px` | `22px` | `Work Sans`, `600` (role) / `400` (hook) | Standfirst width `max-width: 72ch` |
| 4 | Body, Hook & Outcomes | `17px` | `17px` | `Work Sans`, `400` (`line-height: 1.6`) | Regular `400` only; bold reserved for Steps 1 and 2 |
| 5 | UI Labels & Reveal Rows | `14px` | `14px` | `IBM Plex Mono`, `500` | Action/count reveal labels and pill controls |
| 6 | Metadata & Contact Row | `12px` | `12px` | `IBM Plex Mono`, `400` | Compact dot-separated contact row (`1` line at `1280px`, `<= 2` lines at `390px`) |

## Per-Role Era Accents and Official Logos

Assign each career era a distinct accent so consecutive roles never look like identical rows. Apply the era color to the `3.5px` accent strip, chapter numeral, logo chip border, bullet numbers, and real-percentage progress bars—never as a full-panel background flood.

| Role / Era | CSS Variable | Hex | Usage Scope |
|---|---|---|---|
| Meta | `--era-meta` | `#A9B8FF` | Top border accent, numeral, bullet numbers, plate primary highlight |
| Precision Neuroscience | `--era-precision` | `#7FE3D0` | Top border accent, numeral, bullet numbers, plate primary highlight |
| UnitedHealth Group (UHG) | `--era-uhg` | `#D9B8FF` | Top border accent, numeral, bullet numbers, plate primary highlight |
| CurieAI | `--era-curie` | `#FFB59E` | Top border accent, numeral, bullet numbers, plate primary highlight |
| DSP Concepts | `--era-dsp` | `#F0C979` | Top border accent, numeral, bullet numbers, plate primary highlight |
| Dolby | `--era-dolby` | `#8FD3FF` | Top border accent, numeral, bullet numbers, plate primary highlight |
| Earlier roles | `--era-earlier` | `#C5D1DF` | Top border accent, numeral, bullet numbers, plate primary highlight |

- **Colourblind separation:** For `8-10px` plot circles, pairwise simulated Delta E must reach `>= 10` under both gamma-encoded sRGB and linear-space colour-vision simulations.
- **Official logos:** Every employer and academic institution header carries its official mark. In dark mode, render multi-color logos on opaque light chips or use official reversed-white marks. For the University of Illinois Urbana-Champaign (UIUC), use the official unaltered Block I (`#FF5F07` orange and `#13294B` navy, or official reversed white on dark).

## Ambient Moving Background Gradient (Settled Owner Requirement)

The moving ambient background gradient is a **settled owner requirement**, never a defect for reviewers to calm or strip. Keep it at clearly visible strength with pointer parallax and hue travel over solid panels in both dark and light themes (never flat pitch black and never washed down to an invisible tint).

1. **Time + scroll + pointer response:** The ambient background shifts gently over time (measurably different across two timestamps at `0` scroll), travels through hue phases, and responds smoothly to pointer parallax and scroll progression.
2. **Worst-pixel mid-page contrast gate (`>= 15:1`):** Measure worst-pixel body text contrast over the rendered moving ambient background across **every hue phase** in both dark and light themes (`>= 15:1` floor everywhere). Never weaken the gradient below visible strength when `>= 15:1` contrast already holds.
3. **Reduced-motion and print:** Under `prefers-reduced-motion: reduce` and `@media print`, freeze the ambient layer into a calm static surface that never competes with text or consumes ink blocks.
