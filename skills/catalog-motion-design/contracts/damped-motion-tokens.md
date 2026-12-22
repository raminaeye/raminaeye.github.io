# Damped Motion Tokens and Physics Contract

## Canonical Timing and Easing Tokens

Define one shared motion token set (`components/motion-tokens.css`) and ban ad-hoc cubic-beziers or transition durations across catalog styles:

| Token | Value | Purpose |
|---|---|---|
| `--ease-out` | `cubic-bezier(0.22, 1, 0.36, 1)` | Hover lift, pill highlight, reveal settle |
| `--ease-move` | `cubic-bezier(0.32, 0.72, 0, 1)` | `GALLERY \| LIST` layout switch and category chip glide |
| `--dur-fast` | `0.16s` | Micro-interactions, focus rings, toggle pill press |
| `--dur-med` | `0.32s` | Card hover elevation and hinged stagger entry |
| `--dur-slow` | `0.64s` | View-mode transition ceiling |

- **Initial-load `0s` guard:** Root container starts with `data-motion-ready="false"` forcing `transition-duration: 0s !important` so page load never triggers a flash of sliding cards; flip to `data-motion-ready="true"` inside a post-layout `requestAnimationFrame`.
- **Compositor-only properties:** Animate `transform` and `opacity` only on cards and active pill indicators (never animate `top`, `left`, `width`, `height`, or `box-shadow` inside scroll frames).

## Frame-Rate-Independent Exponential Damping (`GALLERY` Mode Only)

When `GALLERY` mode runs a damped track on desktop (`pointer: fine` and `prefers-reduced-motion: no-preference`):

1. **Single `rAF` loop + `dt` clamping:**
   - Compute `dt = Math.min(0.05, (now - prevNow) / 1000)` so background-tab wakeups never overshoot.
   - Advance `current += (target - current) * (1 - Math.exp(-k * dt))` with **`k = 2.4`** (allowable tuning band `2.2 <= k <= 2.8`), snapping `current = target` and halting the `rAF` loop once `Math.abs(target - current) < 0.25` px (`0` idle CPU burn).
2. **`< 80ms` release-age throw gate:**
   - During pointer drag, track the last pointer-move timestamp `lastMoveTs` and instantaneous velocity `v`.
   - On `pointerup`, apply release momentum **only if `performance.now() - lastMoveTs < 80`** ms. If the user held the pointer still for `>= 80ms` before releasing, set throw velocity to `0` so deliberate stops never drift!
3. **Hinged card stagger:**
   - Cap stagger delay across visible cards to `min(index * 24ms, 192ms)` with subtle subtle `translate3d` / `rotateX` (`<= 4deg`, `transform-origin: 50% 0%`) that settles to `transform: none` at rest so text remains razor-sharp (`0` permanent subpixel blur).
