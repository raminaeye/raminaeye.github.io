---
trigger: always_on
---

# Anti-Blindspot Verification Protocol (`raminaeye.github.io`)

Apply these six rules on every systemic fix and audit in this repository:

1. **Cross-check source → derived → rendered:** Never census only compiled sidecars or built HTML. Cross-check primary sources (`podcasts/*-walkthrough-script.json`, modular `tutorials/*/*/sections/*.html`, `figures/*.svg`) against derived outputs AND live rendered DOM so unpropagated fields (such as missing second-narrator `speaker` or `topicAnchor`) fail immediately.
2. **Gate the visual property across all markup shapes:** Write rendered error gates that measure the actual visual property at `390px` dark and light (bounding-box width share, centering offset, computed effective font-size bounds, computed contrast, visible element count across all sibling classes like `.paper-caption`, `.fig-cap`, `.caption`) rather than matching only one HTML tag.
3. **Seed a failing fixture for every new gate:** Every new gate requires a unit test with a synthetic failing fixture proving the gate exits non-zero on a single violation before trusting a `0`-error fleet sweep.
4. **Delete competing page-local CSS rules directly:** Never stop at layering shared `!important` rules. Grep the entire repo for competing page-local rules (negative margins, fixed mobile grids, hardcoded colors, oversized step dots) and remove or fix every competing source rule.
5. **Exercise every structural variant and state transition:** Never stop after verifying one happy-path page. Test every distinct structural shape (e.g. every `topicAnchor` kind including missing/fallback, adjacent-paragraph answers, and section transitions) across `before -> active -> follow-up -> cleared` states in both dark and light themes.
6. **Sync docs and keep commit wording honest in the same pass:** Update `SKILL.md` / `FOR-MUSE.md` gate ranges and counts in the same commit as the code fix, and never write `"all"`, `"done"`, `"zero remaining"`, or full-fleet pass claims in commit messages before live user phone confirmation.
