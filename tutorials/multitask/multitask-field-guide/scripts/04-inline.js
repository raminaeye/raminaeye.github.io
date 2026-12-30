
    /* ---------- LossStackLandscape (port of LossStackLandscape) ---------- */
    (function () {
        var LS_COLORS = ['#2980b9', '#27ae60', '#8e44ad', '#5d6d7e', '#212f3d', '#17a2b8', '#6d4c41', '#7d8c1e'];
        /* One control, the slider; the eight directions are fixed (LS_FIXED). */
        var lsK = 4, lsWatch = -1, lsLineForced = false;
        /* Eight fixed losses, chosen so the MGDA arrow shrinks step by step:
           about 1.34 at 2 losses, 0.83 at 3, 0.48 at 4 and 0 from 5 on.
           Earlier arrows never change when a loss is added. */
        var LS_FIXED = [[160, 1.6], [210, 1.4], [260, 1.1], [130, 1.2], [320, 1.1], [100, 1.7], [70, 1.2], [290, 0.9]];
        function makeDirs(k) {
            return LS_FIXED.slice(0, k).map(function (p) {
                var a = p[0] * Math.PI / 180;
                return { x: Math.cos(a) * p[1], y: Math.sin(a) * p[1], mag: p[1] };
            });
        }
        /* Exact shortest blend in 2-D. The blend is zero exactly when the
           arrows do not all fit inside one open half-plane (no angular gap
           wider than a half turn). Otherwise the shortest point of their
           convex hull lies on one of the segments between two arrow tips. */
        function isStationary(dirs) {
            var ang = dirs.map(function (d) { return Math.atan2(d.y, d.x); }).sort(function (p, q) { return p - q; });
            var gap = ang[0] + 2 * Math.PI - ang[ang.length - 1];
            for (var i = 1; i < ang.length; i++) { gap = Math.max(gap, ang[i] - ang[i - 1]); }
            return gap <= Math.PI + 1e-9;
        }
        function minNormBlend(dirs) {
            if (isStationary(dirs)) { return { x: 0, y: 0, zero: true }; }
            var best = null, bn = Infinity, i, j;
            for (i = 0; i < dirs.length; i++) {
                for (j = i; j < dirs.length; j++) {
                    var ax = dirs[i].x, ay = dirs[i].y, ex = dirs[j].x - ax, ey = dirs[j].y - ay;
                    var ee = ex * ex + ey * ey, t = ee > 1e-12 ? -(ax * ex + ay * ey) / ee : 0;
                    t = Math.max(0, Math.min(1, t));
                    var px = ax + t * ex, py = ay + t * ey, n = Math.hypot(px, py);
                    if (n < bn) { bn = n; best = { x: px, y: py, zero: false }; }
                }
            }
            return best;
        }
        function render() {
            var k = lsK, dirs = makeDirs(k);
            var blend = minNormBlend(dirs);
            var avg = { x: 0, y: 0 }, i, j, fights = 0;
            for (i = 0; i < k; i++) { avg.x += dirs[i].x / k; avg.y += dirs[i].y / k; }
            for (i = 0; i < k; i++) {
                for (j = i + 1; j < k; j++) {
                    if (dirs[i].x * dirs[j].x + dirs[i].y * dirs[j].y < 0) { fights++; }
                }
            }
            var pairs = k * (k - 1) / 2;
            var W = 300, H = 330;
            /* One fixed scale for every slider value, from the bounding box of all
               8 tips and the origin, so the MGDA arrow visibly shrinks as losses
               are added; 28 px stay free at each edge for the tip labels. */
            var all8 = makeDirs(8), fi, mnx = 0, mxx = 0, mny = 0, mxy = 0;
            for (fi = 0; fi < all8.length; fi++) {
                mnx = Math.min(mnx, all8[fi].x); mxx = Math.max(mxx, all8[fi].x);
                mny = Math.min(mny, all8[fi].y); mxy = Math.max(mxy, all8[fi].y);
            }
            var lsMul = 1;
            var S = Math.min((W - 56) / (mxx - mnx), (H - 56) / (mxy - mny));
            var cx = W / 2 - (mnx + mxx) / 2 * S, cy = H / 2 + (mny + mxy) / 2 * S;
            var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Loss landscape with ' + k + ' task gradients">';
            s += '<line x1="0" y1="' + cy + '" x2="' + W + '" y2="' + cy + '" stroke="rgba(44,62,80,0.14)"/>';
            s += '<line x1="' + cx + '" y1="0" x2="' + cx + '" y2="' + H + '" stroke="rgba(44,62,80,0.14)"/>';
            var ax = cx + avg.x * S * lsMul, ay = cy - avg.y * S * lsMul;
            /* A very short average is continued, in the same direction, by a
               dashed red extension out to AVG_MIN, so its direction stays
               findable at phone width; the solid part keeps its true length. */
            var AVG_MIN = 72, avgLen = Math.hypot(ax - cx, ay - cy), ex = ax, ey = ay;
            if (avgLen > 1e-6 && avgLen < AVG_MIN) { ex = cx + (ax - cx) * AVG_MIN / avgLen; ey = cy + (ay - cy) * AVG_MIN / avgLen; }
            var bx = cx + blend.x * S * lsMul, by = cy - blend.y * S * lsMul;
            /* The step moves against the combined arrow, so loss i rises
               when its gradient has a negative dot product with it. */
            var hurt = [], blendHurt = 0;
            for (i = 0; i < k; i++) {
                if (dirs[i].x * avg.x + dirs[i].y * avg.y < 0) { hurt.push(i + 1); }
                if (dirs[i].x * blend.x + dirs[i].y * blend.y <= 0) { blendHurt++; }
            }
            var segs = [], dots = [], placed = [], labels = [];
            lsLineForced = false;
            for (i = 0; i < k; i++) { segs.push([cx, cy, cx + dirs[i].x * S, cy - dirs[i].y * S]); dots.push([cx + dirs[i].x * S, cy - dirs[i].y * S, hurt.indexOf(i + 1) >= 0 ? 12 : (i === lsWatch ? 8 : 5)]); }
            segs.push([cx, cy, ex, ey, 6]); dots.push([ex, ey, 10]);
            if (!blend.zero) { segs.push([cx, cy, bx, by, 6]); dots.push([bx, by, 10]); } else { dots.push([cx, cy, 13]); }
            /* When the red average ends on a loss tip, that tip's arrowhead would
               half cover the red end dot and leave a broken red fragment, so the
               dot is skipped there and the note names the loss it runs along. */
            var avgTip = -1;
            for (i = 0; i < k; i++) { if (Math.hypot(ax - (cx + dirs[i].x * S), ay - (cy - dirs[i].y * S)) < 6) { avgTip = i; } }
            segs.push([0, cy, W, cy, 2]); segs.push([cx, 0, cx, H, 2]);
            /* Arrowhead geometry: tip on the gradient's end, base back along it. */
            function lsHeadSize(i) { return i === lsWatch ? 14 : 12; }
            function lsHeadBase(i, x2, y2) {
                var L = Math.hypot(x2 - cx, y2 - cy), h = Math.min(lsHeadSize(i), L * 0.6);
                if (L < 1e-6) { return [x2, y2]; }
                return [x2 - (x2 - cx) / L * h, y2 - (y2 - cy) / L * h];
            }
            function lsHead(i, x2, y2, col, isNew) {
                var L = Math.hypot(x2 - cx, y2 - cy);
                if (L < 1e-6) { return ''; }
                var ux = (x2 - cx) / L, uy = (y2 - cy) / L, h = Math.min(lsHeadSize(i), L * 0.6), w = h * 0.55;
                var bx0 = x2 - ux * h, by0 = y2 - uy * h;
                return '<polygon points="' + x2.toFixed(1) + ',' + y2.toFixed(1) + ' ' + (bx0 - uy * w).toFixed(1) + ',' + (by0 + ux * w).toFixed(1) + ' ' +
                    (bx0 + uy * w).toFixed(1) + ',' + (by0 - ux * w).toFixed(1) + '" fill="' + col + '"' +
                    (isNew ? ' stroke="#2c3e50" stroke-width="1.5" stroke-linejoin="round"' : '') + '/>';
            }
            /* A white outline under a task arrowhead, so a head that ends on the red or gold dot still shows. */
            function lsHeadHalo(i, x2, y2) {
                return lsHead(i, x2, y2, '#ffffff', false).replace(' fill="#ffffff"', ' style="fill:#ffffff;stroke:#ffffff;stroke-width:4;stroke-linejoin:round"');
            }
            function segBoxDist(q, b) {
                /* Exact distance from segment q to box b (x0,y0,x1,y1): zero if
                   the segment enters the box, else the nearest of the segment's
                   ends to the box and the box's corners to the segment. */
                var x1 = q[0], y1 = q[1], x2 = q[2], y2 = q[3];
                function inBox(x, y) { return x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3]; }
                if (inBox(x1, y1) || inBox(x2, y2)) { return 0; }
                function cross(ax, ay, bx, by, cx2, cy2, dx2, dy2) {
                    function o(px, py, qx, qy, rx, ry) { return (qx - px) * (ry - py) - (qy - py) * (rx - px); }
                    var d1 = o(ax, ay, bx, by, cx2, cy2), d2 = o(ax, ay, bx, by, dx2, dy2), d3 = o(cx2, cy2, dx2, dy2, ax, ay), d4 = o(cx2, cy2, dx2, dy2, bx, by);
                    return ((d1 > 0) !== (d2 > 0)) && ((d3 > 0) !== (d4 > 0));
                }
                var cs = [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]], ci;
                for (ci = 0; ci < 4; ci++) {
                    if (cross(x1, y1, x2, y2, cs[ci][0], cs[ci][1], cs[(ci + 1) % 4][0], cs[(ci + 1) % 4][1])) { return 0; }
                }
                var best = Math.min(boxPtDist(b, x1, y1), boxPtDist(b, x2, y2));
                var ex = x2 - x1, ey = y2 - y1, ee = ex * ex + ey * ey;
                for (ci = 0; ci < 4; ci++) {
                    var t = ee > 1e-12 ? Math.max(0, Math.min(1, ((cs[ci][0] - x1) * ex + (cs[ci][1] - y1) * ey) / ee)) : 0;
                    best = Math.min(best, Math.hypot(cs[ci][0] - x1 - t * ex, cs[ci][1] - y1 - t * ey));
                }
                return best;
            }
            /* Each label is scored at candidate spots near its own tip: the
               nearer the better, and a spot is penalized for touching a line, a
               dot, another label or the edge, or for sitting nearer another
               arrow's tip than its own. The lowest score wins, so a label never
               drifts far from the arrow it names. */
            var tipsXY = [];
            for (i = 0; i < k; i++) { tipsXY.push([cx + dirs[i].x * S, cy - dirs[i].y * S]); }
            function boxPtDist(b, x, y) { return Math.hypot(Math.max(b[0] - x, 0, x - b[2]), Math.max(b[1] - y, 0, y - b[3])); }
            for (i = 0; i < k; i++) {
                var tx = tipsXY[i][0], ty = tipsXY[i][1];
                var base = Math.atan2(-dirs[i].y, dirs[i].x), pick = null, pickBad = Infinity;
                var turns = [0, 0.15, -0.15, 0.3, -0.3, 0.45, -0.45, 0.6, -0.6, 0.75, -0.75, 0.9, -0.9, 1.05, -1.05, 1.2, -1.2, 1.35, -1.35, 1.5, -1.5, 1.65, -1.65, 1.8, -1.8, 1.95, -1.95, 2.1, -2.1, 2.3, -2.3, 2.5, -2.5, 2.8, -2.8, Math.PI];
                var dists = [14, 18, 22, 27, 32, 38, 44, 50];
                /* Candidate spots: rings around the tip first, then, as a
                   fallback for crowded tips, spots beside the arrow's own
                   shaft, so a label never has to sit on another line. */
                var cands = [], di, ti, fi2, sd2;
                for (di = 0; di < dists.length; di++) {
                    for (ti = 0; ti < turns.length; ti++) {
                        var an = base + turns[ti];
                        cands.push([tx + Math.cos(an) * dists[di], ty + Math.sin(an) * dists[di], dists[di] + Math.abs(turns[ti]) * 3, false]);
                    }
                }
                var shL = Math.hypot(tx - cx, ty - cy);
                if (shL > 1e-6) {
                    var nx = -(ty - cy) / shL, ny = (tx - cx) / shL;
                    for (fi2 = 0; fi2 < 4; fi2++) {
                        var fr = [0.8, 0.65, 0.5, 0.35][fi2];
                        for (sd2 = -1; sd2 <= 1; sd2 += 2) {
                            for (di = 0; di < 2; di++) {
                                var off = [13, 17][di] * sd2;
                                cands.push([cx + (tx - cx) * fr + nx * off, cy + (ty - cy) * fr + ny * off, 50 + (1 - fr) * 40 + Math.abs(off), true]);
                            }
                        }
                    }
                }
                for (var ci2 = 0; ci2 < cands.length; ci2++) {
                    var lx = cands[ci2][0], ly = cands[ci2][1];
                    var box = [lx - 7.4, ly - 9.5, lx + 7.4, ly + 9.5], bad = cands[ci2][2], q, onLine = false;
                    if (box[0] < 2 || box[2] > W - 2 || box[1] < 2 || box[3] > H - 2) { bad += 1000; }
                    for (q = 0; q < segs.length; q++) {
                        var sd = segBoxDist(segs[q], box);
                        if (sd < (segs[q][4] || 2)) { bad += 120; onLine = true; }
                        else if (q < k && q !== i && sd < 7) { bad += 6; }
                    }
                    for (q = 0; q < dots.length; q++) {
                        if (boxPtDist(box, dots[q][0], dots[q][1]) < dots[q][2]) { bad += 30; }
                    }
                    for (q = 0; q < placed.length; q++) {
                        var o = placed[q];
                        if (box[0] < o[2] + 2 && box[2] > o[0] - 2 && box[1] < o[3] + 2 && box[3] > o[1] - 2) { bad += 400; }
                    }
                    /* A shaft spot is judged by its distance to its own arrow. */
                    var ownD = cands[ci2][3] ? segBoxDist(segs[i], box) : boxPtDist(box, tx, ty);
                    for (q = 0; q < k; q++) {
                        if (q !== i && boxPtDist(box, tipsXY[q][0], tipsXY[q][1]) < ownD + 4) { bad += 120; break; }
                    }
                    if (bad < pickBad) { pickBad = bad; pick = [lx, ly, box, onLine]; }
                }
                if (pick[3]) { lsLineForced = true; }
                placed.push(pick[2]); labels.push(pick);
            }
            /* Word labels for the average and the blend, placed after the
               numbers with the same penalties; a label with no clean spot is
               left out (the readout still names both). */
            var wordLabels = [];
            function lsWord(text, col, tx, ty, force) {
                var hw = text.length * 5.9 + 3, hh = 10.5, best = null, bestBad = Infinity, dd, tt;
                var ang0 = Math.atan2(ty - cy, tx - cx);
                if (!isFinite(ang0) || (tx === cx && ty === cy)) { ang0 = -Math.PI / 2; }
                for (dd = 0; dd < 9; dd++) {
                    for (tt = 0; tt < 24; tt++) {
                        var r = 18 + dd * 7, an = ang0 + (tt % 2 ? -1 : 1) * Math.ceil(tt / 2) * Math.PI / 12;
                        var lx = tx + Math.cos(an) * (r + hw * Math.abs(Math.cos(an))), ly = ty + Math.sin(an) * r;
                        var box = [lx - hw, ly - hh, lx + hw, ly + hh], bad = r, q;
                        if (box[0] < 2 || box[2] > W - 2 || box[1] < 2 || box[3] > H - 2) { continue; }
                        for (q = 0; q < segs.length; q++) { if (segBoxDist(segs[q], box) < (segs[q][4] || 2)) { bad += 500; } }
                        for (q = 0; q < dots.length; q++) { if (boxPtDist(box, dots[q][0], dots[q][1]) < dots[q][2]) { bad += 500; } }
                        for (q = 0; q < placed.length; q++) {
                            var o = placed[q];
                            if (box[0] < o[2] + 2 && box[2] > o[0] - 2 && box[1] < o[3] + 2 && box[3] > o[1] - 2) { bad += 500; }
                        }
                        if (bad < bestBad) { bestBad = bad; best = [lx, ly, box]; }
                    }
                }
                if (best && (bestBad < 500 || force)) { placed.push(best[2]); wordLabels.push([best[0], best[1], text, col]); }
            }
            /* MGDA is labeled first, at its own arrow's tip, so it never loses
               that spot to the average's label; it is always placed. */
            if (blend.zero) { lsWord('MGDA', '#b9770e', cx, cy - 14, true); } else { lsWord('MGDA', '#b9770e', bx, by, true); }
            lsWord('average', '#c0392b', ex, ey);
            for (i = 0; i < k; i++) {
                /* Each loss keeps one fixed color, shared by its arrow and its
                   bar, chosen to stay clear of the red average and the gold
                   blend. Arrows are numbered at the tip to match the bars. */
                var col = LS_COLORS[i];
                var isNew = (i === lsWatch);
                var x2 = cx + dirs[i].x * S, y2 = cy - dirs[i].y * S;
                var hb = lsHeadBase(i, x2, y2);
                s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + hb[0].toFixed(1) + '" y2="' + hb[1].toFixed(1) +
                    '" stroke="' + col + '" stroke-width="' + (isNew ? '4' : '3') + '"' +
                    (isNew ? ' stroke-dasharray="6,3"' : '') + '/>';
                s += lsHead(i, x2, y2, col, isNew);
            }
            var blendTiny = blend.zero;
            /* Average and blend share one scale: lsMul times the scale of
               the loss arrows and bars. */
            s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + ex.toFixed(1) + '" y2="' + ey.toFixed(1) + '" stroke="#ffffff" stroke-width="9.5" stroke-linecap="round"/>';
            s += '<circle cx="' + ex.toFixed(1) + '" cy="' + ey.toFixed(1) + '" r="7.5" fill="#ffffff"/>';
            if (ex !== ax || ey !== ay) {
                s += '<line x1="' + ax.toFixed(1) + '" y1="' + ay.toFixed(1) + '" x2="' + ex.toFixed(1) + '" y2="' + ey.toFixed(1) + '" stroke="#e74c3c" stroke-width="4.5" stroke-dasharray="6,4"/>';
            }
            if (!blendTiny) {
                s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + bx.toFixed(1) + '" y2="' + by.toFixed(1) + '" stroke="#ffffff" stroke-width="9.5" stroke-linecap="round"/>';
            }
            /* Each task line's tail is drawn again above the white halos, so every arrow starts at the shared origin. */
            for (i = 0; i < k; i++) {
                var tl = Math.hypot(dirs[i].x, dirs[i].y) * S, tf = tl > 0 ? Math.min(1, 14 / tl) : 0;
                s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + dirs[i].x * S * tf).toFixed(1) + '" y2="' + (cy - dirs[i].y * S * tf).toFixed(1) +
                    '" stroke="' + LS_COLORS[i] + '" stroke-width="' + (i === lsWatch ? '4' : '3') + '"/>';
            }
            s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + ax.toFixed(1) + '" y2="' + ay.toFixed(1) + '" stroke="#e74c3c" stroke-width="4.5"/>';
            if (avgTip < 0) { s += '<circle cx="' + ax.toFixed(1) + '" cy="' + ay.toFixed(1) + '" r="5" fill="#e74c3c"/>'; }
            s += '<circle cx="' + cx + '" cy="' + cy + '" r="3" fill="#2c3e50"/>';
            if (blendTiny) {
                /* A zero blend has no arrow to draw, so a gold ring marks it
                   at the center instead. */
                s += '<circle cx="' + cx + '" cy="' + cy + '" r="11" fill="none" stroke="#b9770e" stroke-width="4.5"/>';
            } else {
                /* Drawn after the center dot so even a short blend shows. */
                s += '<circle cx="' + bx.toFixed(1) + '" cy="' + by.toFixed(1) + '" r="7.5" fill="#ffffff"/>';
                s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + bx.toFixed(1) + '" y2="' + by.toFixed(1) + '" stroke="#b9770e" stroke-width="4.5"/>';
                s += '<circle cx="' + bx.toFixed(1) + '" cy="' + by.toFixed(1) + '" r="5" fill="#b9770e"/>';
            }
            /* Loss arrows are drawn again on top, thin over the thick average
               and blend, so a loss arrow lying along either one stays visible. */
            for (i = 0; i < k; i++) {
                var tx2 = cx + dirs[i].x * S, ty2 = cy - dirs[i].y * S, thb = lsHeadBase(i, tx2, ty2);
                s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + thb[0].toFixed(1) + '" y2="' + thb[1].toFixed(1) +
                    '" stroke="' + LS_COLORS[i] + '" stroke-width="' + (i === lsWatch ? '4' : '3') + '"' +
                    (i === lsWatch ? ' stroke-dasharray="6,3"' : '') + '/>';
                s += lsHead(i, tx2, ty2, LS_COLORS[i], i === lsWatch);
            }
            s += '<circle cx="' + cx + '" cy="' + cy + '" r="3" fill="#2c3e50"/>';
            if (blendTiny) {
                s += '<circle cx="' + cx + '" cy="' + cy + '" r="11" fill="none" stroke="#b9770e" stroke-width="4.5"/>';
            }
            /* A line that lies along a longer line (its tip within 8 units of
               the longer line's ray) is drawn again on top, longest first, on
               a white casing that starts 14 units out from the center, so the
               two can be told apart. The red and gold lines always go above a
               loss arrow they lie along, whichever is longer, so each still
               shows its full length from the center. */
            var stack = [], blendOn = -1;
            for (i = 0; i < k; i++) { stack.push({ id: i, x: cx + dirs[i].x * S, y: cy - dirs[i].y * S, key: Math.hypot(dirs[i].x, dirs[i].y) * S + 6 }); }
            stack.push({ id: 'avg', x: ex, y: ey, key: 1e-5 + 1e-3 * Math.hypot(ex - cx, ey - cy), sx: ax, sy: ay });
            if (!blendTiny) {
                stack.push({ id: 'blend', x: bx, y: by, key: 1e-5 + 1e-3 * Math.hypot(bx - cx, by - cy) });
                for (i = 0; i < k; i++) { if (Math.hypot(bx - stack[i].x, by - stack[i].y) < 6) { blendOn = i; } }
            }
            /* The average is also tested at the end of its solid part. */
            function lsAlong(p, q) {
                var lq = Math.hypot(q.x - cx, q.y - cy), qx = q.x - cx, qy = q.y - cy;
                return [[p.x, p.y], [p.sx, p.sy]].some(function (e) {
                    if (e[0] === undefined) { return false; }
                    var px = e[0] - cx, py = e[1] - cy;
                    return lq > 1e-6 && Math.hypot(px, py) > 1e-6 && (px * qx + py * qy) > 0 && Math.abs(px * qy - py * qx) / lq < 8;
                });
            }
            function lsLine(p) { return p.id === 'avg' || p.id === 'blend'; }
            /* Share of loss arrow q's shaft that line A (red or gold, with its
               white casing) covers. Over half covered gets a word in the note. */
            function lsHidden(A, q) {
                var la = Math.hypot(A.x - cx, A.y - cy), lq = Math.hypot(q.x - cx, q.y - cy), n = 0, h = 0, d;
                if (la < 1e-6 || lq < 1e-6) { return 0; }
                for (d = 14; d < lq; d += 2) {
                    var px = (q.x - cx) * d / lq, py = (q.y - cy) * d / lq, al = (px * (A.x - cx) + py * (A.y - cy)) / la;
                    n++;
                    if (al > 0 && al <= la && Math.abs(px * (A.y - cy) - py * (A.x - cx)) / la < 4) { h++; }
                }
                return n ? h / n : 0;
            }
            var avgOn = [], blendAlong = [];
            for (i = 0; i < k; i++) {
                if (lsHidden(stack[k], stack[i]) > 0.5) { avgOn.push(i + 1); }
                if (!blendTiny && i !== blendOn && lsHidden(stack[k + 1], stack[i]) > 0.5) { blendAlong.push(i + 1); }
            }
            if (avgTip >= 0 && avgOn.indexOf(avgTip + 1) < 0) { avgOn.push(avgTip + 1); avgOn.sort(function (a, b) { return a - b; }); }
            var over = stack.filter(function (p) {
                return p.key > 1e-6 && stack.some(function (q) { return q !== p && q.key >= p.key && (lsAlong(p, q) || (lsLine(p) && lsAlong(q, p))); });
            }).sort(function (p, q) { return q.key - p.key; });
            over.forEach(function (p) {
                var L = Math.hypot(p.x - cx, p.y - cy), c0 = Math.min(1, 14 / L);
                s += '<line x1="' + (cx + (p.x - cx) * c0).toFixed(1) + '" y1="' + (cy + (p.y - cy) * c0).toFixed(1) + '" x2="' + p.x.toFixed(1) + '" y2="' + p.y.toFixed(1) +
                    '" style="stroke:#ffffff;stroke-width:' + (p.id === 'avg' || p.id === 'blend' ? 9 : 7) + 'px;stroke-linecap:round"/>';
                if (p.id === 'avg') {
                    s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + ax.toFixed(1) + '" y2="' + ay.toFixed(1) + '" stroke="#e74c3c" stroke-width="4.5"/>';
                    if (ex !== ax || ey !== ay) {
                        s += '<line x1="' + ax.toFixed(1) + '" y1="' + ay.toFixed(1) + '" x2="' + ex.toFixed(1) + '" y2="' + ey.toFixed(1) + '" stroke="#e74c3c" stroke-width="4.5" stroke-dasharray="6,4"/>';
                    }
                    if (avgTip < 0) { s += '<circle cx="' + ax.toFixed(1) + '" cy="' + ay.toFixed(1) + '" r="5" fill="#e74c3c"/>'; }
                } else if (p.id === 'blend') {
                    s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + bx.toFixed(1) + '" y2="' + by.toFixed(1) + '" stroke="#b9770e" stroke-width="4.5"/>';
                    s += '<circle cx="' + bx.toFixed(1) + '" cy="' + by.toFixed(1) + '" r="5" fill="#b9770e"/>';
                } else {
                    var ohb = lsHeadBase(p.id, p.x, p.y);
                    s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + ohb[0].toFixed(1) + '" y2="' + ohb[1].toFixed(1) +
                        '" stroke="' + LS_COLORS[p.id] + '" stroke-width="' + (p.id === lsWatch ? '4' : '3') + '"' +
                        (p.id === lsWatch ? ' stroke-dasharray="6,3"' : '') + '/>';
                }
            });
            /* Where the red and gold lines lie along each other, a thin red
               core goes on top of both, so the average still shows from the
               center. */
            var avgBlend = !blendTiny && (lsAlong(stack[k], stack[k + 1]) || lsAlong(stack[k + 1], stack[k]));
            /* The MGDA arrow goes above the red average on a white casing, so it is
               never hidden where the two lie along each other. */
            if (!blendTiny) {
                var bL = Math.hypot(bx - cx, by - cy), b0 = bL > 0 ? Math.min(1, 14 / bL) : 0;
                if (bL > 14) {
                    s += '<line x1="' + (cx + (bx - cx) * b0).toFixed(1) + '" y1="' + (cy + (by - cy) * b0).toFixed(1) + '" x2="' + bx.toFixed(1) + '" y2="' + by.toFixed(1) + '" style="stroke:#ffffff;stroke-width:9px;stroke-linecap:round"/>';
                }
                s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + bx.toFixed(1) + '" y2="' + by.toFixed(1) + '" stroke="#b9770e" stroke-width="4.5"/>';
                s += '<circle cx="' + bx.toFixed(1) + '" cy="' + by.toFixed(1) + '" r="5" fill="#b9770e"/>';
            }
            if (over.length || avgBlend) { s += '<circle cx="' + cx + '" cy="' + cy + '" r="3" fill="#2c3e50"/>'; }
            /* Task arrowheads go on top of the average and the blend, so a task arrow that lies along the average still shows where it ends. */
            for (i = 0; i < k; i++) {
                s += lsHeadHalo(i, cx + dirs[i].x * S, cy - dirs[i].y * S);
            }
            for (i = 0; i < k; i++) {
                s += lsHead(i, cx + dirs[i].x * S, cy - dirs[i].y * S, LS_COLORS[i], i === lsWatch);
            }
            /* Number labels go last, on a white halo, so no line or arrowhead covers them. */
            for (i = 0; i < k; i++) {
                s += '<text x="' + labels[i][0].toFixed(1) + '" y="' + (labels[i][1] + 6.5).toFixed(1) + '" text-anchor="middle" font-size="19" font-weight="700" style="fill:' + LS_COLORS[i] + ';paint-order:stroke;stroke:#ffffff;stroke-width:4px;stroke-linejoin:round">' + (i + 1) + '</text>';
            }
            for (i = 0; i < wordLabels.length; i++) {
                s += '<text x="' + wordLabels[i][0].toFixed(1) + '" y="' + (wordLabels[i][1] + 6.5).toFixed(1) + '" text-anchor="middle" font-size="19" font-weight="700" style="fill:' + wordLabels[i][3] + ';paint-order:stroke;stroke:#ffffff;stroke-width:4px;stroke-linejoin:round">' + wordLabels[i][2] + '</text>';
            }
            /* A red ring on the tip marks each loss that a step against the average raises. */
            for (i = 0; i < hurt.length; i++) {
                s += '<circle cx="' + (cx + dirs[hurt[i] - 1].x * S).toFixed(1) + '" cy="' + (cy - dirs[hurt[i] - 1].y * S).toFixed(1) + '" r="12" style="fill:none;stroke:#e74c3c;stroke-width:3"/>';
            }
            s += '</svg>';
            /* MGDA length bar: 100% is the MGDA length at 2 losses. */
            var mgLen = blend.zero ? 0 : Math.hypot(blend.x, blend.y), mg2 = minNormBlend(makeDirs(2)), mgRef = Math.hypot(mg2.x, mg2.y);
            s += '<div class="ls-mg"><span class="ls-mg-l">MGDA length</span><span class="ls-mg-t">' +
                (mgLen > 0 ? '<span class="ls-mg-b" style="width:' + (Math.min(1, mgLen / mgRef) * 100).toFixed(1) + '%"></span>' : '') +
                '</span></div>';
            document.getElementById('lsSvg').innerHTML = s;
            var html = '';
            for (i = 0; i < k; i++) {
                var cls = 'ls-row' + (i === lsWatch ? ' watch' : '');
                html += '<div class="' + cls + '"><span class="ls-label" style="color:' + LS_COLORS[i] + ';font-weight:700">loss ' + (i + 1) + '</span>' +
                    '<span class="ls-track"><span class="ls-bar" style="width:' + (dirs[i].mag / 2.0 * 100).toFixed(1) + '%;background:' + LS_COLORS[i] + '"></span></span>' +
                    '<span class="ls-hurt' + (hurt.indexOf(i + 1) >= 0 ? ' on' : '') + '" aria-hidden="true"></span>' +
                    '</div>';
            }
            var lsBarsEl = document.getElementById('lsBars');
            if (lsBarsEl) lsBarsEl.innerHTML = html;
            var lsTxt = blendTiny ? 'No step lowers them all.' : 'MGDA lowers them all.';
            document.getElementById('lsReadout').textContent = lsTxt;
        }
        document.getElementById('lsK').addEventListener('input', function () {
            lsK = parseInt(this.value, 10);
            lsWatch = -1;
            render();
        });
        /* Fix wave 7: Reset returns the slider and the drawing to the rest stack of 4. */
        document.getElementById('lsReset').addEventListener('click', function () {
            var el = document.getElementById('lsK');
            el.value = el.defaultValue; lsK = parseInt(el.value, 10); lsWatch = -1;
            render();
        });
        render();
        var wtDemo = document.getElementById('lossStackLandscape');
        var wtSl = document.getElementById('lsK');
        if (wtDemo && wtSl) wtDemo.wtStep = function (ordinal) {
            var lo = +wtSl.min || 2, hi = +wtSl.max || lo, stepN = +wtSl.step || 1;
            wtSl.value = String(Math.min(hi, lo + Math.max(0, ordinal | 0) * stepN));
            lsK = parseInt(wtSl.value, 10);
            lsWatch = -1;
            render();
        };
    })();
    
    /* ---------- Backward pass cost: full method against sampled tasks ---------- */
    (function () {
        var slider = document.getElementById('fgCostK');
        var full = document.getElementById('fgCostFull');
        var sampled = document.getElementById('fgCostSampled');
        var badge = document.getElementById('fgCostBadge1');
        var readout = document.getElementById('fgCostRead');
        if (!slider || !full || !sampled || !readout) return;
        var SAMPLED_PASSES = 5; /* four sampled tasks plus the average */
        var SCALE = 270 / 28;   /* bar length per pass, rest state matches the static figure */
        function render() {
            var k = parseInt(slider.value, 10);
            var fullW = k * SCALE;
            full.setAttribute('width', fullW.toFixed(1));
            sampled.setAttribute('width', (SAMPLED_PASSES * SCALE).toFixed(1));
            if (badge) {
                var cx = 14 + fullW + 24;
                badge.querySelector('circle').setAttribute('cx', cx.toFixed(1));
                badge.querySelector('text').setAttribute('x', cx.toFixed(1));
            }
            readout.textContent = k + ' tasks, full method ' + k + ' passes, sampled ' + SAMPLED_PASSES + ' passes';
        }
        slider.addEventListener('input', render);
        render();
    })();
