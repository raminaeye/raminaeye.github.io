# The Dark System

Contrast and boundaries are the main look defects. The failed quality plan in the 2026 review had light paper versus surface at 1.06 to 1 and dark at 1.16 to 1, and it removed hairlines for whitespace only. the user called the result ugly, generic, plain and dark, hard to read, and all the same colour with no boundary. Fix contrast and boundaries first. Type and spacing come second. A flat dark page with one colour and no divider fails the look bar, even if every rule about fonts and spacing passes. Judge the look from pictures, never from palette names. (item 1)

## Colour tokens

- Ground #1C1D20. Deepest #141517. Elevated #2A2B2F. One accent #455CE9. These are the Dennis Snellenberg steps. Use them as the starting point, never as a copy without a decision.
- The revised Editorial tokens that passed cold reads: ground #08090C, panel #1A2027, tile #2E3742. Body #F2F4F7, muted #B8C0CC, accent #455CE9 for large text, fills and rules only, light accent text #A9B8FF for numerals and kickers only.
- Gradients never separate. Separation comes from flat colour steps plus solid borders. A gradient wash is not a boundary. The background carries a color gradient with some art or geometry, subtle and professional, in both themes and in print, never pitch black. The background must be detailed and interactive, like a high quality screen saver. Slow moving color, depth, and geometry, while staying subtle and professional and never fighting the text. In print it becomes a calm static gradient. The gradient itself changes in response to the reader: drift and parallax alone are not enough, the gradient must visibly change with the reader's movement. When the gradient is ordered to change, the color itself must change a lot, visibly, as the reader moves through the page. The gradient animation is time-driven as well as scroll-driven: it must differ measurably between two instants with no scroll, and a gradient that only changes on scroll reads as static. A slow drift palette that stays too similar fails. The background gradient is checked where the reader actually is, mid-page at phone width, not only at the top and bottom. A background that is only visible at the page edges is not a background.
- Every canvas and painted surface follows the theme. A hardcoded dark background in a light theme is a defect. (item 20)

## Contrast, measured

- Measure every text token and record its ratio. A palette name is not a measurement.
- Body text #F2F4F7 at 17px with 1.6 line height on ground #08090C measures 18.07 to 1. Headings in white measure 19.91 to 1 on ground, 16.41 to 1 on panel, 12.06 to 1 on tile.
- Muted #B8C0CC measures 10.86 to 1 on ground. Muted text is metadata only: dates, labels, chapter marks. Never use it for body copy.
- The old muted #999D9E is retired for this system. It was part of the unreadable dark on dark complaint.
- Accent #455CE9 is for large text, fills, rules, borders, and indicators only, never for small text on dark. It clears 3 to 1 as large text on ground (3.76 to 1) and on panel (3.09 to 1) but fails on tile (2.27 to 1), so never use it on tile. Small accent text in dark is #A9B8FF, which clears 4.5 to 1 on every dark tone: 10.42 to 1 on ground, 8.58 to 1 on panel, 6.31 to 1 on tile, 8.82 to 1 on #1C1D20, 9.56 to 1 on #141517, 7.40 to 1 on #2A2B2F. In light, small accent text is #455CE9, which clears 4.5 to 1 on all three light tones: 4.90 to 1 on ground, 5.30 to 1 on surface, 4.51 to 1 on tile.

## Boundaries

- Every boundary is a solid 1px #7A8899 border in dark, plus a flat colour step. It clears 3 to 1 on every dark tone: 5.51 to 1 on ground #08090C, 4.54 to 1 on panel #1A2027, 3.34 to 1 on tile #2E3742, 4.66 to 1 on #1C1D20, 5.05 to 1 on #141517, 3.91 to 1 on #2A2B2F. In light the boundary is a solid 1px #66788A border, which clears 3 to 1 on every light tone: 4.20 to 1 on ground #F5F6F8, 4.55 to 1 on surface #FFFFFF, 3.86 to 1 on tile #E9EDF1. The old dark token #4A5768 is retired: it failed 3 to 1 in every dark tone (2.71, 2.23, 1.64). The old light hair #8A97A5 is retired: it failed 3 to 1 in every light tone (2.75, 2.98, 2.53). Hairlines alone at 1.38 to 1 in light or near 1 to 1 paper versus surface do not divide. The boundary tokens are prescribed by feedback-list item 19 but unbuilt: no mockup has ever rendered #7A8899 or #66788A (the chosen V3A fixed build uses #4A5768 everywhere, build_v3a_fixed.py:67), so they have passed no cold read and the 'passed cold reads' claim does not cover them; either the resume session rebuilds the chosen mockup with these boundaries and cold-reads it, or the unbuilt status stands.
- Never remove a divider without a replacement boundary in the same step. Specify the replacement, with spacing values plus a visible divider, tint, or card edge, and a pass threshold a cold reader can judge.
- Open panels sit on a surface that is visibly different from the paper. If surface against paper is near 1 to 1, the open panel has no visible field.
- A cold reader must be able to name where one job ends and the next begins at 1280 and at 390, in dark and in light. Counting removed rules is not a separation check.

