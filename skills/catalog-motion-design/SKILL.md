---
name: catalog-motion-design
description: Build, refine, and verify dual-mode GALLERY and LIST tutorial catalog browsing with URL-synced toggles, frame-rate-independent exponential scroll damping, hinged card stagger, and native accessible keyboard navigation on tutorial.html.
---

# Catalog Motion Design (`tutorial.html`)

## Quick Start (Run First)

```bash
python3 skills/skill-authoring-and-testing/tools/skill_guard.py start catalog-motion-design
python3 skills/skill-authoring-and-testing/tools/skill_guard.py ack catalog-motion-design <token>
python3 skills/skill-authoring-and-testing/tools/skill_guard.py gate catalog-motion-design
```

## Scope Banner

This skill governs **catalog browsing surfaces only** (`tutorial.html`; homepage `index.html` has no inline tutorials section and links top-nav `Tutorials` directly to `tutorial.html?view=gallery`).
- **Tutorial reading pages (`tutorials/<category>/<slug>/` / `<slug>.html`) stay `100%` plain native vertical scroll** under `../tutorial-studio/SKILL.md`—never attach damped gallery physics or `GALLERY | LIST` toggles to a tutorial reading page.
- **Candidate resume (`cv.html`)** stays governed by `../interactive-resume/SKILL.md`.

## Stop Checks

1. **Zero lost tutorials (`208`-item parity):** Both `GALLERY` and `LIST` views must expose `100%` of tutorials listed in `tutorials.json` as real focusable `<a href="...">` links (`0` JS-only click divs).
2. **List mode is a complete accessible escape hatch:** `LIST` view must use `100%` native browser scroll with full keyboard support (`Tab`, `Home`, `End`, `PageDown`, `PageUp`, Arrow keys) and `scroll-padding-top` clearing sticky headers (`0px` clipped headings).
3. **Never stack scroll smoothers or break reduced motion:** Use at most `1` `requestAnimationFrame` exponential damping loop (`k ~= 2.4`) in `GALLERY` mode, bypass damping immediately under `prefers-reduced-motion: reduce`, and keep static HTML links readable when JavaScript is disabled.

## Core Validation Command

```bash
python3 skills/catalog-motion-design/tools/audit_catalog.py --catalog tutorials.json --html tutorial.html
```

## Pinned Routing Table

| Route | Task | Read Exactly | Copy-Paste / Run | Done When |
|---|---|---|---|---|
| **Build / Upgrade Catalog** | Add or update `GALLERY \| LIST` toggle, URL sync, or gallery cards on `tutorial.html` | `contracts/gallery-list-contract.md`, `contracts/damped-motion-tokens.md` | `components/motion-tokens.css`, `components/gallery-list-shell.html`, `tools/audit_catalog.py` | `audit_catalog.py` exits `0` + `1280px` & `390px` desktop/phone checks pass |
| **Tune Motion & Transitions** | Tune exponential scroll damping, throw gate, card hinge stagger, or view switch transitions | `contracts/damped-motion-tokens.md` | `components/motion-tokens.css` | Single `rAF` loop (`k ~= 2.4`), `< 80ms` throw gate, `0s` initial-load guard, reduced-motion verified |
| **Verify Catalog** | Audit item parity, URL `?view=` sync, keyboard navigation, and mobile overflow | `contracts/gallery-list-contract.md`, `../skill-authoring-and-testing/references/rendered-testing-craft.md` | `tools/audit_catalog.py` | `0` parity gaps, `0px` horizontal overflow, `0px` clipped headings at `1280px` and `390px` |
| **Other** | Request touches tutorial reading prose/audio or `cv.html` | Route to `../tutorial-studio/SKILL.md` or `../interactive-resume/SKILL.md` | None | Governed by target skill |

## Always Apply

1. **Segmented `GALLERY | LIST` toggle synced to `?view=gallery|list`:** Switching views updates the URL via `history.replaceState` without page reload and preserves the reader's active category/item position (`contracts/gallery-list-contract.md`).
2. **Continuous active-category heading sync:** In `GALLERY` view, the active category indicator updates continuously from the card closest to the viewport center (`contracts/gallery-list-contract.md`).
3. **Frame-rate-independent exponential damping (`k ~= 2.4`):** Compute `alpha = 1 - Math.exp(-k * dtSeconds)` inside one `rAF` loop (`dtSeconds` clamped `<= 0.05s`) and suppress release momentum whenever pointer-release age is `>= 80ms` (`contracts/damped-motion-tokens.md`).
4. **Initial-load transition guard (`0s`):** Hold `[data-motion-ready="false"]` at `transition-duration: 0s` on first paint, enabling `--dur-fast` / `--dur-med` / `--dur-slow` only after initial layout settles (`contracts/damped-motion-tokens.md`).
5. **Alphabetical categories, matching dynamic category colors & logos (`CAT-ALPHA-1`, `CAT-COLOR-1`, `CAT-ICON-1`):** Order categories strictly alphabetically (A -> Z), assign each category its own custom SVG logo and subtle dynamic hue range (`[data-cat]` + `--cat-h`) matched identically between `tutorial.html` (background, cards, category pills, list headers) and `tutorial-nav.js` (tutorial page backgrounds), and strip redundant filler buttons/text (compact icon-only Prev/Next arrows raised higher, zero `Open Tutorial` button, arrow-only card open icon, icon-only theme toggle).
6. **Rendered desktop (`1280px`) and phone (`390px`) proof (`CAT-LIST-CONTRAST-1`):** Verify `0px` horizontal overflow, `>= 4.5:1` text contrast across both GALLERY and LIST views (including `.card h2 a`, `.card p`, `h3.sub-head`, `.sub-count` in dark and light themes), `draggable="false"` + `>= 14px` drag deadzone (`CAT-CLICK-1`), dark-default `data-theme="dark"` (`CAT-DARK-1`), and keyboard focus visibility after reload (`contracts/gallery-list-contract.md`).

## Skill File Index

- Contracts: `contracts/gallery-list-contract.md`, `contracts/damped-motion-tokens.md`
- Components: `components/motion-tokens.css`, `components/gallery-list-shell.html`
- Tools: `tools/audit_catalog.py`
