
   (function () {
     /* pcaStep: 6-stage walkthrough of the PCA pipeline, reusing the faceToy
        payload (32x32 toy precompute of the Olivetti run). */
     var P = (typeof PCA_PAYLOAD !== 'undefined') ? PCA_PAYLOAD : null;
     var cv = document.getElementById('psCanvas');
     var narr = document.getElementById('psNarr');
     if (!P || !cv || !cv.getContext || !narr) return;
     var ctx = cv.getContext('2d');
     function tok(name, fb) { var v = getComputedStyle(document.body || document.documentElement).getPropertyValue(name).trim(); return v || fb; }
     var W = cv.width, H = cv.height;
     var R = ctx; /* redirectable draw target: thumbnails render offscreen */
     var N = P.meta.grid, mean = P.mean, faces = P.faces, eig = P.eigfaces, Z = P.z;
     var FI = 0; /* Person 20, the first sample face */

     var off = document.createElement('canvas'); off.width = N; off.height = N;
     var offCtx = off.getContext('2d');

     function drawGray(data, dx, dy, size, lo, hi) {
       var img = offCtx.createImageData(N, N), d = img.data, span = hi - lo, p, v, g;
       if (!(span > 0)) span = 1;
       for (p = 0; p < N * N; p++) {
         v = (data[p] - lo) / span; v = v < 0 ? 0 : (v > 1 ? 1 : v);
         g = Math.round(v * 255);
         d[4 * p] = g; d[4 * p + 1] = g; d[4 * p + 2] = g; d[4 * p + 3] = 255;
       }
       offCtx.putImageData(img, 0, 0);
       R.imageSmoothingEnabled = true;
       R.drawImage(off, dx, dy, size, size);
     }
     function drawDiv(data, dx, dy, size) {
       /* diverging map: blue = darker than average, red = brighter than average */
       var m = 0, p, a;
       for (p = 0; p < N * N; p++) { a = Math.abs(data[p]); if (a > m) m = a; }
       if (!(m > 0)) m = 1;
       var img = offCtx.createImageData(N, N), d = img.data, v, t;
       for (p = 0; p < N * N; p++) {
         v = data[p] / m;
         if (v >= 0) { t = v;
           d[4*p] = Math.round(245 + (231-245)*t); d[4*p+1] = Math.round(245 + (76-245)*t); d[4*p+2] = Math.round(245 + (60-245)*t);
         } else { t = -v;
           d[4*p] = Math.round(245 + (41-245)*t); d[4*p+1] = Math.round(245 + (128-245)*t); d[4*p+2] = Math.round(245 + (185-245)*t);
         }
         d[4*p+3] = 255;
       }
       offCtx.putImageData(img, 0, 0);
       R.imageSmoothingEnabled = true;
       R.drawImage(off, dx, dy, size, size);
     }
     function centered(fi) {
       var out = new Float64Array(N * N), p;
       for (p = 0; p < N * N; p++) out[p] = faces[fi][p] - mean[p];
       return out;
     }
     function recon(fi, k) {
       var out = new Float64Array(N * N), z = Z[fi], p, j;
       for (p = 0; p < N * N; p++) out[p] = mean[p];
       for (j = 0; j < k; j++) { var zj = z[j], e = eig[j];
         for (p = 0; p < N * N; p++) out[p] += zj * e[p]; }
       return out;
     }
     function eigRange(e) {
       var mn = Infinity, mx = -Infinity, p;
       for (p = 0; p < N * N; p++) { if (e[p] < mn) mn = e[p]; if (e[p] > mx) mx = e[p]; }
       return [mn, mx];
     }
     /* FSU: canvas units per CSS pixel for the frame being drawn. The active
        stage is drawn under ctx.scale(sc), so its text is sized px * FSU in
        stage units and lands at px CSS pixels on screen at any width. */
     var FSU = 1;
     function label(txt, x, y, px, color, bold) {
       R.fillStyle = color || tok('--fig-ink', '#1E293B');
       R.font = (bold ? '400 ' : '400 ') + Math.round((px || 14) * FSU) + 'px sans-serif';
       R.textAlign = 'center';
       R.fillText(txt, x, y);
     }
     function F(px) { return px * FSU; }
     function focal(x, y, w, h) {
       /* exactly one red box per frame: this stage's result (named in the key) */
       R.strokeStyle = tok('--fig-rose', '#BE123C'); R.lineWidth = 3;
       R.strokeRect(x - 5.5, y - 5.5, w + 11, h + 11);
     }

     var personIds = P.meta.face_person_id;

     function drawS1() {
       drawGray(mean, 210, 90, 220, 0, 1);
       focal(210, 90, 220, 220);
       label('average of the faces', 320, 330 + F(14), 14, tok('--fig-muted', '#64748B'));
     }
     function drawS2() {
       var c = centered(FI);
       drawGray(faces[FI], 40, 110, 150, 0, 1);
       label('this face', 115, 270 + F(13), 13, tok('--fig-muted', '#64748B'));
       label('\u2212', 220, 196, 30, tok('--fig-ink', '#1E293B'), true);
       drawGray(mean, 250, 110, 150, 0, 1);
       label('mean face', 325, 270 + F(13), 13, tok('--fig-muted', '#64748B'));
       label('=', 430, 196, 30, tok('--fig-ink', '#1E293B'), true);
       drawDiv(c, 460, 110, 150);
       focal(460, 110, 150, 150);
       label('difference', 535, 270 + F(13), 13, tok('--fig-muted', '#64748B'));
       var ly = 270 + F(13) + F(26);
       label('red pixels are brighter than average', 320, ly, 13, tok('--fig-rose', '#BE123C'));
       label('blue pixels are darker than average', 320, ly + F(17), 13, tok('--fig-blue', '#2563EB'));
     }
     function drawS3() {
       /* four faces with the same two pixels ringed in each: PCA records how
          such pixel pairs rise and fall together across the faces */
       var xs = [40, 190, 340, 490], sz = 110, j, q;
       var px = [[10, 13], [21, 13]];
       for (j = 0; j < 4; j++) {
         drawGray(faces[j], xs[j], 110, sz, 0, 1);
         for (q = 0; q < 2; q++) {
           var cx = xs[j] + (px[q][0] + 0.5) * sz / N, cy = 110 + (px[q][1] + 0.5) * sz / N;
           R.strokeStyle = tok('--fig-amber', '#B45309'); R.lineWidth = 3;
           R.beginPath(); R.arc(cx, cy, 7, 0, 2 * Math.PI); R.stroke();
         }
       }
       focal(34, 104, 572, 122);
       label('the same two pixels in each face', 320, 262 + F(13), 13, tok('--fig-muted', '#64748B'));
       label('PCA tracks how pairs move together', 320, 262 + F(13) + F(18), 13, tok('--fig-muted', '#64748B'));
     }
     function drawS4() {
       var xs = [36, 178, 320, 462], j, r;
       for (j = 0; j < 4; j++) {
         r = eigRange(eig[j]);
         drawGray(eig[j], xs[j], 110, 130, r[0], r[1]);
         label('part ' + (j + 1), xs[j] + 65, 250 + F(13), 13, tok('--fig-muted', '#64748B'));
       }
       focal(xs[0], 110, 130, 130);
       label('directions of biggest variation', 320, 250 + F(13) + F(26), 13, tok('--fig-muted', '#64748B'));
     }
     function drawS5() {
       var z = Z[FI].slice(0, 8), mx = 0, j;
       for (j = 0; j < 8; j++) mx = Math.max(mx, Math.abs(z[j]));
       if (!(mx > 0)) mx = 1;
       var bw = 44, gap = 14, x0 = 110, zy = 250, hh = 110;
       var topJ = 0;
       label('this face\u2019s amount of each part', 320, 96, 13, tok('--fig-muted', '#64748B'));
       for (j = 0; j < 8; j++) {
         var h = Math.abs(z[j]) / mx * hh, x = x0 + j * (bw + gap);
         var y = z[j] >= 0 ? zy - h : zy;
         R.fillStyle = z[j] >= 0 ? tok('--fig-blue', '#2563EB') : tok('--fig-amber', '#B45309');
         R.fillRect(x, y, bw, h);
         /* part number at the bar's root, on the side the bar leaves free */
         label(String(j + 1), x + bw / 2, z[j] >= 0 ? zy + F(15) : zy - F(5), 13, tok('--fig-muted', '#64748B'));
         if (Math.abs(z[j]) === mx) topJ = j;
       }
       R.strokeStyle = tok('--fig-muted', '#64748B'); R.lineWidth = 1.5;
       R.beginPath(); R.moveTo(x0 - 14, zy + 0.5); R.lineTo(x0 + 8 * (bw + gap), zy + 0.5); R.stroke();
       /* sign marks at the baseline: blue bars add the part, orange bars subtract it */
       label('+', x0 - 40, zy - F(8), 20, tok('--fig-blue', '#2563EB'), true);
       label('\u2212', x0 - 40, zy + F(22), 20, tok('--fig-amber', '#B45309'), true);
       label('part', x0 - 40, zy + F(5), 12, tok('--fig-muted', '#64748B'));
       var tx = x0 + topJ * (bw + gap), th = Math.abs(z[topJ]) / mx * hh;
       focal(tx, zy - (z[topJ] >= 0 ? th : 0), bw, th);
     }
     function drawS6() {
       drawGray(mean, 30, 150, 100, 0, 1);
       label('mean', 80, 262 + F(13), 13, tok('--fig-muted', '#64748B'));
       label('+', 155, 212, 26, tok('--fig-ink', '#1E293B'), true);
       var j, r;
       for (j = 0; j < 3; j++) {
         r = eigRange(eig[j]);
         drawGray(eig[j], 175 + j * 92, 160, 80, r[0], r[1]);
         label('w' + (j + 1) + ' \u00d7', 215 + j * 92, 262 + F(13), 13, tok('--fig-muted', '#64748B'));
       }
       label('\u2026', 458, 212, 18, tok('--fig-ink', '#1E293B'), true);
       label('=', 494, 212, 24, tok('--fig-ink', '#1E293B'), true);
       drawGray(recon(FI, 8), 528, 144, 104, 0, 1);
       focal(528, 144, 104, 104);
       label('rebuild', 580, 262 + F(13), 13, tok('--fig-muted', '#64748B'));
       label('mean plus the weighted eigenfaces', 320, 262 + F(13) + F(28), 14, tok('--fig-muted', '#64748B'));
     }

     var STAGES = [
       { title: 'the mean face',
         narr: 'Every rebuild starts from the mean face, the pixel-by-pixel average of the 400 faces at 32 by 32 pixels. Its pixel values run from 0.26 to 0.74 on a 0 to 1 brightness scale.',
         draw: drawS1 },
       { title: 'center the face',
         narr: "Subtract the mean from Person 20. What is left is this face's difference from average, running from -0.39 at the darkest pixel to 0.27 at the brightest.",
         draw: drawS2 },
       { title: 'which pixels vary together',
         narr: 'PCA records which pixels vary together across the 400 faces. At 32 by 32 pixels the covariance table holds 1024 rows and 1024 columns, one row and column per pixel.',
         draw: drawS3 },
       { title: 'the eigenfaces',
         narr: 'The directions of biggest variation. Reshaped into images, they look like ghostly faces. The first four hold 25.39, 14.88, 8.39, and 5.23 percent of the variance.',
         draw: drawS4 },
       { title: 'the code, as bars',
         narr: "This face's code says how much of each eigenface it holds. Person 20 has code amounts 0.80, 2.81, -0.35, 0.09, -0.25, -0.14, -0.43, and 0.16 on the first eight eigenfaces.",
         draw: drawS5 },
       { title: 'rebuild',
         narr: 'Mean plus the eight weighted eigenfaces gives the face back, keeping 65.48 percent of the variance. The average squared pixel gap to the original is 0.0041.',
         draw: drawS6 }
     ];

     var stage = 1, timer = null, STEP_MS = 3000;
     var backBtn = document.getElementById('psBack');
     var nextBtn = document.getElementById('psNext');
     var playBtn = document.getElementById('psPlay');
     var resetBtn = document.getElementById('psReset');
     var dots = Array.prototype.slice.call(document.querySelectorAll('#pcaStepDemo .ps-dot'));
     if (!backBtn || !nextBtn || !playBtn || !resetBtn) return;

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
     var PS_EQ = [
       {card:'pcaEqCenter', lines:[0], terms:['pcaEqCenter-mean-face-mu-1','pcaEqCenter-mean-face-X-1']},
       {card:'pcaEqCenter', lines:[1], terms:['pcaEqCenter-center-every-face-Xb-1','pcaEqCenter-center-every-face-X-2','pcaEqCenter-center-every-face-mu-2']},
       {card:'pcaEqCov', lines:[0], terms:['pcaEqCov-pixels-vary-together-C-1','pcaEqCov-pixels-vary-together-Xb-1','pcaEqCov-pixels-vary-together-Xb-2']},
       {card:'pcaEqEigen', lines:[1], terms:['pcaEqEigen-directions-only-stretch-C-2','pcaEqEigen-directions-only-stretch-v-1','pcaEqEigen-directions-only-stretch-lam-1','pcaEqEigen-directions-only-stretch-v-2']},
       {card:'pcaEqEncode', lines:[0], terms:['pcaEqEncode-short-code-z-1','pcaEqEncode-short-code-Xb-1','pcaEqEncode-short-code-v-1']},
       {card:'pcaEqDecode', lines:[0], terms:['pcaEqDecode-rebuild-from-code-xhat-1','pcaEqDecode-rebuild-from-code-mu-1','pcaEqDecode-rebuild-from-code-z-1','pcaEqDecode-rebuild-from-code-v-1']}
     ];
     var PS_CARDS = ['pcaEqCenter','pcaEqCov','pcaEqEigen','pcaEqEncode','pcaEqDecode'];
     function syncPsEq() {
       var m = PS_EQ[stage - 1];
       /* line -1 matches no eq-line, so inactive cards keep every line
          visible with none highlighted, instead of the empty list
          behaviour in syncEq which marks every line active */
       for (var i = 0; i < PS_CARDS.length; i++)
         if (PS_CARDS[i] !== m.card) syncEq(PS_CARDS[i], [-1], []);
       syncEq(m.card, m.lines, m.terms);
     }
     var PS_NAMES = ['mean', 'center', 'covary', 'eigenfaces', 'code', 'rebuild'];
     var psThumbs = null;
     function buildPsThumbs() {
       psThumbs = [];
       for (var s = 0; s < 6; s++) {
         var c = document.createElement('canvas');
         c.width = W; c.height = H;
         R = c.getContext('2d');
         FSU = 1.4;
         R.fillStyle = tok('--fig-bg', '#F8FAFC');
         R.fillRect(0, 0, W, H);
         STAGES[s].draw();
         psThumbs.push(c);
       }
       R = ctx;
     }
     function render() {
       R = ctx;
       var cssW = cv.clientWidth || W, SCm = W / cssW;
       /* backing store at displayed size x devicePixelRatio */
       var kk = Math.max(1, cssW * (window.devicePixelRatio || 1) / W);
       /* 6-stage strip on wide screens; on phones the numbered dots above carry
          the progress and the active stage gets the full canvas width (the
          canvas grows taller instead of shrinking the stage). */
       var wide = cssW >= 560;
       var CH = wide ? H : Math.round(H + 56 * SCm);
       if (cv.width !== Math.round(W * kk) || cv.height !== Math.round(CH * kk)) { cv.width = Math.round(W * kk); cv.height = Math.round(CH * kk); }
       ctx.setTransform(kk, 0, 0, kk, 0, 0);
       ctx.clearRect(0, 0, W, CH);
       ctx.fillStyle = tok('--fig-bg', '#F8FAFC');
       ctx.fillRect(0, 0, W, CH);
       var st = STAGES[stage - 1];
       if (!psThumbs) buildPsThumbs();
       var pad = 10, gap = 6;
       var tw = (W - 2 * pad - 5 * gap) / 6, th = tw * H / W, ty = 6;
       var titleY;
       FSU = SCm;
       if (wide) {
         for (var k = 0; k < 6; k++) {
           var tx = pad + k * (tw + gap);
           ctx.globalAlpha = (k === stage - 1) ? 1 : 0.65;
           ctx.drawImage(psThumbs[k], tx, ty, tw, th);
           ctx.globalAlpha = 1;
           ctx.strokeStyle = (k === stage - 1) ? tok('--fig-ink', '#1E293B') : tok('--fig-border', '#CBD5E1');
           ctx.lineWidth = (k === stage - 1) ? 2.5 : 1;
           ctx.strokeRect(tx + 0.5, ty + 0.5, tw - 1, th - 1);
           label(PS_NAMES[k], tx + tw / 2, ty + th + 14, 12,
             (k === stage - 1) ? tok('--fig-ink', '#1E293B') : tok('--fig-muted', '#64748B'), k === stage - 1);
         }
         titleY = ty + th + 34;
       } else {
         titleY = Math.round(18 * SCm);
       }
       label(wide ? st.title + ' (stage ' + stage + ' of 6)' : st.title, 320, titleY, 15, tok('--fig-ink', '#1E293B'), true);
       /* key for the one red box */
       var keyY = CH - Math.round(10 * SCm);
       ctx.font = Math.round(12 * SCm) + 'px sans-serif';
       var keyTxt = 'this stage\u2019s result';
       var kw = ctx.measureText(keyTxt).width, sq = Math.round(11 * SCm), kx0 = (W - kw - sq - 6 * SCm) / 2;
       ctx.strokeStyle = tok('--fig-rose', '#BE123C'); ctx.lineWidth = 2;
       ctx.strokeRect(kx0, keyY - sq + 1, sq, sq);
       ctx.fillStyle = tok('--fig-muted', '#64748B'); ctx.textAlign = 'left';
       ctx.fillText(keyTxt, kx0 + sq + 6 * SCm, keyY);
       /* active stage below the title, framed in neutral grey */
       var ay = titleY + Math.round(10 * SCm), ah = keyY - Math.round(16 * SCm) - ay;
       var sc = Math.min(1, ah / H), dw = W * sc, dx = (W - dw) / 2;
       ctx.save();
       ctx.translate(dx, ay);
       ctx.scale(sc, sc);
       FSU = SCm / sc;
       st.draw();
       ctx.restore();
       FSU = SCm;
       ctx.strokeStyle = tok('--fig-border', '#CBD5E1'); ctx.lineWidth = 1.5;
       ctx.strokeRect(dx + 1, ay + 1, dw - 2, H * sc - 2);
       narr.innerHTML = st.narr; if (window.siteMath) siteMath.typeset(narr);
       backBtn.disabled = (stage === 1);
       nextBtn.disabled = (stage === 6);
       dots.forEach(function (d) {
         var on = parseInt(d.getAttribute('data-s'), 10) === stage;
         d.classList.toggle('active', on);
         d.setAttribute('aria-pressed', on ? 'true' : 'false');
         if (on) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current');
       });
       syncPsEq();
     }
     function stop(announce) {
       var was = !!timer;
       if (timer) { clearTimeout(timer); timer = null; }
       playBtn.textContent = 'Play'; playBtn.setAttribute('aria-label', 'Play the PCA pipeline');
       narr.setAttribute('aria-live', 'polite');
       if (was && announce) { var t = narr.textContent; narr.textContent = ''; narr.textContent = t; }
     }
     function go(n) {
       stop();
       stage = Math.min(6, Math.max(1, n));
       render();
     }
     function tick() {
       if (stage < 6) {
         stage++;
         render();
         timer = setTimeout(tick, STEP_MS);
       } else {
         stop(true);
       }
     }
     backBtn.addEventListener('click', function () { go(stage - 1); });
     nextBtn.addEventListener('click', function () { go(stage + 1); });
     playBtn.addEventListener('click', function () {
       if (timer) { stop(true); return; }
       if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { go(6); return; }
       narr.setAttribute('aria-live', 'off');
       if (stage >= 6) { stage = 1; render(); }
       playBtn.textContent = 'Stop'; playBtn.setAttribute('aria-label', 'Stop the PCA pipeline');
       timer = setTimeout(tick, STEP_MS);
     });
     resetBtn.addEventListener('click', function () { go(1); });
     dots.forEach(function (d) {
       d.addEventListener('click', function () { go(parseInt(d.getAttribute('data-s'), 10) || 1); });
     });
     var pcaStepDemoEl = document.getElementById('pcaStepDemo');
     if (pcaStepDemoEl) pcaStepDemoEl.wtStep = function (ordinal) {
       go(Math.max(1, Math.min(6, Math.round(ordinal) + 1)));
     };
     if (window.MutationObserver) new MutationObserver(function () { render(); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
     document.addEventListener('sitemath:ready', syncPsEq);
  render();
   })();
   