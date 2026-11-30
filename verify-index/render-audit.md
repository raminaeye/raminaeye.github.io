# Render audit: index
- Target: file:///home/hatch/workspace/website-fix/push-nav-sweep.qBZbZx/index.html

## desktop (1280px wide, page height 2371px)
- horizontal overflow: 0px -> PASS
- images: 1 total, 0 broken, 0 clipped past right edge
- visible interactive controls: 36

## phone (390px wide, page height 3537px)
- horizontal overflow: 0px -> PASS
- images: 1 total, 0 broken, 0 clipped past right edge
- visible interactive controls: 34

- console errors: 2 (see console-errors.txt; sandbox CDN blocks are artifacts, not defects)
- VERDICT: PASS on overflow + broken + past-viewport images. A clipped image inside an intentionally scrollable figure container can be by design; check the screenshot before treating it as a defect. A human still reads the screenshots before calling the page good (testing-craft rule 4).