
   (function () {
     var slider = document.getElementById('hingeN');
     var nVal = document.getElementById('hingeNVal');
     var stats = document.getElementById('hingeStats');
     var canvas = document.getElementById('hingeCanvas');
     var playBtn = document.getElementById('hingePlay');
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
     var resetBtn = document.getElementById('hingeReset');
     if (!slider || !canvas || !canvas.getContext) return;
     var ctx = canvas.getContext('2d');
     var W = canvas.width, H = canvas.height;
     var SC = 1, FS = 12, padL = 52, padR = 16, padT = 14, padB = 44;
     function measure() {
       var cssW = canvas.clientWidth || W;
       /* backing store at displayed size x devicePixelRatio; drawing stays in
          the logical W x H space through the transform */
       var kk = Math.max(1, cssW * (window.devicePixelRatio || 1) / W);
       if (canvas.width !== Math.round(W * kk)) { canvas.width = Math.round(W * kk); canvas.height = Math.round(H * kk); }
       ctx.setTransform(kk, 0, 0, kk, 0, 0);
       SC = W / cssW;
       FS = Math.ceil(12 * SC);
       padL = Math.ceil(52 * SC); padR = Math.round(16 * SC);
       padT = Math.round(14 * SC);
       padB = Math.round(44 * SC);
     }
     var X0 = -2, X1 = 2, Y0 = -0.6, Y1 = 4.4;
     function xPix(x) { return padL + (x - X0) / (X1 - X0) * (W - padL - padR); }
     function yPix(y) { return H - padB - (y - Y0) / (Y1 - Y0) * (H - padT - padB); }
     function relu(x) { return x > 0 ? x : 0; }

     /* Least squares fit of y = x^2 with basis {1, relu(x - t_i)}. */
     function solveFit(n) {
       var m = 200, i, k;
       var ts = [];
       for (i = 0; i < n; i++) ts.push(-2 + 4 * (i + 0.5) / n);
       var p = n + 1;
       var G = [], b = [];
       for (i = 0; i < p; i++) { G.push([]); for (k = 0; k < p; k++) G[i].push(0); b.push(0); }
       for (k = 0; k < m; k++) {
         var x = -2 + 4 * k / (m - 1), y = x * x;
         var phi = [1];
         for (i = 0; i < n; i++) phi.push(relu(x - ts[i]));
         for (i = 0; i < p; i++) {
           b[i] += phi[i] * y;
           for (var j = 0; j < p; j++) G[i][j] += phi[i] * phi[j];
         }
       }
       /* Gaussian elimination with partial pivot. */
       var A = [];
       for (i = 0; i < p; i++) { A.push(G[i].concat([b[i]])); }
       for (var c = 0; c < p; c++) {
         var piv = c;
         for (var r = c + 1; r < p; r++) if (Math.abs(A[r][c]) > Math.abs(A[piv][c])) piv = r;
         var tmp = A[c]; A[c] = A[piv]; A[piv] = tmp;
         var d = A[c][c] || 1e-12;
         for (r = c + 1; r < p; r++) {
           var f = A[r][c] / d;
           for (k = c; k <= p; k++) A[r][k] -= f * A[c][k];
         }
       }
       var coef = [];
       for (i = 0; i < p; i++) coef.push(0);
       for (i = p - 1; i >= 0; i--) {
         var s = A[i][p];
         for (k = i + 1; k < p; k++) s -= A[i][k] * coef[k];
         coef[i] = s / (A[i][i] || 1e-12);
       }
       var mse = 0;
       for (k = 0; k < m; k++) {
         var x2 = -2 + 4 * k / (m - 1);
         var f = coef[0];
         for (i = 0; i < n; i++) f += coef[i + 1] * relu(x2 - ts[i]);
         var e = f - x2 * x2;
         mse += e * e;
       }
       return { coef: coef, ts: ts, mse: mse / m };
     }

     /* Rest frame: axes and the true curve only. The fit arrives via Play
        or the slider, never at rest. */
     function drawBare() {
       measure();
       ctx.clearRect(0, 0, W, H);
       ctx.font = FS + 'px sans-serif';
       /* axes */
       ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-border').trim(); ctx.lineWidth = Math.max(1, Math.round(1 * SC));
       ctx.beginPath(); ctx.moveTo(padL, yPix(0)); ctx.lineTo(W - padR, yPix(0)); ctx.stroke();
       ctx.beginPath(); ctx.moveTo(xPix(0), padT); ctx.lineTo(xPix(0), H - padB); ctx.stroke();
       /* true curve */
       ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-muted').trim(); ctx.lineWidth = Math.max(1.5, Math.round(2 * SC));
       ctx.setLineDash([Math.round(6 * SC), Math.round(5 * SC)]);
       ctx.beginPath();
       for (var i = 0; i <= 200; i++) {
         var x = -2 + 4 * i / 200, y = x * x;
         if (i === 0) ctx.moveTo(xPix(x), yPix(y)); else ctx.lineTo(xPix(x), yPix(y));
       }
       ctx.stroke(); ctx.setLineDash([]);
       /* labels */
       ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-ink').trim(); ctx.textAlign = 'center';
       ctx.fillText('-2', xPix(-2), H - padB + Math.round(18 * SC));
       ctx.fillText('0', xPix(0), H - padB + Math.round(18 * SC));
       ctx.fillText('2', xPix(2), H - padB + Math.round(18 * SC));
       ctx.textAlign = 'right';
       ctx.fillText('4', padL - Math.round(8 * SC), yPix(4) + Math.round(4 * SC));
       ctx.textAlign = 'center'; ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-blue').trim(); /* x, table row x */
       ctx.fillText('x', (padL + W - padR) / 2, H - Math.round(8 * SC));
     }

     function draw(n) {
       measure();
       var fit = solveFit(n);
       ctx.clearRect(0, 0, W, H);
       ctx.font = FS + 'px sans-serif';
       /* axes */
       ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-border').trim(); ctx.lineWidth = Math.max(1, Math.round(1 * SC));
       ctx.beginPath(); ctx.moveTo(padL, yPix(0)); ctx.lineTo(W - padR, yPix(0)); ctx.stroke();
       ctx.beginPath(); ctx.moveTo(xPix(0), padT); ctx.lineTo(xPix(0), H - padB); ctx.stroke();
       /* kink ticks */
       ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-rose').trim();
       fit.ts.forEach(function (t) {
         ctx.fillRect(xPix(t) - Math.round(1 * SC), H - padB - Math.round(7 * SC), Math.round(2 * SC), Math.round(7 * SC));
       });
       /* true curve */
       ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-muted').trim(); ctx.lineWidth = Math.max(1.5, Math.round(2 * SC));
       ctx.setLineDash([Math.round(6 * SC), Math.round(5 * SC)]);
       ctx.beginPath();
       for (var i = 0; i <= 200; i++) {
         var x = -2 + 4 * i / 200, y = x * x;
         if (i === 0) ctx.moveTo(xPix(x), yPix(y)); else ctx.lineTo(xPix(x), yPix(y));
       }
       ctx.stroke(); ctx.setLineDash([]);
       /* hinge fit: the fitted curve f(x), page-local gold */
       ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-amber').trim(); ctx.lineWidth = Math.max(2.5, Math.round(3.5 * SC));
       ctx.beginPath();
       for (i = 0; i <= 200; i++) {
         var xh = -2 + 4 * i / 200;
         var fh = fit.coef[0];
         for (var q = 0; q < n; q++) fh += fit.coef[q + 1] * relu(xh - fit.ts[q]);
         var py = yPix(Math.max(Y0, Math.min(Y1, fh)));
         if (i === 0) ctx.moveTo(xPix(xh), py); else ctx.lineTo(xPix(xh), py);
       }
       ctx.stroke();
       /* labels */
       ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-ink').trim(); ctx.textAlign = 'center';
       ctx.fillText('-2', xPix(-2), H - padB + Math.round(18 * SC));
       ctx.fillText('0', xPix(0), H - padB + Math.round(18 * SC));
       ctx.fillText('2', xPix(2), H - padB + Math.round(18 * SC));
       ctx.textAlign = 'right';
       ctx.fillText('4', padL - Math.round(8 * SC), yPix(4) + Math.round(4 * SC));
       ctx.textAlign = 'center'; ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-blue').trim(); /* x, table row x */
       ctx.fillText('x', (padL + W - padR) / 2, H - Math.round(8 * SC));
       /* key in place, top centre (the parabola leaves that corner empty) */
       var ky = padT + FS, kl = Math.round(22 * SC), gap = Math.round(FS * 1.45);
       ctx.textAlign = 'left'; ctx.font = FS + 'px sans-serif';
       /* centred over x = 0, the widest gap between the parabola's arms */
       var kx = xPix(0) - (kl + Math.round(6 * SC) + ctx.measureText('true curve, y = x\u00b2').width) / 2;
       ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-muted').trim(); ctx.lineWidth = Math.max(1.5, Math.round(2 * SC));
       ctx.setLineDash([Math.round(6 * SC), Math.round(5 * SC)]);
       ctx.beginPath(); ctx.moveTo(kx, ky - FS * 0.35); ctx.lineTo(kx + kl, ky - FS * 0.35); ctx.stroke();
       ctx.setLineDash([]);
       ctx.lineWidth = Math.round(4 * SC); ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-bg').trim(); ctx.lineJoin = 'round';
       ['true curve, y = x\u00b2', 'hinge fit', 'kinks'].forEach(function (t, i) { ctx.strokeText(t, kx + kl + Math.round(6 * SC), ky + i * gap); });
       ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-muted').trim(); ctx.fillText('true curve, y = x\u00b2', kx + kl + Math.round(6 * SC), ky);
       ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-amber').trim(); /* f(x), page-local */ ctx.lineWidth = Math.max(2.5, Math.round(3.5 * SC));
       ctx.beginPath(); ctx.moveTo(kx, ky + gap - FS * 0.35); ctx.lineTo(kx + kl, ky + gap - FS * 0.35); ctx.stroke();
       ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-amber').trim(); ctx.fillText('hinge fit', kx + kl + Math.round(6 * SC), ky + gap);
       ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-rose').trim();
       ctx.fillRect(kx + kl / 2 - Math.round(1 * SC), ky + 2 * gap - Math.round(7 * SC), Math.round(2 * SC), Math.round(7 * SC));
       ctx.fillText('kinks', kx + kl + Math.round(6 * SC), ky + 2 * gap);
       return fit;
     }

     var playTimer = null, playN = 1;
     var shown = true;   /* the fit is drawn from load, at the default 3 hinges */
     function stop() {
       if (playTimer) { clearTimeout(playTimer); playTimer = null; }
       if (playBtn) { playBtn.textContent = 'Play'; playBtn.setAttribute('aria-label', 'Play the hinge fit'); }
       if (stats) {
         var settled = stats.textContent;
         stats.setAttribute('aria-live', 'polite');
         if (settled) setTimeout(function () {
           if (stats.textContent === settled) { stats.textContent = ''; stats.textContent = settled; }
         }, 60);
       }
     }
          function update() {
       var n = parseInt(slider.value, 10);
       if (!isFinite(n)) n = 3;
       n = Math.min(8, Math.max(1, n));
       nVal.textContent = String(n);
       var fit = draw(n);
       stats.style.display = '';
       stats.textContent = 'Hinges ' + n + ' of 1 to 8. Kinks at ' +
         fit.ts.map(function (t) { return t.toFixed(2); }).join(', ') +
         '. Fit mean squared error ' + fit.mse.toFixed(4) +
         ' over 200 sampled points from -2 to 2.';
       slider.setAttribute('aria-valuetext', n + (n === 1 ? ' hinge' : ' hinges') +
         ', fit mean squared error ' + fit.mse.toFixed(4));
     }

     /* Scroll-stability (2026-10-09): the rest text ("hinges: 3 | fit not yet
        drawn | press Play or drag the slider") wraps to 2 lines at 390px while
        the Play readout ("hinges: 1 | fit MSE: 1.1788") fits on one, so the
        div shrank 49->24px at the first Play tick, moving the page. Reserve
        the tallest variant's height. Follows the r3scroll reserve pattern. */
     function reserveHingeStats() {
       var prev = stats.innerHTML, max = 0, i;
       var samples = [
         'fit MSE: <strong>0.0412</strong>',
         'fit MSE: <strong>1.1788</strong>'
       ];
       for (i = 0; i < samples.length; i++) {
         stats.innerHTML = samples[i];
         max = Math.max(max, stats.getBoundingClientRect().height);
       }
       stats.innerHTML = prev;
       stats.style.minHeight = Math.ceil(max) + 'px';
     }
     var HSEQ = [1, 2, 3, 4, 5, 6, 7, 8];
     function tick() {
       if (playN > HSEQ.length) { stop(); playN = 1; return; }
       shown = true;
       slider.value = String(HSEQ[playN - 1]);
       update();
       playN++;
       playTimer = setTimeout(tick, 3000);
     }
     if (playBtn) playBtn.addEventListener('click', function () {
       if (playTimer) { stop(); return; }
       var demo = document.getElementById('hingeDemo');
       if (demo) playScrollEnsure(demo);
       if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { stop(); playN = 1; slider.value = '8'; update(); return; }
       playN = 1;
       playBtn.textContent = 'Stop'; playBtn.setAttribute('aria-label', 'Stop the hinge fit');
       if (stats) stats.setAttribute('aria-live', 'off');
       tick();
     });
     slider.addEventListener('input', function () { stop(); playN = 1; shown = true; update(); });
     if (resetBtn) resetBtn.addEventListener('click', function () {
       stop(); playN = 1;
       shown = true;
       slider.value = '3';
       update();
     });
     var hingeDemoEl = document.getElementById('hingeDemo');
     if (hingeDemoEl) hingeDemoEl.wtStep = function (ordinal) {
       stop(); playN = 1; shown = true;
       slider.value = String(HSEQ[Math.max(0, Math.min(HSEQ.length - 1, Math.round(ordinal)))]);
       update();
     };
      new MutationObserver(function(){ update(); }).observe(document.documentElement, {attributes:true, attributeFilter:['data-theme']});
     update();
   })();
   