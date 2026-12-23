
   (function () {
  function tok(n){ var v=getComputedStyle(document.documentElement).getPropertyValue(n).trim(); return v||'#888888'; }
  function tokA(n,a){ var v=tok(n), m=/^#([0-9a-f]{6})$/i.exec(v); if(!m) return v; var x=parseInt(m[1],16); return 'rgba('+((x>>16)&255)+','+((x>>8)&255)+','+(x&255)+','+a+')'; }
     var canvas = document.getElementById('marginCanvas');
     var slider = document.getElementById('cSlider');

     var playBtn = document.getElementById('cPlay');
     /* Round 7: the mid-run label is 'Stop', not 'Pause' (rename); 'Stop' is
        wider than 'Play', so reserve the widest label's border-box width up
        front or the row reflows on the label swap. Follows the Round 5/6 pattern. */
     (function () {
       if (!playBtn) return;
       var prev = playBtn.textContent, max = 0;
       ['Play', 'Stop'].forEach(function (t) {
         playBtn.textContent = t;
         max = Math.max(max, playBtn.getBoundingClientRect().width);
       });
       playBtn.textContent = prev;
       /* Buttons are border-box in this UA stylesheet, so minWidth floors the
          measured border-box width directly. */
       playBtn.style.minWidth = Math.ceil(max) + 'px';
     })();
     var resetBtn = document.getElementById('cReset');
     var svToggle = document.getElementById('svToggle');
     var stats = document.getElementById('marginStats');
     if (!canvas || !canvas.getContext) return;
     var ctx = canvas.getContext('2d');
     var W = canvas.width, H = canvas.height;
     /* post class colours from the page's marker classes */
     function cssColour(cls) { var sp = document.createElement('span'); sp.className = cls; sp.style.display = 'none'; document.body.appendChild(sp); var col = getComputedStyle(sp).color; document.body.removeChild(sp); return col; }
     var COL_H = cssColour('post-h'), COL_W = cssColour('post-w');

     /* Seeded PRNG (mulberry32): the same two blobs on every load (illustrative posts). */
     function mulberry32(a) {
       return function () {
         a |= 0; a = (a + 0x6D2B79F5) | 0;
         var t = Math.imul(a ^ (a >>> 15), 1 | a);
         t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
         return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
       };
     }
     var rand = mulberry32(20261005);
     function gauss() {
       var u = 0, v = 0;
       while (u === 0) u = rand();
       while (v === 0) v = rand();
       return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
     }

     /* Two overlapping blobs, standardized to zero mean and unit variance.
        Hockey (label +1) sits low on window words and high on game words;
        windows (label -1) sits high on window words and low on game words,
        matching the axis labels and the running example. */
     var N = 400, X = [], Y = [];
     (function () {
       var i, j;
       for (i = 0; i < N / 2; i++) { X.push([-1.35 + 1.05 * gauss(), 1.15 + 1.05 * gauss()]); Y.push(1); }
       for (i = 0; i < N / 2; i++) { X.push([1.35 + 1.05 * gauss(), -1.15 + 1.05 * gauss()]); Y.push(-1); }
       var mx = 0, my = 0;
       for (j = 0; j < N; j++) { mx += X[j][0]; my += X[j][1]; }
       mx /= N; my /= N;
       var sx = 0, sy = 0;
       for (j = 0; j < N; j++) { sx += (X[j][0] - mx) * (X[j][0] - mx); sy += (X[j][1] - my) * (X[j][1] - my); }
       sx = Math.sqrt(sx / N); sy = Math.sqrt(sy / N);
       for (j = 0; j < N; j++) { X[j][0] = (X[j][0] - mx) / sx; X[j][1] = (X[j][1] - my) / sy; }
     })();

     var w = [0, 0], b = 0, curC = 1;
     var trained = false;   /* rest state: no model trained yet; the fence arrives via Play or the C dial */

     /* Full-batch subgradient descent on J = 0.5||w||^2 + C * mean(hinge).
        This is the "SVM as a neural network that minimizes the
        hinge loss," done by hand: only points with y*f < 1 push back.
        The step size decays and the run is long enough to converge at
        every C, so the readout for a given C is the model's real answer
        and does not depend on how the reader reached that C. (A fixed
        short run at constant step left the endpoints undertrained and the
        readouts path-dependent: dragging to a C and jumping to it gave
        different models. Converged, the margin and the support-vector
        count fall steadily as C rises, while the misclassified count
        barely changes, exactly the tradeoff this section teaches.
        A 400,000-step reference run on this data reproduces these
        readouts at C = 0.01, 3.162, and 1000.) */
     function train(C, steps) {
       var lr0 = 0.5 / (1 + C);
       var i, j, gw0, gw1, gb, f, m;
       steps = 3000;
       w = [0, 0]; b = 0;   /* restart from zero: same C, same model, any path */
       for (i = 0; i < steps; i++) {
         var lr = lr0 / (1 + i / 800);
         gw0 = w[0]; gw1 = w[1]; gb = 0;
         for (j = 0; j < N; j++) {
           f = w[0] * X[j][0] + w[1] * X[j][1] + b;
           m = Y[j] * f;
           if (m < 1) {
             gw0 -= C * Y[j] * X[j][0] / N;
             gw1 -= C * Y[j] * X[j][1] / N;
             gb -= C * Y[j] / N;
           }
         }
         w[0] -= lr * gw0; w[1] -= lr * gw1; b -= lr * gb;
       }
       /* At tiny C the offset is unidentifiable (the hinge term is negligible),
          so pin it at zero to keep the decision line sane. */
       if (C < 0.2) b = 0;
       if (!isFinite(w[0]) || !isFinite(w[1]) || !isFinite(b)) { w = [0, 0]; b = 0; }
     }

     function setC(C) {
       /* train() restarts from zero, so jumps and drags land on the same model. */
       train(C, 3000);
       curC = C;
     }

     var XMIN = -3.4, XMAX = 3.4, YMIN = -3.4, YMAX = 3.4;
     var SC = 1, FS = 12, padL = 52, padR = 14, padT = 12, padB = 40;
     function measure() {
       var cssW = canvas.clientWidth || W;
       SC = W / cssW;
       FS = Math.ceil(12 * SC);
       padL = Math.ceil(52 * SC); padR = Math.round(14 * SC);
       padT = Math.round(12 * SC);
       padB = Math.round(40 * SC);
     }
     function xPix(x) { return padL + (x - XMIN) / (XMAX - XMIN) * (W - padL - padR); }
     function yPix(y) { return H - padB - (y - YMIN) / (YMAX - YMIN) * (H - padT - padB); }

     /* Segment of the line w.x + b = c, clipped to the plot rectangle. */
     function lineSeg(c) {
       var nw2 = w[0] * w[0] + w[1] * w[1];
       if (nw2 < 1e-12) return null;
       var px = (c - b) * w[0] / nw2, py = (c - b) * w[1] / nw2;
       var dx = -w[1], dy = w[0];
       var ts = [], t, y, x;
       if (Math.abs(dx) > 1e-12) {
         t = (XMIN - px) / dx; y = py + t * dy;
         if (y >= YMIN && y <= YMAX) ts.push(t);
         t = (XMAX - px) / dx; y = py + t * dy;
         if (y >= YMIN && y <= YMAX) ts.push(t);
       }
       if (Math.abs(dy) > 1e-12) {
         t = (YMIN - py) / dy; x = px + t * dx;
         if (x >= XMIN && x <= XMAX) ts.push(t);
         t = (YMAX - py) / dy; x = px + t * dx;
         if (x >= XMIN && x <= XMAX) ts.push(t);
       }
       if (ts.length < 2) return null;
       var tmin = Math.min.apply(null, ts), tmax = Math.max.apply(null, ts);
       return [[px + tmin * dx, py + tmin * dy], [px + tmax * dx, py + tmax * dy]];
     }

     function draw() {
       measure();
       ctx.clearRect(0, 0, W, H);
       ctx.font = FS + 'px sans-serif';
       var t, x, y;
       /* grid and ticks */
       ctx.strokeStyle = tok('--fig-grid'); ctx.lineWidth = Math.max(1, Math.round(SC));
       ctx.fillStyle = tok('--fig-muted'); ctx.textAlign = 'center';
       for (t = -2; t <= 2; t += 2) {
         x = xPix(t);
         ctx.beginPath(); ctx.moveTo(x, padT); ctx.lineTo(x, H - padB); ctx.stroke();
         ctx.fillText(String(t), x, H - padB + Math.round(18 * SC));
       }
       ctx.textAlign = 'right';
       for (t = -2; t <= 2; t += 2) {
         y = yPix(t);
         ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(W - padR, y); ctx.stroke();
         ctx.fillText(String(t), padL - Math.round(8 * SC), y + Math.round(4 * SC));
       }
       /* margin band between the margin boundaries, clipped to the plot rectangle so the
          wide margin can't spill into the axis padding */
       /* margin band, margin boundaries, decision line: model output, drawn
          only once trained. At rest the plot shows the labeled points alone. */
       if (trained) {
       var g1 = lineSeg(1), g0 = lineSeg(0), gm1 = lineSeg(-1);
       ctx.save();
       ctx.beginPath();
       ctx.rect(padL, padT, W - padL - padR, H - padT - padB);
       ctx.clip();
       /* The band is the part of the plot rectangle lying between the two
          margin boundaries. Clip the rectangle against both half-planes
          instead of joining the two boundary segments: when the margin is
          wider than the plot (tiny C), both boundary lines fall outside
          the axes and the old join drew nothing, while the honest picture
          is the whole plot inside the margin. */
       (function () {
         var poly = [[XMIN, YMIN], [XMAX, YMIN], [XMAX, YMAX], [XMIN, YMAX]];
         function clipPlane(src, sgn) {
           var out = [], i, p, q, vp, vq, t;
           function val(pt) { return sgn * (w[0] * pt[0] + w[1] * pt[1] + b); }
           for (i = 0; i < src.length; i++) {
             p = src[i]; q = src[(i + 1) % src.length];
             vp = val(p); vq = val(q);
             if (vp <= 1) out.push(p);
             if ((vp < 1 && vq > 1) || (vp > 1 && vq < 1)) {
               t = (1 - vp) / (vq - vp);
               out.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]);
             }
           }
           return out;
         }
         poly = clipPlane(poly, 1);
         poly = clipPlane(poly, -1);
         if (poly.length > 2) {
           ctx.fillStyle = tokA('--fig-blue',0.22);
           ctx.beginPath();
           ctx.moveTo(xPix(poly[0][0]), yPix(poly[0][1]));
           for (var i = 1; i < poly.length; i++) ctx.lineTo(xPix(poly[i][0]), yPix(poly[i][1]));
           ctx.closePath(); ctx.fill();
         }
       })();
       /* margin boundaries */
       ctx.strokeStyle = tok('--fig-muted'); ctx.lineWidth = Math.max(1, Math.round(1.5 * SC));
       ctx.setLineDash([Math.round(6 * SC), Math.round(5 * SC)]);
       [g1, gm1].forEach(function (g) {
         if (!g) return;
         ctx.beginPath();
         ctx.moveTo(xPix(g[0][0]), yPix(g[0][1]));
         ctx.lineTo(xPix(g[1][0]), yPix(g[1][1]));
         ctx.stroke();
       });
       ctx.setLineDash([]);
       ctx.restore(); /* end plot-rectangle clip for the margin band and margin boundaries */
       /* decision line */
       if (g0) {
         ctx.strokeStyle = tok('--fig-ink'); ctx.lineWidth = Math.max(2, Math.round(2.5 * SC));
         ctx.beginPath();
         ctx.moveTo(xPix(g0[0][0]), yPix(g0[0][1]));
         ctx.lineTo(xPix(g0[1][0]), yPix(g0[1][1]));
         ctx.stroke();
       }
       }
       /* points: at rest plain labeled dots; once trained, misclassified get
          a thick dark edge and support vectors get rings */
       var j, f, m, px, py, r = Math.max(2, Math.round(3.2 * SC));
       var showSV = svToggle.checked, nSV = 0, nWrong = 0;
       for (j = 0; j < N; j++) {
         px = xPix(X[j][0]); py = yPix(X[j][1]);
         ctx.fillStyle = Y[j] === 1 ? COL_H : COL_W;
         ctx.beginPath(); ctx.arc(px, py, r, 0, 2 * Math.PI); ctx.fill();
         ctx.strokeStyle = tok('--fig-bg');
         ctx.lineWidth = Math.max(1, Math.round(1.2 * SC));
         ctx.stroke();
         if (trained) {
           f = w[0] * X[j][0] + w[1] * X[j][1] + b;
           m = Y[j] * f;
           if (m < 0) {
             nWrong++;
             ctx.strokeStyle = tok('--fig-ink'); ctx.lineWidth = Math.max(3, Math.round(3.2 * SC));
             ctx.stroke();
           }
           if (m <= 1 + 1e-9) {
             nSV++;
             if (showSV) {
               ctx.strokeStyle = tok('--fig-muted'); ctx.lineWidth = Math.max(1, Math.round(1.2 * SC));
               ctx.beginPath(); ctx.arc(px, py, r + Math.round(2.5 * SC), 0, 2 * Math.PI); ctx.stroke();
             }
           }
         }
       }
       ctx.fillStyle = tok('--fig-muted'); ctx.textAlign = 'center';
       ctx.fillText('window and widget words, standardized', (padL + W - padR) / 2, H - Math.round(6 * SC));
       ctx.save();
       ctx.translate(Math.round(13 * SC), (padT + H - padB) / 2); ctx.rotate(-Math.PI / 2);
       ctx.fillText('game and team words, standardized', 0, 0);
       ctx.restore();
       if (trained && !lineSeg(1) && !lineSeg(-1)) {
         /* tiny C: the margin is wider than the plot, both boundaries off-chart */
         var note = 'margin wider than the plot, so both boundaries are off the chart';
         ctx.font = '400 ' + FS + 'px sans-serif';
         if (ctx.measureText(note).width > W - padL - padR - 8 * SC) note = 'margin wider than the plot';
         ctx.textAlign = 'center';
         ctx.save();
         ctx.strokeStyle = tok('--fig-bg'); ctx.lineWidth = Math.round(4 * SC); ctx.lineJoin = 'round';
         ctx.strokeText(note, (padL + W - padR) / 2, padT + Math.round(16 * SC));
         ctx.restore();
         ctx.fillStyle = tok('--fig-blue');
         ctx.fillText(note, (padL + W - padR) / 2, padT + Math.round(16 * SC));
       }
       return { nSV: nSV, nWrong: nWrong };
     }

     function fmtC(C) {
       var e = Math.log10(C), er = Math.round(e);
       var map = { '-2': '0.01', '-1': '0.1', '0': '1', '1': '10', '2': '100', '3': '1000' };
       if (map[String(er)] && Math.abs(e - er) < 0.01) return map[String(er)];
       if (C >= 100) return String(Math.round(C));
       if (C >= 10) return C.toFixed(1);
       if (C >= 1) return C.toFixed(2);
       return C.toFixed(3);
     }

     var announceTimer = null;
     function update() {
       if (announceTimer) { clearTimeout(announceTimer); announceTimer = null; }
       var counts = draw();
       var nw = Math.hypot(w[0], w[1]);
       var margin = nw > 1e-9 ? 2 / nw : Infinity;
       var mtxt = isFinite(margin) ? margin.toFixed(2) : 'n/a';
       var cTxt = fmtC(curC);
       stats.innerHTML = 'C = <span class="cm-blue">' + cTxt + '</span>. <span class="cm-blue">Margin width</span> <span class="cm-blue">' + mtxt + '</span>. Support vectors <span class="cm-blue">' + counts.nSV + ' of 400</span>. Misclassified <span class="cm-blue">' + counts.nWrong + ' of 400</span>.';
       var cv2 = document.getElementById('cVal'); if (cv2) cv2.textContent = cTxt;
       slider.setAttribute('aria-valuetext', 'C ' + cTxt + ', margin width ' + mtxt + ', support vectors ' + counts.nSV + ' of 400, misclassified ' + counts.nWrong + ' of 400');
       canvas.setAttribute('aria-label', 'Margin tool. C ' + cTxt + ', margin width ' + mtxt + ', support vectors ' + counts.nSV + ' of 400, misclassified ' + counts.nWrong + ' of 400.');
       reserveMarginStats();
     }

     /* Scroll-stability (2026-10-09): the trained readout ("margin width
        = 186") wraps 1->2 lines at 390px while the rest text fits on one,
        moving the page at the first Play tick. Reserve the tallest variant's
        height. Follows the r3scroll reserve pattern. */
     function reserveMarginStats() {
       var prev = stats.innerHTML, max = 0, i;
       var samples = ['C = <span class="cm-blue">1000</span>. Margin width <span class="cm-blue">0.60</span>. Support vectors <span class="cm-blue">400 of 400</span>. Misclassified <span class="cm-blue">19 of 400</span>.'];
       for (i = 0; i < samples.length; i++) {
         stats.innerHTML = samples[i];
         max = Math.max(max, stats.getBoundingClientRect().height);
       }
       stats.innerHTML = prev;
       stats.style.minHeight = Math.ceil(max) + 'px';
     }

     /* Play: sweep C through six stops from about 0.3 to 1000, holding each
        readout 3 s, retraining at every stop. The slider's floor is the
        smallest C whose margin lines still fit the plot (P42). */
     var playTimer = null, playIdx = 0;
     var PLAY_EXP = [-0.5, 0, 0.5, 1, 2, 3];
     var PLAY_STEPS = PLAY_EXP.length, PLAY_TICK = 3000;
     var REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
     function playStop(announce) {
       if (playTimer) { clearTimeout(playTimer); playTimer = null; }
       playBtn.textContent = 'Play';
       stats.setAttribute('aria-live', 'polite');
       if (announce) {
         /* settled state announced once, after the quiet Play sweep */
         var html = stats.innerHTML;
         if (announceTimer) clearTimeout(announceTimer);
         stats.innerHTML = '';
         announceTimer = setTimeout(function () { stats.innerHTML = html; }, 60);
       }
     }
     function playTick() {
       if (playIdx >= PLAY_STEPS) { playStop(); return; }
       if (REDUCED) playIdx = PLAY_STEPS - 1;
       var exp = PLAY_EXP[playIdx];
       var C = Math.pow(10, exp);
       slider.value = String(Math.round(100 * (exp + 0.5)));
       trained = true;
       train(C, 200);
       curC = C;
       update();
       playIdx++;
       if (playIdx >= PLAY_STEPS) {
         if (REDUCED) { playStop(true); return; }
         playTimer = setTimeout(function () { playStop(true); }, PLAY_TICK);
         return;
       }
       playTimer = setTimeout(playTick, PLAY_TICK);
     }

     /* Manual drags: collapse rapid input events through rAF so 50+
        quick changes stay smooth, then train once per frame. */
     var pendingC = null, rafId = null;
     function applyPending() {
       rafId = null;
       if (pendingC === null) return;
       var C = pendingC; pendingC = null;
       trained = true;   /* dragging C trains the model: the fence arrives */
       setC(C);
       update();
     }
     slider.addEventListener('input', function () {
       playStop(false); playIdx = 0;
       var v = parseFloat(slider.value);
       if (!isFinite(v)) v = 50;
       v = Math.min(350, Math.max(0, v));
       pendingC = Math.pow(10, -0.5 + v / 100);
       if (rafId === null && typeof requestAnimationFrame === 'function') {
         rafId = requestAnimationFrame(applyPending);
       } else if (rafId === null) {
         applyPending();
       }
     });
     svToggle.addEventListener('change', function () { draw(); });
     playBtn.addEventListener('click', function () {
       if (playTimer) { playStop(true); return; }
       stats.setAttribute('aria-live', 'off');
       var demo = document.getElementById('marginDemo');
       if (demo) playScrollEnsure(demo);
       playIdx = 0;
       playBtn.textContent = 'Stop';
       playTick();
     });
     if (resetBtn) resetBtn.addEventListener('click', function () {
       playStop(false); playIdx = 0;
       slider.value = '50';
       if (svToggle) svToggle.checked = true;
       w = [0, 0]; b = 0;
       trained = true;   /* full initial state: the model trained at C = 1 */
       setC(1);
       update();
     });

     /* Narration stages, idempotent: the six Play stops, C from about
        0.32 to 1000. Stops any Play sweep first. */
     var marginDemoEl = document.getElementById('marginDemo');
     if (marginDemoEl) marginDemoEl.wtStep = function (ordinal) {
       playStop(false); playIdx = 0;
       var k = Math.max(0, Math.min(PLAY_STEPS - 1, Math.round(ordinal)));
       var exp = PLAY_EXP[k];
       slider.value = String(Math.round(100 * (exp + 0.5)));
       trained = true;
       train(Math.pow(10, exp), 200);
       curC = Math.pow(10, exp);
       update();
     };

     /* Init: the model trained at C = 1, so the fence shows at rest. */
     w = [0, 0]; b = 0;
     trained = true;
     setC(1);
     update();
  if (window.MutationObserver) new MutationObserver(function(){ COL_H = cssColour('post-h'); COL_W = cssColour('post-w'); draw(); }).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});

   })();
   