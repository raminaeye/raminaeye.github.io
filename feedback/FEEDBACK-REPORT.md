# Feedback Report (Absorbed & Cleared 2026-12-23)

All 2026-12-22 / 2026-12-23 feedback items have been triaged, fixed, codified into generic executable scripts + automated tests, and handed back to Muse in `feedback/FOR-MUSE.md`.

Append new `work` or `collect only` items below this line.

## Dark figure mat inverted light, 2026-12-23 11:20 EST screenshot, collect only

Ramin sent a phone screenshot of Introduction to Multitask Learning Figure 2, shared trunk, heads, and losses, and said diagrams are still messed up, white and dark messed up. In dark theme the figure sat on a large light gray mat, the boxes were black, and the forward pass and gradient flow legend glyphs sat in light pills. This is a whole class defect in the shared mechanism, not one page.

Root cause found in tutorial-nav.js. Two shared dark rules fought each other. One rule gave every non-adaptive figure svg and canvas a dark background, border, padding, and shadow. A second rule applied filter invert(0.92) hue-rotate(180deg) to the same non-adaptive svg and canvas so light designed diagrams read in dark. The filter inverts the element's own background too, so the dark mat became light gray, white boxes became black, and the 10px padding around tiny legend svg glyphs became light pills. The parent panel was correctly darkened by fixDarkModeInlineColors, which made the light mat stand out even more.

Fix applied in the shared mechanism. Non-adaptive svg and canvas that invert now carry no background, border, padding, or shadow of their own, so the dark surface comes from the parent panel and only the diagram ink inverts. The canvas-wrap mat stays dark because the wrap itself does not invert. Figure, demo, and diagram legend text gets a readable dark theme color in the shared sheet. Light theme is untouched. Cache versions bumped with the change.

Skill lesson for Gemini, collect only, no skill edit made here. The diagram contract and dark audit must check the composed result, not each rule alone. A dark mat rule plus an invert filter on the same element is a contradiction that source greps and adaptive only checks will never catch. The gate needs a rendered dark check at phone width after reload on a page with a non-adaptive figure and a legend, sampling the figure mat pixels, and it must fail on any light mat, light pill, or black box on light ground. Every shared dark rule that touches a filtered element must state whether its colors are pre-filter or post-filter. Adaptive migration does not close this class while any non-adaptive figure remains, because the fallback path is what readers see.
