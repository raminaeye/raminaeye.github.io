
   (function () {
     var slider = document.getElementById('capSlider');
     var stats = document.getElementById('capStats');
     var canvas = document.getElementById('capCanvas');
     var playBtn = document.getElementById('capPlay');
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
     var resetBtn = document.getElementById('capReset');
     if (!slider || !canvas || !canvas.getContext || !window.XOR_CAP) return;
     var ctx = canvas.getContext('2d');
     var W = canvas.width, H = canvas.height;
     var SC = 1, FS = 12, padL = 20, padR = 20, padT = 16, padB = 20, keyRows = [];
     var KEY = [
       {t: 'orange class', k: 'dot', c: 'var(--fig-amber)'},
       {t: 'blue class', k: 'dot', c: 'var(--fig-blue)'},
       {t: 'boundary', k: 'line', c: 'var(--fig-blue)'},
       {t: 'tint = predicted class', k: 'tint', c: 'var(--fig-amber-fill)'}
     ];
     function measure() {
       var cssW = canvas.clientWidth || W;
       /* backing store at displayed size x devicePixelRatio; drawing stays in
          the logical W x H space through the transform */
       var kk = Math.max(1, cssW * (window.devicePixelRatio || 1) / W);
       if (canvas.width !== Math.round(W * kk)) { canvas.width = Math.round(W * kk); canvas.height = Math.round(H * kk); }
       ctx.setTransform(kk, 0, 0, kk, 0, 0);
       SC = W / cssW;
       FS = Math.ceil(12 * SC);
       padL = Math.round(20 * SC); padR = Math.round(20 * SC);
       padB = Math.round(20 * SC);
       /* key rows above the plot: wrap the items to the canvas width */
       ctx.font = FS + 'px sans-serif';
       keyRows = [[]];
       var x = padL, sw = Math.round(16 * SC), sp = Math.round(14 * SC);
       KEY.forEach(function (it) {
         var iw = sw + Math.round(5 * SC) + ctx.measureText(it.t).width;
         if (x + iw > W - padR && keyRows[keyRows.length - 1].length) { keyRows.push([]); x = padL; }
         keyRows[keyRows.length - 1].push({it: it, x: x});
         x += iw + sp;
       });
       padT = Math.round(10 * SC) + keyRows.length * Math.round(FS * 1.5);
     }
     function drawKey() {
       ctx.font = FS + 'px sans-serif'; ctx.textAlign = 'left';
       var sw = Math.round(16 * SC);
       keyRows.forEach(function (row, r) {
         var y = Math.round(6 * SC) + (r + 1) * Math.round(FS * 1.5) - Math.round(FS * 0.35);
         row.forEach(function (e) {
           var it = e.it, cy = y - FS * 0.35;
           if (it.k === 'dot') {
             ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue(it.c.slice(4,-1)).trim(); ctx.beginPath(); ctx.arc(e.x + sw / 2, cy, Math.max(3, Math.round(5 * SC)), 0, 2 * Math.PI); ctx.fill();
           } else if (it.k === 'line') {
             ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue(it.c.slice(4,-1)).trim(); ctx.lineWidth = Math.max(2, Math.round(2.5 * SC));
             ctx.beginPath(); ctx.moveTo(e.x, cy); ctx.lineTo(e.x + sw, cy); ctx.stroke();
           } else {
             ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-amber-fill').trim(); ctx.fillRect(e.x, cy - FS * 0.4, sw / 2, FS * 0.8);
             ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-blue-fill').trim(); ctx.fillRect(e.x + sw / 2, cy - FS * 0.4, sw / 2, FS * 0.8);
           }
           ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-blue').trim();
           ctx.fillText(it.t, e.x + sw + Math.round(5 * SC), y);
         });
       });
     }
     function b64ToF32(b64) {
       var bin = window.atob(b64);
       var bytes = new Uint8Array(bin.length);
       for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
       return new Float32Array(bytes.buffer);
     }
     var D = window.XOR_CAP;
     var bounds = D.bounds;
     var grids = D.grids.map(b64ToF32);
     var pts = b64ToF32(D.points);
     var labs = b64ToF32(D.labels);
     var NPTS = labs.length;
     var GN = 50;
     var STAGES = [
       { name: 'linear model, one straight cut', short: 'linear', acc: D.acc[0], train: D.train_acc[0] },
       { name: 'small MLP, curves smoothly', short: 'small MLP', acc: D.acc[1], train: D.train_acc[1] },
       { name: 'large MLP, overfits', short: 'large MLP', acc: D.acc[2], train: D.train_acc[2] },
       { name: 'large MLP plus L2 penalty smooths the boundary', short: 'large + L2', acc: D.acc[3], train: D.train_acc[3] }
     ];
     var field = new Float32Array(GN * GN);
     function fieldAt(t) {
       t = Math.min(4, Math.max(1, t));
       var lo = Math.floor(t) - 1, f = t - Math.floor(t);
       if (lo >= 3) { lo = 2; f = 1; }
       var A = grids[lo], B = grids[lo + 1];
       for (var j = 0; j < GN * GN; j++) field[j] = A[j] + (B[j] - A[j]) * f;
     }
     function sigmoid(z) { return 1 / (1 + Math.exp(-z)); }
     /* offscreen tint canvas: probability field, flipped so row 0 is y_max */
     var tint = document.createElement('canvas');
     tint.width = GN; tint.height = GN;
     var tctx = tint.getContext('2d');
     var img = tctx.createImageData(GN, GN);
     function drawTint() {
       var d = img.data;
       for (var pr = 0; pr < GN; pr++) {
         var j = GN - 1 - pr;
         for (var i = 0; i < GN; i++) {
           var p = sigmoid(field[j * GN + i]);
           var k = (pr * GN + i) * 4;
           /* orange for class 0, blue for class 1; saturated where confident, pale at the boundary */
           var t = Math.max(0.3, Math.abs(2 * p - 1));
           var r, gg, b;
           if (p <= 0.5) { r = 255 - 15 * t; gg = 255 - 115 * t; b = 255 - 229 * t; }
           else { r = 255 - 213 * t; gg = 255 - 100 * t; b = 255 - 46 * t; }
           d[k] = Math.round(r); d[k + 1] = Math.round(gg); d[k + 2] = Math.round(b);
           d[k + 3] = Math.round(110 + 120 * t);
         }
       }
       tctx.putImageData(img, 0, 0);
     }
     /* marching squares contour at level 0; returns segments in data coords */
     function contourSegs() {
       var segs = [];
       var x0 = bounds[0], x1 = bounds[1], y0 = bounds[2], y1 = bounds[3];
       function edge(a, b, va, vb) { return a + (b - a) * ((0 - va) / (vb - va)); }
       for (var j = 0; j < GN - 1; j++) {
         for (var i = 0; i < GN - 1; i++) {
           var v0 = field[j * GN + i], v1 = field[j * GN + i + 1];
           var v2 = field[(j + 1) * GN + i + 1], v3 = field[(j + 1) * GN + i];
           if (!isFinite(v0 + v1 + v2 + v3)) continue;
           var idx = (v0 > 0 ? 8 : 0) | (v1 > 0 ? 4 : 0) | (v2 > 0 ? 2 : 0) | (v3 > 0 ? 1 : 0);
           if (idx === 0 || idx === 15) continue;
           var T = [edge(i, i + 1, v0, v1), j];
           var R = [i + 1, edge(j, j + 1, v1, v2)];
           var B = [edge(i, i + 1, v3, v2), j + 1];
           var L = [i, edge(j, j + 1, v0, v3)];
           function P(pt) {
             return [x0 + pt[0] / (GN - 1) * (x1 - x0), y0 + pt[1] / (GN - 1) * (y1 - y0)];
           }
           function push(a, b) { var pa = P(a), pb = P(b); segs.push(pa[0], pa[1], pb[0], pb[1]); }
           switch (idx) {
             case 1: case 14: push(L, B); break;
             case 2: case 13: push(B, R); break;
             case 3: case 12: push(L, R); break;
             case 4: case 11: push(T, R); break;
             case 5: push(L, T); push(B, R); break;
             case 6: case 9: push(T, B); break;
             case 7: case 8: push(L, T); break;
             case 10: push(L, B); push(T, R); break;
           }
         }
       }
       return segs;
     }
     function draw(t) {
       measure();
       fieldAt(t);
       drawTint();
       var x0 = bounds[0], x1 = bounds[1], y0 = bounds[2], y1 = bounds[3];
       var pw = W - padL - padR, ph = H - padT - padB;
       function xPix(x) { return padL + (x - x0) / (x1 - x0) * pw; }
       function yPix(y) { return H - padB - (y - y0) / (y1 - y0) * ph; }
       ctx.clearRect(0, 0, W, H);
       ctx.imageSmoothingEnabled = true;
       ctx.drawImage(tint, padL, padT, pw, ph);
       /* points */
       var r = Math.max(2, Math.round(4 * SC));
       for (var k = 0; k < NPTS; k++) {
         ctx.fillStyle = labs[k] > 0.5 ? getComputedStyle(document.documentElement).getPropertyValue('--fig-blue').trim() : 'var(--fig-amber)';
         ctx.beginPath();
         ctx.arc(xPix(pts[2 * k]), yPix(pts[2 * k + 1]), r, 0, 2 * Math.PI);
         ctx.fill();
         ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-bg').trim();
         ctx.lineWidth = Math.max(1, Math.round(1.3 * SC));
         ctx.stroke();
       }
       /* boundary */
       var segs = contourSegs();
       ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-blue').trim();
       ctx.lineWidth = Math.max(2, Math.round(2.5 * SC));
       ctx.beginPath();
       for (var s = 0; s < segs.length; s += 4) {
         ctx.moveTo(xPix(segs[s]), yPix(segs[s + 1]));
         ctx.lineTo(xPix(segs[s + 2]), yPix(segs[s + 3]));
       }
       ctx.stroke();
       drawKey();
       ctx.font = FS + 'px sans-serif';
       ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-ink').trim(); ctx.textAlign = 'center';
       ctx.fillText('x1', (padL + W - padR) / 2, H - Math.round(6 * SC));
       ctx.save();
       ctx.translate(Math.round(12 * SC), (padT + H - padB) / 2);
       ctx.rotate(-Math.PI / 2);
       ctx.fillText('x2', 0, 0);
       ctx.restore();
     }
     function stageLabel(t) {
       var lo = Math.floor(Math.min(4, Math.max(1, t))) - 1;
       if (Math.abs(t - Math.round(t)) < 0.001) return STAGES[Math.round(t) - 1].name;
       return STAGES[lo].name + '  ->  ' + STAGES[lo + 1].name;
     }
     function stageAcc(t) {
       var tc = Math.min(4, Math.max(1, t));
       var lo = Math.floor(tc) - 1, f = tc - Math.floor(tc);
       if (lo >= 3) return STAGES[3].acc;
       return STAGES[lo].acc;  /* hold the source model's numbers during a transition */
     }
     var playTimer = null;
     var STOPS = [];
     for (var si = 1; si <= 4; si++) STOPS.push(si);
     var stopIdx = 0;
     var shown = true;   /* the model is drawn from load, at the default capacity */
     function stop() {
       if (playTimer) { clearTimeout(playTimer); playTimer = null; }
       if (playBtn) { playBtn.textContent = 'Play'; playBtn.setAttribute('aria-label', 'Play the capacity demo'); }
       if (stats) {
         var settled = stats.textContent;
         stats.setAttribute('aria-live', 'polite');
         if (settled) setTimeout(function () {
           if (stats.textContent === settled) { stats.textContent = ''; stats.textContent = settled; }
         }, 60);
       }
     }
     /* Rest frame: the labeled points only. Same geometry as draw(t), minus
        the tint wash and the boundary. */
     function drawBare() {
       measure();
       var x0 = bounds[0], x1 = bounds[1], y0 = bounds[2], y1 = bounds[3];
       var pw = W - padL - padR, ph = H - padT - padB;
       function xPix(x) { return padL + (x - x0) / (x1 - x0) * pw; }
       function yPix(y) { return H - padB - (y - y0) / (y1 - y0) * ph; }
       ctx.clearRect(0, 0, W, H);
       var r = Math.max(2, Math.round(4 * SC));
       for (var k = 0; k < NPTS; k++) {
         ctx.fillStyle = labs[k] > 0.5 ? getComputedStyle(document.documentElement).getPropertyValue('--fig-blue').trim() : 'var(--fig-amber)';
         ctx.beginPath();
         ctx.arc(xPix(pts[2 * k]), yPix(pts[2 * k + 1]), r, 0, 2 * Math.PI);
         ctx.fill();
         ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-bg').trim();
         ctx.lineWidth = Math.max(1, Math.round(1.3 * SC));
         ctx.stroke();
       }
       ctx.font = FS + 'px sans-serif';
       ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-ink').trim(); ctx.textAlign = 'center';
       ctx.fillText('x1', (padL + W - padR) / 2, H - Math.round(6 * SC));
       ctx.save();
       ctx.translate(Math.round(12 * SC), (padT + H - padB) / 2);
       ctx.rotate(-Math.PI / 2);
       ctx.fillText('x2', 0, 0);
       ctx.restore();
     }
          function update() {
       var t = parseFloat(slider.value);
       if (!isFinite(t)) t = 2;
       t = Math.min(4, Math.max(1, t));
       t = Math.round(t);
       draw(t);
       var st = STAGES[Math.min(4, Math.max(1, Math.round(t))) - 1];
       stats.textContent = st.name + '. Train accuracy ' + (st.train * 100).toFixed(1) +
         ' percent, test accuracy ' + (st.acc * 100).toFixed(1) +
         ' percent offline run.';
       var capVal = document.getElementById('capVal');
       if (capVal) capVal.textContent = st.short;
       slider.setAttribute('aria-valuetext', st.name + ', train ' +
         (st.train * 100).toFixed(1) + ' percent, test ' + (st.acc * 100).toFixed(1) + ' percent');
       reserveCapStats();
     }

     /* Scroll-stability (2026-10-09): the stage narrations wrap to different
        heights at 390px (the "a smooth curve -> the crazy boundary" transition
        is tallest); without a reserve the div breathed 49<->73px mid-Play,
        moving the page. Reserve the tallest variant's height. Follows the
        r3scroll reserve pattern. */
     function reserveCapStats() {
       var prev = stats.innerHTML, max = 0, i;
       var acc = ' &nbsp;&nbsp;|&nbsp;&nbsp; test: <strong>90.3%</strong>';
       var samples = [];
       var ts = [1, 1.5, 2, 2.5, 3, 3.5, 4];
       for (i = 0; i < ts.length; i++) samples.push(stageLabel(ts[i]) + acc);
       for (i = 0; i < samples.length; i++) {
         stats.innerHTML = samples[i];
         max = Math.max(max, stats.getBoundingClientRect().height);
       }
       stats.innerHTML = prev;
       stats.style.minHeight = Math.ceil(max) + 'px';
     }
     function tick() {
       if (stopIdx >= STOPS.length) { stop(); stopIdx = 0; return; }
       shown = true;
       slider.value = String(STOPS[stopIdx]);
       update();
       stopIdx++;
       playTimer = setTimeout(tick, 3000);
     }
     if (playBtn) playBtn.addEventListener('click', function () {
       if (playTimer) { stop(); return; }
       var demo = document.getElementById('capDemo');
       if (demo) playScrollEnsure(demo);
       if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { stop(); stopIdx = 0; slider.value = '4'; update(); return; }
       stopIdx = 0;
       playBtn.textContent = 'Stop'; playBtn.setAttribute('aria-label', 'Stop the capacity demo');
       if (stats) stats.setAttribute('aria-live', 'off');
       tick();
     });
     slider.addEventListener('input', function () { stop(); stopIdx = 0; shown = true; update(); });
     if (resetBtn) resetBtn.addEventListener('click', function () {
       stop(); stopIdx = 0;
       shown = true;
       slider.value = '2';
       update();
     });
     var capDemoEl = document.getElementById('capDemo');
     if (capDemoEl) capDemoEl.wtStep = function (ordinal) {
       stop(); stopIdx = 0; shown = true;
       slider.value = String(STOPS[Math.max(0, Math.min(STOPS.length - 1, Math.round(ordinal)))]);
       update();
     };
      new MutationObserver(function(){ update(); }).observe(document.documentElement, {attributes:true, attributeFilter:['data-theme']});
     update();
   })();
   