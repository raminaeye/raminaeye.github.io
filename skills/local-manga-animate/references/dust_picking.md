# Dust picking guide

The helper proposes dust candidates automatically, but it cannot reliably
tell background dust apart from text letters, facial features, or art
details. The `--preview` image is the decision tool: red boxes are numbered
largest-first. Pick with `--keep`.

## What counts as dust
- Dark streaks, specks, or mist marks floating in open white background.
- Usually found along panel edges, the top band, or empty background areas.
- Clearly separated from characters, speech bubbles, and text.

## What is never dust
- Text letters, even single ones (`I`, `A`, `O`). They cluster in lines
  inside speech bubbles.
- Facial features: eyes, eyebrows, nose lines, mouth, face marks, ears.
- Hands, fingers, fingernails.
- Clothing folds, armor bands, belt details.
- Sound-effect text (`HUFF`, `FWOOSH`) and its outlines.
- Hatching or screentone patterns.

## Worked example (Boruto page, top panel)
The auto-detection proposed ~74 candidates on the top panel. The correct
picks were the ~9 marks in the top background band (streaks above the
villain's head, clear of the hair) plus 4 tiny specks on clean white at
mid-left. Everything inside the three speech bubbles, the eyes, eyebrows,
the vertical face mark, ears, arm bands, hand nails, and the streak over
the hatched background on the right were left out.

When only a few good pieces exist, that is fine. Animating 5 true dust
pieces looks right; animating one letter looks broken.

## Tightening the proposal
- `--exclude x0,y0,x1,y1` (page coordinates, repeatable) removes a region,
  e.g. a face or a bubble, from candidacy before numbering.
- `--dust-area MIN,MAX` adjusts the component size band (default 80,30000).
- If the panel has no real background dust, skip dust mode; the tour mode
  alone is the correct output.
