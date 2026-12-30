
   (function() {
     var N = 16, canvas = document.getElementById('pruneCanvas');
     var ctx = canvas.getContext('2d');
     var dpr = window.devicePixelRatio || 1;
     var SIZE = 512;
     canvas.width = SIZE * dpr; canvas.height = SIZE * dpr;
     canvas.style.width = '100%'; canvas.style.maxWidth = SIZE + 'px'; canvas.style.height = 'auto';
     ctx.scale(dpr, dpr);
     var accCanvas = document.getElementById('accCanvas');
     var actx = accCanvas.getContext('2d');
     var AW = 512, AH = 240;
     accCanvas.width = AW * dpr; accCanvas.height = AH * dpr;
     accCanvas.style.width = '100%'; accCanvas.style.maxWidth = AW + 'px'; accCanvas.style.height = 'auto';
     actx.scale(dpr, dpr);
     var seed = 7;
     function rand() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
     var W = [];
     for (var i = 0; i < N * N; i++) W.push(rand());
     var mode = 'unstructured';
     var slider = document.getElementById('sparsity');
     var stats = document.getElementById('demoStats');
     var bU = document.getElementById('btnUnstructured');
     var bS = document.getElementById('btnStructured');
     var playBtn = document.getElementById('prunePlay');
     var valOut = document.getElementById('sparsityVal');
     var live = document.getElementById('pruneLive');
     var MEASURED = {0: '92.58', 50: '66.25'};
     function computePruned(sparsity) {
       var pruned = new Array(N * N).fill(false);
       var rowsKilled = [];
       if (mode === 'unstructured') {
         var idx = W.map(function(w, i) { return i; });
         idx.sort(function(a, b) { return W[a] - W[b]; });
         var k = Math.floor(sparsity * N * N);
         for (var q = 0; q < k; q++) pruned[idx[q]] = true;
       } else {
         var rowNorm = [];
         for (var r = 0; r < N; r++) {
           var s = 0;
           for (var c = 0; c < N; c++) s += W[r * N + c];
           rowNorm.push({r: r, s: s});
         }
         rowNorm.sort(function(a, b) { return a.s - b.s; });
         var rowsToKill = Math.round(sparsity * N);
         for (var q2 = 0; q2 < rowsToKill; q2++) {
           rowsKilled.push(rowNorm[q2].r);
           for (var c2 = 0; c2 < N; c2++) pruned[rowNorm[q2].r * N + c2] = true;
         }
       }
       return { pruned: pruned, rowsKilled: rowsKilled };
     }
     function weightFill(v) {
       return 'rgb(52, ' + Math.floor(120 + v * 60) + ', ' + Math.floor(120 + v * 135) + ')';
     }
     function drawPrunedCell(x, y, cell) {
       ctx.fillStyle = '#eef1f4';
       ctx.fillRect(x + 1, y + 1, cell - 2, cell - 2);
       ctx.strokeStyle = '#616a6b';
       ctx.lineWidth = 1;
       ctx.beginPath();
       ctx.moveTo(x + 4, y + 4); ctx.lineTo(x + cell - 4, y + cell - 4);
       ctx.moveTo(x + cell - 4, y + 4); ctx.lineTo(x + 4, y + cell - 4);
       ctx.stroke();
     }
     /* Only the two measured settings get dots. No curve is drawn, so no
        setting reads an invented accuracy. */
     function drawMeasured(cur) {
       var w = AW, h = AH;
       actx.clearRect(0, 0, w, h);
       var cw = accCanvas.clientWidth || w;
       var FS = Math.round(12 * w / cw);
       actx.font = FS + 'px sans-serif';
       var padL = Math.ceil(actx.measureText('100%').width) + 12;
       var padT = FS + 4, padB = 14 + 2 * FS, padR = Math.round(10 + FS * 1.1);
       function X(s) { return padL + (s / 95) * (w - padL - padR); }
       function Y(a) { return padT + (1 - a / 100) * (h - padT - padB); }
       actx.textBaseline = 'middle';
       [0, 25, 50, 75, 100].forEach(function(a) {
         actx.strokeStyle = '#e3e8ec'; actx.lineWidth = 1;
         actx.beginPath(); actx.moveTo(padL, Y(a)); actx.lineTo(w - padR, Y(a)); actx.stroke();
         actx.fillStyle = '#515a5a'; actx.textAlign = 'right';
         actx.fillText(a + '%', padL - 6, Y(a));
       });
       actx.strokeStyle = '#616a6b';
       actx.beginPath(); actx.moveTo(padL, padT); actx.lineTo(padL, h - padB); actx.lineTo(w - padR, h - padB); actx.stroke();
       actx.fillStyle = '#515a5a'; actx.textAlign = 'center'; actx.textBaseline = 'top';
       [0, 25, 50, 75, 95].forEach(function(s) { actx.fillText(s + '%', X(s), h - padB + 6); });
       actx.fillStyle = '#2c3e50';
       actx.fillText('sparsity', (padL + w - padR) / 2, h - padB + 8 + FS);
       actx.save();
       actx.setLineDash([5, 4]); actx.strokeStyle = '#616a6b'; actx.lineWidth = 1.5;
       actx.beginPath(); actx.moveTo(X(cur), padT); actx.lineTo(X(cur), h - padB); actx.stroke();
       actx.restore();
       [[0, 92.58, '92.58%'], [50, 66.25, '66.25%']].forEach(function(pt) {
         actx.beginPath(); actx.arc(X(pt[0]), Y(pt[1]), 6, 0, 2 * Math.PI);
         actx.fillStyle = (mode === 'unstructured') ? '#1f618d' : '#616a6b'; actx.fill();
         actx.fillStyle = '#2c3e50'; actx.textAlign = 'left'; actx.textBaseline = 'bottom';
         actx.fillText(pt[2], X(pt[0]) + 10, Y(pt[1]) - 8);
       });
     }
     var fpKey = document.getElementById('footprintKey');
     function readoutText(effPct) {
       var setting = Number(slider.value);
       if (mode === 'structured') {
         return 'Structured, setting ' + setting + ' percent, ' + effPct.toFixed(2) +
           ' percent cut in whole rows. Accuracy was not\u00a0measured.';
       }
       if (MEASURED[setting]) {
         return 'Unstructured, ' + setting + ' percent sparsity. Measured test accuracy ' +
           MEASURED[setting] + ' percent.';
       }
       return 'Unstructured, ' + setting + ' percent sparsity. Accuracy was at this setting.';
     }
     function draw() {
       if (fpKey) fpKey.style.display = (mode === 'structured') ? '' : 'none';
       var pkKey = document.getElementById('prunedKey');
       if (pkKey) pkKey.style.display = (mode === 'structured') ? 'none' : '';
       var setting = Number(slider.value);
       valOut.textContent = setting + '%';
       slider.setAttribute('aria-valuetext', setting + ' percent sparsity');
       var sparsity = setting / 100;
       var cell = SIZE / N;
       ctx.clearRect(0, 0, SIZE, SIZE);
       var info = computePruned(sparsity);
       var pruned = info.pruned;
       var prunedCount = 0;
       for (var i2 = 0; i2 < N * N; i2++) if (pruned[i2]) prunedCount++;
       if (mode === 'unstructured') {
         for (var j = 0; j < N * N; j++) {
           var r2 = Math.floor(j / N), c3 = j % N;
           var x = c3 * cell, y = r2 * cell;
           if (pruned[j]) drawPrunedCell(x, y, cell);
           else { ctx.fillStyle = weightFill(W[j]); ctx.fillRect(x + 1, y + 1, cell - 2, cell - 2); }
         }
         ctx.strokeStyle = '#616a6b'; ctx.lineWidth = 1;
         ctx.strokeRect(0.5, 0.5, SIZE - 1, SIZE - 1);
       } else {
         ctx.save();
         ctx.setLineDash([9, 7]);
         ctx.strokeStyle = '#616a6b'; ctx.lineWidth = 1.5;
         ctx.strokeRect(1, 1, SIZE - 2, SIZE - 2);
         ctx.restore();
         var killed = {};
         info.rowsKilled.forEach(function(r) { killed[r] = true; });
         var kept = [];
         for (var r = 0; r < N; r++) if (!killed[r]) kept.push(r);
         var y0 = (SIZE - kept.length * cell) / 2;
         for (var j2 = 0; j2 < kept.length; j2++) {
           for (var c = 0; c < N; c++) {
             var idx = kept[j2] * N + c;
             ctx.fillStyle = weightFill(W[idx]);
             ctx.fillRect(c * cell + 1, y0 + j2 * cell + 1, cell - 2, cell - 2);
           }
         }
         ctx.strokeStyle = '#616a6b'; ctx.lineWidth = 1;
         ctx.strokeRect(0.5, y0 + 0.5, SIZE - 1, kept.length * cell - 1);
       }
       var effPct = 100 * prunedCount / (N * N);
       stats.textContent = readoutText(effPct);
       canvas.setAttribute('aria-label', 'Invented 16 by 16 weight grid, ' + mode + ', setting ' +
         setting + ' percent, ' + effPct.toFixed(2) + ' percent of cells cut');
       drawMeasured(setting);
     }
     function announce() { live.textContent = readoutText(100 * computePruned(Number(slider.value) / 100).pruned.filter(Boolean).length / (N * N)); }
     var playing = false, timer = null;
     function stopPlay() {
       if (timer) { clearTimeout(timer); timer = null; }
       playing = false; playBtn.textContent = 'Play'; playBtn.setAttribute('aria-pressed', 'false');
     }
     function schedule() {
       timer = setTimeout(function() {
         timer = null;
         if (!playing) return;
         if (Number(slider.value) >= 95) { stopPlay(); return; }
         slider.value = Number(slider.value) + 5;
         draw(); announce();
         if (playing) schedule();
       }, 3000);
     }
     playBtn.addEventListener('click', function() {
       if (playing) { stopPlay(); return; }
       if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
         slider.value = (Number(slider.value) >= 95) ? 0 : Number(slider.value) + 5;
         draw(); announce(); return;
       }
       if (Number(slider.value) >= 95) { slider.value = 0; draw(); announce(); }
       playing = true; playBtn.textContent = 'Pause'; playBtn.setAttribute('aria-pressed', 'true');
       schedule();
     });
     slider.addEventListener('input', function() { stopPlay(); draw(); });
     slider.addEventListener('change', announce);
     var resizeTimer = null;
     window.addEventListener('resize', function() {
       if (resizeTimer) clearTimeout(resizeTimer);
       resizeTimer = setTimeout(draw, 150);
     });
     function setMode(m) {
       mode = m;
       bU.classList.toggle('active', m === 'unstructured');
       bS.classList.toggle('active', m === 'structured');
       bU.setAttribute('aria-pressed', m === 'unstructured' ? 'true' : 'false');
       bS.setAttribute('aria-pressed', m === 'structured' ? 'true' : 'false');
       draw(); announce();
     }
     bU.addEventListener('click', function() { setMode('unstructured'); });
     bS.addEventListener('click', function() { setMode('structured'); });
     draw();
     var wtDemo = document.getElementById('fig-4');
     if (wtDemo && slider) wtDemo.wtStep = function (ordinal) {
       stopPlay();
       var lo = +slider.min || 0, hi = +slider.max || lo, stepN = +slider.step || 5;
       slider.value = String(Math.min(hi, lo + Math.max(0, ordinal | 0) * stepN));
       draw();
     };
   })();
   