## Type

- The font pick, delegated by the owner: Work Sans for headings, numbers and body, IBM Plex Mono for labels and data only, no Inter anywhere. Space Grotesk is rejected and must not be prescribed. Record the pick and the reason, one scale, same sizes. (item 28, the user's wording 2026-11-30: "you figure it out".) Body text is regular 400 only. Bold is used only on the name and section heads. Verify by computed size and weight at desktop and phone width, never by CSS inspection.
- Inter was rejected by the owner in this round. Do not default to it. The revised Editorial variants used Source Sans 3 throughout, and Newsreader serif display plus IBM Plex Sans body; those are superseded by the pick above, not live choices.
- Show the font name on each mockup. The owner judges fonts from pictures, never from a name in a plan.
- One type scale, six steps, used everywhere with no exceptions. Audit every heading, label, number, pill, and link by computed size and fix every straggler. A scale that lives in a note but not in the file is not a scale. A scale break needs his explicit confirmation. Until he confirms a new scale, a scale break in any new file, including his own revision, is a finding, not a restyle. If he confirms the new scale it becomes the standing scale. The six steps are 48px name desktop and 28px phone, 28px section headings, 22px job titles and the standfirst hook, 17px body and hook/outcome lines, 14px labels, 12px metadata and contact row. The steps are pinned by the V3A fixed mockup's computed-size audit (look-mockups-v2/README.md 'Type scale' section, which says 'six steps' but lists seven sizes; the 32px numbers step is dropped, six is the count): .rail .name 48px desktop and 28px phone, .sec-head h2 28px, .co and .rail .hook 22px, body and .sec-hook/.outcome 17px, labels 14px, metadata and contact row 12px, all !important overrides in the fix section (lines 838-1000). Section headings are 28px, not 22px; 22px is job titles and the standfirst hook. The 19px hook/outcome and 12.5px contact steps in the earlier text were pre-fix base-CSS values, overridden by the fix section (19px survives only as a phone override at line 955, not a scale step); they are dropped. The parent ruled six steps maximum, and the 32px numbers step is dropped, per the corrections file 2026-11-30 18:52 CET. (item 3)
- Display type for the name is capped at 48px for the chosen look (V3A, the Live Backbone), weight 800, tracking minus 0.035em. The name fits one line on a 390px phone with room to spare. A claimed phone size is not proof: verify by screenshot-reading the phone first screen, not by scrollWidth. If the name is the biggest thing on the page, the work is not. The Editorial clamp 56 to 96px and the revised-variant 72px cap are superseded and do not govern. (item 2, the user's wording 2026-11-30: "my name is too big"; the V3A build claimed 34px phone, one line, 0px overflow, and his screenshot showed the name cut off at the right edge.)
- Body is at least 17px. Smallest text at 390 is 12px, clearing the 11.6px floor from the companion skill. Plate labels never shrink below that floor to fit.

- Text gets structure from color and boundaries, not one color throughout. Different colors, highlights, or shapes around each part, so a reader can tell at a glance what belongs where. For example one color per section or role carried through the headings, the text, and the plates. Contrast stays readable in both themes and in print.

- Role bullets are never dense bare paragraphs. They get structure, color and boundaries, the same as every other text on the page.

## Compactness

- No wasted space. The owner flagged a screenshot where each contact link sat on its own full line with big gaps, eating a whole screen.
- Contact links sit in one compact inline row at 12px with dot separators: one line at 1280, two lines at 390. No short link or single word gets its own full line anywhere on the page. Every line must earn its height, and wasted vertical space is a defect, not a style. (item 4)
- The hook is widened to 72ch so it reads in two lines instead of four. The name fits one line at 1280.
- The first screen holds the name, the one line, the four headline numbers, and the start of Summary at both 1280 and 390 in dark. If the first screen holds only a header, the layout is too tall.
- Tighten vertical spacing throughout, but keep a solid 2px top rule on sections and bordered panel cards for jobs. Compactness is not the removal of boundaries.

## Logos

- Every institution gets its official logo, not just employers. For UIUC use the official Block I from brand.illinois.edu, orange #FF5F07 and navy #13294B, unaltered, reversed white on the dark theme. (item 32)
