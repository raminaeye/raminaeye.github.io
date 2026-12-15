---
name: local-manga-animate
description: Animate manga panels into short motion clips while preserving line art, panel framing, and character consistency.
---

# Manga Animate

## Purpose
Deterministically animate manga pages. All motion is crops, slow zooms, crossfades, and translation of extracted background dust sprites composited over the original pixels. Artwork is never regenerated or recolored.

## Workflow
1. Run the helper on the page image (phone screenshot or clean scan):
   `bin/manga_animate.py INPUT --preview /tmp/preview.png --mode tour`
   For dust mode add `--mode dust --panel N` (panel index in reading order, 0 = first).
   The helper auto-crops screenshots to the page, detects panels, and numbers them green in reading order (top to bottom, right to left).
   Detection uses white gutters confirmed by black border lines, so it handles narrow/dirty gutters and staggered layouts (e.g. a wide panel spanning two columns); unusual layouts fall back to `references/panel_fallback.md`.
2. VIEW the preview. Confirm the panels are correct and the order is right. If detection is wrong the layout is unusual; see `references/panel_fallback.md`.
3. Dust mode only: the preview numbers dust candidates in red. Pick the ones that are truly background dust or mist: dark marks floating in open white background, away from characters, bubbles, and text. NEVER pick text letters, facial features (eyes, brows, nose, mouth), hands, fingers, clothing details, or sound-effect text. When unsure, leave it out. Render with `--keep 3,7,12` using the numbers you picked. To narrow the proposal first, pass `--exclude x0,y0,x1,y1` (repeatable) with rectangles read straight off the preview image, e.g. `--exclude 370,55,660,435` to drop a face region. Coordinates are always in the preview image's pixel space (the auto-cropped page), so what you box in the preview is what gets excluded. Keep `--panel`, `--exclude`, and `--dust-area` identical between the preview run and the render run, or the `--keep` numbers will not match.
4. Render:
   - `bin/manga_animate.py INPUT -o tour.mp4 --mode tour`
   - `bin/manga_animate.py INPUT -o dust.mp4 --mode dust --panel 0 --keep 3,7,12`
   - Tour with dust on specific panels: `bin/manga_animate.py INPUT -o tour.mp4 --mode tour --tour-dust "5:3,4,5,6"` (panel 5 animates dust candidates 3,4,5,6; preview each panel's candidates in dust mode first to pick the keep lists).
   - Tour with speed-line extension: `--tour-extend "6"`. When a panel has speed lines radiating outward (energy/intensity), the existing lines extend subtly (10px max) along their own direction, strictly inside the panel box (verified 0 outside-panel pixels). Faces, text, and art stay static. Keep it subtle: 'animate a bit'.
   - Tour with subject vibration: `--tour-vibrate "4"`. When motion lines surround an object (e.g. snake head shaking), the subject vibrates as a solid unit while the background stays still. The lines tell you which object moves.
5. Verify: extract 2-3 frames with ffmpeg and look at them. Faces, text, and art must be pixel-identical to the source. Then deliver the mp4 with a `sandbox://` link.

## Output Contract
- MP4 (H.264), no audio track. For Boruto: colorized pages use original manga-colorization-v2 output plus fix_skin_tones() (1.8x saturation boost was tried but breaks panel detection by coloring gutters); official color pages preserved as-is.
- Reading order: top to bottom, right to left within each row.
- Motion stays subtle: panels shown at most 1.4x their full-page size (user approved "okay better"; was 4-7x, tried 2.0x/1.2x/1.0x/0.8x); 8px padding; text-based timing (~0.4s per 10 chars, cap 7s); crossfade transitions, dust drifts a few pixels on a 2-3 second cycle. Panel detection need not be perfect, including neighboring parts is fine. Never zoom aggressively; it magnifies upscale artifacts on small panels and makes text harder to read.

## Operating Rules
1. NEVER use generative video for manga animation: it redraws faces and adds audio. Pixel operations only.
2. NEVER animate faces, hands, or speech-bubble text. When unsure whether a candidate is dust, leave it out.
3. Keep the original aspect ratio; letterbox panels on white, never stretch or crop art.
4. Do not add color accents, vignettes, or particle overlays unless the user explicitly asks.
5. Always preview before rendering dust; the candidate list is a proposal, not a decision. See `references/dust_picking.md` for a worked example.
6. Default process, for any skills: unless he says something different, search thoroughly with multiple agents first when it is the first time, plan with multiple agents and adversarial review with fix rounds at the default of 10, then implement and review for at least 3 rounds, and communicate with the sessions that own related work without being asked. Full text: local-default-process.
## Always apply
- Reading order is panel order. Pans move panel to panel, never against reading direction.
- Single panel work drifts background dust only. The panel art itself does not warp.
- Exact timing from measured frames, not estimates.
- Deliver 1280x720, H.264, yuv420p, AAC, faststart, per the video format home in local-anchored-chained-video-generation.
- Verify on extracted frames before delivery.
- Keep raw page captures. Never delete source pages.
- Failure exit: name the panel and frame where motion breaks, stop, do not ship the clip.
- Route selection: spanning routes take the union of mandatory reads. No route fits: fallback, more not less.
