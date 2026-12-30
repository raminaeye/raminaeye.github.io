---
name: manga-animate
description: Deterministically animate manga pages and panels into short MP4 motion clips using crops, gentle zooms, crossfades, and background dust or speed-line motion without redrawing art.
---

# Manga Animate

## Quick Start (Run First)

```bash
python3 skills/skill-authoring-and-testing/tools/skill_guard.py start manga-animate
python3 skills/skill-authoring-and-testing/tools/skill_guard.py ack manga-animate <token>
python3 skills/skill-authoring-and-testing/tools/skill_guard.py gate manga-animate --set clip_mp4=<clip.mp4>
```

## Purpose
Deterministically animate manga pages into short MP4 clips. All motion uses crops, gentle zooms, crossfades, subtle speed-line extension, rigid-object vibration, or drifting background dust sprites composited over original pixels. Artwork is never regenerated or recolored.

## Route and File Map
- **Executable CLI:** `bin/manga_animate.py` runs panel detection, annotated preview rendering, `tour` mode, and `dust` mode.
- **Dust candidate selection:** read `references/dust_picking.md` before choosing `--keep` IDs or `--exclude` boxes in dust mode.
- **Unusual panel layouts:** read `references/panel_fallback.md` whenever `--preview` shows borderless, overlapping, bleed, or splash-page panels.

## Workflow
1. **Generate the annotated preview first (main disk scratch, never `/tmp`):**
   - Tour preview: `bin/manga_animate.py INPUT --preview ~/.cache/manga-animate/preview.png --mode tour`
   - Dust preview on panel `N` (0-based reading order): `bin/manga_animate.py INPUT --preview ~/.cache/manga-animate/preview.png --mode dust --panel N`
   - For colorized pages whose gutters are not white, pass `--panel-source BW_ORIGINAL` so panel splits come from clean black-and-white gutters.
2. **Inspect `~/.cache/manga-animate/preview.png` visually:**
   - Confirm green panel boxes and reading-order indices (top to bottom, right to left within each row).
   - If panel boundaries or reading order are wrong, stop and follow `references/panel_fallback.md`.
3. **Select dust sprites carefully (dust mode and `--tour-dust`):**
   - Red boxes in `--preview` propose detached dark marks sorted largest-first (`1..K`); follow `references/dust_picking.md`.
   - Pick only true background dust or mist floating in open white space away from characters, bubbles, and text.
   - Never select text letters, sound effects, eyes, brows, noses, mouths, hands, fingers, clothing folds, or hatching; when unsure, leave the ID out.
   - Pass repeatable `--exclude x0,y0,x1,y1` rectangles in preview-image coordinates (for example `--exclude 370,55,660,435` over a face or bubble) before picking `--keep`.
   - Keep `--panel`, `--exclude`, and `--dust-area` identical between preview and render runs so candidate IDs stay aligned.
4. **Render the MP4:**
   - Full-page panel tour: `bin/manga_animate.py INPUT -o tour.mp4 --mode tour`
   - Single-panel dust drift: `bin/manga_animate.py INPUT -o dust.mp4 --mode dust --panel 0 --keep 3,7,12`
   - Tour with dust on chosen panels: `bin/manga_animate.py INPUT -o tour.mp4 --mode tour --tour-dust "5:3,4,5,6"` (preview each panel in dust mode first).
   - Tour with speed-line extension: add `--tour-extend "6"` so radiating background speed lines extend subtly (`<= 10–15px` strictly inside the panel inset while faces, text, and art stay static).
   - Tour with rigid subject vibration: add `--tour-vibrate "4"` when drawn motion lines indicate a shaking object while background and text stay still.
5. **Verify extracted frames before delivery:**
   - Extract 2 to 3 frames with `ffmpeg` and inspect them visually.
   - Confirm faces, speech-bubble text, and line art are pixel-identical to the source and panel order matches reading direction.

## Output Contract
- **Encoding:** H.264 MP4 (`libx264`, `yuv420p`, CRF `18`, `30` fps, default `--width 1080`, `-an` silent with no audio track; normalize to `1280x720` with `faststart` when 720p web delivery is requested).
- **Colorized inputs:** preserve official color pages as-is; for colorized pages (`manga-colorization-v2` + skin-tone fix), avoid aggressive saturation boosts (`1.8x` tints gutters and breaks gutter splits).
- **Subtle scale and pacing:** cap panel scale at `1.4x` full-page scale with `8px` border padding so text never clips or upscales roughly; hold panels by estimated text density (`~0.4s` per `10` characters, capped at `7.0s`), with smooth crossfades and `2–3s` dust drift cycles.

## Always Apply (Operating Rules)
1. **Pixel operations only:** never use generative video models on manga pages (they redraw faces and hallucinate audio).
2. **Static characters and text:** never warp or animate faces, hands, or dialogue; single-panel motion moves background dust, speed lines, or rigid shaking props only.
3. **Preserve aspect ratio and source files:** letterbox panels on white without stretching or cropping art, and never delete raw page captures.
4. **No unrequested effects:** never add color tints, vignettes, or synthetic particle overlays unless the user explicitly asks.
5. **Fail closed on broken motion:** if panel order or sprite masking breaks on any frame, name the panel and frame, stop, and do not ship the clip.
