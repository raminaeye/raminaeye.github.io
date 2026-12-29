
   (function () {
     var P = PCA_PAYLOAD;
     var N = P.meta.grid, K = 24;
     var mean = P.mean, faces = P.faces, eig = P.eigfaces, Z = P.z, eigvals = P.eigvals;
     var totalVar = 0, i;
     for (i = 0; i < eigvals.length; i++) totalVar += eigvals[i];

     var slider = document.getElementById('kSlider');

     var playBtn = document.getElementById('facePlay');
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
     var stats = document.getElementById('faceStats');
     var canvas = document.getElementById('faceCanvas');
     var scopeNote = document.getElementById('kScopeNote');
     if (!slider || !canvas || !canvas.getContext || !P) return;
     var ctx = canvas.getContext('2d');
     function tok(name, fb) { var v = getComputedStyle(document.body || document.documentElement).getPropertyValue(name).trim(); return v || fb; }
     var W = canvas.width, H = canvas.height;

     var faceIdx = 0, kCur = 10;
     var timer = null;
     var shown = true;   /* rest state: the k = 10 reconstruction drawn, matching the slider */

     var off = document.createElement('canvas');
     off.width = N; off.height = N;
     var offCtx = off.getContext('2d');

     function drawGray(data, dx, dy, size, lo, hi) {
       var img = offCtx.createImageData(N, N);
       var d = img.data, span = hi - lo;
       if (!(span > 0)) span = 1;
       for (var p = 0; p < N * N; p++) {
         var v = (data[p] - lo) / span;
         v = v < 0 ? 0 : (v > 1 ? 1 : v);
         var g = Math.round(v * 255);
         d[4 * p] = g; d[4 * p + 1] = g; d[4 * p + 2] = g; d[4 * p + 3] = 255;
       }
       offCtx.putImageData(img, 0, 0);
       ctx.imageSmoothingEnabled = true;
       ctx.drawImage(off, dx, dy, size, size);
     }

     function recon(fi, k) {
       var out = new Float64Array(N * N), z = Z[fi], p, j;
       for (p = 0; p < N * N; p++) out[p] = mean[p];
       for (j = 0; j < k; j++) {
         var zj = z[j], e = eig[j];
         for (p = 0; p < N * N; p++) out[p] += zj * e[p];
       }
       return out;
     }

     function rmse(a, b) {
       var s = 0, p;
       for (p = 0; p < N * N; p++) { var d = a[p] - b[p]; s += d * d; }
       return Math.sqrt(s / (N * N));
     }

     function cumVar(k) {
       var s = 0;
       for (var j = 0; j < k; j++) s += eigvals[j];
       return s / totalVar;
     }

     function draw(fi, k, rest) {
       /* attnDemo-style clientWidth-relative fonts: canvas text stays ~12+ CSS px
          at any display size. Positions scale with the same factor. */
       var cssW = canvas.clientWidth || W;
       var SC = W / cssW;
       function fs(px) { return Math.round(px * SC); }
       var titleY = Math.round(22 * SC);
       var subY = titleY + Math.round(16 * SC);
       var faceTop = subY + Math.round(12 * SC);
       var faceSize = 200;
       var stripTitleY = faceTop + faceSize + Math.round(30 * SC);
       var cell = 47, gap = 6;   /* 12 cells + 11 gaps = 630 <= canvas 640: nothing clipped */
       var stripY0 = stripTitleY + Math.round(14 * SC);
       var noteY = stripY0 + 2 * (cell + gap) + Math.round(16 * SC);
       var noteLines = (SC > 1.3)
         ? ['each eigenface is one direction', 'of face variation, reshaped into an image']
         : ['each eigenface is one direction of face variation, reshaped into an image'];
       var needH = noteY + (noteLines.length - 1) * Math.round(16 * SC) + Math.round(14 * SC);
       /* backing store at displayed size x devicePixelRatio; drawing stays in
          the logical 640-wide space through the transform */
       var kk = Math.max(1, cssW * (window.devicePixelRatio || 1) / W);
       if (needH !== H || canvas.width !== Math.round(W * kk)) {
         H = needH; canvas.width = Math.round(W * kk); canvas.height = Math.round(H * kk);
       }
       ctx.setTransform(kk, 0, 0, kk, 0, 0);
       ctx.clearRect(0, 0, W, H);
       ctx.fillStyle = tok('--fig-bg', '#F8FAFC'); ctx.fillRect(0, 0, W, H);
       ctx.fillStyle = tok('--fig-ink', '#1E293B');
       ctx.font = '400 ' + fs(15) + 'px sans-serif';
       ctx.textAlign = 'center';
       ctx.fillText('original', 160, titleY);
       var rightTitle = 'reconstruction';
       /* 390px: 'reconstruction' at the full 15px-SC font overflows the canvas
          edge (renders as "reconstructic"). Shrink the font and right-pin the
          label with a 10px margin so the whole word is readable. */
       var rightX = 480, titlePx = 15;
       if (SC > 1.3) { titlePx = 12; }
       ctx.font = '400 ' + fs(titlePx) + 'px sans-serif';
       var rtw = ctx.measureText(rightTitle).width;
       if (rightX + rtw / 2 > W - 10) rightX = W - 10 - rtw / 2;
       ctx.fillText(rightTitle, rightX, titleY);
       ctx.font = fs(12) + 'px sans-serif';
       ctx.fillStyle = tok('--fig-muted', '#64748B');
       ctx.fillText('all its pixels', 160, subY);
       ctx.fillText('just its code', 480, subY);

       drawGray(faces[fi], 60, faceTop, faceSize, 0, 1);
       var r = recon(fi, k);
       drawGray(r, 380, faceTop, faceSize, 0, 1);
       ctx.strokeStyle = tok('--fig-border', '#CBD5E1'); ctx.lineWidth = 1;
       ctx.strokeRect(60.5, faceTop + 0.5, faceSize, faceSize);
       ctx.strokeRect(380.5, faceTop + 0.5, faceSize, faceSize);

       /* eigenface strip: 24 cells, first k lit */
       ctx.fillStyle = tok('--fig-ink', '#1E293B');
       ctx.font = '400 ' + fs(14) + 'px sans-serif';
       ctx.textAlign = 'center';
       ctx.fillText('the 24 eigenfaces', W / 2, stripTitleY);
       var x0 = (W - (12 * (cell + gap) - gap)) / 2;
       for (var e = 0; e < 24; e++) {
         var cx = x0 + (e % 12) * (cell + gap);
         var cy = stripY0 + Math.floor(e / 12) * (cell + gap);
         var ev = eig[e], mn = Infinity, mx = -Infinity, p;
         for (p = 0; p < N * N; p++) { if (ev[p] < mn) mn = ev[p]; if (ev[p] > mx) mx = ev[p]; }
         ctx.save();
         if (e >= k) ctx.globalAlpha = 0.6;
         drawGray(ev, cx, cy, cell, mn, mx);
         ctx.restore();
         ctx.strokeStyle = e < k ? tok('--fig-blue', '#2563EB') : tok('--fig-border', '#CBD5E1');
         ctx.lineWidth = e < k ? 2 : 1;
         ctx.strokeRect(cx + 0.5, cy + 0.5, cell, cell);
       }
       ctx.fillStyle = tok('--fig-muted', '#64748B');
       ctx.font = fs(12) + 'px sans-serif';
       for (var li = 0; li < noteLines.length; li++) {
         ctx.fillText(noteLines[li], W / 2, noteY + li * Math.round(16 * SC));
       }
     }

     function scopeText(k) {
       if (k < 10) return 'Fewer eigenfaces than the rest value.';
       if (k === 10) return 'The rest value.';
       return 'More eigenfaces than the rest value.';
     }
     function update() {
       kCur = parseInt(slider.value, 10);
       if (!isFinite(kCur)) kCur = 10;
       kCur = Math.min(24, Math.max(1, kCur));

       if (!shown) {
         /* Rest frame: the mean face (k = 0 ghost), strip unlit. */
         draw(faceIdx, 0, true);
         stats.innerHTML = 'reconstruction <strong>not yet drawn</strong>';
         return;
       }
       var r = recon(faceIdx, kCur);
       var err = rmse(faces[faceIdx], r);
       var cv = cumVar(kCur);
       if (!isFinite(err)) err = 0;
       if (!isFinite(cv)) cv = 0;
       stats.innerHTML = '<span class="cm-blue">variance kept</span> <strong>' + (cv * 100).toFixed(2) + '%</strong>' +
         '';
       var kv = document.getElementById('kSliderVal'); if (kv) kv.textContent = String(kCur);
       slider.setAttribute('aria-valuetext', 'k ' + kCur + ' of 1 to 24, variance kept ' + (cv * 100).toFixed(2) + ' percent');
       var po = document.getElementById('facePersonOut');
       if (po) po.textContent = 'Person ' + [20, 28, 3, 21][faceIdx] + ' at ' + kCur + (kCur === 1 ? ' component' : ' components') + ', variance kept ' + (cv * 100).toFixed(2) + ' percent.';
       draw(faceIdx, kCur);
     }

     function stop(announce) {
       var was = !!timer;
       if (timer) { clearTimeout(timer); timer = null; }
       playBtn.textContent = 'Play'; playBtn.setAttribute('aria-label', 'Play the face reconstruction');
       stats.setAttribute('aria-live', 'polite');
       var po = document.getElementById('facePersonOut');
       if (po) { po.setAttribute('aria-live', 'polite');
         if (was && announce) { var t = po.textContent; po.textContent = ''; po.textContent = t; } }
     }
     var STEP_MS = 3000;
     var FACE_SEQ = [1, 2, 4, 7, 10, 16, 24], faceI = 0;
     function tick() {
       if (faceI >= FACE_SEQ.length) { stop(true); return; }
       kCur = FACE_SEQ[faceI++];
       shown = true;
       slider.value = String(kCur);
       update();
       timer = setTimeout(tick, STEP_MS);
     }
     playBtn.addEventListener('click', function () {
       if (timer) { stop(true); return; }
       var demo = document.getElementById('faceToyDemo');
       if (demo) playScrollEnsure(demo);
       shown = true;
       if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { kCur = 24; slider.value = '24'; update(); return; }
       faceI = 0;
       stats.setAttribute('aria-live', 'off');
       var po2 = document.getElementById('facePersonOut'); if (po2) po2.setAttribute('aria-live', 'off');
       playBtn.textContent = 'Stop'; playBtn.setAttribute('aria-label', 'Stop the face reconstruction');
       tick();
     });
     slider.addEventListener('input', function () { stop(); shown = true; update(); });

     var faceResetBtn = document.getElementById('faceReset');
     if (faceResetBtn) faceResetBtn.addEventListener('click', function () {
       stop();
       shown = true;
       faceIdx = 0;
       slider.value = '10';
       var pk = document.getElementById('facePicker');
       if (pk) {
         var fbtns = pk.querySelectorAll('button');
         for (var q = 0; q < fbtns.length; q++) { fbtns[q].classList.toggle('active', q === 0); fbtns[q].setAttribute('aria-pressed', q === 0 ? 'true' : 'false'); }
       }
       update();
     });

     var picker = document.getElementById('facePicker');
     if (picker) {
       var btns = picker.querySelectorAll('button');
       for (var b = 0; b < btns.length; b++) {
         btns[b].addEventListener('click', function () {
           for (var q = 0; q < btns.length; q++) { btns[q].classList.remove('active'); btns[q].setAttribute('aria-pressed', 'false'); }
           this.classList.add('active'); this.setAttribute('aria-pressed', 'true');
           faceIdx = parseInt(this.getAttribute('data-face'), 10) || 0;
           stop();
           shown = true;
           update();
         });
       }
     }
     var rzT = null;
     window.addEventListener('resize', function () {
       if (rzT) clearTimeout(rzT);
       /* Guard the resize path: kCur must stay inside the eigenface range even
          if a sweep just ended. */
       rzT = setTimeout(function () {
         var kk = shown ? Math.min(24, Math.max(0, kCur)) : 0;
         draw(faceIdx, kk, !shown);
       }, 150);
     });
     var faceToyDemoEl = document.getElementById('faceToyDemo');
     if (faceToyDemoEl) faceToyDemoEl.wtStep = function (ordinal) {
       stop(); shown = true;
       slider.value = String(FACE_SEQ[Math.max(0, Math.min(FACE_SEQ.length - 1, Math.round(ordinal)))]);
       update();
     };
     if (window.MutationObserver) new MutationObserver(function () { draw(faceIdx, shown ? kCur : 0, !shown); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  update();
   })();
   