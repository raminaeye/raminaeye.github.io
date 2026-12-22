# Dust Picking Guide

The CLI proposes dust candidates automatically, but connected-component labeling cannot distinguish background dust from isolated text letters, facial features, or small art strokes. Always inspect the `--preview` PNG: red candidate boxes are numbered largest-first (`1..K`) for `--keep`.

## What Counts as Dust
- Dark streaks, specks, or mist marks floating in open white background.
- Marks along outer panel edges, top sky/air bands, or empty background regions.
- Components clearly separated from characters, speech bubbles, and dialogue text.

## What Is Never Dust
- Text letters, including single characters (`I`, `A`, `O`) inside speech bubbles.
- Facial features: eyes, eyebrows, nose lines, mouth, cheek or forehead marks, and ears.
- Hands, fingers, and fingernails.
- Clothing folds, armor bands, and belt details.
- Sound-effect lettering (`HUFF`, `FWOOSH`) and its outlines.
- Hatching or screentone shading patterns.

## Worked Selection Example
- On a dense action top panel where auto-detection proposed `74` candidates, only `13` were true background dust: `9` streaks in the open top band clear of the character's hair plus `4` small specks on clean white at mid-left.
- Every candidate inside the three speech bubbles, eyes, eyebrows, facial markings, ears, arm bands, fingernails, and hatched right-side background was excluded.
- Animating `5` genuine dust specks reads cleanly; animating `1` stray letter or pupil ruins the clip.

## Tightening the Candidate Proposal
- `--exclude x0,y0,x1,y1` (repeatable, in auto-cropped preview-image coordinates) strips faces or speech bubbles before numbering.
- `--dust-area MIN,MAX` tunes the connected-component pixel-area band (default `80,30000`).
- Keep `--panel`, `--exclude`, and `--dust-area` identical between preview and render runs so candidate IDs match.
- If a panel contains no genuine open-background dust, skip dust mode and render `tour` mode alone.
