
   (function () {
     var slider = document.getElementById('pmSlider');
     var pVal = document.getElementById('pmVal');
     var stats = document.getElementById('pmStats');
     var canvas = document.getElementById('pmCanvas');
     var gbBce = document.getElementById('gbBce'), gbMse = document.getElementById('gbMse');
     var gbBceVal = document.getElementById('gbBceVal'), gbMseVal = document.getElementById('gbMseVal');
     var playBtn = document.getElementById('pmPlay');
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
     if (!slider || !canvas || !canvas.getContext) return;
     var ctx = canvas.getContext('2d');
     var W = canvas.width, H = canvas.height;
     /* attnDemo clientWidth-relative font pattern: canvas text stays ~15 CSS px
        at any display size. padL is measured from the widest tick label. */
     var SC = 1, FS = 15, padL = 56, padR = 16, padT = 14, padB = 48;
     function measure() {
       var cssW = canvas.clientWidth || W;
       /* backing store at displayed size x devicePixelRatio, same 9:5 shape */
       var dpr = window.devicePixelRatio || 1;
       var bw = Math.round(cssW * dpr), bh = Math.round(cssW * dpr * 400 / 720);
       if (canvas.clientWidth && (canvas.width !== bw || canvas.height !== bh)) {
         canvas.width = bw; canvas.height = bh;
       }
       W = canvas.width; H = canvas.height;
       SC = W / cssW;
       FS = Math.ceil(15 * SC);
       ctx.font = FS + 'px sans-serif';
       var widest = 0, yt, wdt;
       for (yt = 0; yt <= 5; yt++) {
         wdt = ctx.measureText(String(yt)).width;
         if (wdt > widest) widest = wdt;
       }
       padL = Math.ceil(Math.max(56 * SC, widest + 14 * SC));
       padR = Math.round(16 * SC);
       padT = Math.round(14 * SC);
       /* small screens: taller bottom pad so the two-line caption never collides */
       padB = Math.round((cssW < 520 ? 72 : 54) * SC);
     }
     var pMin = 0.01, pMax = 0.99;
     var yMax = 5;
     /* Play sweep: dense near 0 where BCE moves fast, sparse near 1. 800ms per stop. */
     var PM_SWEEP = [0.01, 0.02, 0.03, 0.04, 0.05, 0.07, 0.09, 0.12, 0.16, 0.21,
                     0.28, 0.36, 0.46, 0.57, 0.68, 0.79, 0.89, 0.96, 0.99];
     var PM_TICK = 800;
     var pmTimer = null, pmIdx = 0, pmPlaying = false;

     function xPix(p) { return padL + (p - pMin) / (pMax - pMin) * (W - padL - padR); }
     function yPix(y) { return H - padB - Math.min(y, yMax) / yMax * (H - padT - padB); }
     function bce(p) { return -Math.log(p); }
     function mse(p) { var d = 1 - p; return d * d; }

     function draw(p) {
       measure();
       ctx.clearRect(0, 0, W, H);
       ctx.strokeStyle = '#e1e4e8'; ctx.lineWidth = Math.max(1, Math.round(1 * SC));
       /* gridlines first */
       var ticks = [0.1, 0.3, 0.5, 0.7, 0.9];
       ticks.forEach(function (t) {
         var x = xPix(t);
         ctx.beginPath(); ctx.moveTo(x, padT); ctx.lineTo(x, H - padB); ctx.stroke();
       });
       for (var yt = 0; yt <= 5; yt++) {
         var y = yPix(yt);
         ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(W - padR, y); ctx.stroke();
       }
       /* marks: the two loss curves */
       function curve(fn, color) {
         ctx.strokeStyle = color; ctx.lineWidth = Math.max(2, Math.round(3 * SC)); ctx.beginPath();
         for (var i = 0; i <= 240; i++) {
           var pp = pMin + (pMax - pMin) * i / 240;
           var x = xPix(pp), y = yPix(fn(pp));
           if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
         }
         ctx.stroke();
       }
       curve(bce, '#2471a3'); /* BCE, page local */
       curve(mse, '#6c3483'); /* MSE, page local */
       var mx = xPix(p);
       ctx.strokeStyle = '#95a5a6'; ctx.lineWidth = Math.max(1, Math.round(1.5 * SC));
       ctx.setLineDash([Math.round(5 * SC), Math.round(4 * SC)]);
       ctx.beginPath(); ctx.moveTo(mx, padT); ctx.lineTo(mx, H - padB); ctx.stroke();
       ctx.setLineDash([]);
       [['#2471a3', bce(p)], ['#6c3483', mse(p)]].forEach(function (pair) {
         var my = yPix(pair[1]);
         ctx.fillStyle = pair[0];
         ctx.beginPath(); ctx.arc(mx, my, Math.round(7 * SC), 0, 2 * Math.PI); ctx.fill();
         ctx.fillStyle = '#fff';
         ctx.beginPath(); ctx.arc(mx, my, Math.max(2, Math.round(3 * SC)), 0, 2 * Math.PI); ctx.fill();
       });
       /* labels last, after the marks they annotate */
       ctx.font = FS + 'px sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#777';
       ticks.forEach(function (t) {
         ctx.fillText(t.toFixed(1), xPix(t), H - padB + Math.round(18 * SC));
       });
       ctx.textAlign = 'right';
       for (var yt2 = 0; yt2 <= 5; yt2++) {
         var y2 = yPix(yt2);
         ctx.fillText(String(yt2), padL - Math.round(8 * SC), y2 + Math.round(4 * SC));
       }
       ctx.textAlign = 'center'; ctx.fillStyle = '#555';
       /* axis caption: the variable p in the var style (VAR-STYLE.md), the rest in the label font */
       function varCap(rest, cx, cy) {
         var base = ctx.font, vf = 'italic ' + FS + "px Georgia, 'Times New Roman', serif";
         ctx.font = vf; var wv = ctx.measureText('p').width;
         ctx.font = base; var wr = ctx.measureText(rest).width;
         var x0 = cx - (wv + wr) / 2;
         ctx.textAlign = 'left';
         ctx.font = vf; var f0 = ctx.fillStyle; ctx.fillStyle = '#a5571a'; /* p: table prob */ ctx.fillText('p', x0, cy); ctx.fillStyle = f0;
         ctx.font = base; ctx.fillText(rest, x0 + wv, cy);
         ctx.textAlign = 'center';
       }
       if (canvas.clientWidth >= 520) {
         varCap(' (predicted probability, true label 1)', (padL + W - padR) / 2, H - Math.round(8 * SC));
       } else {
         /* two-line fallback for the wide caption at small widths */
         var capY = H - padB + Math.round(18 * SC) + FS + Math.round(8 * SC);
         varCap(' (predicted probability)', (padL + W - padR) / 2, capY);
         ctx.fillText('true label 1', (padL + W - padR) / 2, capY + FS + Math.round(4 * SC));
       }
       /* y axis name at every width */
       ctx.save();
       ctx.translate(Math.round(14 * SC), (padT + H - padB) / 2); ctx.rotate(-Math.PI / 2);
       ctx.fillText('loss', 0, 0);
       ctx.restore();
     }

     window.addEventListener('resize', function () { update(); });
     function update() {
       var p = parseFloat(slider.value);
       if (!isFinite(p)) p = 0.2;
       p = Math.min(pMax, Math.max(pMin, p));
       pVal.textContent = '';
       var lb = bce(p), lm = mse(p), gb = 1 / p, gm = 2 * (1 - p);
       stats.innerHTML = gb > 10 ? 'BCE pulls far harder than MSE here.' : 'BCE pulls harder than MSE here.';
       /* P33: value text is hidden while Play sweeps and shown at the end */
       [pVal, stats, gbBceVal, gbMseVal].forEach(function (el) { el.style.visibility = pmPlaying ? 'hidden' : 'visible'; });
       /* one linear scale, 0 to 10: MSE (at most 2) and BCE share it, and a
          BCE pull past 10 fills the track and shows the off-scale arrow */
       var scale = 10;
       gbBce.style.width = Math.min(100, gb / scale * 100) + '%';
       gbMse.style.width = Math.min(100, gm / scale * 100) + '%';
       gbBce.parentNode.classList.toggle('gb-over', gb > scale);
       gbMse.parentNode.classList.toggle('gb-over', gm > scale);
       gbBceVal.textContent = '';
       gbMseVal.textContent = '';
       draw(p);
     }
     function pmStop() {
       if (pmTimer) { clearTimeout(pmTimer); pmTimer = null; }
       if (playBtn) playBtn.textContent = 'Play';
       if (pmPlaying) { pmPlaying = false; update(); }
     }
     function pmTick() {
       if (pmIdx >= PM_SWEEP.length) { pmStop(); pmIdx = 0; return; }
       slider.value = PM_SWEEP[pmIdx].toFixed(2);
       update();
       pmIdx++;
       pmTimer = setTimeout(pmTick, PM_TICK);
     }
     if (playBtn) {
       playBtn.addEventListener('click', function () {
         if (pmTimer) { pmStop(); return; }
         var demo = document.getElementById('bceMseDemo');
         if (demo) playScrollEnsure(demo);
         if (pmIdx >= PM_SWEEP.length) pmIdx = 0;
         /* reduced motion: jump to the sweep's end */
         if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { pmIdx = PM_SWEEP.length - 1; pmTick(); pmStop(); pmIdx = 0; return; }
         playBtn.textContent = 'Pause';
         pmPlaying = true;
         pmTick();
       });
     }
     slider.addEventListener('input', function () { pmStop(); pmIdx = 0; update(); });
     var pmResetBtn = document.getElementById('pmReset');
     if (pmResetBtn) pmResetBtn.addEventListener('click', function () {
       pmStop();
       pmIdx = 0;
       slider.value = '0.20';
       update();
     });
     var demoEl = document.getElementById('bceMseDemo');
     if (demoEl) demoEl.wtStep = function (o) {
       pmStop(); pmIdx = 0;
       var v = [0.05, 0.50, 0.95];
       slider.value = v[Math.max(0, Math.min(2, o || 0))].toFixed(2);
       update();
     };
     update();
   })();
   