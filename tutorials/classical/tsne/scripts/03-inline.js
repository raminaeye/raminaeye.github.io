
   (function () {
     /* tsneSteps: five-step t-SNE walkthrough on a Swiss roll toy.
        Self-contained IIFE; shares no state with the tsneDemo IIFE. */
     /* MATH-START */
     function sMulberry32(a) {
       return function () {
         a |= 0; a = a + 0x6D2B79F5 | 0;
         var t = Math.imul(a ^ a >>> 15, 1 | a);
         t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
         return ((t ^ t >>> 14) >>> 0) / 4294967296;
       };
     }
     function sMakeNormal(rng) {
       var spare = null;
       return function () {
         if (spare !== null) { var v = spare; spare = null; return v; }
         var u = 0, v = 0;
         while (u === 0) u = rng();
         while (v === 0) v = rng();
         var r = Math.sqrt(-2 * Math.log(u)), th = 2 * Math.PI * v;
         spare = r * Math.sin(th);
         return r * Math.cos(th);
       };
     }
     var S_SEED = 20261011, S_N = 60, S_PERP = 8;
     var sPts = [];
     (function () {
       var rng = sMulberry32(S_SEED), i, t, y;
       var T0 = 1.5 * Math.PI, T1 = 4.5 * Math.PI;
       for (i = 0; i < S_N; i++) {
         t = T0 + (T1 - T0) * rng();
         y = (rng() * 2 - 1) * 0.9;
         sPts.push({ t: t, x3: t * Math.cos(t), y3: y, z3: t * Math.sin(t) });
       }
     })();
     var sD2 = new Float64Array(S_N * S_N);
     (function () {
       for (var i = 0; i < S_N; i++) for (var j = 0; j < S_N; j++) {
         var dx = sPts[i].x3 - sPts[j].x3, dy = sPts[i].y3 - sPts[j].y3, dz = sPts[i].z3 - sPts[j].z3;
         sD2[i * S_N + j] = dx * dx + dy * dy + dz * dz;
       }
     })();
     /* Per-point kernel widths by binary search on perplexity; conditional
        neighbor probabilities, then the symmetrized joint distribution. */
     var sSig = new Float64Array(S_N);
     var sPcond = new Float64Array(S_N * S_N);
     var sPsym = new Float64Array(S_N * S_N);
     (function () {
       var logPerp = Math.log(S_PERP) / Math.LN2;
       var row = new Float64Array(S_N);
       for (var i = 0; i < S_N; i++) {
         var lo = 1e-10, hi = 1e10, sg, it, j, sum, H, p;
         for (it = 0; it < 50; it++) {
           sg = Math.sqrt(lo * hi); sum = 0;
           for (j = 0; j < S_N; j++) {
             if (j === i) continue;
             var v = Math.exp(-sD2[i * S_N + j] / (2 * sg * sg));
             row[j] = v; sum += v;
           }
           if (!(sum > 0)) sum = 1; H = 0;
           for (j = 0; j < S_N; j++) {
             if (j === i) continue;
             p = row[j] / sum;
             if (p > 0) H -= p * Math.log(p) / Math.LN2;
           }
           if (H > logPerp) hi = sg; else lo = sg;
         }
         sg = Math.sqrt(lo * hi); sSig[i] = sg; sum = 0;
         for (j = 0; j < S_N; j++) {
           if (j === i) continue;
           var v2 = Math.exp(-sD2[i * S_N + j] / (2 * sg * sg));
           row[j] = v2; sum += v2;
         }
         if (!(sum > 0)) sum = 1;
         for (j = 0; j < S_N; j++) { if (j === i) continue; sPcond[i * S_N + j] = row[j] / sum; }
       }
       for (var a = 0; a < S_N; a++) for (var b = 0; b < S_N; b++) {
         if (a !== b) sPsym[a * S_N + b] = (sPcond[a * S_N + b] + sPcond[b * S_N + a]) / (2 * S_N);
       }
     })();
     /* Fit data coordinates into a pixel rect, preserving aspect. */
     function sFit(xs, ys, rx0, ry0, rx1, ry1) {
       var mnx = Infinity, mxx = -Infinity, mny = Infinity, mxy = -Infinity, i;
       for (i = 0; i < xs.length; i++) {
         if (xs[i] < mnx) mnx = xs[i]; if (xs[i] > mxx) mxx = xs[i];
         if (ys[i] < mny) mny = ys[i]; if (ys[i] > mxy) mxy = ys[i];
       }
       var s = Math.min((rx1 - rx0) / ((mxx - mnx) || 1), (ry1 - ry0) / ((mxy - mny) || 1));
       var cx = (mnx + mxx) / 2, cy = (mny + mxy) / 2;
       var ox = (rx0 + rx1) / 2 - cx * s, oy = (ry0 + ry1) / 2 - cy * s;
       return { s: s, X: function (x) { return ox + x * s; }, Y: function (y) { return oy + y * s; } };
     }
     /* Flat drawing of the roll: the (x3, z3) spiral. Honest toy labeling. */
     var sFlatPx = new Float64Array(S_N), sFlatPy = new Float64Array(S_N), sFlatScale = 1;
     (function () {
       var xs = [], ys = [], i;
       for (i = 0; i < S_N; i++) { xs.push(sPts[i].x3); ys.push(sPts[i].z3); }
       var f = sFit(xs, ys, 24, 48, 344, 372);
       sFlatScale = f.s;
       for (i = 0; i < S_N; i++) { sFlatPx[i] = f.X(sPts[i].x3); sFlatPy[i] = f.Y(sPts[i].z3); }
     })();
     /* Marked points. Step 1: three spread along the roll. Step 2: the
        densest point and the sparsest point, kept apart on screen. */
     var sByT = sPts.map(function (p, i) { return i; }).sort(function (a, b) { return sPts[a].t - sPts[b].t; });
     var sMark1 = [sByT[8], sByT[30], sByT[52]];
     function sDensity(i) {
       var c = 0;
       for (var j = 0; j < S_N; j++) { if (j !== i && sD2[i * S_N + j] < 6.25) c++; }
       return c;
     }
     var sDense = -1, sSparse = -1;
     (function () {
       var order = sPts.map(function (p, i) { return i; });
       var densest = order.slice().sort(function (a, b) { return sDensity(b) - sDensity(a); });
       var sparsest = order.slice().sort(function (a, b) { return sDensity(a) - sDensity(b); });
       var i, c, dx, dy;
       sDense = densest[0];
       for (i = 0; i < sparsest.length; i++) {
         c = sparsest[i];
         dx = sFlatPx[c] - sFlatPx[sDense]; dy = sFlatPy[c] - sFlatPy[sDense];
         var rr = sSig[c] * sFlatScale;
         var fits = sFlatPx[c] - rr > 12 && sFlatPx[c] + rr < 352 && sFlatPy[c] - rr > 44 && sFlatPy[c] + rr < 380;
         if (dx * dx + dy * dy > 100 * 100 && fits) { sSparse = c; break; }
       }
       if (sSparse < 0) sSparse = sparsest[0];
     })();
     /* Fixed-seed scatter: the same starting map on every visit. */
     var sScatter = new Float64Array(2 * S_N);
     (function () {
       var g = sMakeNormal(sMulberry32(S_SEED + 1));
       for (var k = 0; k < 2 * S_N; k++) sScatter[k] = g() * 8;
     })();
     /* Student-t neighbor probabilities and KL on a 2D map. */
     function sQof(Y) {
       var w = new Float64Array(S_N * S_N), Z = 0, i, j;
       for (i = 0; i < S_N; i++) for (j = 0; j < S_N; j++) {
         if (i === j) continue;
         var dx = Y[2 * i] - Y[2 * j], dy = Y[2 * i + 1] - Y[2 * j + 1];
         var q = 1 / (1 + dx * dx + dy * dy);
         w[i * S_N + j] = q; Z += q;
       }
       var Q = new Float64Array(S_N * S_N);
       for (i = 0; i < S_N * S_N; i++) Q[i] = w[i] / Z;
       return Q;
     }
     function sKLof(Q) {
       var s = 0;
       for (var i = 0; i < S_N * S_N; i++) {
         var p = sPsym[i];
         if (p > 0) s += p * Math.log(p / Q[i]);
       }
       return s;
     }
     /* Mismatch pairs on the scattered map: stretched (true neighbors torn
        apart) and crowded (strangers pushed together). */
     var sMismatch = { stretched: [], crowded: [] };
     var sKlScatter = 0;
     (function () {
       var Q = sQof(sScatter), i, j, k;
       sKlScatter = sKLof(Q);
       var pairs = [];
       for (i = 0; i < S_N; i++) for (j = i + 1; j < S_N; j++) {
         pairs.push({ i: i, j: j, p: sPsym[i * S_N + j], q: Q[i * S_N + j] });
       }
       var byP = pairs.slice().sort(function (a, b) { return b.p - a.p; });
       var byQ = pairs.slice().sort(function (a, b) { return b.q - a.q; });
       for (k = 0; k < byP.length && sMismatch.stretched.length < 12; k++) {
         if (byP[k].q < byP[k].p / 4) sMismatch.stretched.push(byP[k]);
       }
       for (k = 0; k < byQ.length && sMismatch.crowded.length < 12; k++) {
         if (byQ[k].p < byQ[k].q / 40) sMismatch.crowded.push(byQ[k]);
       }
     })();
     /* Real mini gradient descent on the toy: scatter to settled, snapshotted.
        This is the actual t-SNE update (symmetrized P, Student-t Q, momentum),
        just tiny, with two animation-only stabilizers: the early-exaggeration
        factor eases from 4 to 1 (and momentum from 0.5 to 0.8) across
        iterations 150-250 instead of switching mid-run, and each step's travel
        is capped so no point can teleport between frames. Snapshots land every
        5 iterations while the map moves fast, every 20 once it settles.
        Frames play over about 5 seconds on step 5. */
     var sKlSettled = 0;
     var sFramesPx = [];
     (function () {
       var Y = sScatter.slice(), V = new Float64Array(2 * S_N);
       var w = new Float64Array(S_N * S_N), grad = new Float64Array(2 * S_N);
       var ITERS = 1000, LR = 150, VCAP = 0.2, it, i, j, k;
       var traj = [Y.slice()];
       for (it = 0; it < ITERS; it++) {
         /* Taper, never switch: early exaggeration eases from 4 to 1 and
            momentum from 0.5 to 0.8 across iterations 150-250. */
         var ramp = Math.min(Math.max((it - 150) / 100, 0), 1);
         var e = 4 - 3 * ramp, alpha = 0.5 + 0.3 * ramp;
         var Z = 0;
         for (i = 0; i < S_N; i++) for (j = 0; j < S_N; j++) {
           if (i === j) continue;
           var dx = Y[2 * i] - Y[2 * j], dy = Y[2 * i + 1] - Y[2 * j + 1];
           var ww = 1 / (1 + dx * dx + dy * dy);
           w[i * S_N + j] = ww; Z += ww;
         }
         for (k = 0; k < 2 * S_N; k++) grad[k] = 0;
         for (i = 0; i < S_N; i++) for (j = 0; j < S_N; j++) {
           if (i === j) continue;
           var f = 4 * (sPsym[i * S_N + j] * e - w[i * S_N + j] / Z) * w[i * S_N + j];
           grad[2 * i] += f * (Y[2 * i] - Y[2 * j]);
           grad[2 * i + 1] += f * (Y[2 * i + 1] - Y[2 * j + 1]);
         }
         for (k = 0; k < 2 * S_N; k++) {
           V[k] = alpha * V[k] - LR * grad[k];
           /* animation stabilizer: cap one step's travel so no frame jumps */
           if (V[k] > VCAP) V[k] = VCAP; else if (V[k] < -VCAP) V[k] = -VCAP;
           Y[k] += V[k];
         }
         /* Snapshot every 5 iterations while the map moves fast (the whole
            exaggeration phase and the slingshot after it), every 20 once the
            map settles: no frame-to-frame jump can build up unseen. */
         if ((it + 1) % (it < 500 ? 5 : 20) === 0) traj.push(Y.slice());
       }
       sKlSettled = sKLof(sQof(Y));
       /* Camera fit per frame, smoothed over neighboring frames: the cloud
          contracts hard early, so one shared fit left the settled map a
          tiny central blob with no readable color patches. The view zooms
          to fit as the map settles, and the readout says so. */
       var fits = [], t2, m, m2;
       for (t2 = 0; t2 < traj.length; t2++) {
         var xs = [], ys = [];
         for (m = 0; m < S_N; m++) { xs.push(traj[t2][2 * m]); ys.push(traj[t2][2 * m + 1]); }
         var f = sFit(xs, ys, 394, 58, 610, 358);
         fits.push({ ls: Math.log(f.s), cx: (502 - f.X(0)) / f.s, cy: (208 - f.Y(0)) / f.s });
       }
       for (var pass = 0; pass < 3; pass++) {
         var sm = [];
         for (t2 = 0; t2 < fits.length; t2++) {
           var a = fits[Math.max(0, t2 - 3)], b = fits[t2], c = fits[Math.min(fits.length - 1, t2 + 3)];
           sm.push({ ls: (a.ls + 2 * b.ls + c.ls) / 4, cx: (a.cx + 2 * b.cx + c.cx) / 4,
                     cy: (a.cy + 2 * b.cy + c.cy) / 4 });
         }
         fits = sm;
       }
       for (t2 = 0; t2 < traj.length; t2++) {
         var sc = Math.exp(fits[t2].ls);
         var P = new Float64Array(2 * S_N);
         for (m2 = 0; m2 < S_N; m2++) {
           P[2 * m2] = 502 + (traj[t2][2 * m2] - fits[t2].cx) * sc;
           P[2 * m2 + 1] = 208 + (traj[t2][2 * m2 + 1] - fits[t2].cy) * sc;
         }
         sFramesPx.push(P);
       }
     })();
     /* Point color runs along the roll, so neighbors share a color. */
     var sTColor = [];
     (function () {
       var T0 = 1.5 * Math.PI, T1 = 4.5 * Math.PI, i;
       for (i = 0; i < S_N; i++) {
         var f = (sPts[i].t - T0) / (T1 - T0);
         /* multi-hue ramp (orange, green, blue, purple) so the order along
            the roll reads at a glance, on the roll and on the map */
         sTColor.push('hsl(' + Math.round(28 + 250 * f) + ',72%,' + Math.round(50 - 6 * f) + '%)');
       }
     })();
     /* Step-1 neighbor-link pairs, shared by the roll overlay (step 1) and the
        map springs (step 5). Width is normalized per marked point, as before. */
     var sLinkPairs = [];
     (function () {
       var seen = {}, m, k, j, nb;
       for (m = 0; m < sMark1.length; m++) {
         var mi = sMark1[m]; nb = [];
         for (j = 0; j < S_N; j++) { if (j !== mi) nb.push(j); }
         nb.sort(function (a, b) { return sPcond[mi * S_N + b] - sPcond[mi * S_N + a]; });
         var pmax = sPcond[mi * S_N + nb[0]] || 1;
         for (k = 0; k < 8 && k < nb.length; k++) {
           var a = Math.min(mi, nb[k]), b = Math.max(mi, nb[k]);
           if (seen[a + '_' + b]) continue;
           seen[a + '_' + b] = 1;
           sLinkPairs.push({ i: mi, j: nb[k],
             w: (0.8 + 5.2 * (sPcond[mi * S_N + nb[k]] / pmax)).toFixed(1) });
         }
       }
     })();
     /* MATH-END */

     /* ---- DOM ---- */
     var svgEl = document.getElementById('tsneStepsSvg');
     var prevBtn = document.getElementById('tsnePrev');
     var nextBtn = document.getElementById('tsneNext');
     var replayBtn = document.getElementById('tsneReplay');
     var capEl = document.getElementById('tsneStepsStepCap');
     var readEl = document.getElementById('tsneStepsReadout');
     if (!svgEl || !prevBtn || !nextBtn || !replayBtn || !capEl || !readEl) return;
     var dotEls = [], dn;
     for (dn = 1; dn <= 5; dn++) {
       var dEl = document.getElementById('tsneDot' + dn);
       if (!dEl) return;
       dotEls.push(dEl);
     }

     function sCircle(cx, cy, r, fill, extra) {
       return '<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="' + r +
         '" style="fill:' + fill + (extra ? ';' + extra : '') + '"/>';
     }
     function sLine(x1, y1, x2, y2, stroke, w, extra) {
       return '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) +
         '" y2="' + y2.toFixed(1) + '" style="stroke:' + stroke + ';stroke-width:' + w +
         (extra ? ';' + extra : '') + '"/>';
     }
     function sText(x, y, size, fill, anchor, content) {
       return '<text x="' + x + '" y="' + y + '" font-size="' + size + '" font-weight="400" style="fill:' + fill +
         '" text-anchor="' + anchor + '" font-family="sans-serif">' + content + '</text>';
     }
     var STEP_CAPS = [
       '',
       'Each point spreads its neighbor probability over its neighbors: near points get most of it, far points almost none.',
       'Every point tunes its own width to hold the same number of effective neighbors. The two directions are averaged so the whole thing sums to 1. Right panel: still the starting scatter.',
       'The map starts from one fixed random scatter. The heavy tail gives clusters room to separate, which is the crowding problem.',
       'You pay most for broken true neighborhoods; far pairs barely matter.',
       'The points move until every pull and push balance.'
     ];

     var step = 1, animTimer = null, animToken = 0, animFrame = 0;

     /* ---- Persistent two-panel scene (walkthrough standard) ----
        Left: the high-D Swiss roll. Right: the low-D map. The tails inset
        has a permanent home at the roll panel's bottom-right. All three are
        drawn every step; per-step overlays (links, rings, mistakes, springs)
        appear on their step only. */
     var EQMAP = [
       { lines: [0, 1], terms: ['a','p'],    groups: ['links', 'rollDots'],                hl: ['links'] },
       { lines: [0, 2], terms: ['sig','pij'], groups: ['rings', 'rollDots'],               hl: ['rings'] },
       { lines: [3, 4], terms: ['b','qij'],  groups: ['inset', 'mapDots'],                hl: ['inset', 'mapDots'] },
       { lines: [5], terms: ['C','pij','qij'], groups: ['mistakes', 'mapDots', 'rollDots'], hl: ['mistakes'] },
       { lines: [6, 7], terms: ['pij','qij','b','F'], groups: ['springs', 'mapDots'],     hl: ['springs'] }
     ];

          function syncEq(cardId, lines, terms){
           var card = document.getElementById(cardId);
           if(!card) return;
           lines = lines || []; terms = terms || [];
           var stepped = lines.length > 0;
           card.classList.toggle('eq-stepped', stepped);
           var ls = card.querySelectorAll('.eq-line');
           for(var i = 0; i < ls.length; i++)
             ls[i].classList.toggle('eq-active', !stepped || lines.indexOf(i) >= 0);
           var ws = card.querySelectorAll('.eq-why');
           for(var i = 0; i < ws.length; i++){
             var ln = parseInt(ws[i].getAttribute('data-eqline'), 10);
             ws[i].classList.toggle('eq-active', stepped && lines.indexOf(ln) >= 0);
           }
           var items = card.querySelectorAll('.eq-item');
           for(var i = 0; i < items.length; i++){
             var show = !stepped;
             if(stepped){
               var dt = items[i].getAttribute('data-terms');
               var dl = items[i].getAttribute('data-lines');
               if(dt){
                 var itemTerms = dt.split(',');
                 show = terms.some(function(t){ return itemTerms.indexOf(t) >= 0; });
               } else if(dl){
                 var itemLines = dl.split(',').map(function(x){ return parseInt(x, 10); });
                 show = lines.some(function(l){ return itemLines.indexOf(l) >= 0; });
               } else { show = true; }
             }
             items[i].classList.toggle('eq-active', show);
           }
           var ts = card.querySelectorAll('.eqt');
           for(var j = 0; j < ts.length; j++)
           {
             /* KaTeX puts htmlData on an inner span, so read the key there */
             var kEl = ts[j].hasAttribute('data-k') ? ts[j] : ts[j].querySelector('[data-k]');
             ts[j].classList.toggle('eqt-active',
               !!kEl && terms.indexOf(kEl.getAttribute('data-k')) >= 0);
           }
         }

     function sGroup(key, content) {
       var m = EQMAP[step - 1];
       var cls = (m.hl.indexOf(key) >= 0) ? 'eq-hl' :
                 (m.groups.indexOf(key) >= 0) ? '' : 'eq-dim';
       return '<g data-eqk="' + key + '" class="' + cls + '">' + content + '</g>';
     }

     function panelsSvg() {
       var s = '';
       s += '<defs><clipPath id="tsneRollClip"><rect x="10" y="10" width="344" height="372" rx="10"/></clipPath></defs>';
       s += '<rect x="1" y="1" width="638" height="594" rx="14" style="fill:var(--fig-bg);stroke:var(--fig-border);stroke-width:1.2"/>';
       s += '<rect x="8" y="8" width="348" height="376" rx="12" style="fill:var(--fig-panel);stroke:var(--fig-border);stroke-width:2"/>';
       s += '<rect x="368" y="8" width="264" height="376" rx="12" style="fill:var(--fig-panel);stroke:var(--fig-border);stroke-width:2"/>';
       s += sText(22, 36, 24, 'var(--fig-ink)', 'start', '3D Swiss roll');
       s += sText(382, 36, 24, 'var(--fig-ink)', 'start', 'the low-D map');
       s += sText(182, 416, 24, 'var(--fig-muted)', 'middle', 'drawn flat for illustration');
       return s;
     }

     /* On-figure key: names every mark this step draws, in 22-unit type so
        it stays legible on a phone. Rows: [swatch kind, color, text]. */
     var STEP_KEYS = [
       [['dot', 'var(--fig-amber)', 'sample points, linked to neighbors'],
        ['line', 'var(--fig-amber)', 'thicker link = likelier neighbor']],
       [['ring', 'var(--fig-amber)', 'narrow kernel ring (tight bump) in a dense region'],
        ['ring', 'var(--fig-teal)', 'wide kernel ring (broad bump) in a sparse stretch'],
        ['', '', 'both rings at the same perplexity']],
       [['', '', 'inset: similarity (up) by distance, square-root scale'],
        ['line', 'var(--fig-muted)', 'Gaussian tail'],
        ['line', 'var(--fig-rose)', 'heavy Student-t tail'],
        ['ramp', '', 'dot color = place along the roll']],
       [['line', 'var(--fig-rose)', 'true neighbors, torn apart'],
        ['line', 'var(--fig-ink)', 'non-neighbors, too close']],
       [['line', 'var(--fig-teal)', 'springs pull true neighbors together, then fade'],
        ['ramp', '', 'dot color = place along the roll']]
     ];
     function keySvg() {
       var rows = STEP_KEYS[step - 1], s = '', k, y, r;
       for (k = 0; k < rows.length; k++) {
         r = rows[k]; y = 466 + k * 38;
         if (r[0] === 'dot') s += sCircle(30, y - 9, 9, r[1], 'stroke:var(--fig-ink);stroke-width:1.5');
         else if (r[0] === 'line') s += sLine(14, y - 9, 46, y - 9, r[1], 5, 'stroke-linecap:round');
         else if (r[0] === 'dash') s += sLine(14, y - 9, 46, y - 9, r[1], 4, 'stroke-dasharray:6 5');
         else if (r[0] === 'ring') s += sCircle(30, y - 9, 12, 'none', 'stroke:' + r[1] + ';stroke-width:3;stroke-dasharray:5 4');
         else if (r[0] === 'ramp') {
           for (var rk = 0; rk < 5; rk++) s += sCircle(14 + rk * 8, y - 9, 5, 'hsl(' + Math.round(28 + 250 * rk / 4) + ',72%,' + Math.round(50 - 6 * rk / 4) + '%)', '');
         }
         s += sText(r[0] ? 58 : 14, y, 24, 'var(--fig-ink)', 'start', r[2]);
       }
       return s;
     }

     function rollDotsSvg() {
       var s = '', i;
       var colored = step >= 3;
       for (i = 0; i < S_N; i++) {
         var fill = colored ? sTColor[i] : 'var(--fig-muted)', r = 5, ex = '';
         if (step === 1 && sMark1.indexOf(i) >= 0) {
           fill = 'var(--fig-amber)'; r = 9; ex = 'stroke:var(--fig-ink);stroke-width:1.5';
         } else if (step === 2 && i === sDense) {
           fill = 'var(--fig-amber)'; r = 9; ex = 'stroke:var(--fig-ink);stroke-width:1.5';
         } else if (step === 2 && i === sSparse) {
           fill = 'var(--fig-teal)'; r = 9; ex = 'stroke:var(--fig-ink);stroke-width:1.5';
         }
         s += sCircle(sFlatPx[i], sFlatPy[i], r, fill, ex);
       }
       return s;
     }

     function linksSvg() {
       var s = '', k, L;
       for (k = 0; k < sLinkPairs.length; k++) {
         L = sLinkPairs[k];
         s += sLine(sFlatPx[L.i], sFlatPy[L.i], sFlatPx[L.j], sFlatPy[L.j],
           'var(--fig-amber)' /* p row: each link is a neighbour probability */, L.w, 'stroke-linecap:round;opacity:.75');
       }
       return s;
     }

     function ringsSvg() {
       return '<g clip-path="url(#tsneRollClip)">' +
         sCircle(sFlatPx[sDense], sFlatPy[sDense],
           (sSig[sDense] * sFlatScale).toFixed(1), 'none',
           'stroke:var(--fig-amber);stroke-width:3;stroke-dasharray:9 7') +
         sCircle(sFlatPx[sSparse], sFlatPy[sSparse],
           (sSig[sSparse] * sFlatScale).toFixed(1), 'none',
           'stroke:var(--fig-teal);stroke-width:3;stroke-dasharray:9 7') +
         '</g>';
     }

     function mapDotsSvg(Y) {
       var s = '', i, r = (step === 5) ? 5.5 : 5;
       for (i = 0; i < S_N; i++) s += sCircle(Y[2 * i], Y[2 * i + 1], r, sTColor[i], '');
       return s;
     }

     function insetSvg() {
       /* Similarity by distance on a square-root vertical scale, so the
          heavy Student-t tail stays visibly above the Gaussian tail at
          distance 3 and 4 instead of both hugging the axis. Axis values
          are printed on both axes. */
       var s = '<rect x="150" y="206" width="198" height="176" rx="10" style="fill:var(--fig-bg);stroke:var(--fig-border);stroke-width:1.5"/>';
       var x0 = 196, x1 = 336, y0 = 348, y1 = 248;
       s += sLine(x0, y0, x1, y0, 'var(--fig-muted)', 2, '');
       s += sLine(x0, y0, x0, y1, 'var(--fig-muted)', 2, '');
       function curve(fn, color) {
         var d = '', x, v;
         for (x = 0; x <= 4.0001; x += 0.1) {
           v = Math.sqrt(fn(x));
           d += (x === 0 ? 'M' : 'L') + (x0 + x * (x1 - x0) / 4).toFixed(1) + ' ' + (y0 - v * (y0 - y1)).toFixed(1);
         }
         return '<path d="' + d + '" style="fill:none;stroke:' + color + ';stroke-width:3.5"/>';
       }
       s += curve(function (x) { return Math.exp(-x * x / 2); }, 'var(--fig-muted)');
       s += curve(function (x) { return 1 / (1 + x * x); }, 'var(--fig-rose)');
       /* axis values: distance 0, 2, 4 below; similarity 0, 0.25, 1 at left
          (0.25 sits halfway up on the square-root scale) */
       s += sText(x0, y0 + 24, 24, 'var(--fig-ink)', 'middle', '0');
       s += sText((x0 + x1) / 2, y0 + 24, 24, 'var(--fig-ink)', 'middle', '2');
       s += sText(x1, y0 + 24, 24, 'var(--fig-ink)', 'middle', '4');
       s += sText(x0 - 8, y0 + 7, 24, 'var(--fig-ink)', 'end', '0');
       s += sText(x0 - 8, (y0 + y1) / 2 + 7, 24, 'var(--fig-ink)', 'end', '.25');
       s += sText(x0 - 8, y1 + 7, 24, 'var(--fig-ink)', 'end', '1');
       s += sText(249, 232, 24, 'var(--fig-ink)', 'middle', 'similarity');
       return s;
     }

     function mistakesSvg(Y) {
       var s = '', k, c, st;
       for (k = 0; k < sMismatch.crowded.length; k++) {
         c = sMismatch.crowded[k];
         s += sLine(Y[2 * c.i], Y[2 * c.i + 1], Y[2 * c.j], Y[2 * c.j + 1],
           'var(--fig-ink)', 3, 'stroke-linecap:round;opacity:.8');
       }
       for (k = 0; k < sMismatch.stretched.length; k++) {
         st = sMismatch.stretched[k];
         s += sLine(Y[2 * st.i], Y[2 * st.i + 1], Y[2 * st.j], Y[2 * st.j + 1],
           'var(--fig-rose)', 3, 'stroke-linecap:round;opacity:.8');
       }
       return s;
     }

     function springsSvg(Y) {
       /* springs fade as the map settles: balanced springs stop pulling, so
          the settled map is left nearly clear (faint traces stay named by the key) */
       var prog = sFramesPx.length > 1 ? animFrame / (sFramesPx.length - 1) : 1;
       /* springs fade to nothing as the map settles, so the settled map
          reads as same-color patches, not blobs joined by lines */
       var op = (0.78 * Math.pow(Math.max(0, 1 - prog / 0.85), 1.5)).toFixed(2);
       if (prog >= 0.85) return '';
       var s = '', k, L, c;
       for (k = 0; k < sLinkPairs.length; k++) {
         L = sLinkPairs[k];
         s += sLine(Y[2 * L.i], Y[2 * L.i + 1], Y[2 * L.j], Y[2 * L.j + 1],
           'var(--fig-teal)', 2, 'stroke-linecap:round;opacity:' + op);
       }
       for (k = 0; k < sMismatch.crowded.length && k < 10; k++) {
         c = sMismatch.crowded[k];
         s += sLine(Y[2 * c.i], Y[2 * c.i + 1], Y[2 * c.j], Y[2 * c.j + 1],
           'var(--fig-ink)', 2, 'stroke-dasharray:5 4;stroke-linecap:round;opacity:' + op);
       }
       return s;
     }

     function draw() {
       var Y = (step === 5) ? sFramesPx[animFrame] : sFramesPx[0];
       var s = panelsSvg();
       s += sGroup('rollDots', rollDotsSvg());
       if (step === 1) s += sGroup('links', linksSvg());
       if (step === 2) s += sGroup('rings', ringsSvg());
       s += sGroup('mapDots', mapDotsSvg(Y));
       if (step === 3) s += sGroup('inset', insetSvg());   /* the tails inset belongs to step 3 only */
       if (step === 4) s += sGroup('mistakes', mistakesSvg(Y));
       if (step === 5) s += sGroup('springs', springsSvg(Y));
       s += keySvg();
       svgEl.innerHTML = s;
       var m = EQMAP[step - 1];
       syncEq('tsneStepsEq', m.lines, m.terms);
     }
     function stopAnim() {
       animToken++;
       if (animTimer) { clearInterval(animTimer); animTimer = null; }
     }
     function playSettle() {
       stopAnim();
       if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { animFrame = sFramesPx.length - 1; draw(); return; }
       var my = ++animToken;
       animFrame = 0;
       draw();
       animTimer = setInterval(function () {
         if (my !== animToken) {
           if (animTimer) { clearInterval(animTimer); animTimer = null; }
           return;
         }
         animFrame++;
         if (animFrame >= sFramesPx.length - 1) {
           animFrame = sFramesPx.length - 1;
           clearInterval(animTimer);
           animTimer = null;
         }
         draw();
       }, 40);
     }
     function go(n) {
       stopAnim();
       step = Math.max(1, Math.min(5, n));
       animFrame = 0;
       prevBtn.disabled = (step === 1);
       nextBtn.disabled = (step === 5);
       replayBtn.style.visibility = (step === 5) ? 'visible' : 'hidden';
       for (var d = 0; d < dotEls.length; d++) {
         dotEls[d].setAttribute('class', 'step-dot' + (d === step - 1 ? ' active' : ''));
         if (d === step - 1) dotEls[d].setAttribute('aria-current', 'step'); else dotEls[d].removeAttribute('aria-current');
       }
       capEl.textContent = STEP_CAPS[step];
       var sigMin = Math.min.apply(null, Array.prototype.slice.call(sSig));
       var sigMax = Math.max.apply(null, Array.prototype.slice.call(sSig));
       var READS = ['',
         'Step 1 of 5. 60 points, perplexity 8. Right panel: preview of the starting scatter.',
         'Step 2 of 5. Widths run from ' + sigMin.toFixed(2) + ' in dense stretches to ' + sigMax.toFixed(2) + ' in sparse ones, all at perplexity 8. Right panel: preview of the starting scatter.',
         'Step 3 of 5. KL divergence at the random scatter is ' + sKlScatter.toFixed(2) + '.',
         'Step 4 of 5. KL divergence at this scatter is ' + sKlScatter.toFixed(2) + '; it falls as torn neighbors are pulled together.',
         'Step 5 of 5. KL divergence after settling is ' + sKlSettled.toFixed(2) + ', down from ' + sKlScatter.toFixed(2) + ' at the scatter. The view zooms to fit the map as it settles, so same-color stretches land as patches.'];
       readEl.innerHTML = READS[step];
       if (step === 5) playSettle(); else draw();
     }
     prevBtn.addEventListener('click', function () { go(step - 1); });
     nextBtn.addEventListener('click', function () { go(step + 1); });
     for (dn = 0; dn < dotEls.length; dn++) {
       (function (k) {
         dotEls[k].addEventListener('click', function () { go(k + 1); });
       })(dn);
     }
     replayBtn.addEventListener('click', function () { if (step === 5) playSettle(); });
     /* Narration stages, idempotent and clamped: ordinal 0 to 4 is step 1
        to 5. Repeating the settled step lands on the settled map without
        replaying the animation. */
     var tsneStepsEl = document.getElementById('tsneSteps');
     if (tsneStepsEl) tsneStepsEl.wtStep = function (ordinal) {
       var target = Math.max(1, Math.min(5, (Math.round(ordinal) || 0) + 1));
       if (target === step) {
         if (step === 5) { stopAnim(); animFrame = sFramesPx.length - 1; draw(); }
         return;
       }
       go(target);
       if (target === 5) { stopAnim(); animFrame = sFramesPx.length - 1; draw(); }
     };
     go(1);
   })();
   