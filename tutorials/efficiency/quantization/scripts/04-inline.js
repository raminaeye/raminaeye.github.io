
   (function () {
     "use strict";
     function $(id) { return document.getElementById(id); }
     var W = [], i;
     /* Example weights, the listing setup: 2000 evenly spaced values
        between -0.4 and 0.4, plus outliers at -2.6 and 3.0. The two
        outliers are the tail weights. */
     for (i = 0; i < 2000; i++) W.push(-0.4 + 0.8 * i / 1999);
     W.push(-2.6); W.push(3.0);
     var N = W.length;
     var minV = Math.min.apply(null, W), maxV = Math.max.apply(null, W);
     var sorted = W.slice().sort(function (a, b) { return a - b; });
     function pct(p) { return sorted[Math.max(0, Math.min(N - 1, Math.floor(p * N)))]; }
     var BITS = 4, LEVELS = 15;
     function clampI(v) { return v < 0 ? 0 : (v > LEVELS ? LEVELS : v); }

     function quantize(qmin, qmax) {
       var range = qmax - qmin;
       if (!(range > 1e-9)) { qmax = qmin + 1e-6; range = 1e-6; }
       var sc = range / LEVELS;
       var clipE = 0, roundE = 0;
       for (var j = 0; j < N; j++) {
         var x = W[j];
         var qi = clampI(Math.round((x - qmin) / sc));
         var xh = qmin + sc * qi;
         var d = x - xh;
         if (x < qmin || x > qmax) clipE += d * d; else roundE += d * d;
       }
       clipE /= N; roundE /= N;
       return { scale: sc, clip: clipE, round: roundE, total: clipE + roundE };
     }

     /* Every candidate range is the min-max range shrunk by a factor t,
        [t * min, t * max], the same search as the listing above: t = 1 is
        min-max, the right end of the curve, and the MSE strategy keeps the t
        with the lowest total, so its dot always sits on the curve. */
     function rangeAt(t) { return { qmin: t * minV, qmax: t * maxV }; }
     function tSearch() {
       var best = null;
       for (var a = 0; a <= 380; a++) {
         var t = 0.05 + 0.95 * a / 380, rg = rangeAt(t);
         var r = quantize(rg.qmin, rg.qmax);
         if (!best || r.total < best.total) best = { qmin: rg.qmin, qmax: rg.qmax, total: r.total, t: t };
       }
       return best;
     }
     var OPT = tSearch();
     var MM = quantize(minV, maxV);

     var T0 = 0.1, TREST = 0.15;
     var curveN = 41, curveW = [], curveC = [], curveR = [], curveT = [];
     for (i = 0; i < curveN; i++) {
       var tc = T0 + (1 - T0) * i / (curveN - 1), rc = rangeAt(tc);
       var r = quantize(rc.qmin, rc.qmax);
       curveW.push(rc.qmax - rc.qmin); curveC.push(r.clip); curveR.push(r.round); curveT.push(r.total);
     }
     var curveMin = 0;
     for (i = 1; i < curveN; i++) if (curveT[i] < curveT[curveMin]) curveMin = i;

     /* Rest state is the tight starting range, the same frame Play begins on:
        the MSE-optimal snap is the final beat of the animation, so the tool
        never opens showing the finished answer. */
     var state = rangeAt(TREST);
     var play = { on: false, step: 0, timer: null };
     var playSteps = [0.15, 0.3, 0.45, 0.6, 0.8, 1.0, 'opt'];
     var drag = null;

     var OUT_T = 0.5;
     var outliers = [];
     for (i = 0; i < N; i++) if (Math.abs(W[i]) > OUT_T) outliers.push(W[i]);

     var histCv = $("crpHist"), curveCv = $("crpCurve");
     function fit(cv, hCss) {
       var dpr = window.devicePixelRatio || 1;
       var w = cv.clientWidth || 300;
       cv.width = Math.round(w * dpr);
              hCss = cv.clientHeight || hCss;
       cv.height = Math.round(hCss * dpr);
       var ctx = cv.getContext("2d");
       ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
       return { ctx: ctx, w: w, h: hCss };
     }
     function fmt(x) {
       if (!isFinite(x)) return "n/a";
       return x.toFixed(4);
     }
     function fmt2(x) {
       if (!isFinite(x)) return "n/a";
       return x.toFixed(2);
     }

     var NB = 48, bins = new Array(NB);
     for (i = 0; i < NB; i++) bins[i] = 0;
     for (i = 0; i < N; i++) {
       var b = Math.floor((W[i] - minV) / (maxV - minV) * NB);
       if (b < 0) b = 0; if (b >= NB) b = NB - 1;
       bins[b]++;
     }
     var binMax = Math.max.apply(null, bins);

     var ML = 46, MR = 10, MT = 56, MB = 32;
     function xPix(v, w) { return ML + (v - minV) / (maxV - minV) * (w - ML - MR); }
     function xVal(px, w) { return minV + (px - ML) / (w - ML - MR) * (maxV - minV); }

     function drawHist() {
       var f = fit(histCv, 250), ctx = f.ctx, w = f.w, h = f.h;
       var pw = w - ML - MR, ph = h - MT - MB;
       ctx.clearRect(0, 0, w, h);
       ctx.font = "12px sans-serif";
       var qx0 = xPix(state.qmin, w), qx1 = xPix(state.qmax, w);
       ctx.fillStyle = "#555";
       ctx.fillText(outliers.length + " tail weights, one tick each", ML, 23);
       ctx.fillStyle = "#555";
       for (i = 0; i < outliers.length; i++) {
         var rx = xPix(outliers[i], w);
         ctx.fillRect(rx - 1, 30, 2, 10);
       }
       ctx.fillStyle = "rgba(192,57,43,0.10)";
       ctx.fillRect(ML, MT, Math.max(0, qx0 - ML), ph);
       ctx.fillRect(qx1, MT, Math.max(0, ML + pw - qx1), ph);
       ctx.fillStyle = "#2471a3";
       var bw = pw / NB;
       for (i = 0; i < NB; i++) {
         var bh = bins[i] / binMax * ph;
         ctx.fillRect(ML + i * bw + 0.5, MT + ph - bh, Math.max(1, bw - 1), bh);
       }
       ctx.strokeStyle = "#888"; ctx.lineWidth = 1;
       ctx.beginPath(); ctx.moveTo(ML, MT + ph); ctx.lineTo(ML + pw, MT + ph); ctx.stroke();
       /* the 16 levels of the 4-bit grid, at the exact positions quantize() uses:
          a wider range spreads the same 16 ticks further apart */
       var gq = quantize(state.qmin, state.qmax);
       ctx.strokeStyle = "#2c3e50"; ctx.lineWidth = 1.5;
       for (var lv = 0; lv <= LEVELS; lv++) {
         var gx = xPix(state.qmin + lv * gq.scale, w);
         if (gx < ML - 0.5 || gx > ML + pw + 0.5) continue;
         ctx.beginPath(); ctx.moveTo(gx, MT + ph); ctx.lineTo(gx, MT + ph + 7); ctx.stroke();
       }
       ctx.fillStyle = "#555";
       ctx.fillText("count", 2, MT - 8);
       ctx.textAlign = "right";
       ctx.fillText(String(binMax), ML - 4, MT + 4);
       ctx.fillText("0", ML - 4, MT + ph);
       ctx.textAlign = "left";
       ctx.fillText(fmt2(minV), ML, h - 12);
       ctx.textAlign = "center";
       ctx.fillText("0", xPix(0, w), h - 12);
       ctx.textAlign = "left";
       var mx = fmt2(maxV);
       ctx.fillText(mx, ML + pw - ctx.measureText(mx).width, h - 12);
       function vline(x, label) {
         ctx.strokeStyle = "#c0392b"; ctx.lineWidth = 2;
         ctx.beginPath(); ctx.moveTo(x, MT - 20); ctx.lineTo(x, MT + ph); ctx.stroke();
         ctx.fillStyle = "#c0392b";
         ctx.beginPath(); ctx.arc(x, MT - 25, 5, 0, Math.PI * 2); ctx.fill();
         /* grip: small left and right arrowheads say the handle slides sideways */
         var close = (qx1 - qx0) < 40;
         if (x - 14 >= 0 && !(close && label === "q_max")) { ctx.beginPath(); ctx.moveTo(x - 8, MT - 29); ctx.lineTo(x - 13, MT - 25); ctx.lineTo(x - 8, MT - 21); ctx.closePath(); ctx.fill(); }
         if (x + 14 <= w && !(close && label === "q_min")) { ctx.beginPath(); ctx.moveTo(x + 8, MT - 29); ctx.lineTo(x + 13, MT - 25); ctx.lineTo(x + 8, MT - 21); ctx.closePath(); ctx.fill(); }
       }
       vline(qx0, "q_min");
       vline(qx1, "q_max");
       /* q_min and q_max labels inside the plot, clear of the count gutter
          and the tail ticks: q_min left of its line and q_max right of its
          line, clamped inside the plot at an edge, and q_max on a lower row
          when the two labels would meet. */
       ctx.font = "12px sans-serif"; ctx.fillStyle = "#c0392b";
       var qbw = ctx.measureText("q").width;
       var lw0 = qbw + ctx.measureText("min").width, lw1 = qbw + ctx.measureText("max").width;
       var close = (qx1 - qx0) < 80;
       var gap = close ? 16 : 8;
       var l0 = Math.max(ML + 6, Math.min(qx0 - lw0 - gap, ML + pw - lw0 - 6));
       var l1 = Math.max(ML + 6, Math.min(qx1 + gap, ML + pw - lw1 - 6));
       /* stagger the rows whenever the handles are close or the labels
          would meet, so neither label touches the other or a handle */
       var ly1 = (close || l1 < l0 + lw0 + 12) ? MT + 34 : MT + 16;
       ctx.fillStyle = "rgba(255,255,255,0.85)";
       ctx.fillRect(l0 - 3, MT + 4, lw0 + 6, 16);
       ctx.fillRect(l1 - 3, ly1 - 12, lw1 + 6, 16);
       ctx.fillStyle = "#c0392b";
       ctx.fillText("q", l0, MT + 16); ctx.fillText("min", l0 + qbw, MT + 19);
       ctx.fillText("q", l1, ly1); ctx.fillText("max", l1 + qbw, ly1 + 3);
       /* name the shaded regions in place, only where the word fits */
       ctx.font = "12px sans-serif"; ctx.fillStyle = "#c0392b";
       var cw = ctx.measureText("clipped").width;
       if (qx0 - ML >= cw + 16) ctx.fillText("clipped", ML + 4, MT + ph - 8);
       if (ML + pw - qx1 >= cw + 16) ctx.fillText("clipped", ML + pw - cw - 4, MT + ph - 8);
     }

     function drawCurve() {
       var f = fit(curveCv, 250), ctx = f.ctx, w = f.w, h = f.h;
       var MT = 40, MB = 46; /* room below for width tick numbers and the axis name */
       var pw = w - ML - MR, ph = h - MT - MB;
       ctx.clearRect(0, 0, w, h);
       ctx.font = "12px sans-serif";
       var x0 = 0, x1 = curveW[curveN - 1];
       var curR = quantize(state.qmin, state.qmax);
       var yMax = 0, j;
       for (j = 0; j < curveN; j++) if (curveT[j] > yMax) yMax = curveT[j];
       /* the axis grows to the current total, so the current range marker
          always sits at the value the readout names, never clamped */
       if (curR.total > yMax) yMax = curR.total;
       yMax *= 1.15;
       function X(v) { return ML + 16 + (v - x0) / (x1 - x0) * (pw - 32); }
       function Y(v) { return MT + 10 + (ph - 20) * (1 - v / yMax); }
       /* every marker centre stays a ring radius inside the plot, so no
          ring or dot crosses an axis at a near-closed or wide extreme */
       function clampX(px) { return Math.max(ML + 9, Math.min(ML + pw - 9, px)); }
       function clampY(py) { return Math.max(MT + 9, Math.min(MT + ph - 9, py)); }
       ctx.strokeStyle = "#ccc"; ctx.lineWidth = 1;
       ctx.beginPath(); ctx.moveTo(ML, MT); ctx.lineTo(ML, MT + ph); ctx.lineTo(ML + pw, MT + ph); ctx.stroke();
       ctx.fillStyle = "#555";
       ctx.textAlign = "center";
       ctx.fillText("range width", ML + pw / 2, h - 4);
       ctx.textAlign = "left";
       ctx.fillText("MSE", 6, MT - 4);
       /* scaled axes: width ticks and MSE ticks with numbers */
       var yStep = [0.002, 0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5].filter(function (s) {
         return yMax / s <= 5;
       })[0] || 0.5;
       ctx.textAlign = "right";
       for (var yv = 0; yv <= yMax + 1e-9; yv += yStep) {
         ctx.fillText(yv.toFixed(3), ML - 4, Y(yv) + 4);
       }
       ctx.textAlign = "center";
       for (var xv = 0; xv <= 5; xv++) {
         if (xv < x0 || xv > x1) continue;
         ctx.fillText(String(xv), X(xv), MT + ph + 16);
       }
       ctx.textAlign = "left";
       function series(arr, color, width) {
         ctx.strokeStyle = color; ctx.lineWidth = width;
         ctx.beginPath();
         for (j = 0; j < curveN; j++) {
           var px = X(curveW[j]), py = Y(arr[j]);
           if (j === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
         }
         ctx.stroke();
       }
       series(curveC, "#c0392b", 2);
       series(curveR, "#2471a3", 2);
       series(curveT, "#2c3e50", 3);
       /* curve key in the empty top margin, beside "MSE" */
       (function () {
         var items = [["total", "#2c3e50", 3], ["clipping", "#c0392b", 2], ["rounding", "#2471a3", 2]];
         var kx = ML + 34, ky = 24;
         ctx.font = "12px sans-serif";
         items.forEach(function (it) {
           ctx.strokeStyle = it[1]; ctx.lineWidth = it[2];
           ctx.beginPath(); ctx.moveTo(kx, ky - 4); ctx.lineTo(kx + 14, ky - 4); ctx.stroke();
           ctx.fillStyle = it[1]; ctx.fillText(it[0], kx + 18, ky);
           kx += 18 + ctx.measureText(it[0]).width + 12;
         });
       })();
       var optW = OPT.qmax - OPT.qmin, optT = OPT.total;
       var ox = clampX(X(optW)), oy = clampY(Y(optT));
       ctx.strokeStyle = "#0e6b59"; ctx.setLineDash([4, 3]); ctx.lineWidth = 1;
       ctx.beginPath(); ctx.moveTo(ox, MT); ctx.lineTo(ox, MT + ph); ctx.stroke();
       ctx.setLineDash([]);
       ctx.fillStyle = "#0e6b59";
       ctx.beginPath(); ctx.arc(ox, oy, 5, 0, Math.PI * 2); ctx.fill();
       /* min-max is the right end of the curve: a gray dot, so the gap to the
          green MSE-optimal dot shows at rest */
       var mx = clampX(X(maxV - minV)), my = clampY(Y(MM.total));
       ctx.fillStyle = "#5d6d7e";
       ctx.beginPath(); ctx.arc(mx, my, 5, 0, Math.PI * 2); ctx.fill();
       /* Marker labels live in the HTML legend below the canvas, never drawn
          on the plot: the gray dot sits exactly on the curve minimum, so any
          canvas label near it collides with the rising curve. Dots and the
          dashed line stay on canvas; their names live outside it. */
       /* The curve is total MSE for the shrunk min-max ranges. The orange
          dot sits on that curve at the current width. A range with one end
          dragged alone has its own MSE, drawn as a hollow orange ring at
          its true width and total, joined to the dot when the width is on
          the curve. The width axis starts at 0 and the MSE axis grows to
          the current total, so no marker is ever clamped. */
       var r = curR;
       var cwid = state.qmax - state.qmin;
       var inCurve = cwid >= curveW[0] && cwid <= x1;
       var cw = Math.max(curveW[0], Math.min(x1, cwid));
       var jj = 0; while (jj < curveN - 2 && curveW[jj + 1] < cw) jj++;
       var ft = (cw - curveW[jj]) / (curveW[jj + 1] - curveW[jj]);
       var onCurve = curveT[jj] + (curveT[jj + 1] - curveT[jj]) * Math.max(0, Math.min(1, ft));
       var dx = clampX(X(cwid)), dy = clampY(Y(onCurve));
       var ry = clampY(Y(r.total));
       /* one end dragged alone: the two ends are no longer the min-max
          range shrunk by one factor, so this range has its own total MSE,
          drawn as a hollow ring at its true width and true total */
       var uneven = Math.abs(state.qmin / minV - state.qmax / maxV) > 0.015;
       if (uneven || !inCurve) {
         if (inCurve) {
           ctx.strokeStyle = "#a04000"; ctx.lineWidth = 1.5; ctx.setLineDash([3, 3]);
           ctx.beginPath(); ctx.moveTo(dx, dy); ctx.lineTo(dx, ry); ctx.stroke();
           ctx.setLineDash([]);
         }
         ctx.strokeStyle = "#a04000"; ctx.lineWidth = 2.5;
         ctx.beginPath(); ctx.arc(dx, ry, 6, 0, Math.PI * 2); ctx.stroke();
       }
       if (inCurve) {
         ctx.fillStyle = "#a04000";
         ctx.beginPath(); ctx.arc(dx, dy, 6, 0, Math.PI * 2); ctx.fill();
         ctx.strokeStyle = "#fff"; ctx.lineWidth = 2;
         ctx.beginPath(); ctx.arc(dx, dy, 6, 0, Math.PI * 2); ctx.stroke();
       }
     }

     var crpLiveTimer = null, crpFirst = true;
     function update() {
       /* strategy buttons show which preset the current range matches;
          dragging or keying away from a preset clears both */
       var atMinMax = Math.abs(state.qmin - minV) < 1e-9 &&
                      Math.abs(state.qmax - maxV) < 1e-9;
       var atOpt = Math.abs(state.qmin - OPT.qmin) < 1e-9 &&
                   Math.abs(state.qmax - OPT.qmax) < 1e-9;
       $("crpMinMax").setAttribute("aria-pressed", atMinMax ? "true" : "false");
       $("crpMseOpt").setAttribute("aria-pressed", atOpt ? "true" : "false");
       var r = quantize(state.qmin, state.qmax);
       $("crpTotal").textContent = fmt(r.total);
       var stateTxt = 'Range ' + state.qmin.toFixed(2) + ' to ' + state.qmax.toFixed(2);
       histCv.setAttribute('aria-valuenow', state.qmax.toFixed(2));
      histCv.setAttribute('aria-valuetext', stateTxt);
      histCv.setAttribute('aria-label',
        'Clipping range on the histogram of example weights on the full 16-level grid. ' + stateTxt +
         '. Drag a range end, or use the arrow keys, Home, End, PageUp and PageDown to move the right end, ' +
         'and Shift with those keys to move the left end.');
       curveCv.setAttribute('aria-label',
         'Error against range width: total, clipping and rounding mean ' +
         'squared error, each a mean over all the weights. ' + stateTxt + '.');
       drawHist();
       drawCurve();
       if (crpFirst) { crpFirst = false; return; }
       if (crpLiveTimer) clearTimeout(crpLiveTimer);
       crpLiveTimer = setTimeout(function () {
         crpLiveTimer = null;
         var live = $("crpLive");
         if (live && live.textContent !== stateTxt + '.')
           live.textContent = stateTxt + '.';
       }, 700);
     }


     function stopPlay() {
       play.on = false;
       if (play.timer) { clearTimeout(play.timer); play.timer = null; }
       $("crpPlay").textContent = "Play";
     }
     (function reserveCrpPlayWidth() {
       var btn = $("crpPlay");
       var prev = btn.textContent, max = 0;
       ["Play", "Pause"].forEach(function (t) {
         btn.textContent = t;
         max = Math.max(max, btn.getBoundingClientRect().width);
       });
       btn.textContent = prev;
       btn.style.minWidth = Math.ceil(max) + 'px';
     })();
     function applyStep(k) {
       play.step = k;
       if (playSteps[k] === 'opt') {
         state.qmin = OPT.qmin; state.qmax = OPT.qmax;
       } else {
         state = rangeAt(playSteps[k]);
       }
       update();
     }
     function crpAdvance() {
       if (play.step >= playSteps.length - 1) { stopPlay(); return; }
       if (play.step < 0) {
         var ratio = (state.qmax - state.qmin) / (maxV - minV);
         var k = 0;
         while (k < playSteps.length - 1 && playSteps[k] <= ratio + 0.01) k++;
         applyStep(k);
       } else applyStep(play.step + 1);
       if (play.step >= playSteps.length - 1) {
        /* hold Pause through the MSE-optimal settle and its dwell;
           the label flips to Play only once the demo has settled */
        play.timer = setTimeout(stopPlay, 3000);
        return;
       }
       play.timer = setTimeout(crpAdvance, 3000);
     }
     $("crpPlay").addEventListener("click", function () {
       if (play.on) { stopPlay(); return; } /* Pause holds the range */
       if (window.matchMedia &&
           window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
         if (play.step >= playSteps.length - 1) applyStep(0);
         else applyStep(play.step + 1); /* one step per press, wrapping */
         return;
       }
       play.on = true;
       $("crpPlay").textContent = "Pause";
       if (play.step >= playSteps.length - 1) {
         applyStep(0); /* wrap, visible at once */
         play.timer = setTimeout(crpAdvance, 3000);
         return;
       }
       crpAdvance(); /* first press advances at once */
     });
     $("crpMinMax").addEventListener("click", function () {
       stopPlay();
       play.step = playSteps.length - 2;
       state.qmin = minV; state.qmax = maxV;
       update();
     });
     $("crpMseOpt").addEventListener("click", function () {
       stopPlay();
       play.step = playSteps.length - 1;
       state.qmin = OPT.qmin; state.qmax = OPT.qmax;
       update();
     });
     $("crpReset").addEventListener("click", function () {
       stopPlay();
       play.step = 0;
       state = rangeAt(TREST);
       update();
     });
     histCv.addEventListener("keydown", function (e) {
       /* Full slider key set, as on the native bit-width slider: Right and
          Up step up, Left and Down step down, PageUp and PageDown step
          ten times as far, Home and End take the end to its limits.
          Shift moves the left end instead of the right end. */
       var step = { ArrowRight: 0.05, ArrowUp: 0.05,
                    ArrowLeft: -0.05, ArrowDown: -0.05,
                    PageUp: 0.5, PageDown: -0.5 }[e.key];
       if (step === undefined && e.key !== "Home" && e.key !== "End") return;
       e.preventDefault();
       stopPlay();
       play.step = -1;
       if (e.shiftKey) {
         if (e.key === "Home") state.qmin = minV;
         else if (e.key === "End") state.qmin = state.qmax - 0.02;
         else state.qmin = Math.max(minV,
           Math.min(state.qmin + step, state.qmax - 0.02));
       } else {
         if (e.key === "Home") state.qmax = state.qmin + 0.02;
         else if (e.key === "End") state.qmax = maxV;
         else state.qmax = Math.min(maxV,
           Math.max(state.qmax + step, state.qmin + 0.02));
       }
       update();
     });

     histCv.addEventListener("pointerdown", function (e) {
       stopPlay();
       var rect = histCv.getBoundingClientRect();
       var px = e.clientX - rect.left;
       var w = rect.width;
       var d0 = Math.abs(px - xPix(state.qmin, w));
       var d1 = Math.abs(px - xPix(state.qmax, w));
       if (Math.min(d0, d1) > 18) return;
       drag = d0 <= d1 ? "min" : "max";
       play.step = -1;
       histCv.setPointerCapture(e.pointerId);
       e.preventDefault();
     });
     histCv.addEventListener("pointermove", function (e) {
       if (!drag) return;
       var rect = histCv.getBoundingClientRect();
       var w = rect.width;
       var v = xVal(e.clientX - rect.left, w);
       if (v < minV) v = minV; if (v > maxV) v = maxV;
       if (drag === "min") {
         state.qmin = Math.min(v, state.qmax - 0.02);
       } else {
         state.qmax = Math.max(v, state.qmin + 0.02);
       }
       update();
     });
     function endDrag() { drag = null; }
     histCv.addEventListener("pointerup", endDrag);
     histCv.addEventListener("pointercancel", endDrag);

     window.addEventListener("resize", update);
     update();
     var wtDemo = document.getElementById('fig-6');
     if (wtDemo) wtDemo.wtStep = function (ordinal) {
       var n = Math.max(0, Math.min(playSteps.length - 1, ordinal | 0));
       var t = playSteps[n];
       state = t === 'opt' ? rangeAt(1) : rangeAt(t);
       update();
     };
   })();
   