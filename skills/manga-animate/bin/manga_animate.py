#!/usr/bin/env python3
"""manga_animate: deterministic manga page animation.

All motion is crops, slow zooms, crossfades, and translation of extracted
background dust sprites composited over the ORIGINAL pixels. Artwork is never
regenerated, never recolored. No audio track.

Modes:
  tour  full page -> panels in reading order (slow push-in each) -> full page
  dust  single panel, slow zoom + drifting background dust/mist sprites

Requires: python3, Pillow, numpy, scipy, ffmpeg.
"""
import argparse
import math
import random
import subprocess
import sys
from collections import deque

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops
from scipy import ndimage


# ---------------------------------------------------------------- detection

def crop_page(a):
    """Bounding box of the near-white page inside a screenshot.
    
    For colorized pages (non-white backgrounds), falls back to full image
    if the detected region is suspiciously small.
    """
    mask = (a > 200).all(axis=2)
    rows = mask.mean(axis=1)
    cols = mask.mean(axis=0)
    yi = np.where(rows > 0.5)[0]
    xi = np.where(cols > 0.5)[0]
    if len(xi) == 0 or len(yi) == 0:
        # No white region found (colorized page), use full image
        h, w = a.shape[:2]
        return 0, 0, w-1, h-1
    x0, x1 = int(xi.min()), int(xi.max())
    y0, y1 = int(yi.min()), int(yi.max())
    # If detected region is too small (<50% of image), it's a false detection
    # on a colorized page; use full image instead
    h, w = a.shape[:2]
    if (x1 - x0) < w * 0.5 or (y1 - y0) < h * 0.5:
        return 0, 0, w-1, h-1
    return x0, y0, x1, y1


def gutter_runs(frac, thresh, minlen):
    idx = np.where(frac > thresh)[0]
    runs = []
    if len(idx) == 0:
        return runs
    s = prev = int(idx[0])
    for i in (int(v) for v in idx[1:]):
        if i == prev + 1:
            prev = i
        else:
            if prev - s + 1 >= minlen:
                runs.append((s, prev))
            s = prev = i
    if prev - s + 1 >= minlen:
        runs.append((s, prev))
    return runs


def complement(runs, lo, hi, minlen):
    segs = []
    cur = lo
    for a, b in runs:
        if a - cur >= minlen:
            segs.append((cur, a))
        cur = b + 1
    if hi - cur >= minlen:
        segs.append((cur, hi))
    return segs


