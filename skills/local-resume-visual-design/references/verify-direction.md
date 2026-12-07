# Verify a Direction

Verification is render based, never grep based and never palette based. A direction is verified only when a cold reader has read its rendered mockups and named the result.

## Render checks

- Render every direction at 1280 and 390, in dark and in light, first screen plus one job entry. That is the minimum set. The v2 and v3 rounds rendered 8 states per variant.
- Overflow is 0px in every state. Console errors are 0 in every state. Record both numbers per state, not as a summary.
- Smallest text at 390 is 12px, clearing the 11.6px floor. Measure it, do not estimate it.
- Screenshot-read the phone first screen at 390px by eye: the name fits one line with room to spare, and nothing is cut off at the right edge. scrollWidth 0px does not prove nothing is cut off. (items 2 and 23)
- Fonts are vendored locally. No font fetch at render time. A mockup that depends on a live font fetch is unverified.

## Cold read

- Screenshot read every first screen and every job shot cold, at desktop and phone widths, in dark. A cold read means reading what is on the screen, not what the builder intended.
- Fix what the cold read finds, then re-render and re-read. A fix without a re-read is unverified.
- A phone fix is verified by screenshot-reading the phone first screen at 390px, by eye, after the fix lands. A builder claim and a reviewer claim that both say clean do not override a phone screenshot that shows a cut; the screenshot governs. (item 23)
- The cold reader must be able to name where one job ends and the next begins, read every line of body text without strain, and say what the thesis is in one sentence. If any of those fails, the direction fails, even when every token is in range.

## Contrast and boundary checks

- Record a measured contrast ratio for every text token: body, headings, muted metadata, accent text, numerals. A ratio stated from a palette name fails.
- Record the boundary check per state: ground versus panel versus tile as three distinct tones, each boundary a solid 1px border with its measured ratio. The boundary tokens are #7A8899 in dark and #66788A in light; each must clear 3 to 1 on every tone in its theme. A boundary that exists only in the stylesheet fails. These tokens are that case today: they are prescribed by feedback-list item 19 but unbuilt, never rendered in any mockup, so the 'passed cold reads' claim does not cover them; the check passes only once the resume session builds and cold-reads them.
- Check the dark opacity boosts and any hardcoded canvas background in both themes. The Adobe canvas background hardcoded to #0E1620 read as a dark slab in light theme and was flagged in the adversarial review. Name every hardcoded colour in the check.

## Test briefs

- A test brief must name neither the skill's rules nor the scored behaviours. A neutral brief is preserved verbatim in the test log. A comparison run from a contaminated brief proves nothing and must be re-run, not filed as a verdict. (item 26)

## What verification does not cover

- Print, plate animation phases beyond the single sampled frame, and the full page scroll below the first screen were not checked in the mockup rounds. Name them as untested, never as passed.
- A rest-frame check is not a plate check: every animated plate is sampled across its full cycle, in every state that matters, at desktop and phone. (item 24)
- The companion skill governs the full gate on the built resume: three fresh cold agents, every interactive element exercised, print exactly 3 pages. This file verifies mockup directions only. A direction that passes here still faces that gate when it is built.
- Anything a fixture cannot prove is UNTESTED, named in the report, never rounded up to a pass.
