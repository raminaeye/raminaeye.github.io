# Panel detection fallback

The helper finds panels by white gutters: full-width horizontal gutters
split the page into bands, vertical gutters split bands into cells, and a
second horizontal pass splits cells that contain stacked panels. Panels
come out in reading order (top to bottom, right to left).

It fails when:
- Panels overlap or have no gutters (borderless panels).
- Gutters are crossed by art that bleeds edge to edge.
- The page is a splash (single full-page panel) with decorative insets.

What to do:
1. Check `--preview`: if panel count or order is wrong, do not render.
2. For a single-panel page, `--mode dust --panel 0` still works.
3. For complex layouts, crop the page into individual panel images by hand
   (any image tool) and run the helper on each crop with `--mode dust`,
   or assemble a tour manually. Do not ship a wrong-order tour.
