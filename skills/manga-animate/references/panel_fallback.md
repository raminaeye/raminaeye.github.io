# Panel Detection Fallback

`bin/manga_animate.py` splits pages along white gutters confirmed by dark panel border lines: full-width horizontal gutters split bands, vertical gutters split bands right-to-left into cells, stacked cells split horizontally when bordered on both sides, and staggered multi-column panels merge when no vertical border separates them.

## When Automatic Detection Fails
- Panels overlap or have no gutters (borderless layouts).
- Artwork bleeds across gutters from edge to edge.
- The page is a full-bleed splash panel with floating inset boxes.
- Colorized pages have tinted non-white gutters (pass `--panel-source BW_IMAGE` first if a clean black-and-white scan exists).

## Fallback Procedure
1. **Stop on bad preview:** inspect `--preview`; if panel count, bounding boxes, or right-to-left reading order are wrong, do not render the automatic tour.
2. **Single-panel splash page:** run `--mode dust --panel 0` directly when the full page acts as one panel.
3. **Complex or overlapping layouts:** crop individual panels manually with an image tool in reading order, then run `bin/manga_animate.py` on each crop with `--mode dust` or assemble the sequence manually. Never ship a wrong-order tour.
