
    (function () {
        var fcEl = document.getElementById('aaf-fc');
        var nEl = document.getElementById('aaf-p');
        var playBtn = document.getElementById('aaf-play');
        var canvas = document.getElementById('aaf-canvas');
        var bars = document.getElementById('aaf-bars');
        var ctx = canvas.getContext('2d');
        var btx = bars.getContext('2d');
        var timer = null;
        var lastMoved = null;
        var seq = [1, 2, 4, 8, 12], seqI = 0;
        function attenDB(f, fc, n) {
            var h = 1 / Math.sqrt(1 + Math.pow(f / fc, 2 * n));
            return 20 * Math.log10(1 / h);
        }
        /* This tool has its own fixed scenario, stated in its prose and table
           above: an interferer at 600 Hz sampled at 1 kHz. Those values are
           scoped here and never read from the aliasing toy, so moving that
           toy's sliders or resetting it cannot rewrite this tool's readout,
           legend, or payoff line. */
        function junkFreq() {
            return 600;
        }
        function fsRate() {
            return 1000;
        }
        function foldFreq(fSig, fs) {
            var half = fs / 2;
            var m = ((fSig + half) % fs + fs) % fs;
            return m - half; // signed, in [-fs/2, fs/2)
        }
        function draw() {
            var fc = parseFloat(fcEl.value);
            var n = parseInt(nEl.value, 10);
            var jf = junkFreq(), fsr = fsRate();
            var aWant = attenDB(150, fc, n);
            var aInt = attenDB(jf, fc, n);
            function fmtDbSigned(x) {
                if (Math.abs(x) < 0.05) return '0.0';
                return '\u2212' + x.toFixed(1);
            }
            /* the dB values live on the chart labels and the bars; no separate text readout */

            var ghost = Math.abs(foldFreq(jf, fsr));
            var payoff;
            if (jf <= fsr / 2) {
                payoff = 'The interferer does not fold at this sample rate. ';
            } else {
                payoff = 'Interferer level <strong>' + fmtDbSigned(aInt) + '\u00a0dB</strong>. ';
            }
            var ghostBuried = aInt >= 30;
            var signalHurt = aWant >= 1;
            if (!ghostBuried && !signalHurt) {
                payoff += (aInt < 10 ? 'The filter barely helps, and the interferer is nearly full strength.' :
                    'Better, but the interferer is still clearly there.');
            } else if (!ghostBuried && signalHurt) {
                payoff += 'The wanted signal is turned down too, and the interferer is still clearly there.';
            } else if (ghostBuried && !signalHurt) {
                payoff += (lastMoved === 'cutoff' ? 'The lower cutoff buries the interferer and leaves the wanted signal intact.' :
                    'The higher order buries the interferer and leaves the wanted signal intact.');
            } else if (lastMoved === 'order') {
                payoff += 'Higher order buried the interferer, but the wanted signal is turned down too.';
            } else {
                payoff += 'The interferer is buried, but the lower cutoff turns the wanted signal down too.';
            }
            document.getElementById('aaf-payoff').innerHTML = '<span class="mk" aria-label="marker 2">2</span>' + payoff;
            /* response curve */
            var wrap = canvas.parentElement;
            var cssW = Math.min(wrap.clientWidth, 760);
            var cssH = 250;
            var dpr = window.devicePixelRatio || 1;
            canvas.width = Math.round(cssW * dpr);
            canvas.height = Math.round(cssH * dpr);
            canvas.style.height = cssH + 'px';
            canvas.style.width = cssW + 'px';
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, cssW, cssH);
            ctx.font = '12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
            /* T3 fix wave 2 (P42): the curve never leaves the axis. A Butterworth curve only falls, so its lowest point is
               its fMax end; the floor steps down in 60 dB steps (-60, -120, -180, -240) to reach it, with six equal tick steps. */
            var fMax = 1000, dbTop = 3, lowDb = -attenDB(fMax, fc, n);
            var dbBot = -60 * Math.max(1, Math.ceil(-lowDb / 60 - 1e-9)), tickStep = -dbBot / 6;
            var TICKS = [0, 1, 2, 3, 4, 5, 6].map(function (i) { return -i * tickStep; });
            function tickText(db) { return (db < 0 ? '\u2212' + (-db) : db) + '\u00a0dB'; }
            var padL = Math.max(48, Math.ceil(Math.max.apply(null, TICKS.map(function (d) { return ctx.measureText(tickText(d)).width; }))) + 12), padR = 12, padT = 12, padB = 29;   /* fix wave 13: padB 29, so a dot on the chart floor keeps 6 px to the tick labels; fix wave 2: padL fits the widest tick label */
            var pw = cssW - padL - padR, ph = cssH - padT - padB;
            function xPix(f) { return padL + (f / fMax) * pw; }
            function yPix(db) { return padT + ((dbTop - db) / (dbTop - dbBot)) * ph; }
            ctx.strokeStyle = '#e5e5e5';
            ctx.fillStyle = '#5f6b6d';
            TICKS.forEach(function (db) {
                ctx.beginPath(); ctx.moveTo(padL, yPix(db)); ctx.lineTo(cssW - padR, yPix(db)); ctx.stroke();
                ctx.fillText(tickText(db), 6, yPix(db) + 4);
            });
            [0, 250, 500, 750, 1000].forEach(function (f) {
                /* on small screens the 750 Hz and 1000 Hz labels collide:
                   drop the 750 tick when the tick spacing is too tight */
                if (f === 750 && (xPix(1000) - xPix(750)) < 95) return;
                if (f === 1000) {
                    /* last tick: right-align so it never clips at the canvas edge */
                    ctx.textAlign = 'right';
                    ctx.fillText(f + '\u00a0Hz', xPix(f) + 2, cssH - 8);
                    ctx.textAlign = 'left';
                } else {
                    ctx.fillText(f + '\u00a0Hz', xPix(f) - 16, cssH - 8);
                }
            });
            /* cutoff marker */
            ctx.strokeStyle = '#999';
            ctx.setLineDash([5, 4]);
            ctx.beginPath(); ctx.moveTo(xPix(fc), padT); ctx.lineTo(xPix(fc), padT + ph); ctx.stroke();
            ctx.setLineDash([]);
            ctx.fillStyle = '#999';
            /* f with a drawn subscript c (fix wave 2: real subscripts) */
            function fcDraw(x, y, rest) {
                ctx.textAlign = 'left';   /* P70: the inline-variable style on canvas */
                AUI.vtext(ctx, '<var>f<sub>c</sub></var>' + (rest ? ' ' + rest : ''), x, y);
            }
            var fcLabel = 'fc';
            var fcLW = ctx.measureText(fcLabel).width;
            var fcX0 = xPix(fc) - 30;
            /* on small screens the full label collides with the Hz tick labels:
               fall back to a short tag at the top of the dashed line */
            var fcCollides = [0, 250, 500, 750, 1000].some(function (t) {
                return Math.abs((xPix(t) + 4) - (fcX0 + fcLW / 2)) < (fcLW / 2 + 26);
            });
            if (fcCollides) {
                fcDraw(xPix(fc) + 6, padT + 12, '');
            } else {
                fcDraw(fcX0, padT + ph - 4, '');
            }
            /* response curve */
            ctx.strokeStyle = '#2980b9';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            for (var i = 0; i <= 200; i++) {
                var f = 5 + (i / 200) * (fMax - 5);
                var db = -attenDB(f, fc, n);
                var X = xPix(f), Y = yPix(Math.max(db, dbBot));
                if (i === 0) ctx.moveTo(X, Y); else ctx.lineTo(X, Y);
            }
            ctx.stroke();
            ctx.lineWidth = 1;
            /* wanted + interferer markers: placement rule at fix wave 13 below.
               placedRects holds what the curve name label must keep clear of. */
            var placedRects = [];
            /* the x-axis tick row is off limits for labels */
            placedRects.push({ x0: padL, x1: cssW - padR, y0: padT + ph + 4, y1: cssH });
            /* the fc tag is off limits too */
            if (fcCollides) {
                /* padded so no marker label lands against the tag or its dashed line */
                placedRects.push({ x0: xPix(fc) - 8, x1: xPix(fc) + 30, y0: padT - 2, y1: padT + 18 });
            } else {
                placedRects.push({ x0: fcX0 - 2, x1: fcX0 + fcLW + 2, y0: padT + ph - 16, y1: padT + ph });
            }
            /* fix wave 12: the dashed cutoff line is off limits to labels and markers */
            var dash12 = { x0: xPix(fc) - 4, x1: xPix(fc) + 4, y0: padT, y1: padT + ph }, relax12 = false; placedRects.push(dash12);
            function markerDb(f) { var d = -attenDB(f, fc, n); return Math.abs(d) < 0.05 ? 0 : d; }
            function curveClear(lx, ly, w) {
                /* the drawn text spans about [ly-13, ly+4]; reject the spot if
                   the curve passes through a slightly padded band anywhere
                   under the label */
                var x0 = Math.max(lx, padL), x1 = Math.min(lx + w, cssW - padR);
                for (var x = x0 - 2; x <= x1 + 2; x += 2) {   /* fix wave 12: every 2 px, 2 px past each end */
                    var f = (x - padL) / pw * fMax;
                    var cy = yPix(Math.max(-attenDB(f, fc, n), dbBot));
                    if (cy > ly - 16 && cy < ly + 7) return false;
                }
                return true;
            }
            function spotClear(lx, ly, w) {
                var r = { x0: lx - 2, x1: lx + w + 2, y0: ly - 14, y1: ly + 5 };
                for (var i = 0; i < placedRects.length; i++) {
                    var o = placedRects[i];
                    if (o === dash12 && relax12) o = { x0: xPix(fc) - 1, x1: xPix(fc) + 1, y0: o.y0, y1: o.y1 };   /* fix wave 12: relaxed, 3 px from the dashed line */
                    if (r.x0 < o.x1 && r.x1 > o.x0 && r.y0 < o.y1 && r.y1 > o.y0) return false;
                }
                return true;
            }
            /* fix wave 13: one unit per signal, its dot plus a numbered badge with the dB value
               beside it in the dot's own colour (the names live in the caption and the bars).
               One hard rule for every cutoff, order and canvas width: the unit sits 6 to 30 px
               from its own dot, at least 10 px nearer its own dot than the other dot, never
               nearer the other unit than its own dot, and 6 px clear of the curve, the dashed
               cutoff line, the fc tag, the tick labels, the other dot and the plot edges. Both
               units are searched together, badge and value on one row first, then the badge over
               its value; a value with no room under the rule is left to the bars under the plot
               and its badge alone sits by the dot; a short leader line in the
               dot colour is the last resort (the fix wave 13 sweep never reaches it). */
            var floor13 = padT + ph, tickTop13 = cssH - 8 - 10, xfc13 = xPix(fc);
            var crv13 = [];
            for (var i13 = 0; i13 <= 200; i13++) { var f13 = 5 + (i13 / 200) * (fMax - 5); crv13.push([xPix(f13), yPix(Math.max(-attenDB(f13, fc, n), dbBot))]); }
            function pb13(x, y, B) { var u = Math.max(B.x0 - x, 0, x - B.x1), v = Math.max(B.y0 - y, 0, y - B.y1); return Math.sqrt(u * u + v * v); }
            function ps13(px, py, ax, ay, bx, by) { var dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy, t = L ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L)) : 0; var u = ax + t * dx - px, v = ay + t * dy - py; return Math.sqrt(u * u + v * v); }
            function sb13(ax, ay, bx, by, B) {
                /* segment to box distance; 0 when the segment enters the box (Liang-Barsky clip) */
                var dx = bx - ax, dy = by - ay, t0 = 0, t1 = 1, hit = true, k, p, q, t;
                for (k = 0; k < 4 && hit; k++) {
                    p = k === 0 ? -dx : k === 1 ? dx : k === 2 ? -dy : dy;
                    q = k === 0 ? ax - B.x0 : k === 1 ? B.x1 - ax : k === 2 ? ay - B.y0 : B.y1 - ay;
                    if (p === 0) { if (q < 0) hit = false; } else { t = q / p; if (p < 0) { if (t > t0) t0 = t; } else if (t < t1) t1 = t; if (t0 > t1) hit = false; }
                }
                if (hit) return 0;
                return Math.min(pb13(ax, ay, B), pb13(bx, by, B), ps13(B.x0, B.y0, ax, ay, bx, by), ps13(B.x1, B.y0, ax, ay, bx, by), ps13(B.x0, B.y1, ax, ay, bx, by), ps13(B.x1, B.y1, ax, ay, bx, by));
            }
            function rg13(A, B) { return Math.hypot(Math.max(A.x0 - B.x1, 0, B.x0 - A.x1), Math.max(A.y0 - B.y1, 0, B.y0 - A.y1)); }
            var dxc13 = (crv13[200][0] - crv13[0][0]) / 200;
            function curveClear13(B, need) {
                /* true when the curve (half its 2.5 px stroke added) stays need px from box B; only the segments under the box are measured */
                var lo = Math.max(1, Math.floor((B.x0 - need - 2 - crv13[0][0]) / dxc13)), hi = Math.min(200, Math.ceil((B.x1 + need + 2 - crv13[0][0]) / dxc13) + 1);
                for (var j = lo; j <= hi; j++) {
                    var a = crv13[j - 1], b = crv13[j];
                    if (Math.min(a[1], b[1]) > B.y1 + need + 1.25 || Math.max(a[1], b[1]) < B.y0 - need - 1.25) continue;
                    if (sb13(a[0], a[1], b[0], b[1], B) - 1.25 < need) return false;
                }
                return true;
            }
            var fcBox13 = fcCollides ? { x0: xfc13 + 4, x1: xfc13 + 6 + ctx.measureText('fc').width + 6, y0: padT, y1: padT + 20 } : { x0: fcX0 - 1, x1: fcX0 + fcLW + 4, y0: padT + ph - 14, y1: padT + ph + 3 };   /* the fc tag with its drawn subscript */
            ctx.font = 'bold 12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
            var sig13 = [{ n: 1, f: 150, col: '#27ae60', ink: '#1a7a43' }, { n: 2, f: jf, col: '#e74c3c', ink: '#c0392b' }];
            sig13.forEach(function (s) {
                s.db = markerDb(s.f); s.low = s.db < dbBot; s.x = xPix(s.f);
                /* fix wave 2: the floor always reaches the curve, so s.low stays false and the dot sits at its true dB */
                s.y = s.low ? floor13 - 18 : yPix(s.db);   /* fix wave 14 (N2): the arrow tip ends 4 px above the floor, clear of the 2.5 px floor curve */
                s.tri = s.low ? { x0: s.x - 5, x1: s.x + 5, y0: s.y + 8, y1: s.y + 14 } : null;
                s.text = '';   /* P87: the one dB outcome lives in the readout */
                s.tw = ctx.measureText(s.text).width;
                /* three forms: badge then value on one row, badge over value, badge alone */
                s.form = { full: [22 + s.tw, 18], stack: [Math.max(18, s.tw), 34], badge: [18, 18] };
            });
            /* the y-axis labels on the left are off limits too */
            var yLab13 = 6 + Math.max.apply(null, TICKS.map(function (d) { return ctx.measureText(tickText(d)).width; }));
            function fixedOk13(B, s, o) {
                /* unit B (for signal s) keeps 6 px from everything but the other unit, cheapest tests first */
                if (B.x0 < Math.max(padL + 2, yLab13 + 6) || B.x1 > cssW - padR || B.y0 < 2 || B.y1 > tickTop13 - 6) return false;
                if (pb13(o.x, o.y, B) - 6 < 6) return false;
                if (s.tri && rg13(B, s.tri) < 6) return false;
                if (o.tri && rg13(B, o.tri) < 6) return false;
                if (rg13(B, fcBox13) < 6) return false;
                if (sb13(xfc13, padT, xfc13, floor13, B) < 6) return false;
                return curveClear13(B, 6);
            }
            var memo13 = {};
            function cands13(s, o, maxOwn, full) {
                var key = s.n + '_' + maxOwn + '_' + full; if (memo13[key]) return memo13[key];
                var ring = [], out = [];
                s.uw = s.form[full][0]; s.uh = s.form[full][1];
                for (var y0 = s.y - maxOwn - 6 - s.uh; y0 <= s.y + maxOwn + 6; y0 += 3) for (var x0 = s.x - maxOwn - 6 - s.uw; x0 <= s.x + maxOwn + 6; x0 += 3) {
                    var B = { x0: x0, y0: y0, x1: x0 + s.uw, y1: y0 + s.uh };
                    var own = pb13(s.x, s.y, B) - 6;
                    if (own < 6 || own > maxOwn) continue;
                    if (pb13(o.x, o.y, B) - 6 < own + 10) continue;   /* nearer its own dot, by 10 px */
                    /* nearest first; then prefer the right of the dot, the side the falling curve leaves open */
                    ring.push({ B: B, own: own, full: full, sc: own + ((B.x0 + B.x1) / 2 < s.x ? 3 : 0) });
                }
                ring.sort(function (a, b) { return a.sc - b.sc; });
                /* the clearance tests run in that order and stop at 80 spots that pass */
                for (var r = 0; r < ring.length && out.length < 80; r++) if (fixedOk13(ring[r].B, s, o)) out.push(ring[r]);
                return (memo13[key] = out);
            }
            function pairOk13(a, b) { var g = rg13(a.B, b.B); return g >= 8 && g >= a.own + 2 && g >= b.own + 2; }   /* each unit nearer its own dot than the other unit, by 2 px */
            function solve13(maxOwn, f1, f2) {
                var A = cands13(sig13[0], sig13[1], maxOwn, f1), Bc = cands13(sig13[1], sig13[0], maxOwn, f2), best = null;
                for (var a = 0; a < A.length; a++) for (var b = 0; b < Bc.length; b++) {
                    if (best && A[a].sc + Bc[b].sc >= best.sc) break;
                    if (pairOk13(A[a], Bc[b])) { best = { sc: A[a].sc + Bc[b].sc, u: [A[a], Bc[b]] }; break; }
                }
                return best;
            }
            /* both values beside their badges when the rule allows; else the value that does not fit is left to the
               bars under the plot and only its badge sits by the dot; a leader line is the last resort */
            var sol13 = null, lead13 = false, F13 = [['full', 'full'], ['full', 'stack'], ['stack', 'full'], ['stack', 'stack'], ['full', 'badge'], ['badge', 'full'], ['stack', 'badge'], ['badge', 'stack'], ['badge', 'badge']];
            for (var q13 = 0; q13 < F13.length && !sol13; q13++) sol13 = solve13(30, F13[q13][0], F13[q13][1]);
            if (!sol13) { sol13 = solve13(60, 'badge', 'badge'); lead13 = true; }
            sig13.forEach(function (s, k) {
                ctx.fillStyle = s.col;
                ctx.beginPath(); ctx.arc(s.x, s.y, 6, 0, Math.PI * 2); ctx.fill();
                if (s.tri) { ctx.beginPath(); ctx.moveTo(s.tri.x0, s.tri.y0); ctx.lineTo(s.tri.x1, s.tri.y0); ctx.lineTo(s.x, s.tri.y1); ctx.closePath(); ctx.fill(); }
                placedRects.push({ x0: s.x - 10, x1: s.x + 10, y0: s.y - 10, y1: (s.tri ? s.tri.y1 : s.y + 6) + 4 });
                var form = sol13 ? sol13.u[k].full : 'badge', uw = s.form[form][0], uh = s.form[form][1];
                var B = sol13 ? sol13.u[k].B : { x0: Math.min(s.x + 12, cssW - padR - uw), y0: s.y - 9, x1: 0, y1: 0 };
                var bx = B.x0 + 9, by = B.y0 + 9;
                if (lead13 && sol13 && sol13.u[k].own > 12) {
                    /* leader in the dot colour, from the dot's edge to the badge's edge */
                    var dx = bx - s.x, dy = by - s.y, d = Math.hypot(dx, dy) || 1;
                    ctx.strokeStyle = s.col; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(s.x + dx / d * 7, s.y + dy / d * 7); ctx.lineTo(bx - dx / d * 10, by - dy / d * 10); ctx.stroke(); ctx.lineWidth = 1;
                }
                fw3Mark(ctx, s.n, bx, by);
                if (form !== 'badge') {
                    var tx = form === 'full' ? bx + 13 : B.x0, ty = form === 'full' ? by + 4 : B.y0 + 31;
                    ctx.font = 'bold 12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif'; ctx.textAlign = 'left';
                    ctx.save(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.strokeText(s.text, tx, ty); ctx.restore();
                    ctx.fillStyle = s.ink; ctx.fillText(s.text, tx, ty);
                }
                placedRects.push({ x0: B.x0 - 6, x1: B.x0 + uw + 6, y0: B.y0 - 6, y1: B.y0 + uh + 6 });   /* the curve name keeps 6 px or more */
            });
            ctx.font = '12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
            /* name the curve in place: first clear spot near the curve, right side first */
            (function () {
                var t = 'filter <var>|H(f)|</var>';
                ctx.font = 'bold 12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
                var w = ctx.measureText(t.replace(/<\/?(var|sub|sup)>/g, '')).width + 4;   /* fix wave 13: + 4, the variable is drawn in its own wider style */
                var spots = [[padL + 6, yPix(0) + 24], [padL + 6, yPix(0) + 40]];
                [900, 800, 700].forEach(function (f) {
                    var cyv = yPix(Math.max(-attenDB(f, fc, n), dbBot));
                    spots.push([xPix(f) - w / 2, cyv - 28], [xPix(f) - w / 2, cyv + 36]);
                });
                for (var i = 0; i < spots.length; i++) {
                    {
                        var lx = Math.max(padL + 2, Math.min(spots[i][0], cssW - padR - w - 2));
                        var ly = spots[i][1];
                        if (ly < 15 || ly > padT + ph - 2) continue;
                        if (curveClear(lx, ly, w) && spotClear(lx, ly, w)) {
                            ctx.fillStyle = '#1f6391'; AUI.vtext(ctx, t, lx, ly);
                            placedRects.push({ x0: lx - 2, x1: lx + w + 2, y0: ly - 14, y1: ly + 5 });
                            ctx.font = '12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
                            return;
                        }
                    }
                }
                ctx.font = '12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
            })();
            /* what-gets-through bars */
            var bw = bars.parentElement;
            var bW = Math.min(bw.clientWidth, 760);
            var bH = 120;
            bars.width = Math.round(bW * dpr);
            bars.height = Math.round(bH * dpr);
            bars.style.height = bH + 'px';
            bars.style.width = bW + 'px';
            btx.setTransform(dpr, 0, 0, dpr, 0, 0);
            btx.clearRect(0, 0, bW, bH);
            btx.font = '12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
            /* label column sized to the widest label, so the track gets the rest */
            var labCol = Math.ceil(Math.max(btx.measureText('wanted').width, btx.measureText('interferer').width)) + 20;
            function bar(y, label, attDb, color) {
                var lin = Math.pow(10, -attDb / 20); /* amplitude fraction surviving */
                var x0 = labCol, bw2 = bW - labCol - 8;
                btx.fillStyle = '#eee';
                btx.fillRect(x0, y, bw2, 24);
                btx.fillStyle = color;
                btx.fillRect(x0, y, bw2 * lin, 24);
                btx.fillStyle = '#333';
                btx.fillText(label, 10, y + 17);
                return;   /* P87: the bar length is the outcome; no number on the bar */
                var t = (lin * 100).toFixed(1) + '% of amplitude (' + (Math.abs(attDb) < 0.05 ? '0.0' : '\u2212' + attDb.toFixed(1)) + '\u00a0dB)';
                /* On narrow screens use a shorter label to avoid clipping */
                if (bW < 400) { t = (lin * 100).toFixed(0) + '% (' + (Math.abs(attDb) < 0.05 ? '0.0' : '\u2212' + attDb.toFixed(1)) + '\u00a0dB)'; }
                var dbOnly = (Math.abs(attDb) < 0.05 ? '0.0' : '\u2212' + attDb.toFixed(1)) + '\u00a0dB';
                var barEnd = x0 + bw2 * lin, cands = [t, dbOnly], k, tw;
                /* longest text that fits: on the track after the bar (dark), else inside the bar (white); the dB value alone when the longer text fits neither */
                for (k = 0; k < cands.length; k++) {
                    t = cands[k]; tw = btx.measureText(t).width;
                    if (barEnd + 6 + tw <= x0 + bw2 - 2) { btx.fillStyle = '#555'; btx.fillText(t, barEnd + 6, y + 17); return; }
                    if (tw + 12 <= bw2 * lin) { btx.fillStyle = '#fff'; btx.fillText(t, barEnd - tw - 6, y + 17); return; }
                }
                /* last resort, never reached at widths 240 to 760: the dB value, kept inside the track */
                if (bw2 * lin >= bw2 / 2) { btx.fillStyle = '#fff'; btx.fillText(t, Math.max(x0 + 4, barEnd - tw - 4), y + 17); }
                else { btx.fillStyle = '#555'; btx.fillText(t, Math.min(barEnd + 4, x0 + bw2 - tw - 2), y + 17); }
            }
            bar(18, 'wanted', aWant, '#27ae60');
            bar(66, 'interferer', aInt, '#e74c3c');
        }
        function stop(hideMs) {
            if (timer) { clearTimeout(timer); timer = null; }
            playBtn.textContent = 'Play';
        }
        playBtn.addEventListener('click', function () {
            if (timer) { stop(2000); return; }
            playBtn.textContent = 'Stop';
            var aafHowto = document.getElementById('aaf-howto');
            playScrollEnsure(document.getElementById('aaf-canvas'));
            seqI = 0;
            lastMoved = 'order';
            nEl.value = seq[0];
            draw();
            function aafSchedule() {
                timer = setTimeout(function () {
                    seqI++;
                    if (seqI >= seq.length) { stop(2000); return; }
                    nEl.value = seq[seqI];
                    draw();
                    aafSchedule();
                }, 2400);
            }
            aafSchedule();
        });
        [fcEl, nEl].forEach(function (el) {
            el.addEventListener('input', function () {
                stop(600);
                lastMoved = (el === fcEl) ? 'cutoff' : 'order';
                draw();
            });
        });
        /* ---- Reset: stop the walk, cutoff and order back to page defaults ---- */
        var aafResetBtn = document.getElementById('aaf-reset');
        aafResetBtn.addEventListener('click', function () {
            stop(600);
            lastMoved = null;
            fcEl.value = '400';
            nEl.value = '4';
            draw();
        });
        window.addEventListener('resize', draw);
        draw();
    })();
    