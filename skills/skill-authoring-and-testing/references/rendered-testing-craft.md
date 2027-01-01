# Rendered Testing Craft and Browser Probe Traps

## Contents

- [Three Strict Verdicts (Never Round Up)](#three-strict-verdicts-never-round-up)
- [Deliverable-Type and Live Reload Verification](#deliverable-type-and-live-reload-verification)
- [Seven Mandatory Browser and DOM Traps](#seven-mandatory-browser-and-dom-traps)
- [Interactive Controls, Animations, and SVG Legibility](#interactive-controls-animations-and-svg-legibility)
- [Mechanical Counting and Settling Reviewer Disputes](#mechanical-counting-and-settling-reviewer-disputes)
- [Anti-Blindspot Verification Protocol (Preventing Missed Defects)](#anti-blindspot-verification-protocol-preventing-missed-defects)

## Three Strict Verdicts (Never Round Up)

Report every tested requirement, page, figure, control, and audio check using **exactly one of three states**, saved to disk in the workspace evidence folder (never `/tmp` and never chat memory alone):

| Verdict | Definition & Required Proof |
|---|---|
| `VERIFIED` | Measured first-hand in the target render/runtime with saved evidence named in the report (screenshot path read by eye, visibility-filtered DOM text dump, `ffprobe` stream output, or numerical geometry JSON). |
| `FAILED` | Reproducible defect backed by runtime selector, exact steps, and measured value or screenshot. |
| `UNTESTED` | Environment, sandbox, CDN, missing-credential, or headless browser limitation prevented a true test (e.g., headless mouse-click video play or blocked external CDN without local cache). **Never round `UNTESTED` up to `VERIFIED`, and never file a sandbox-only block as a product bug.** |

## Deliverable-Type and Live Reload Verification

1. **Match the exact type promise:** Before calling an artifact `podcast`, `video`, `interactive`, `animated`, or `live`, verify that it fulfills the literal promise on the delivered copy:
   - `podcast` / audio: Probe the served file via `ffprobe` for valid codec, non-zero duration, and real audio stream, plus HTTP `200` on R2/live URLs.
   - `video` / `animated`: Compare frames across the run and measure movement on the **named element itself** (a background wobble while the target stays pixel-identical fails).
   - `interactive`: Click/drag controls and record what visibly changed in the target DOM/SVG/canvas; links alone are not interactive.
   - Separate **delivered live now** from **prepared in staging/sandbox** in every report.
2. **Real-browser desktop and phone check after reload:** A fix is not verified from source `grep`, CSS rules, or `curl` hash alone. Confirm live byte identity via `curl` SHA-256/MD5, then render in Chromium/Chrome at desktop (`1280x900`) and phone (`390x844`, plus `360x844` for tight equations, code blocks, and slider rows) **including a full page reload** and open-dropdown reads.

## Seven Mandatory Browser and DOM Traps

Every browser probe and reviewer script must guard against these seven false-pass and false-fail traps:

| Trap | Failure Mechanism | Mandatory Probe Guard |
|---|---|---|
| **1. Unloaded fonts (`document.fonts.ready`)** | Measuring wrap, height, or SVG text with fallback fonts produces wrong pixel widths (especially in headless shell vs full Chrome). | Run `await document.fonts.ready`, confirm zero font load failures, and install the local pinned KaTeX cache route (`hits > 0`, waiting for `.katex`) before measuring math or layout. Keep staged HTML beside relative font assets, never in `/tmp`. |
| **2. Port collision & stale serve MD5** | Silent port bind failures let an old server in another directory answer HTTP `200` with stale bytes or missing sidecars. | Confirm the port is free (or check the PID's CWD) before starting `http.server`, `curl` the served file's MD5/SHA-256 against the expected disk file, stage all referenced assets (`src`, `href`, `poster`, sidecars, shared JS, audio), and verify `0` unexpected `404`s in the server log. |
| **3. Sticky-header screenshot overlap** | `scrollIntoView()` parks a figure beneath a `position: fixed` site header, making element screenshots look top-clipped; or `position: fixed` highlight boxes mimic page overlap. | Offset scroll by sticky-header height, hide/account for confirmed `position: fixed` chrome, or inspect full-page screenshots and computed `position` before judging top-edge clipping. |
| **4. `offsetParent === null` on SVG & fixed bars** | `element.offsetParent` always returns `null` on `<svg>` child nodes and `position: fixed` walkthrough bars, causing visibility polls to call visible UI hidden. | Never test visibility with `offsetParent` where SVG or fixed elements exist; check computed `display !== 'none'`, `visibility !== 'hidden'`, `opacity`, non-zero `getBoundingClientRect()`, and screenshots. |
| **5. SVG `display:none` & rotated `getBBox()`** | Raw `getBBox()` ignores CSS/SVG rotation (`-90deg` axis labels report huge false horizontal overlaps) and measures hidden `display:none` step variants stacked at identical coordinates; meanwhile page `scrollWidth` stays `0` even when SVG `viewBox` clips labels mid-word. | Filter strictly to visible SVG nodes (`getComputedStyle(el).display !== 'none'` and `opacity > 0`), map `getBoundingClientRect()` into active `viewBox` coordinates (dividing rendered px by `renderedWidth / viewBoxWidth`), pair every geometry check with a visual screenshot read, and use a hide-and-compare edge pixel probe for sub-pixel `viewBox` leaks. |
| **6. KaTeX `.katex-mathml` overflow & tripled text** | KaTeX renders a visually clipped `.katex-mathml` span (hidden by CSS clip/position, not `display:none`) that triggers false geometric edge-overflow flags and doubles/triples `textContent`, plus zero-width spaces after subscripts. | Exclude `.katex-mathml` ancestors from both visible-text DOM walks and geometric overflow scans, strip KaTeX zero-width spaces on quote checks, and reconstruct visual lines across text-node boundaries with `.eq-drop` / `.fig-drop` bodies opened at `390px` and `360px`. |
| **7. Disabled-button `30s` `page.click` timeout & scroll side-effect** | Playwright `page.click()` on a `disabled` button (`Prev` at step `0`, `Next` at final step) hangs for the `30s` timeout; real mouse clicks also scroll the page first (falsifying `0px` Play scroll-drift checks); bare text selectors can click matching prose paragraphs. | Check `el.disabled` before real clicks (drive steppers into enabling state to test `Prev`/`Next`), use DOM `el.click()` for disabled-state and `0px` Play scroll-drift probes after settled pre-scroll, target controls by explicit runtime ID/role/data-attribute selector, and inspect SVG/class/attribute changes rather than `innerText` alone. |
| **8. Single-section spot-check blindness (dark-mode contrast & light slabs)** | Checking only 1 figure (`#fig-1`) on 1 simple page misses dark-on-dark prose (`.dek`, `.reflist`, `.prereq`, `.demo-stats`), white inline-code boxes (`:not(pre)>code` like `numpy.linalg.svd`), highlight-box `<var>` backgrounds, low-contrast KaTeX `\htmlStyle{color:#2c3e50}` equations, and cramped Prev/Next pills (`padding: 0 2px`). | Always run `python3 skills/tutorial-studio/tools/audit_dark_mode.py --all` AND scroll a rich math+plot+code+references tutorial (e.g. `svd.html`) **top-to-bottom** in dark mode: verify every text zone (`>= 4.5:1` contrast), zero white non-SVG slabs, zero highlight-box variables, readable KaTeX colored terms, and generous button padding (`>= 8px 16px`, `0px` clipping). |

## Interactive Controls, Animations, and SVG Legibility

- **Exhaustive control exercise:** Enumerate every visible enabled control from the rendered DOM first. Click every button, set every slider to `min`, `mid`, and `max` (including domain boundaries), toggle switches both ways, open each accordion dropdown individually, and test `>= 50` rapid inputs checking for `0` `NaN`, `Infinity`, or console errors.
- **Settle-aware animation & playback sampling:** Wait for entrance staggers (`nodeCount * staggerGap`) and sample animations across **`>= 6` points** or full loop completion before calling a control dead. Poll active stage readouts directly (never a static proxy), drive audio playback through reader UI controls (selecting the playing `Audio` element by filename, never `audio.play()` shortcuts), verify marker movement across multiple timestamps, and run full-duration soak tests for long walkthroughs.
- **Dual figure legibility gate:** Clear every figure only when **both** geometric visible-SVG checks (text-vs-text, text-vs-box-border, arrow centrelines, subtitle width vs node box, active `viewBox` bounds) **and** cold eye-reads of desktop (`1280px`) and phone (`390px`, `360px`) screenshots pass. `fig_legibility.py` screens raster images only and never clears an SVG.

## Mechanical Counting and Settling Reviewer Disputes

- **Verify structure before counting:** Build coverage checklists from primary source specifications, never from an artifact's own summary. Put exact `HEAD`, timestamp, counting method, and full denominator in the same sentence beside any count. Match **exact CSS class tokens** (never substrings like `fig-drop` matching `fig-drop-head`), split `present-correct` vs `present-wrong`, and check `00-preamble.html`, `@include`s, shared CSS `!important`, and runtime-injected elements (`ref-drop`) before calling a rule missing or dead. Check both `getAttribute('fill')` and `style.fill` on SVGs, and record the shared chrome/math hash beside the page hash on rendered proof.
- **Rendered tool interiors & separate head/byte proof:** Never treat source colored-term counts as proof that `.demo` tool interiors are colored on screen — judge tool interiors visually as a reader after reload. Keep `HEAD` proof and target-byte proof separate: if a remote fetch hits a rate limit, mark target bytes `UNTESTED` and never carry prior origin bytes as current proof.
- **VM render precheck & page identity guard:** Before browser renders on a shared VM, confirm `load < 10` AND `PSI full avg10 < 1` together, use `workers=1` and a short workspace `TMPDIR` (never `/tmp`), and assert target page identity (title/figures present) before measuring so a 404 never passes `overflowPx == 0`. For cycling/animated plots, sample across the full cycle before claiming rest opacity or overlap.
- **Settle reviewer disagreements in strict 3-tier order:**
  1. **Direct probe first (never vote):** The coordinator runs a targeted probe measuring the exact disputed DOM, geometry, timing, or source fact directly. Measured counts and direct probes always outrank eyeballs or votes.
  2. **Persona domain authority second:** If unprobable, the domain-owning persona governs (Student = comprehensibility, Teacher = teaching order, Research Scientist = source truth, Software Engineer = function, Graphic Designer = visual legibility, Plain-English Editor = sentence wording, Structural Reviewer = macro page shape).
  3. **Open escalation third:** Record surviving cross-domain tensions open with both positions verbatim for `main` (and the user if `main` cannot rule); never drop a dispute silently.

## Anti-Blindspot Verification Protocol (Preventing Missed Defects)

Apply these six rules on every systemic fix so defects never slip past narrow checks:

1. **Cross-check source against derived artifacts:** Never census only the compiled output (e.g. compiled sidecars or built HTML). Cross-check primary source files (`*-script.json`, modular `sections/*.html`, `figures/*.svg`) against derived outputs AND live rendered DOM so unpropagated fields (such as missing second-narrator `speaker` tags) fail immediately.
2. **Gate the visual class, never one markup shape:** Write rendered error gates that measure the visual property itself at `390px` dark and light (bounding-box width share, centering offset, computed effective font-size bounds, computed contrast, visible element count across all sibling classes like `.paper-caption`/`.fig-cap`/`.caption`) instead of matching only the one HTML tag you just fixed.
3. **Seed a failing fixture for every new gate:** Every new gate requires a unit test with a synthetic failing fixture proving the gate actually exits non-zero on a single violation before trusting a `0`-error fleet sweep.
4. **Delete page-local CSS defeats directly:** Never stop at layering shared `!important` rules. Grep the entire repo for competing page-local rules (negative margins, fixed mobile grids, hardcoded colors, oversized step dots) and remove or fix every competing source rule.
5. **Exercise every structural variant and state transition:** Never stop after verifying one happy-path page. Test every distinct structural shape (e.g. every `topicAnchor` kind including missing/fallback, plus adjacent-paragraph answers and section transitions) across `before -> active -> follow-up -> cleared` states in both dark and light themes.
6. **Sync docs and keep commit wording honest in the same pass:** Update `SKILL.md` gate ranges, handoff docs, and counts in the same commit as the code fix, and never write `"all"`, `"done"`, `"zero remaining"`, or full-fleet pass claims in commit messages before live user verification.
