# Stage 01: Standalone Visual Mockups Before Editing `cv.html`

- **Read first:** `contracts/design-tokens.md`, `contracts/copy-and-structure.md`
- **Input:** User visual direction request or layout redesign brief.
- **Output:** `2-3` standalone HTML mockup files rendered and screenshot-verified at `1280px` and `390px` in dark and light themes, ready for user selection.

## Steps

1. **Never edit `cv.html` directly during visual exploration:** Create `2-3` standalone HTML files in a scratch directory using `components/resume-tokens.css` and vendored local `Work Sans` + `IBM Plex Mono` fonts.
2. **Enforce token and structure floors on every mockup:**
   - Editorial surfaces (`#08090C` / `#F7F6F2` ground, `#1A2027` / `#FFFFFF` panel, `#2E3742` / `#E9EDF1` tile) and active `1px` borders (`#7A8899` dark, `#66788A` light).
   - Strict 6-step typography scale (`48/28`, `28`, `22`, `17`, `14`, `12` px) with `0` banned fonts (`Inter`, `Space Grotesk`) and `0` banned UI chrome (`contracts/copy-and-structure.md`).
   - Screen 1 shows `1`-line Candidate Name + compact dot-separated Role/Location/Contact row + Career Summary hook (`0` stat tiles, `0` Bento grids).
3. **Render and measure every option at `1280px` and `390px` in dark and light:**
   - Verify `document.fonts.check` returns `true` (`0` font 404s).
   - Verify `0px` horizontal overflow, `>= 15:1` mid-page body contrast over the ambient gradient, `>= 3.34:1` border contrast, and `>= 2` words on the last line of every text block.
4. **Present rendered screenshots and wait for the user's pick** before modifying `cv.html`.

## Done When

- `2-3` standalone mockups pass `1280px` and `390px` dark/light rendered checks and the user selects a direction.
