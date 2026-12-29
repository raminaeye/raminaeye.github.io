
   (function () {
          var canvas = document.getElementById('landCanvas');
     var curve = document.getElementById('landCurve');
     var startSel = document.getElementById('landStart');
     var lrSlider = document.getElementById('landLr');
     var lrVal = document.getElementById('landLrVal');
     var playBtn = document.getElementById('landPlay');
     /* Round 6: Play->Pause widens 57->70px and reflows the control row.
        Reserve the widest label's border-box width up front (Round 5 pattern). */
     (function () {
       var prev = playBtn.textContent, max = 0;
       ['Play', 'Pause'].forEach(function (t) {
         playBtn.textContent = t;
         max = Math.max(max, playBtn.getBoundingClientRect().width);
       });
       playBtn.textContent = prev;
       playBtn.style.minWidth = Math.ceil(max) + 'px';
     })();
     var resetBtn = document.getElementById('landReset');
     var stats = document.getElementById('landStats');
     if (!canvas || !canvas.getContext) return;
     var ctx = canvas.getContext('2d');
     var cctx = curve.getContext('2d');
     function tok(n){return getComputedStyle(document.documentElement).getPropertyValue(n).trim();}

     var X0 = -3, X1 = 3, Y0 = -3, Y1 = 3;
     var W = canvas.width, H = canvas.height;

     /* Canvas text stays ~15 CSS px at any display size. */
     var SC = 1, FS = 15, padL = 66, padR = 14, padT = 14, padB = 52;
     function measure() {
       var cssW = canvas.clientWidth || W;
       SC = W / cssW;
       FS = Math.ceil(15 * SC);
       padL = Math.round(66 * SC); padR = Math.round(14 * SC);
       padT = Math.round(14 * SC); padB = Math.round(52 * SC);
     }
     function xPix(x) { return padL + (x - X0) / (X1 - X0) * (W - padL - padR); }
     function yPix(y) { return H - padB - (y - Y0) / (Y1 - Y0) * (H - padT - padB); }

     /* Toy surface: gentle bowl, one deep pit (global minimum), one shallow
        pit (local minimum). Gradients are analytic, hand-checked. */
     /* LOFF lifts the whole surface so the lowest loss is about 0:
        loss is how wrong the model is and never reads negative. */
     var LOFF = 7.31;
     function landF(x, y) {
       var dx1 = x - 1.8, dy1 = y + 1.2, dx2 = x + 1.6, dy2 = y - 1.4;
       return LOFF + 0.15 * (x * x + y * y)
         - 8 * Math.exp(-(dx1 * dx1 + dy1 * dy1) / 0.8)
         - 3 * Math.exp(-(dx2 * dx2 + dy2 * dy2) / 0.5);
     }
     function landG(x, y) {
       var dx1 = x - 1.8, dy1 = y + 1.2, dx2 = x + 1.6, dy2 = y - 1.4;
       var e1 = Math.exp(-(dx1 * dx1 + dy1 * dy1) / 0.8);
       var e2 = Math.exp(-(dx2 * dx2 + dy2 * dy2) / 0.5);
       return [0.3 * x + 20 * dx1 * e1 + 12 * dx2 * e2,
               0.3 * y + 20 * dy1 * e1 + 12 * dy2 * e2];
     }

     var GLOBAL = [1.773, -1.182];
     var LOCAL = [-1.561, 1.366];
     var STARTS = [[-2.6, -0.6], [-2.4, 1.9], [0.4, -2.6]];
     var MAX_STEPS = 600;

     /* Light terrain, dark pits, subtle hillshade. Rows run top (y=+3) to
        bottom (y=-3) so the image is not vertically flipped vs the contours. */
     var HN = 100, hgrid = [];
     (function () {
       for (var j = 0; j < HN; j++) {
         hgrid.push([]);
         for (var i = 0; i < HN; i++) {
           hgrid[j].push(landF(X0 + (X1 - X0) * i / (HN - 1), Y1 - (Y1 - Y0) * j / (HN - 1)));
         }
       }
     })();
     var heat = document.createElement('canvas');
     heat.width = HN; heat.height = HN;
     function buildHeat() {
       var hctx = heat.getContext('2d');
       var img = hctx.createImageData(HN, HN);
       var fmin = -7.4 + LOFF, fmax = 3.0 + LOFF;
       for (var j = 0; j < HN; j++) for (var i = 0; i < HN; i++) {
         var v = hgrid[j][i];
         var t = (v - fmin) / (fmax - fmin);
         t = Math.min(1, Math.max(0, t));
         var im = i > 0 ? i - 1 : i, ip = i < HN - 1 ? i + 1 : i;
         var jm = j > 0 ? j - 1 : j, jp = j < HN - 1 ? j + 1 : j;
         var nx = -(hgrid[j][ip] - hgrid[j][im]) * 6;
         var ny = -(hgrid[jp][i] - hgrid[jm][i]) * 6;
         var nl = Math.sqrt(nx * nx + ny * ny + 1);
         var shade = Math.max(0, (nx * -0.5 + ny * -0.5 + 0.7071) / nl);
         var f2 = 0.84 + 0.32 * shade;
         var o = (j * HN + i) * 4;
         var dark = document.documentElement.getAttribute('data-theme') === 'dark';
         var lo = dark ? [10, 16, 34] : [38, 52, 110];
         var hi = dark ? [72, 92, 132] : [244, 247, 251];
         img.data[o] = Math.min(255, Math.round((lo[0] + (hi[0] - lo[0]) * t) * f2));
         img.data[o + 1] = Math.min(255, Math.round((lo[1] + (hi[1] - lo[1]) * t) * f2));
         img.data[o + 2] = Math.min(255, Math.round((lo[2] + (hi[2] - lo[2]) * t) * f2));
         img.data[o + 3] = 255;
       }
       hctx.putImageData(img, 0, 0);
     }
     buildHeat();

     /* marching squares contours, stored in data coords so pads can rescale */
     var GN = 130, grid = [];
     (function () {
       for (var j = 0; j <= GN; j++) {
         grid.push([]);
         for (var i = 0; i <= GN; i++) grid[j].push(landF(X0 + (X1 - X0) * i / GN, Y0 + (Y1 - Y0) * j / GN));
       }
     })();
     var LEVELS = [-6, -5, -4, -3, -2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2].map(function (v) { return v + LOFF; });
     function contourSegs(level) {
       var segs = [];
       function pt(i, j, ii, jj) {
         var a = grid[j][i], b = grid[jj][ii];
         var t = (level - a) / (b - a);
         if (!isFinite(t)) t = 0.5;
         return [X0 + (X1 - X0) * (i + t * (ii - i)) / GN,
                 Y0 + (Y1 - Y0) * (j + t * (jj - j)) / GN];
       }
       for (var j = 0; j < GN; j++) for (var i = 0; i < GN; i++) {
         var a = grid[j][i] > level, b = grid[j][i + 1] > level,
             c = grid[j + 1][i + 1] > level, d = grid[j + 1][i] > level;
         var idx = (a ? 8 : 0) | (b ? 4 : 0) | (c ? 2 : 0) | (d ? 1 : 0);
         if (idx === 0 || idx === 15) continue;
         var T = function () { return pt(i, j, i + 1, j); };
         var R = function () { return pt(i + 1, j, i + 1, j + 1); };
         var B = function () { return pt(i, j + 1, i + 1, j + 1); };
         var L = function () { return pt(i, j, i, j + 1); };
         switch (idx) {
           case 1: case 14: segs.push([L(), B()]); break;
           case 2: case 13: segs.push([B(), R()]); break;
           case 3: case 12: segs.push([L(), R()]); break;
           case 4: case 11: segs.push([T(), R()]); break;
           case 6: case 9: segs.push([T(), B()]); break;
           case 7: case 8: segs.push([L(), T()]); break;
           case 5: segs.push([L(), T()]); segs.push([B(), R()]); break;
           case 10: segs.push([L(), B()]); segs.push([T(), R()]); break;
         }
       }
       return segs;
     }
     var CONTOURS = LEVELS.map(contourSegs);

     var S = { x: 0, y: 0, sx: 0, sy: 0, lr: 0.05, step: 0, hist: [], trail: [],
               status: 'ready', timer: null, maxLoss: 1 };

     /* Log slider: 0.002 at the bottom, 2.0 at the top. */
     function lrFromSlider(v) { return Math.pow(10, -2.699 + v * 3.0 / 100); }
     function fmtLr(lr) { return lr < 0.01 ? String(Number(lr.toPrecision(2))) : lr.toFixed(3); }
     function mn(t) { return String(t).replace(/^-/, '\u2212'); }
     function fmtTick(v) {
       if (Math.abs(v) < 0.0005) return '0';
       return Math.abs(v - Math.round(v)) < 1e-9 ? String(Math.round(v)) : v.toFixed(1);
     }
     function nearPit(p) {
       var dx = S.x - p[0], dy = S.y - p[1];
       return Math.sqrt(dx * dx + dy * dy) < 0.6;
     }

     function reset() {
       stop();
       var s = STARTS[parseInt(startSel.value, 10) || 0];
       S.x = s[0]; S.y = s[1]; S.sx = s[0]; S.sy = s[1];
       S.step = 0; S.hist = [landF(s[0], s[1])]; S.trail = [[s[0], s[1]]];
       S.status = 'ready';
       S.maxLoss = Math.max(S.hist[0], 1);
       draw(true);
     }
     function stop() {
       if (S.timer) { clearTimeout(S.timer); S.timer = null; }
       playBtn.textContent = 'Play';
     }
     function advance(n) {
       for (var k = 0; k < n; k++) {
         if (S.status !== 'ready' && S.status !== 'running') return;
         S.status = 'running';
         var gr = landG(S.x, S.y);
         var gn = Math.sqrt(gr[0] * gr[0] + gr[1] * gr[1]);
         S.x -= S.lr * gr[0]; S.y -= S.lr * gr[1];
         S.step++;
         var v = landF(S.x, S.y);
         if (!isFinite(v) || Math.abs(S.x) > 12 || Math.abs(S.y) > 12 || v > 1e6) {
           /* fix wave 4 (recheck-3 R6 m10): the jump is drawn on the loss chart (capped at 100), so the chart and the readout agree */
           if (isFinite(v)) S.maxLoss = Math.max(S.maxLoss, Math.min(v, 100));
           S.status = 'diverged'; S.hist.push(v); S.trail.push([S.x, S.y]); stop(); return;
         }
         if (gn < 1e-3) {
           S.hist.push(v); S.trail.push([S.x, S.y]);
           S.status = nearPit(GLOBAL) ? 'converged at the global minimum'
             : nearPit(LOCAL) ? 'converged at the local minimum'
             : 'converged';
           stop(); return;
         }
         if (S.step >= MAX_STEPS) {
           /* fix wave 4 (recheck-3 R6 m15): a loss still falling every step is crawling; one that goes up and down is bouncing */
           var hh = S.hist.concat([v]), up = 0;
           for (var q = hh.length - 20; q < hh.length; q++) if (q > 0 && hh[q] > hh[q - 1] + 1e-12) up++;
           /* a step that keeps reversing direction is bouncing too, even when the loss repeats exactly */
           var tr = S.trail.concat([[S.x, S.y]]), flips = 0;
           for (q = tr.length - 20; q < tr.length; q++) if (q > 1 && (tr[q][0] - tr[q - 1][0]) * (tr[q - 1][0] - tr[q - 2][0]) + (tr[q][1] - tr[q - 1][1]) * (tr[q - 1][1] - tr[q - 2][1]) < 0) flips++;
           S.status = up || flips >= 10 ? 'bouncing around, not settling' : 'still crawling';
           stop(); return;
         }
         S.hist.push(v);
         if (v > S.maxLoss) S.maxLoss = v;
         S.trail.push([S.x, S.y]);
       }
     }

     /* lastStatsT: the stats line is a text-bearing step, so draw() stamps
        every rewrite; Play spaces them >= 2000ms apart. */
     var lastStatsT = 0;
     function draw(showStats) {
       measure();
       ctx.clearRect(0, 0, W, H);
       ctx.fillStyle = tok('--fig-bg');
       ctx.fillRect(0, 0, W, H);
       ctx.save();
       ctx.imageSmoothingEnabled = true;
       ctx.drawImage(heat, padL, padT, W - padL - padR, H - padT - padB);
       ctx.restore();
       /* equal-loss contours */
       ctx.strokeStyle = tok('--fig-muted'); ctx.globalAlpha = 0.45;
       ctx.lineWidth = 1.5;
       ctx.beginPath();
       CONTOURS.forEach(function (segs) {
         segs.forEach(function (sg) {
           ctx.moveTo(xPix(sg[0][0]), yPix(sg[0][1]));
           ctx.lineTo(xPix(sg[1][0]), yPix(sg[1][1]));
         });
       });
       ctx.stroke();
       /* axes */
       ctx.globalAlpha = 1; ctx.strokeStyle = tok('--fig-border'); ctx.lineWidth = 1;
       ctx.beginPath();
       ctx.moveTo(padL, padT); ctx.lineTo(padL, H - padB); ctx.lineTo(W - padR, H - padB);
       ctx.stroke();
       ctx.fillStyle = tok('--fig-muted'); ctx.font = FS + 'px sans-serif'; ctx.textAlign = 'center';
       for (var t = -3; t <= 3; t++) {
         ctx.fillText(mn(t), xPix(t), H - padB + Math.round(18 * SC));
         ctx.textAlign = 'right';
         ctx.fillText(mn(t), padL - Math.round(8 * SC), yPix(t) + Math.round(4 * SC));
         ctx.textAlign = 'center';
       }
       /* axis words, so the two weights are named on the plot itself */
       ctx.fillStyle = tok('--fig-muted'); ctx.font = FS + 'px sans-serif'; ctx.textAlign = 'center';
       ctx.fillText('weight 1', (padL + W - padR) / 2, H - Math.round(8 * SC));
       ctx.save();
       ctx.translate(Math.round(16 * SC), (padT + H - padB) / 2);
       ctx.rotate(-Math.PI / 2);
       ctx.fillText('weight 2', 0, 0);
       ctx.restore();
       /* pit markers with haloed labels that read over the contours */
       /* fix wave 5 (R9 G5): every label records its box, so later labels can avoid it */
       var LBOX = [];
       function lblBox(text, px, py, align) {
         ctx.font = Math.round(15 * SC) + 'px sans-serif';
         var w = ctx.measureText(text).width, hh = 15 * SC;
         if (align === 'left') px = Math.min(px, W - padR - w);
         else if (align === 'center') px = Math.max(padL + w / 2, Math.min(px, W - padR - w / 2));
         else px = Math.max(px, padL + w);
         var x0 = align === 'left' ? px : (align === 'center' ? px - w / 2 : px - w);
         return [x0 - 3 * SC, py - hh - 2 * SC, x0 + w + 3 * SC, py + 4 * SC];
       }
       function hits(b) { return LBOX.some(function (q) { return b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1]; }); }
       function haloLabel(text, px, py, align) {
         LBOX.push(lblBox(text, px, py, align));
         ctx.font = Math.round(15 * SC) + 'px sans-serif';
         /* keep the label inside the plot rect on narrow screens */
         var w = ctx.measureText(text).width;
         if (align === 'left') px = Math.min(px, W - padR - w);
         else if (align === 'center') px = Math.max(padL + w / 2, Math.min(px, W - padR - w / 2));
         else px = Math.max(px, padL + w);
         ctx.textAlign = align;
         ctx.lineWidth = Math.round(4 * SC);
         ctx.strokeStyle = tok('--fig-panel');
         ctx.strokeText(text, px, py);
         ctx.fillStyle = tok('--fig-ink');
         ctx.fillText(text, px, py);
         ctx.textAlign = 'center';
       }
       ctx.fillStyle = tok('--fig-teal');
       ctx.strokeStyle = tok('--fig-ink'); ctx.lineWidth = 2;
       ctx.beginPath(); ctx.arc(xPix(GLOBAL[0]), yPix(GLOBAL[1]), Math.round(9 * SC), 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
       LBOX.push([xPix(GLOBAL[0]) - 10 * SC, yPix(GLOBAL[1]) - 10 * SC, xPix(GLOBAL[0]) + 10 * SC, yPix(GLOBAL[1]) + 10 * SC]);
       LBOX.push([xPix(LOCAL[0]) - 8 * SC, yPix(LOCAL[1]) - 8 * SC, xPix(LOCAL[0]) + 8 * SC, yPix(LOCAL[1]) + 8 * SC]);
       /* each pit name goes below or above its pit, whichever is clear of the start dot and the current ball (fix wave 5, R9 G5) */
       var OBS = [[xPix(S.sx) - 9 * SC, yPix(S.sy) - 9 * SC, xPix(S.sx) + 9 * SC, yPix(S.sy) + 9 * SC]];
       /* the start label's first-choice spot is kept clear too */
       OBS.push(lblBox('start', xPix(S.sx) + (S.sy < -2 ? -13 * SC : 0), yPix(S.sy) + (S.sy < -2 ? 5 : -14) * SC, S.sy < -2 ? 'right' : 'center'));
       (function () { /* the current ball, pinned to the plot edge the same way it is drawn below */
         var qx = xPix(S.x), qy = yPix(S.y), r = 12 * SC, m = Math.round(11 * SC);
         var cx = (padL + W - padR) / 2, cy = (padT + H - padB) / 2;
         if (!isFinite(qx)) qx = cx + 1e6 * Math.sign(S.x || 1);
         if (!isFinite(qy)) qy = cy - 1e6 * Math.sign(S.y || 1);
         if (qx < padL || qx > W - padR || qy < padT || qy > H - padB) {
           var dx = qx - cx, dy = qy - cy;
           var tx = dx ? ((dx > 0 ? W - padR - m : padL + m) - cx) / dx : Infinity;
           var ty = dy ? ((dy > 0 ? H - padB - m : padT + m) - cy) / dy : Infinity;
           var t = Math.min(tx, ty, 1); qx = cx + dx * t; qy = cy + dy * t;
         }
         OBS.push([qx - r, qy - r, qx + r, qy + r]);
       })();
       OBS.push([xPix(GLOBAL[0]) - 10 * SC, yPix(GLOBAL[1]) - 10 * SC, xPix(GLOBAL[0]) + 10 * SC, yPix(GLOBAL[1]) + 10 * SC]);
       OBS.push([xPix(LOCAL[0]) - 8 * SC, yPix(LOCAL[1]) - 8 * SC, xPix(LOCAL[0]) + 8 * SC, yPix(LOCAL[1]) + 8 * SC]);
       /* candidate spots per pit: [dx, dy, align] in unscaled pixels */
       function pitPos(P, name, offs) {
         for (var j = 0; j < offs.length; j++) {
           var px = xPix(P[0]) + offs[j][0] * SC, py = yPix(P[1]) + Math.round(offs[j][1] * SC), b = lblBox(name, px, py, offs[j][2]);
           if (b[1] >= padT && b[3] <= H - padB && !OBS.some(function (q) { return b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1]; })) return [px, py, offs[j][2]];
         }
         return [xPix(P[0]) + offs[0][0] * SC, yPix(P[1]) + Math.round(offs[0][1] * SC), offs[0][2]];
       }
       var startNearPit = Math.abs(S.sx - LOCAL[0]) < 1.2 && Math.abs(S.sy - LOCAL[1]) < 1.2;
       var BEL = [0, 36, 'center'], ABV = [0, -24, 'center'], RGT = [16, 5, 'left'], LFT = [-16, 5, 'right'], FAR = [[0, -42, 'center'], [0, 54, 'center']];
       var gLP = pitPos(GLOBAL, 'global minimum', [BEL, ABV, RGT, LFT].concat(FAR));
       var lLP = pitPos(LOCAL, 'local minimum', (startNearPit ? [BEL, [0, -22, 'center']] : [[0, -22, 'center'], BEL]).concat([RGT, LFT], FAR));
       var gLY = gLP[1], lLY = lLP[1];
       haloLabel('global minimum', gLP[0], gLP[1], gLP[2]);
       ctx.fillStyle = tok('--fig-amber');
       ctx.strokeStyle = tok('--fig-ink'); ctx.lineWidth = 2;
       ctx.beginPath(); ctx.arc(xPix(LOCAL[0]), yPix(LOCAL[1]), Math.round(7 * SC), 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
       /* below the pit: the shallow-pit start sits above-left of it */
       /* fix wave 4 (recheck-3 R6 m9): when the start sits above-left of the pit, the pit's label moves below it, clear of the start dot and its label */
       haloLabel('local minimum', lLP[0], lLP[1], lLP[2]);
       /* P74: ring the minimum the readout names, in the readout's color */
       if (!S.timer && (S.status === 'converged at the global minimum' || S.status === 'converged at the local minimum')) {
         var ringG = S.status === 'converged at the global minimum', ringP = ringG ? GLOBAL : LOCAL;
         ctx.strokeStyle = ringG ? tok('--fig-teal') : tok('--fig-amber'); ctx.lineWidth = Math.max(2, Math.round(3 * SC));
         ctx.beginPath(); ctx.arc(xPix(ringP[0]), yPix(ringP[1]), Math.round(17 * SC), 0, 2 * Math.PI); ctx.stroke();
       }
       /* trail: faint full path plus a strong recent segment, clipped to plot */
       if (S.trail.length > 1) {
         ctx.save();
         ctx.beginPath();
         ctx.rect(padL, padT, W - padL - padR, H - padT - padB);
         ctx.clip();
         ctx.lineJoin = 'round'; ctx.lineCap = 'round';
         /* fix wave 5 (R9 G6): at learning rates of 0.5 and up the walk bounces across the map, so only its last few segments are drawn */
         var big = S.lr >= 0.5, n = S.trail.length, f0 = big ? Math.max(0, n - 40) : 0;
         ctx.strokeStyle = tok('--fig-rose'); ctx.globalAlpha = 0.28; ctx.lineWidth = 2.5; ctx.beginPath();
         S.trail.slice(f0).forEach(function (p, i) {
           var px = xPix(p[0]), py = yPix(p[1]);
           if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
         });
         ctx.stroke();
         var m = Math.min(n, big ? 12 : 90), st = n - m;
         ctx.globalAlpha = 1; ctx.strokeStyle = tok('--fig-rose'); ctx.lineWidth = 3.5; ctx.beginPath();
         for (var i = st; i < n; i++) {
           var qx = xPix(S.trail[i][0]), qy = yPix(S.trail[i][1]);
           if (i === st) ctx.moveTo(qx, qy); else ctx.lineTo(qx, qy);
         }
         ctx.stroke();
         ctx.restore();
       }
       /* the pit names again, on top of the trail, so a long walk never hides them (fix wave 5, R9 G6) */
       haloLabel('global minimum', gLP[0], gLP[1], gLP[2]);
       haloLabel('local minimum', lLP[0], lLP[1], lLP[2]);
       /* start dot and current ball, clipped to the plot box like the
          trail, so a diverged walk never paints in the margins */
       ctx.save();
       ctx.beginPath();
       ctx.rect(padL, padT, W - padL - padR, H - padT - padB);
       ctx.clip();
       ctx.fillStyle = tok('--fig-teal');
       ctx.beginPath(); ctx.arc(xPix(S.sx), yPix(S.sy), Math.round(7 * SC), 0, 2 * Math.PI); ctx.fill();
       ctx.strokeStyle = tok('--fig-panel'); ctx.lineWidth = 2; ctx.stroke();
       ctx.restore();
       /* above the start dot, except next to the deep pit, where the
          global-minimum label sits above it: there, to its left */
       /* the first spot around the start dot that is clear of the pit labels and markers (fix wave 5, R9 G5) */
       var sxp = xPix(S.sx), syp = yPix(S.sy), sc = [[sxp, syp - 14 * SC, 'center'], [sxp - 13 * SC, syp + 5 * SC, 'right'], [sxp + 13 * SC, syp + 5 * SC, 'left'], [sxp, syp + 24 * SC, 'center'], [sxp + 13 * SC, syp - 8 * SC, 'left'], [sxp - 13 * SC, syp - 8 * SC, 'right']];
       if (S.sy < -2) sc = [sc[1], sc[0], sc[2], sc[3], sc[4], sc[5]];
       /* opt-polish (R10 4.3): a spot pushed back inside the plot can land on the start dot itself, and at rest the ball can sit on it, so both are obstacles too */
       var sObs = [OBS[0]].concat(S.timer ? [] : [OBS[2]]);
       var sPick = sc.filter(function (q) { var b = lblBox('start', q[0], q[1], q[2]); return b[1] >= padT && b[3] <= H - padB && !hits(b) && !sObs.some(function (o) { return b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]; }); })[0] || sc[0];
       haloLabel('start', sPick[0], Math.round(sPick[1]), sPick[2]);
       ctx.save();
       ctx.beginPath();
       ctx.rect(padL, padT, W - padL - padR, H - padT - padB);
       ctx.clip();
       /* current ball with halo; once the walk leaves the plot it is pinned
          to the edge it crossed, marked diverged */
       var bx = xPix(S.x), by = yPix(S.y);
       var out = !(isFinite(bx) && isFinite(by)) || bx < padL || bx > W - padR || by < padT || by > H - padB;
       var m11 = Math.round(11 * SC);
       if (out) {
         var cxp = (padL + W - padR) / 2, cyp = (padT + H - padB) / 2;
         if (!isFinite(bx)) bx = cxp + 1e6 * Math.sign(S.x || 1);
         if (!isFinite(by)) by = cyp - 1e6 * Math.sign(S.y || 1);
         var ddx = bx - cxp, ddy = by - cyp;
         var tx = ddx ? ((ddx > 0 ? W - padR - m11 : padL + m11) - cxp) / ddx : Infinity;
         var ty = ddy ? ((ddy > 0 ? H - padB - m11 : padT + m11) - cyp) / ddy : Infinity;
         var tt = Math.min(tx, ty, 1);
         bx = cxp + ddx * tt; by = cyp + ddy * tt;
       }
       ctx.fillStyle = tok('--fig-panel'); ctx.globalAlpha = 0.9;
       ctx.beginPath(); ctx.arc(bx, by, m11, 0, 2 * Math.PI); ctx.fill();
       ctx.globalAlpha = 1; ctx.fillStyle = tok('--fig-rose');
       ctx.beginPath(); ctx.arc(bx, by, Math.round(7 * SC), 0, 2 * Math.PI); ctx.fill();
       ctx.restore();
       if (out) {
         /* outward arrow from the pinned ball, and the word on the plot */
         var ang = Math.atan2(by - (padT + H - padB) / 2, bx - (padL + W - padR) / 2);
         ctx.strokeStyle = tok('--fig-rose'); ctx.globalAlpha = 1; ctx.fillStyle = tok('--fig-rose'); ctx.lineWidth = Math.max(2, 2.5 * SC);
         var a0 = m11 + 2 * SC, a1 = m11 + 2 * SC;
         ctx.beginPath();
         ctx.moveTo(bx - Math.cos(ang) * (a0 + 18 * SC), by - Math.sin(ang) * (a0 + 18 * SC));
         ctx.lineTo(bx - Math.cos(ang) * a1, by - Math.sin(ang) * a1);
         ctx.stroke();
         /* the word sits beside the pinned walker, on the side farthest
            from both pit markers and their labels */
         ctx.font = Math.round(15 * SC) + 'px sans-serif';
         var lw = ctx.measureText('diverges').width, lh = 15 * SC;
         var avoid = [[xPix(GLOBAL[0]), yPix(GLOBAL[1])], [gLP[0], gLY],
                      [xPix(LOCAL[0]), yPix(LOCAL[1])], [lLP[0], lLY]];
         var best = null, bestD = -1, dist = m11 + 10 * SC + lw / 2, thr = lw / 2 + 12 * SC, cands = [];
         function segD(q, x1, y1) { /* distance from q to the segment walker -> label */
           var vx = x1 - bx, vy = y1 - by, L2 = vx * vx + vy * vy || 1;
           var u = Math.max(0, Math.min(1, ((q[0] - bx) * vx + (q[1] - by) * vy) / L2));
           return Math.hypot(q[0] - bx - u * vx, q[1] - by - u * vy);
         }
         for (var ring = 0; ring < 4; ring++) {
           var rr = 1 + 0.8 * ring;
           for (var k = 0; k < 16; k++) {
             var a = k * Math.PI / 8;
             var lx = bx + Math.cos(a) * dist * rr, ly = by + Math.sin(a) * (m11 + 16 * SC) * rr;
             /* slide the label inside the plot instead of dropping it */
             lx = Math.max(padL + 2 + lw / 2, Math.min(W - padR - 2 - lw / 2, lx));
             ly = Math.max(padT + 2 + lh, Math.min(H - padB - 2 - 4 * SC, ly));
             if (Math.hypot(lx - bx, ly - by) < m11 + lh) continue;
             var dmin = Infinity, smin = Infinity;
             avoid.forEach(function (q) { dmin = Math.min(dmin, Math.hypot(lx - q[0], ly - q[1])); smin = Math.min(smin, segD(q, lx, ly)); });
             cands.push([lx, ly, dmin, smin, Math.hypot(lx - bx, ly - by)]);
           }
         }
         /* nearest spot to the walker that is clear of the pit markers and
            does not put a marker between the walker and its word */
         cands.sort(function (p, q) { return p[4] - q[4]; });
         for (var c = 0; c < cands.length && !best; c++) {
           if (cands[c][2] > thr && cands[c][3] > 20 * SC && !hits(lblBox('diverges', cands[c][0], cands[c][1] + 4 * SC, 'center'))) best = [cands[c][0], cands[c][1]];
         }
         cands.forEach(function (p) { if (!best && p[2] > bestD) { bestD = p[2]; best = [p[0], p[1]]; } });
         if (!best) best = [bx - Math.cos(ang) * (m11 + 34 * SC), by - Math.sin(ang) * (m11 + 34 * SC)];
         haloLabel('diverges', best[0], best[1] + Math.round(4 * SC), 'center');
       }
       drawCurve();
       if (showStats) { lastStatsT = performance.now(); updateStats(); }
     }

     function drawCurve() {
       /* taller strip on phones so the loss ticks have room */
       var wantH = (curve.clientWidth || curve.width) < 500 ? 280 : 150;
       if (curve.height !== wantH) curve.height = wantH;
       var w = curve.width, h = curve.height;
       var cw = curve.clientWidth || w;
       var cS = w / cw;
       var cFS = Math.ceil(15 * cS);
       var pL = Math.round(62 * cS), pR = Math.round(24 * cS),
           pT = Math.round(26 * cS), pB = Math.round(28 * cS);
       cctx.clearRect(0, 0, w, h);
       cctx.fillStyle = tok('--fig-bg');
       cctx.fillRect(0, 0, w, h);
       var ylo = 0, yhi = Math.max(S.maxLoss, 1);
       var hist = S.hist;
       function cx(i) { return pL + i / Math.max(1, hist.length - 1) * (w - pL - pR); }
       function cy(v) {
         var vc = Math.min(yhi, Math.max(ylo, v));
         return h - pB - (vc - ylo) / (yhi - ylo) * (h - pT - pB);
       }
       var steps = [0.5, 1, 2, 5, 10, 20, 50], st = 50, i;
       /* Round 6: at 390px the subplot is too short for the desktop tick
          count, so "0","-2","-4","-6" collided. Thin the ticks by available
          plot height (one tick per ~14 CSS px); capped at 8 so the desktop
          rendering is unchanged. */
       var plotHCss = (h - pT - pB) / cS;
       var maxTicks = Math.max(2, Math.min(8, Math.floor(plotHCss / 18)));
       for (i = 0; i < steps.length; i++) { if ((yhi - ylo) / steps[i] <= maxTicks) { st = steps[i]; break; } }
       cctx.strokeStyle = tok('--fig-grid'); cctx.lineWidth = 1;
       cctx.fillStyle = tok('--fig-muted'); cctx.font = cFS + 'px sans-serif'; cctx.textAlign = 'right';
       for (var v = Math.ceil(ylo / st) * st; v <= yhi + 1e-9; v += st) {
         var Y = cy(v);
         cctx.beginPath(); cctx.moveTo(pL, Y); cctx.lineTo(w - pR, Y); cctx.stroke();
         cctx.fillText(mn(fmtTick(v)), pL - Math.round(6 * cS), Y + Math.round(4 * cS));
       }
       /* x-axis: elapsed steps only, with tick labels */
       cctx.textAlign = 'center'; cctx.fillStyle = tok('--fig-muted');
       var n = hist.length;
       var lastStep = -1;
       [0, 0.25, 0.5, 0.75, 1].forEach(function (f) {
         var i = Math.round(f * (n - 1));
         if (i === lastStep) return;
         lastStep = i;
         cctx.fillText(String(i), cx(i), h - Math.round(7 * cS));
       });
       cctx.textAlign = 'left';
       /* the title sits in its own band above the plot, never on the curve */
       cctx.fillStyle = tok('--fig-muted'); cctx.font = cFS + 'px sans-serif';
       cctx.fillText('loss vs step', pL, Math.round(18 * cS));
       cctx.font = cFS + 'px sans-serif';
       if (hist.length > 1) {
         cctx.strokeStyle = tok('--fig-ink'); cctx.lineWidth = 2.5; cctx.beginPath();
         hist.forEach(function (v, i) {
           var X = cx(i), Y = cy(v);
           if (i === 0) cctx.moveTo(X, Y); else cctx.lineTo(X, Y);
         });
         cctx.stroke();
       }
     }

     function updateStats() {
       var v = S.hist[S.hist.length - 1];
       var gr = landG(S.x, S.y);
       var gn = Math.sqrt(gr[0] * gr[0] + gr[1] * gr[1]);
       var st = S.status;
       if (S.timer) { stats.innerHTML = '<span style="color:var(--fig-muted)">running&#8230; the result shows when the run ends</span>'; reserveLandStats(); return; }
       if (st === 'diverged') {
         stats.innerHTML = '<span style="color:var(--fig-rose)">diverged</span>';
         reserveLandStats(); return;
       }
       var stHtml = st === 'diverged' ? ''
         : st === 'converged at the global minimum' ? '<span style="color:var(--fig-teal)">converged at the global minimum</span>'
         : st === 'converged at the local minimum' ? '<span style="color:var(--fig-amber)">converged at the local minimum</span>'
         : st === 'ready' ? '<span style="color:var(--fig-muted)">ready</span>'
         : st === 'running' ? '<span style="color:var(--fig-muted)">paused</span>'
         : '<span style="color:var(--fig-muted)">' + st + '</span>';
       stats.innerHTML = stHtml;
       reserveLandStats();
     }

     /* Scroll-stability (2026-10-09): the stats line lengthens during Play
        ("ready" becomes "converged at the global minimum"), wrapping 1->2 lines at 390px and
        moving the page mid-Play. Reserve the tallest variant's height.
        Follows the r3scroll reserve pattern. */
     function reserveLandStats() {
       var prev = stats.innerHTML;
       var samples = [
         '<span style="color:var(--fig-teal)">converged at the global minimum</span>',
         '<span style="color:var(--fig-amber)">converged at the local minimum</span>',
         '<span style="color:var(--fig-muted)">bouncing around, not settling</span>',
         '<span style="color:var(--fig-muted)">running&#8230; the result shows when the run ends</span>'
       ];
       var max = 0, i;
       for (i = 0; i < samples.length; i++) {
         stats.innerHTML = samples[i];
         max = Math.max(max, stats.getBoundingClientRect().height);
       }
       stats.innerHTML = prev;
       stats.style.minHeight = Math.ceil(max) + 'px';
     }

     playBtn.addEventListener('click', function () {
       if (S.timer) { stop(); draw(true); return; }
       if (S.status !== 'running') {
         /* Play honors the start and learning rate you picked. */
         S.lr = lrFromSlider(parseInt(lrSlider.value, 10));
         lrVal.textContent = '';
         reset();
       }
       if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
         /* reduced motion: no animation, jump straight to the finished walk */
         runToEnd(); return;
       }
       S.status = 'running';
       playBtn.textContent = 'Pause';
       /* The stats line is a text-bearing step: rewrite it no more often than
          every 17 ticks (17 x 150ms = 2.55s). When the run ends, the final
          frame draws at once but the final numbers wait until 2100ms have
          passed since the previous rewrite (2000ms floor plus margin for
          timer imprecision; the ddpg 2200->2250 precedent). */
       var tickCount = 0, STATS_EVERY = 1e9; /* readout frozen during Play */
       /* Steps per tick so any run finishes in about 10.5 s (70 ticks of 150 ms):
          4 per tick for typical runs, more for the long slow ones. */
       var per = Math.max(4, Math.ceil(dryRunSteps() / 70));
       function tick() {
         S.timer = setTimeout(function () {
           advance(per);
           tickCount++;
           var ended = !S.timer; /* advance() stopped the run */
           if (ended) {
             draw(false);
             var endStatus = S.status;
             var wait = Math.max(0, 2100 - (performance.now() - lastStatsT));
             setTimeout(function () {
               if (!S.timer && S.status === endStatus) draw(true);
             }, wait);
           } else if (tickCount % STATS_EVERY === 0) {
             draw(true);
           } else {
             draw(false);
           }
           if (S.timer) tick();
         }, 150);
       }
       S.timer = -1; lastStatsT = performance.now(); updateStats();
       tick();
     });
     resetBtn.addEventListener('click', function () {
       startSel.value = '0';
       lrSlider.value = '47';
       S.lr = lrFromSlider(47);
       lrVal.textContent = '';
       runToEnd();
     });
     startSel.addEventListener('change', function () { if (!S.timer) runToEnd(); else reset(); });
     /* Scrub preview: while idle, a knob drag runs the whole descent
        synchronously and draws it, so the learning rate visibly changes the
        trajectory on the canvas. While a run is active the knob just steers
        S.lr live instead. */
     function dryRunSteps() {
       var x = S.x, y = S.y, n = 0;
       while (n < MAX_STEPS) {
         var g = landG(x, y), gn = Math.sqrt(g[0] * g[0] + g[1] * g[1]);
         x -= S.lr * g[0]; y -= S.lr * g[1]; n++;
         var v = landF(x, y);
         if (!isFinite(v) || Math.abs(x) > 12 || Math.abs(y) > 12 || v > 1e6 || gn < 1e-3) break;
       }
       return n;
     }
     function runToEnd() {
       reset();
       var guard = 0;
       while ((S.status === 'ready' || S.status === 'running') && guard++ < 10000) advance(1);
       draw(true);
     }
     lrSlider.addEventListener('input', function () {
       S.lr = lrFromSlider(parseInt(lrSlider.value, 10));
       lrVal.textContent = '';
       /* a new rate is a new walk, also mid-run: stop and show the whole
          walk at this rate, so the trail and loss curve never splice runs */
       stop();
       runToEnd();
     });

     var rszT = null;
     window.addEventListener('resize', function () {
       if (rszT) clearTimeout(rszT);
       rszT = setTimeout(function () { draw(true); }, 150);
     });
     window.addEventListener('site-theme-change', function () { buildHeat(); draw(true); });
     var landDemoEl = document.getElementById('landDemo');
     if (landDemoEl) landDemoEl.wtStep = function (o) {
       var vals = [20, 47, 92];
       lrSlider.value = String(vals[Math.max(0, Math.min(2, o || 0))]);
       S.lr = lrFromSlider(parseInt(lrSlider.value, 10));
       lrVal.textContent = '';
       stop(); runToEnd();
     };
     S.lr = lrFromSlider(parseInt(lrSlider.value, 10));
     lrVal.textContent = '';
     runToEnd();
   })();
   