def vertical_borders(dark, by0, by1, x_lo, x_hi, min_cover=0.55,
                     max_width=8):
    """Find thin vertical black lines (panel borders) spanning most of the
    band. Returns x-centers. Used to CONFIRM white-gap candidates, not
    alone: art can contain thin dark edges."""
    band = dark[by0:by1, x_lo:x_hi]
    bh = band.shape[0]
    darkfrac = band.mean(axis=0)
    xs = []
    for x in np.where(darkfrac > 0.5)[0]:
        col = band[:, int(x)]
        d = np.diff(col.astype(np.int8))
        starts = list(np.where(d == 1)[0] + 1)
        ends = list(np.where(d == -1)[0])
        if col[0]:
            starts = [0] + starts
        if col[-1]:
            ends = ends + [bh - 1]
        longest = max((e - s + 1 for s, e in zip(starts, ends)), default=0)
        if longest > min_cover * bh:
            xs.append(x_lo + int(x))
    # cluster adjacent columns into lines; drop wide (art masses)
    clusters = []
    for x in sorted(xs):
        if clusters and x - clusters[-1][-1] <= 6:
            clusters[-1].append(x)
        else:
            clusters.append([x])
    centers = [sum(c) // len(c) for c in clusters if len(c) <= max_width]
    # merge double borders (two lines of one panel boundary)
    merged = []
    for x in sorted(centers):
        if merged and x - merged[-1] <= 25:
            merged[-1] = (merged[-1] + x) // 2
        else:
            merged.append(x)
    return merged


def horizontal_borders(dark, by0, by1, x_lo, x_hi, min_cover=0.55,
                       max_width=8):
    """Thin horizontal black lines spanning most of a cell's width.
    Returns y-centers. Confirmation signal for horizontal splits."""
    band = dark[by0:by1, x_lo:x_hi]
    bw = band.shape[1]
    darkfrac = band.mean(axis=1)
    ys = []
    for y in np.where(darkfrac > 0.5)[0]:
        row = band[int(y), :]
        d = np.diff(row.astype(np.int8))
        starts = list(np.where(d == 1)[0] + 1)
        ends = list(np.where(d == -1)[0])
        if row[0]:
            starts = [0] + starts
        if row[-1]:
            ends = ends + [bw - 1]
        longest = max((e - s + 1 for s, e in zip(starts, ends)), default=0)
        if longest > min_cover * bw:
            ys.append(by0 + int(y))
    clusters = []
    for y in sorted(ys):
        if clusters and y - clusters[-1][-1] <= 6:
            clusters[-1].append(y)
        else:
            clusters.append([y])
    centers = [sum(c) // len(c) for c in clusters if len(c) <= max_width]
    merged = []
    for y in sorted(centers):
        if merged and y - merged[-1] <= 25:
            merged[-1] = (merged[-1] + y) // 2
        else:
            merged.append(y)
    return merged


def _dedupe_close(pts, tol=20):
    out = []
    for p in sorted(pts):
        if out and p - out[-1] < tol:
            out[-1] = (out[-1] + p) // 2
        else:
            out.append(p)
    return out


def detect_panels(page, min_panel=120):
    """Split page into panels via white gutters, confirmed by black border
    lines. A split needs a white gap; narrow/dirty gaps additionally need
    a nearby border line, and white gaps need a nearby border line to
    count (bare white space inside a panel is not a split).
    Returns rects in reading order: top to bottom, right to left."""
    ph, pw = page.shape[:2]
    gray = page.mean(axis=2)
    white = gray > 200
    mx, my = int(pw * 0.035), int(ph * 0.015)

    rowfrac = white[:, mx:pw - mx].mean(axis=1)
    hg = gutter_runs(rowfrac, 0.995, 4)
    bands = complement(hg, my, ph - my, min_panel)

    panels = []
    dark = gray < 100
    for by0, by1 in bands:
        colfrac = white[by0:by1, :].mean(axis=0)
        strict = [(a + b) // 2 for a, b in gutter_runs(colfrac, 0.985, 4)
                  if a > mx // 2 and b < pw - mx // 2]
        relaxed = [(a + b) // 2 for a, b in gutter_runs(colfrac, 0.90, 3)
                   if a > mx // 2 and b < pw - mx // 2]
        blines = vertical_borders(dark, by0, by1, mx, pw - mx)
        # a boundary is a strict white gutter, or a relaxed white gap
        # confirmed by a nearby border line
        bounds = list(strict)
        for w in relaxed:
            near = [b for b in blines if abs(w - b) <= 25]
            if near:
                bounds.append((w + near[0]) // 2)
        bounds = _dedupe_close(
            b for b in bounds if b > mx + 15 and b < pw - mx - 15)
        edges = [mx] + bounds + [pw - mx]
        cells = [(edges[i], edges[i + 1]) for i in range(len(edges) - 1)
                 if edges[i + 1] - edges[i] >= min_panel]
        cells = sorted(cells, key=lambda c: -c[0])  # right to left
        for cx0, cx1 in cells:
            subfrac = white[by0:by1, cx0:cx1].mean(axis=1)
            shg = [(a + by0, b + by0)
                   for a, b in gutter_runs(subfrac, 0.99, 4)
                   if a > 3 and b < (by1 - by0) - 3]
            hlines = horizontal_borders(dark, by0, by1, cx0, cx1)
            # a split needs border lines near BOTH edges of the white gap;
            # bare white space inside a panel (art background) is not a split
            hbounds = []
            for a, b in shg:
                if (any(abs(a - l) <= 15 for l in hlines) and
                        any(abs(b - l) <= 15 for l in hlines)):
                    hbounds.append((a + b) // 2)
            hbounds = _dedupe_close(
                h for h in hbounds if h > by0 + 15 and h < by1 - 15)
            hedges = [by0] + hbounds + [by1]
            rows = [(hedges[i], hedges[i + 1])
                    for i in range(len(hedges) - 1)
                    if hedges[i + 1] - hedges[i] >= min_panel]
            for ry0, ry1 in rows:  # top to bottom
                panels.append((cx0, ry0, cx1, ry1))
    return _merge_staggered(panels, dark)


def _merge_staggered(panels, dark):
    """Merge adjacent panels that overlap in y and lack a vertical border
    between them in the overlap (e.g. a wide panel spanning two columns
    of the row above, like WAFT)."""
    if len(panels) < 2:
        return panels
    # union-find over panel indices
    parent = list(range(len(panels)))
    def find(a):
        while parent[a] != a:
            parent[a] = parent[parent[a]]
            a = parent[a]
        return a
    def union(a, b):
        ra, rb = find(a), find(b)
        if ra != rb:
            parent[rb] = ra
    def rect(idx):
        return panels[idx]
    # try all ordered pairs (left, right)
    for i in range(len(panels)):
        for j in range(len(panels)):
            if i == j:
                continue
            x0, y0, x1, y1 = rect(i)
            ox0, oy0, ox1, oy1 = rect(j)
            # j must be a right neighbor of i
            if abs(ox0 - x1) > 10:
                continue
            oy_lo, oy_hi = max(y0, oy0), min(y1, oy1)
            overlap = oy_hi - oy_lo
            if overlap < 0.6 * min(y1 - y0, oy1 - oy0):
                continue
            bl = vertical_borders(dark, oy_lo, oy_hi,
                                  x1 - 30, x1 + 30, min_cover=0.5)
            if not any(abs(b - x1) <= 20 for b in bl):
                union(i, j)
    # build merged rects
    groups = {}
    for i in range(len(panels)):
        groups.setdefault(find(i), []).append(panels[i])
    merged = []
    for g in groups.values():
        x0 = min(p[0] for p in g); y0 = min(p[1] for p in g)
        x1 = max(p[2] for p in g); y1 = max(p[3] for p in g)
        merged.append((x0, y0, x1, y1))
    # reading order: top to bottom, right to left within rows
    out = []
    rows = []
    for p in sorted(merged, key=lambda p: p[1]):
        placed = False
        for r in rows:
            if abs(p[1] - r[0][1]) < 60:
                r.append(p)
                placed = True
                break
        if not placed:
            rows.append([p])
    for r in rows:
        r.sort(key=lambda p: -p[0])
        out.extend(r)
    return out


def dust_candidates(panel, exclude=(), area=(80, 30000)):
    """Propose background dust/mist sprites: detached dark components in a
    sane size band, excluding the main art mass, border-touching pieces,
    and full-bleed art. This is a PROPOSAL: text letters and art details
    can appear among the candidates. The caller must verify with --preview
    and pick via --keep (see SKILL.md); never animate faces or text.
    Returns (label_image, [ids]) sorted largest-first."""
    gray = panel.mean(axis=2)
    h, w = gray.shape
    dark = gray < 100
    lab, n = ndimage.label(dark)
    if n == 0:
        return lab, []
    sizes = ndimage.sum(dark, lab, range(1, n + 1))
    drop = int(np.argmax(sizes)) + 1  # main art mass
    objs = ndimage.find_objects(lab)
    cents = ndimage.center_of_mass(dark, lab, range(1, n + 1))
    sel = []
    for i in range(1, n + 1):
        if not (area[0] <= sizes[i - 1] <= area[1]):
            continue
        if i == drop:
            continue
        ysl, xsl = objs[i - 1]
        bw, bh = xsl.stop - xsl.start, ysl.stop - ysl.start
        if bw * bh > 0.5 * h * w:
            continue  # full-bleed art / panel border
        cy, cx = cents[i - 1]
        ys, xs = np.where(lab == i)
        if ys.min() <= 1 or xs.min() <= 1 or ys.max() >= h - 2 or xs.max() >= w - 2:
            continue
        if any(r[0] <= cx <= r[2] and r[1] <= cy <= r[3] for r in exclude):
            continue
        sel.append(i)
    sel.sort(key=lambda i: -sizes[i - 1])  # largest first; --keep uses this order
    return lab, sel


# ---------------------------------------------------------------- rendering

def smooth(t):
    return t * t * (3 - 2 * t)


def fit(img, W, H):
    w, h = img.size
    s = min(W / w, H / h)
    nw, nh = int(w * s), int(h * s)
    r = img.resize((nw, nh), Image.LANCZOS)
    canvas = Image.new("RGB", (W, H), (255, 255, 255))
    canvas.paste(r, ((W - nw) // 2, (H - nh) // 2))
    return canvas, s


def fit_panel(img, W, H, page_scale, max_boost=1.4):
    """Fit a panel to the canvas, as large as possible without cropping.
    
    Panels are scaled up to 1.4x their full-page size, filling the frame
    as much as possible while guaranteeing no text is cut off.
    The user wants panels BIG in the frame.
    Perfect panel cuts are not required; including neighboring parts is fine.
    """
    w, h = img.size
    # scale that would fill the canvas, with 5% margin for Ken Burns
    fill_s = min(W / w, H / h) * 0.95
    # max allowed: max_boost times the page scale
    max_s = page_scale * max_boost
    s = min(fill_s, max_s)
    # Double-check: ensure scaled dimensions fit in canvas
    nw, nh = int(w * s), int(h * s)
    if nw > W or nh > H:
        s = min(W / w, H / h) * 0.95
        nw, nh = int(w * s), int(h * s)
    r = img.resize((nw, nh), Image.LANCZOS)
    canvas = Image.new("RGB", (W, H), (255, 255, 255))
    canvas.paste(r, ((W - nw) // 2, (H - nh) // 2))
    return canvas, s


def kenburns(base, n, z0, z1, W, H, dx=0, dy=0):
    for i in range(n):
        t = i / (n - 1) if n > 1 else 0
        e = smooth(t)
        z = z0 + (z1 - z0) * e
        cw, ch = W / z, H / z
        cx = W / 2 + dx * (e - 0.5)
        cy = H / 2 + dy * (e - 0.5)
        x0 = min(max(cx - cw / 2, 0), W - cw)
        y0 = min(max(cy - ch / 2, 0), H - ch)
        crop = base.crop((int(x0), int(y0), int(x0 + cw), int(y0 + ch)))
        yield crop.resize((W, H), Image.LANCZOS)


def open_encoder(out, W, H, fps):
    return subprocess.Popen(
        ["ffmpeg", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24",
         "-s", f"{W}x{H}", "-r", str(fps), "-i", "-",
         "-c:v", "libx264", "-pix_fmt", "yuv420p",
         "-crf", "18", "-preset", "medium", "-an", out],
        stdin=subprocess.PIPE,
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def write_with_crossfade(proc, segments, xfade=12):
    """segments: iterable of frame generators. Crossfades between them."""
    tail = deque(maxlen=xfade)
    for gen in segments:
        gen = iter(gen)
        if tail:
            head = [next(gen) for _ in range(xfade)]
            for j in range(xfade):
                a = smooth((j + 1) / (xfade + 1))
                fr = Image.blend(tail[j], head[j], a)
                proc.stdin.write(fr.tobytes())
                tail.append(fr)
        for fr in gen:
            proc.stdin.write(fr.tobytes())
            tail.append(fr)


def detect_speed_lines(panel):
    """Find speed/motion line pixels: thin dark structures on white
    background, excluding text and facial features (which are thicker).
    Returns a boolean mask. These are the lines artists draw to convey
    movement; animating them (and only them) is safe."""
    from scipy import ndimage
    gray = panel.mean(axis=2)
    h, w = gray.shape
    dark = gray < 120
    white = gray > 200
    # thin structures via distance transform
    dist = ndimage.distance_transform_edt(dark)
    thin = dark & (dist < 4) & (dist > 0)
    # must be on predominantly white background (isolated lines, not edges
    # of black masses); check 9x9 neighborhood whiteness
    white_frac = ndimage.uniform_filter(white.astype(float), size=9)
    isolated = thin & (white_frac > 0.55)
    # drop tiny specks and huge blobs; keep line-sized components
    lab, n = ndimage.label(isolated)
    if n == 0:
        return np.zeros((h, w), dtype=bool)
    sizes = ndimage.sum(isolated, lab, range(1, n + 1))
    keep = [i for i in range(1, n + 1) if 25 < sizes[i - 1] < 4000]
    return np.isin(lab, keep)


def vibrate_region(panel_np, region_mask, fps, dur, freq=8.0, amp=6.0):
    """Vibrate the object as a rigid body: shift its bounding box content.
    The whole block (including white interior) moves together, so the
    object reads as solid, not just an outline wiggling."""
    import math
    from PIL import Image
    h, w = panel_np.shape[:2]
    if region_mask is None:
        ys, xs = np.where(np.ones((h, w), dtype=bool))
    else:
        from scipy import ndimage
        # dilate to include the full object
        mask = ndimage.binary_dilation(region_mask, iterations=2)
        ys, xs = np.where(mask)
    if len(ys) == 0:
        for _ in range(dur):
            yield Image.fromarray(panel_np)
        return
    # bounding box of the object
    y0, y1 = ys.min(), ys.max() + 1
    x0, x1 = xs.min(), xs.max() + 1
    # extract the block (with some padding)
    pad = 10
    by0, by1 = max(0, y0-pad), min(h, y1+pad)
    bx0, bx1 = max(0, x0-pad), min(w, x1+pad)
    block = panel_np[by0:by1, bx0:bx1].copy()
    bh, bw = block.shape[:2]
    for i in range(dur):
        t = i / fps
        dx = int(round(amp * math.sin(2 * math.pi * freq * t)))
        dy = int(round(amp * 0.6 * math.cos(2 * math.pi * freq * 1.3 * t)))
        fr = panel_np.copy()
        # destination rect (shifted block)
        dx0, dy0 = bx0 + dx, by0 + dy
        dx1, dy1 = bx1 + dx, by1 + dy
        # clip dest to frame
        cx0, cy0 = max(0, dx0), max(0, dy0)
        cx1, cy1 = min(w, dx1), min(h, dy1)
        if cy1 > cy0 and cx1 > cx0:
            # corresponding source region inside block
            sx0, sy0 = cx0 - dx0, cy0 - dy0
            sx1, sy1 = sx0 + (cx1 - cx0), sy0 + (cy1 - cy0)
            # clear original block area, then paste shifted
            fr[by0:by1, bx0:bx1] = [255, 255, 255]
            fr[cy0:cy1, cx0:cx1] = block[sy0:sy1, sx0:sx1]
        yield Image.fromarray(fr)


def emanate_lines(panel_np, line_mask, fps, dur, center=None, amp=4.0, freq=0.5):
    """Radial emanation: line pixels move outward/inward from center,
    like energy radiating. Non-line pixels stay static."""
    import math
    h, w = panel_np.shape[:2]
    if center is None:
        center = (w // 2, h // 2)
    cx, cy = center
    ys, xs = np.where(line_mask)
    if len(ys) == 0:
        for _ in range(dur):
            yield Image.fromarray(panel_np)
        return
    # direction vectors from center (normalized)
    dxs = xs.astype(float) - cx
    dys = ys.astype(float) - cy
    norms = np.sqrt(dxs**2 + dys**2) + 1e-6
    uxs, uys = dxs / norms, dys / norms
    base_colors = panel_np[ys, xs].copy()
    for i in range(dur):
        t = i / fps
        # radial oscillation: outward then inward
        r = amp * math.sin(2 * math.pi * freq * t)
        fr = panel_np.copy()
        fr[ys, xs] = [255, 255, 255]  # clear lines
        # new positions
        nxs = np.clip((xs + uxs * r).astype(int), 0, w - 1)
        nys = np.clip((ys + uys * r).astype(int), 0, h - 1)
        fr[nys, nxs] = base_colors
        yield Image.fromarray(fr)


def estimate_text_chars(panel_np):
    """Estimate text character count in a panel for timing.
    
    Speech bubbles are white regions with dark text. We detect white
    blobs, count dark pixels inside (text), and estimate chars.
    More text = longer hold so the user can read it.
    """
    import numpy as np
    from scipy import ndimage
    # panel_np is RGB
    gray = panel_np.mean(axis=2)
    # white regions (potential bubbles): bright
    white = gray > 200
    # dark pixels (potential text): dark
    dark = gray < 100
    # label white regions
    lab, n = ndimage.label(white)
    total_text_px = 0
    for i in range(1, n+1):
        mask = (lab == i)
        size = mask.sum()
        # bubble candidates: reasonably sized white blobs
        if size < 500 or size > 100000:
            continue
        # count dark pixels inside (text)
        dark_in = (dark & mask).sum()
        # text bubbles have 2-30% dark pixels (text strokes)
        ratio = dark_in / max(1, size)
        if 0.02 < ratio < 0.35:
            total_text_px += dark_in
    # rough: ~80 dark pixels per character (varies by font size)
    chars = int(total_text_px / 80)
    return chars


def render_tour(page, panels, out, fps=30, width=1080, dust_map=None,
                speedline_panels=(), vibrate_map=None):
    """dust_map: {panel_idx: [keep_ids]} - panels that get dust sprites.
    speedline_panels: [panel_idx] - panels where speed lines emanate
    radially outward from the panel center (energy effect); only the
    line pixels move, everything else stays static.
    vibrate_map: {panel_idx: 'head'} - panels where the main subject
    vibrates (e.g. snake head shaking); motion lines indicate vibration."""
    import math
    import random
    ph, pw = page.shape[:2]
    W = width
    H = round(width * ph / pw) & ~1
    page_img = Image.fromarray(page)
    full, page_scale = fit(page_img, W, H)
    PAD = 8  # padding so text near borders is not cut by the zoom (reduced from 12 to avoid including neighboring panel content)
    dust_map = dust_map or {}
    speedline_panels = set(speedline_panels)

    def make_dust_sprites(panel_rect, keep):
        """Build dust sprites for a panel rect (page coords)."""
        x0, y0, x1, y1 = panel_rect
        panel = page[y0:y1, x0:x1]
        lab, sel = dust_candidates(panel)
        sel = [sel[k - 1] for k in keep if 1 <= k <= len(sel)]
        if not sel:
            return None, None, 1.0
        base = panel.copy()
        base[np.isin(lab, sel)] = (255, 255, 255)
        base_img = Image.fromarray(base)
        fitted, s = fit(base_img, W, H)
        oy = (H - int(panel.shape[0] * s)) // 2
        rnd = random.Random(11)
        sprites = []
        for k, i in enumerate(sel):
            ys, xs = np.where(lab == i)
            ay0, ay1 = ys.min(), ys.max()
            ax0, ax1 = xs.min(), xs.max()
            crop = panel[ay0:ay1 + 1, ax0:ax1 + 1].copy()
            m = lab[ay0:ay1 + 1, ax0:ax1 + 1] == i
            crop[~m] = (255, 255, 255)
            spr = Image.fromarray(crop).resize(
                (max(1, int(crop.shape[1] * s)), max(1, int(crop.shape[0] * s))),
                Image.LANCZOS)
            msk = Image.fromarray((m * 255).astype("uint8")).resize(spr.size, Image.LANCZOS)
            sprites.append({
                "img": spr, "mask": msk,
                "x": int(ax0 * s), "y": int(ay0 * s + oy),
                "A": 9 + (k % 3) * 2.5, "B": 7 + (k % 2) * 3,
                "f": 0.32 + 0.06 * (k % 4), "g": 0.28 + 0.05 * (k % 3),
                "p": rnd.uniform(0, 6.28), "q": rnd.uniform(0, 6.28),
            })
        return fitted, sprites, s

    def segs():
        yield kenburns(full, fps * 1, 1.00, 1.00, W, H)          # settle
        for k, (x0, y0, x1, y1) in enumerate(panels):
            # Use panel rect as-is; perfect cuts not needed, okay to include
            # neighboring parts. Just ensure the zoom fits without cropping.
            x0p = max(0, x0 - PAD); y0p = max(0, y0 - PAD)
            x1p = min(pw, x1 + PAD); y1p = min(ph, y1 + PAD)
            # animated panels get more time so the motion reads
            animated = k in dust_map or k in speedline_panels or k in vibrate_map
            base_dur = 3.0 if k == 0 else 4.0 if animated else 2.4
            # text-based timing: panels with more text hold longer so user can read
            # estimate chars, add ~0.4s per 10 chars (manga reading pace), cap at 7s
            panel_np = np.array(page_img.crop((x0p, y0p, x1p, y1p)))
            try:
                chars = estimate_text_chars(panel_np)
                text_extra = min(4.5, (chars / 10) * 0.4)
            except Exception:
                text_extra = 0
            dur = int(fps * min(7.0, base_dur + text_extra))
            if k in vibrate_map:
                # object vibration (e.g. snake head): the motion lines around
                # the object mean IT is shaking. Move the object's pixels;
                # background and text stay static.
                pimg, _ = fit(page_img.crop((x0p, y0p, x1p, y1p)), W, H)
                arr = np.array(pimg)
                # mask: dark pixels in the right 2/3 (the head; POP text is left)
                gray = arr.mean(axis=2)
                h0, w0 = gray.shape
                head_mask = (gray < 120)
                head_mask[:, :w0//3] = False  # exclude POP text area
                # keep only the largest connected component (the head)
                from scipy import ndimage
                lab, n = ndimage.label(head_mask)
                if n > 0:
                    sizes = ndimage.sum(head_mask, lab, range(1, n+1))
                    biggest = int(np.argmax(sizes)) + 1
                    head_mask = (lab == biggest)
                    # fill holes: the head interior is white but part of the object
                    head_mask = ndimage.binary_fill_holes(head_mask)
                yield vibrate_region(arr, head_mask, fps, dur,
                                     freq=7.0, amp=6.0)
            elif k in speedline_panels:
                # line extension: existing speed lines grow subtly (10px max)
                # along their own direction, strictly inside the panel box.
                # Faces, text, and art stay static.
                panel_np = np.array(page_img.crop((x0p, y0p, x1p, y1p)))
                ph0, pw0 = panel_np.shape[:2]
                # detect lines
                line_mask = detect_speed_lines(panel_np)
                # exclude face region (central) - lines are in background
                Y0, X0 = np.ogrid[:ph0, :pw0]
                fcx0, fcy0 = pw0*0.5, ph0*0.45
                face0 = ((X0-fcx0)/(pw0*0.32))**2 + ((Y0-fcy0)/(ph0*0.38))**2 < 1
                line_mask[face0] = False
                # keep away from panel borders (12px safe margin)
                safe0 = 12
                line_mask[:safe0, :] = False
                line_mask[-safe0:, :] = False
                line_mask[:, :safe0] = False
                line_mask[:, -safe0:] = False
                # find line segments and their outward directions
                from scipy import ndimage as ndi2
                lab2, n2 = ndi2.label(line_mask)
                exts = []
                for ci in range(1, n2+1):
                    cys, cxs = np.where(lab2 == ci)
                    if len(cxs) < 10:
                        continue
                    coords = np.column_stack([cxs, cys]).astype(float)
                    ctr = coords.mean(axis=0)
                    cc = coords - ctr
                    cov = np.cov(cc.T)
                    eva, eve = np.linalg.eigh(cov)
                    dvec = eve[:, np.argmax(eva)]
                    pr = cc @ dvec
                    p_a, p_b = coords[np.argmin(pr)], coords[np.argmax(pr)]
                    da = (p_a[0]-fcx0)**2 + (p_a[1]-fcy0)**2
                    db = (p_b[0]-fcx0)**2 + (p_b[1]-fcy0)**2
                    outer = p_b if db > da else p_a
                    dv = dvec if db > da else -dvec
                    if dv @ (outer - np.array([fcx0, fcy0])) < 0:
                        dv = -dv
                    dv = dv / (np.linalg.norm(dv) + 1e-6)
                    exts.append((outer[0], outer[1], dv[0], dv[1]))
                # fit panel (70% width to avoid aggressive upscale)
                fw = int(W * 0.7)
                fs = fw / pw0
                fnw, fnh = int(pw0*fs), int(ph0*fs)
                fpimg = Image.fromarray(panel_np).resize((fnw, fnh), Image.LANCZOS)
                fcanvas = Image.new('RGB', (W, H), (255, 255, 255))
                fox, foy = (W-fnw)//2, (H-fnh)//2
                fcanvas.paste(fpimg, (fox, foy))
                fbase = np.array(fcanvas)
                # strict interior bounds
                inset_f = int(safe0*fs) + 4
                bix0, biy0 = fox+inset_f, foy+inset_f
                bix1, biy1 = fox+fnw-inset_f, foy+fnh-inset_f
                sexts = [(x*fs+fox, y*fs+foy, dx, dy) for (x, y, dx, dy) in exts]
                def extend_seg():
                    for i in range(dur):
                        t = i / fps
                        cyc = (t % 2.0) / 2.0
                        elen = 15*(cyc/0.25) if cyc < 0.25 else 15*(1-(cyc-0.25)/0.75)
                        elen = max(0, elen)
                        fr = fbase.copy()
                        for (sx0, sy0, dx, dy) in sexts:
                            # shorten if it would exit the box
                            ml = elen
                            for tl in (elen, elen*0.7, elen*0.4):
                                if bix0 <= sx0+dx*tl < bix1 and biy0 <= sy0+dy*tl < biy1:
                                    ml = tl
                                    break
                            else:
                                continue
                            if ml <= 0:
                                continue
                            ex1, ey1 = sx0+dx*ml, sy0+dy*ml
                            st = int(ml)+1
                            for kk in range(st):
                                px = int(sx0+(ex1-sx0)*kk/max(1, st-1))
                                py = int(sy0+(ey1-sy0)*kk/max(1, st-1))
                                if bix0 <= px < bix1 and biy0 <= py < biy1:
                                    fr[py, px] = [0, 0, 0]
                                    if px+1 < bix1:
                                        fr[py, px+1] = [0, 0, 0]
                        yield Image.fromarray(fr)
                yield extend_seg()
            elif k in dust_map:
                # panel with dust: composite sprites, no zoom (zoom magnifies
                # upscale roughness); the dust IS the animation
                fitted, sprites, _ = make_dust_sprites(
                    (x0p, y0p, x1p, y1p), dust_map[k])
                if sprites:
                    def dust_seg():
                        for i in range(dur):
                            t = i / fps
                            fr = fitted.copy()
                            for sp in sprites:
                                dx = sp["A"] * math.sin(2 * math.pi * sp["f"] * t + sp["p"])
                                dy2 = sp["B"] * math.cos(2 * math.pi * sp["g"] * t + sp["q"])
                                fr.paste(sp["img"], (int(sp["x"] + dx), int(sp["y"] + dy2)), sp["mask"])
                            yield fr
                    yield dust_seg()
                else:
                    pimg, _ = fit_panel(page_img.crop((x0p, y0p, x1p, y1p)), W, H, page_scale)
                    yield kenburns(pimg, dur, 1.00, 1.00, W, H)
            else:
                pimg, _ = fit_panel(page_img.crop((x0p, y0p, x1p, y1p)), W, H, page_scale)
                yield kenburns(pimg, dur, 1.00, 1.00, W, H)
        yield kenburns(full, int(fps * 1.2), 1.00, 1.00, W, H)    # outro

    proc = open_encoder(out, W, H, fps)
    write_with_crossfade(proc, segs(), xfade=8)
    proc.stdin.close()
    proc.wait()


def render_dust(page, rect, out, fps=30, width=1080, seconds=6,
                exclude=(), area=(80, 30000), seed=11, keep=None):
    ph, pw = page.shape[:2]
    W = width
    H = round(width * ph / pw) & ~1
    x0, y0, x1, y1 = rect
    panel = page[y0:y1, x0:x1]
    # exclude rects arrive in page-crop coords; candidates are panel-local
    local_exclude = [(r[0] - x0, r[1] - y0, r[2] - x0, r[3] - y0)
                     for r in exclude]
    lab, sel = dust_candidates(panel, exclude=local_exclude, area=area)
    if keep:
        sel = [sel[k - 1] for k in keep if 1 <= k <= len(sel)]
    print(f"dust sprites: {len(sel)} {sel}", flush=True)
    if not sel:
        print("no dust found; rendering plain zoom", flush=True)

    base = panel.copy()
    base[np.isin(lab, sel)] = (255, 255, 255)
    base_img = Image.fromarray(base)
    fitted, s = fit(base_img, W, H)
    oy = (H - int(panel.shape[0] * s)) // 2  # matches fit()'s centering

    rnd = random.Random(seed)
    sprites = []
    for k, i in enumerate(sel):
        ys, xs = np.where(lab == i)
        ay0, ay1 = ys.min(), ys.max()
        ax0, ax1 = xs.min(), xs.max()
        crop = panel[ay0:ay1 + 1, ax0:ax1 + 1].copy()
        m = lab[ay0:ay1 + 1, ax0:ax1 + 1] == i
        crop[~m] = (255, 255, 255)
        spr = Image.fromarray(crop).resize(
            (max(1, int(crop.shape[1] * s)), max(1, int(crop.shape[0] * s))),
            Image.LANCZOS)
        msk = Image.fromarray((m * 255).astype("uint8")).resize(spr.size, Image.LANCZOS)
        sprites.append({
            "img": spr, "mask": msk,
            "x": int(ax0 * s), "y": int(ay0 * s + oy),
            "A": 9 + (k % 3) * 2.5, "B": 7 + (k % 2) * 3,
            "f": 0.32 + 0.06 * (k % 4), "g": 0.28 + 0.05 * (k % 3),
            "p": rnd.uniform(0, 6.28), "q": rnd.uniform(0, 6.28),
        })

    n = int(fps * seconds)
    proc = open_encoder(out, W, H, fps)
    for i in range(n):
        t = i / fps
        fr = fitted.copy()
        for sp in sprites:
            dx = sp["A"] * math.sin(2 * math.pi * sp["f"] * t + sp["p"])
            dy = sp["B"] * math.cos(2 * math.pi * sp["g"] * t + sp["q"])
            fr.paste(sp["img"], (int(sp["x"] + dx), int(sp["y"] + dy)), sp["mask"])
        e = smooth(i / (n - 1))
        z = 1.0 + 0.08 * e
        cw, ch = W / z, H / z
        cx0, cy0 = (W - cw) / 2, (H - ch) / 2
        crop = fr.crop((int(cx0), int(cy0), int(cx0 + cw), int(cy0 + ch)))
        proc.stdin.write(crop.resize((W, H), Image.LANCZOS).tobytes())
    proc.stdin.close()
    proc.wait()


def write_preview(page, panels, path, dust_rect=None, exclude=(), area=(80, 30000)):
    img = Image.fromarray(page).convert("RGB")
    d = ImageDraw.Draw(img)
    for k, (x0, y0, x1, y1) in enumerate(panels):
        d.rectangle([x0, y0, x1, y1], outline=(0, 200, 0), width=4)
        d.text((x0 + 8, y0 + 8), str(k), fill=(0, 200, 0))
    for r in exclude:
        d.rectangle(r, outline=(0, 120, 255), width=3)
    if dust_rect is not None:
        x0, y0, x1, y1 = dust_rect
        # drawing uses page-crop coords; filtering needs panel-local coords
        local_exclude = [(r[0] - x0, r[1] - y0, r[2] - x0, r[3] - y0)
                         for r in exclude]
        lab, sel = dust_candidates(page[y0:y1, x0:x1],
                                   exclude=local_exclude, area=area)
        objs = ndimage.find_objects(lab)
        for k, i in enumerate(sel, 1):
            ysl, xsl = objs[i - 1]
            d.rectangle([x0 + xsl.start, y0 + ysl.start,
                         x0 + xsl.stop, y0 + ysl.stop],
                        outline=(255, 0, 0), width=3)
            d.text((x0 + xsl.start, y0 + ysl.start - 14), str(k),
                   fill=(255, 0, 0))
        print(f"preview: {len(panels)} panels, {len(sel)} dust candidates", flush=True)
        print("candidate ids (for --keep):", ",".join(str(k) for k in range(1, len(sel) + 1)), flush=True)
    img.save(path)
    print(f"preview saved to {path}", flush=True)


# ---------------------------------------------------------------- cli

def parse_rect(s):
    return tuple(int(v) for v in s.split(","))


def main():
    ap = argparse.ArgumentParser(description="Deterministic manga page animation.")
    ap.add_argument("input", help="manga page image (screenshot or clean page)")
    ap.add_argument("-o", "--output", help="output mp4 path")
    ap.add_argument("--mode", choices=["tour", "dust"], default="tour")
    ap.add_argument("--panel", type=int, default=0,
                    help="panel index in reading order for dust mode (default 0)")
    ap.add_argument("--preview", help="write annotated preview PNG and exit")
    ap.add_argument("--exclude", action="append", default=[],
                    help="x0,y0,x1,y1 rect in preview-image (cropped page) "
                         "coordinates to exclude from dust; repeatable")
    ap.add_argument("--width", type=int, default=1080)
    ap.add_argument("--fps", type=int, default=30)
    ap.add_argument("--seconds", type=float, default=6, help="dust mode length")
    ap.add_argument("--dust-area", default="80,30000",
                    help="min,max pixel area for dust components")
    ap.add_argument("--keep", default="",
                    help="comma-separated 1-based candidate numbers from --preview "
                         "to animate (dust mode); default keeps all candidates")
    ap.add_argument("--tour-dust", default="",
                    help="panel dust for tour mode: PANEL:keep1,keep2;... "
                         "e.g. '5:3,4,5,6' animates dust on panel 5")
    ap.add_argument("--tour-speedlines", "--tour-extend", default="",
                    help="comma-separated panel indices with speed lines "
                         "for tour mode; existing lines extend subtly along "
                         "their own direction, strictly inside the panel")
    ap.add_argument("--tour-vibrate", default="",
                    help="comma-separated panel indices where the subject "
                         "vibrates (motion lines indicate shaking, e.g. snake head)")
    ap.add_argument("--panel-source", default="",
                    help="optional B&W image to use for panel detection "
                         "(for colorized pages where gutters aren't white)")
    args = ap.parse_args()

    img = Image.open(args.input).convert("RGB")
    a = np.array(img)
    x0, y0, x1, y1 = crop_page(a)
    page = a[y0:y1 + 1, x0:x1 + 1]
    # For colorized pages, detect panels on the B&W original if provided
    if args.panel_source:
        ps_img = Image.open(args.panel_source).convert("RGB")
        ps_a = np.array(ps_img)
        ps_x0, ps_y0, ps_x1, ps_y1 = crop_page(ps_a)
        ps_page = ps_a[ps_y0:ps_y1 + 1, ps_x0:ps_x1 + 1]
        panels = detect_panels(ps_page)
        # Scale panels to the colorized page coordinates
        # (assuming same aspect ratio, just different size)
        sx = page.shape[1] / ps_page.shape[1]
        sy = page.shape[0] / ps_page.shape[0]
        panels = [(int(x0*sx), int(y0*sy), int(x1*sx), int(y1*sy)) 
                  for (x0, y0, x1, y1) in panels]
    else:
        panels = detect_panels(page)
    print(f"page {page.shape[1]}x{page.shape[0]}, panels: {len(panels)}", flush=True)
    exclude = [parse_rect(r) for r in args.exclude]
    # NOTE: --exclude rects are in preview-image coordinates, i.e. the
    # auto-cropped page (same space as --preview output). No offset math.

    if args.preview:
        dust_rect = panels[args.panel] if panels and args.mode == "dust" else None
        write_preview(page, panels, args.preview, dust_rect, exclude,
                      tuple(int(v) for v in args.dust_area.split(",")))
        return

    if not args.output:
        ap.error("--output is required unless --preview is used")
    keep = [int(v) for v in args.keep.split(",") if v.strip()] or None
    tour_dust = {}
    if args.tour_dust:
        for part in args.tour_dust.split(";"):
            if ":" in part:
                p, ks = part.split(":", 1)
                tour_dust[int(p)] = [int(v) for v in ks.split(",") if v.strip()]
    speed_panels = [int(v) for v in args.tour_speedlines.split(",") if v.strip()]
    vibrate_panels = [int(v) for v in args.tour_vibrate.split(",") if v.strip()]
    vibrate_map = {p: 'head' for p in vibrate_panels}
    if args.mode == "tour":
        render_tour(page, panels, args.output, fps=args.fps, width=args.width,
                    dust_map=tour_dust, speedline_panels=speed_panels,
                    vibrate_map=vibrate_map)
    else:
        if not panels:
            sys.exit("no panels detected")
        render_dust(page, panels[args.panel], args.output, fps=args.fps,
                    width=args.width, seconds=args.seconds, exclude=exclude,
                    area=tuple(int(v) for v in args.dust_area.split(",")),
                    keep=keep)
    print(f"wrote {args.output}", flush=True)


if __name__ == "__main__":
    main()
