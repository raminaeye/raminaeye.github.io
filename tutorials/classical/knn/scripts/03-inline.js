
   (function () {
     var canvas = document.getElementById('kCanvas');
     var slider = document.getElementById('kSlider');

     var playBtn = document.getElementById('kPlay');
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
     var resetBtn = document.getElementById('kReset');
     var stats = document.getElementById('kStats');
     if (!canvas || !canvas.getContext) return;
     var ctx = canvas.getContext('2d');
     var W = canvas.width, H = canvas.height;
     /* Dark-native adaptive colors: read the shared --fig tokens at draw
        time so the canvas matches the page theme in both modes. */
     var BLUE = 'var(--fig-blue)', ORANGE = 'var(--fig-amber)', INK = 'var(--fig-blue)';
     var BG = 'var(--fig-blue-fill)', PANEL = 'var(--fig-panel)', GRID = 'var(--fig-blue-fill)', MUTED = 'var(--fig-muted)', BORDER = 'var(--fig-blue-fill)';
     function themeColors() {
       var cs = getComputedStyle(document.documentElement);
       function tok(name, fallback) {
         var v = cs.getPropertyValue(name).trim();
         return v || fallback;
       }
       BLUE = tok('--fig-blue', BLUE); ORANGE = tok('--fig-amber', ORANGE);
       INK = tok('--fig-ink', INK); BG = tok('--fig-bg', BG);
       PANEL = tok('--fig-panel', PANEL); GRID = tok('--fig-grid', GRID);
       MUTED = tok('--fig-muted', MUTED); BORDER = tok('--fig-border', BORDER);
     }
     function rgbOf(hex) {
       var m = String(hex).match(/^#([0-9a-f]{6})$/i);
       if (!m) return [0, 0, 0];
       var n = parseInt(m[1], 16);
       return [n >> 16, (n >> 8) & 255, n & 255];
     }
     function inkAlpha(a) {
       var c = rgbOf(INK);
       return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')';
     }
     /* Region wash: the accent blended into the ground, so the boundary
        regions stay soft in light mode and visible in dark mode. */
     function wash(accent) {
       var a = rgbOf(accent), b = rgbOf(BG), t = 0.30;
       return [0, 1, 2].map(function (i) { return Math.round(b[i] + (a[i] - b[i]) * t); });
     }

     /* Seeded PRNG (mulberry32): the same four blobs on every load. */
     function mulberry32(a) {
       return function () {
         a |= 0; a = (a + 0x6D2B79F5) | 0;
         var t = Math.imul(a ^ (a >>> 15), 1 | a);
         t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
         return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
       };
     }
     var rand = mulberry32(2);
     function gauss() {
       var u = 0, v = 0;
       while (u === 0) u = rand();
       while (v === 0) v = rand();
       return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
     }

     /* 400 points, 2 clusters per class: the same family as a
        make_classification draw, fewer points so the boundary grid
        boundary grid re-contours live. Tighter blobs (sigma 0.9) so the
        classes read clearly and the query sits in genuinely contested ground. */
     var X = [], Y = [];
     (function () {
       var defs = [[-2, -2, 0], [2, 2, 0], [-2, 2, 1], [2, -2, 1]], c, i;
       for (c = 0; c < 4; c++) {
         for (i = 0; i < 100; i++) {
           X.push([defs[c][0] + gauss() * 0.9, defs[c][1] + gauss() * 0.9]);
           Y.push(defs[c][2]);
         }
       }
       /* label noise, like make_classification's flip_y: 11 of the 400
          labels (about 3%, seeded) are flipped, so small k has noisy
          points to wrap islands around */
       for (i = 0; i < X.length; i++) if (rand() < 0.03) Y[i] = 1 - Y[i];
     })();
     var N = X.length;

     var G = 100, XMIN = -4.2, XMAX = 4.2, YMIN = -4.2, YMAX = 4.2;
     var labels = new Uint8Array(G * G);
     var curK = 17;
     var computed = true;   /* the boundary is drawn from load, at the default k */

     /* Majority vote on a 50x50 grid. k-smallest linear scan per cell. */
     function computeBoundary(k) {
       var gx, gy, j, q, q2, cx, cy, dx, dy, d2, p, c0;
       var best = new Float64Array(k), bi = new Int32Array(k);
       for (gy = 0; gy < G; gy++) {
         cy = YMIN + (gy + 0.5) / G * (YMAX - YMIN);
         for (gx = 0; gx < G; gx++) {
           cx = XMIN + (gx + 0.5) / G * (XMAX - XMIN);
           for (q = 0; q < k; q++) { best[q] = Infinity; bi[q] = -1; }
           for (j = 0; j < N; j++) {
             dx = X[j][0] - cx; dy = X[j][1] - cy; d2 = dx * dx + dy * dy;
             if (d2 < best[k - 1]) {
               p = k - 1;
               while (p > 0 && d2 < best[p - 1]) { best[p] = best[p - 1]; bi[p] = bi[p - 1]; p--; }
               best[p] = d2; bi[p] = j;
             }
           }
           c0 = 0;
           for (q2 = 0; q2 < k; q2++) if (Y[bi[q2]] === 0) c0++;
           labels[gy * G + gx] = (c0 * 2 >= k) ? 0 : 1;
         }
       }
     }

     var off = document.createElement('canvas');
     off.width = G; off.height = G;
     var octx = off.getContext('2d');
     var img = octx.createImageData(G, G);
     function renderBoundary() {
       var d = img.data, i, lab, wb = wash(BLUE), wo = wash(ORANGE), w;
       for (i = 0; i < G * G; i++) {
         lab = labels[i];
         w = lab === 0 ? wb : wo;
         d[4 * i] = w[0];
         d[4 * i + 1] = w[1];
         d[4 * i + 2] = w[2];
         d[4 * i + 3] = 255;
       }
       octx.putImageData(img, 0, 0);
     }

     /* The query diamond. Default sits at the edge of the (-2,-2) blue
        cluster, next to a few noisy orange points: k = 1 and 3 vote orange
        (the island), k = 5 and up vote blue (checked for every k from 1 to 25). */
     var QX0 = -1.65, QY0 = -0.8;
     var qx = QX0, qy = QY0;

     function queryNeighbors(k) {
       var arr = [], j, dx, dy;
       for (j = 0; j < N; j++) {
         dx = X[j][0] - qx; dy = X[j][1] - qy;
         arr.push([dx * dx + dy * dy, j]);
       }
       arr.sort(function (a, b) { return a[0] - b[0]; });
       return arr.slice(0, k);
     }

     var SC = 1, FS = 12, padL = 52, padR = 14, padT = 12, padB = 40;
     function measure() {
       var cssW = canvas.clientWidth || W;
       SC = W / cssW;
       /* phones get a taller, squarer plot so the k = 1 islands have room */
       var wantH = cssW < 480 ? 560 : 388;
       if (canvas.height !== wantH) { canvas.height = wantH; H = wantH; }
       FS = Math.ceil(12 * SC);
       padL = Math.ceil(52 * SC); padR = Math.round(14 * SC);
       padT = Math.round(12 * SC);
       padB = Math.round(40 * SC);
     }
     function xPix(x) { return padL + (x - XMIN) / (XMAX - XMIN) * (W - padL - padR); }
     function yPix(y) { return H - padB - (y - YMIN) / (YMAX - YMIN) * (H - padT - padB); }



     function draw() {
       measure();
       themeColors();
       ctx.clearRect(0, 0, W, H);
       ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H);
       ctx.strokeStyle = BORDER; ctx.lineWidth = Math.max(1, Math.round(SC));
       ctx.strokeRect(0.5, 0.5, W - 1, H - 1);
       var pw = W - padL - padR, ph = H - padT - padB, t, x, y;
       /* grid and ticks */
       ctx.font = FS + 'px sans-serif';
       ctx.strokeStyle = GRID; ctx.lineWidth = Math.max(1, Math.round(SC));
       ctx.fillStyle = MUTED; ctx.textAlign = 'center';
       for (t = -4; t <= 4; t += 2) {
         x = xPix(t);
         ctx.beginPath(); ctx.moveTo(x, padT); ctx.lineTo(x, H - padB); ctx.stroke();
         ctx.fillText(String(t).replace('-', '\u2212'), x, H - padB + Math.round(18 * SC));
       }
       ctx.textAlign = 'right';
       for (t = -4; t <= 4; t += 2) {
         y = yPix(t);
         ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(W - padR, y); ctx.stroke();
         ctx.fillText(String(t).replace('-', '\u2212'), padL - Math.round(8 * SC), y + Math.round(4 * SC));
       }
       /* boundary wash, flipped so grid row 0 (YMIN) lands at the bottom.
          Drawn from load at the default k, and re-contoured on every change. */
       if (computed) {
         renderBoundary();
         ctx.save();
         ctx.translate(padL, padT + ph); ctx.scale(1, -1);
         ctx.imageSmoothingEnabled = true;
         ctx.drawImage(off, 0, 0, pw, ph);
         ctx.restore();
       }
       /* points: bigger dots with a crisp white outline so they read even
          where the blob centers get dense. Clipped to the plot rect so no
          point bleeds over the y-axis tick labels. */
       ctx.save();
       ctx.beginPath(); ctx.rect(padL, padT, pw, ph); ctx.clip();
       /* dot size in css px: small on phones so k = 1 islands stay visible */
      var phone = (canvas.clientWidth || W) < 480;
      var j, px, py, r = Math.max(2, Math.round((phone ? 2.6 : 4.5) * SC));
       for (j = 0; j < N; j++) {
         px = xPix(X[j][0]); py = yPix(X[j][1]);
         ctx.fillStyle = Y[j] === 0 ? BLUE : ORANGE;
         ctx.beginPath(); ctx.arc(px, py, r, 0, 2 * Math.PI); ctx.fill();
         ctx.strokeStyle = BG;
         ctx.lineWidth = Math.max(1, Math.round(1.2 * SC));
         ctx.stroke();
       }
       /* query overlay: faint lines to the k nearest, each neighbor drawn big
          with a dark outline so every voter is countable, diamond on top.
          The neighbor highlighting only exists after the first computation;
          the diamond itself is always drawn: it is the click affordance. */
       var qpx = xPix(qx), qpy = yPix(qy);
       if (computed) {
         var nb = queryNeighbors(curK), n;
         ctx.strokeStyle = inkAlpha(0.38); ctx.lineWidth = Math.max(1, Math.round(1.5 * SC));
         for (n = 0; n < nb.length; n++) {
           j = nb[n][1];
           ctx.beginPath();
           ctx.moveTo(qpx, qpy);
           ctx.lineTo(xPix(X[j][0]), yPix(X[j][1]));
           ctx.stroke();
         }
         var nr = Math.max(4, Math.round((phone ? 4.5 : 6.5) * SC));
         for (n = 0; n < nb.length; n++) {
           j = nb[n][1];
           ctx.fillStyle = Y[j] === 0 ? BLUE : ORANGE;
           ctx.beginPath();
           ctx.arc(xPix(X[j][0]), yPix(X[j][1]), nr, 0, 2 * Math.PI);
           ctx.fill();
           ctx.strokeStyle = INK;
           ctx.lineWidth = Math.max(2, Math.round(2.5 * SC));
           ctx.stroke();
         }
       }
       var ds = Math.round((phone ? 9 : 12) * SC);
       /* the diamond wears its verdict: filled with the winning class color */
       var qFill = PANEL;
       if (computed) {
         var qc0 = 0;
         for (n = 0; n < nb.length; n++) if (Y[nb[n][1]] === 0) qc0++;
         qFill = (qc0 * 2 >= nb.length) ? BLUE : ORANGE;
       }
       ctx.fillStyle = qFill; ctx.strokeStyle = INK;
       ctx.lineWidth = Math.max(2, Math.round(2.5 * SC));
       ctx.beginPath();
       ctx.moveTo(qpx, qpy - ds); ctx.lineTo(qpx + ds, qpy);
       ctx.lineTo(qpx, qpy + ds); ctx.lineTo(qpx - ds, qpy);
       ctx.closePath();
       /* white halo first so the diamond reads on top of its voters */
       ctx.save(); ctx.strokeStyle = BG; ctx.lineWidth = Math.max(5, Math.round(6 * SC)); ctx.stroke(); ctx.restore();
       ctx.fill(); ctx.stroke();
       /* movable cue: four small arrowheads around the diamond, and its name */
       var ga = ds + Math.round(7 * SC), gh = Math.round(5 * SC);
       ctx.fillStyle = INK;
       [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(function (d) {
         var tx = qpx + d[0] * ga, ty = qpy + d[1] * ga;
         ctx.beginPath();
         ctx.moveTo(tx + d[0] * gh, ty + d[1] * gh);
         ctx.lineTo(tx - d[1] * gh - d[0] * 0, ty + d[0] * gh);
         ctx.lineTo(tx + d[1] * gh, ty - d[0] * gh);
         ctx.closePath(); ctx.fill();
       });
       ctx.font = '400 ' + Math.round(13 * SC) + 'px sans-serif';
       var qlab = '', qw = ctx.measureText(qlab).width;
       var lx = Math.max(padL + Math.round(4 * SC), Math.min(W - padR - Math.round(4 * SC) - qw, qpx - qw / 2));
       var ly = qpy - ga - gh - Math.round(6 * SC);
       if (ly - Math.round(13 * SC) < padT) ly = qpy + ga + gh + Math.round(18 * SC);
       ctx.textAlign = 'left';
       ctx.lineWidth = Math.round(4 * SC); ctx.strokeStyle = BG;
       ctx.lineJoin = 'round';
       ctx.strokeText(qlab, lx, ly);
       ctx.fillStyle = INK;
       ctx.fillText(qlab, lx, ly);
       ctx.font = FS + 'px sans-serif';
       ctx.restore(); /* end plot-area clip */
       ctx.fillStyle = MUTED; ctx.textAlign = 'center';
       ctx.fillText('feature 1', (padL + W - padR) / 2, H - Math.round(6 * SC));
       ctx.save();
       ctx.translate(Math.round(13 * SC), padT + ph / 2); ctx.rotate(-Math.PI / 2);
       ctx.fillText('feature 2', 0, 0);
       ctx.restore();
     }

     function updateStats() {
       if (!computed) { computed = true; computeBoundary(curK); }
       var nb = queryNeighbors(curK), n, c0 = 0;
       for (n = 0; n < nb.length; n++) if (Y[nb[n][1]] === 0) c0++;
       var c1 = curK - c0;
       var winner = c0 >= c1 ? 'blue' : 'orange';
       stats.innerHTML = curK + (curK === 1 ? ' voter, ' : ' voters, ') + c0 + ' blue and ' + c1 + ' orange, so the query votes <strong>' + winner + '</strong>';
       var kv = document.getElementById('kVal');
       if (kv) kv.textContent = curK + (curK === 1 ? ' voter' : ' voters');
       slider.setAttribute('aria-valuetext', curK + (curK === 1 ? ' neighbor who votes, ' : ' neighbors who vote, ') + c0 + ' blue and ' + c1 + ' orange, ' + winner + ' wins');
       canvas.setAttribute('aria-label', 'Boundary plot for synthetic points in four clusters. The query diamond votes with ' + curK + (curK === 1 ? ' voter, ' : ' voters, ') + c0 + ' blue and ' + c1 + ' orange, so ' + winner + ' wins. Drag the diamond, click a spot, or focus here and use the arrow keys to move the query.');
       reserveKStats();
     }

     /* Scroll-stability (2026-10-09): the vote readout ("the query's 25
        nearest vote orange") wraps 1->2 lines at 390px while the rest
        text fits on one line, moving the page at the first Play tick. Reserve
        the tallest variant's height. Follows the r3scroll reserve pattern. */
     var reserveW = 0;
     function reserveKStats() {
       var w = stats.clientWidth || 0;
       if (w && w === reserveW && stats.style.minHeight) return;
       reserveW = w;
       var prev = stats.innerHTML, max = 0, i;
       var samples = [
         '25 voters, 22 blue and 3 orange, so the query votes <strong>orange</strong>'
       ];
       for (i = 0; i < samples.length; i++) {
         stats.innerHTML = samples[i];
         max = Math.max(max, stats.getBoundingClientRect().height);
       }
       stats.innerHTML = prev;
       stats.style.minHeight = Math.ceil(max) + 'px';
     }

     function refresh() { draw(); updateStats(); }

     /* Play: sweep 6 values of k at 2000 ms each (about 12 s) so each
        verdict line holds long enough to read. */
     var PLAY_KS = [1, 3, 5, 9, 17, 25];   /* odd k: no tied votes with two classes */
     var playTimer = null, playK = 1, playIdx = 0, playing = false;
     var PLAY_TICK = 2000;
     function playStop(announceSettled) {
       var wasPlaying = playing;
       if (playTimer) { clearTimeout(playTimer); playTimer = null; }
       playing = false;
       stats.setAttribute('aria-live', 'polite');
       playBtn.textContent = 'Play';
       if (announceSettled && wasPlaying) {
         var settled = stats.innerHTML;
         stats.innerHTML = '';
         setTimeout(function () { if (!playing) stats.innerHTML = settled; }, 60);
       }
     }
     function playTick() {
       if (playIdx >= PLAY_KS.length) { playStop(true); return; }
       playK = PLAY_KS[playIdx++];
       curK = playK;
       slider.value = String(playK);
       computed = true;
       computeBoundary(playK);
       refresh();
       playTimer = setTimeout(playTick, PLAY_TICK);
     }

     /* Manual drags: 120ms debounce so 50+ rapid changes stay smooth. */
     var debTimer = null;
     slider.addEventListener('input', function () {
       playStop(); playK = 1;
       var v = parseInt(slider.value, 10);
      var kv0 = document.getElementById('kVal');
      if (kv0 && isFinite(v)) kv0.textContent = v + (v === 1 ? ' voter' : ' voters');
      if (isFinite(v)) slider.setAttribute('aria-valuetext', v + ' neighbors who vote');
       if (!isFinite(v)) v = 17;
       v = Math.min(25, Math.max(1, v));

       if (debTimer) clearTimeout(debTimer);
       debTimer = setTimeout(function () {
         curK = v;
         computed = true;
         computeBoundary(v);
         refresh();
       }, 120);
     });

     function moveQueryTo(ev) {
       var r = canvas.getBoundingClientRect();
       if (r.width < 1) return;
       var px = (ev.clientX - r.left) * (W / r.width);
       var py = (ev.clientY - r.top) * (H / r.height);
       qx = XMIN + (px - padL) / (W - padL - padR) * (XMAX - XMIN);
       qy = YMIN + (H - padB - py) / (H - padT - padB) * (YMAX - YMIN);
       qx = Math.min(XMAX - 0.75, Math.max(XMIN + 0.75, qx));
       qy = Math.min(YMAX - 0.75, Math.max(YMIN + 0.75, qy));
       if (!computed) { computed = true; computeBoundary(curK); }
       refresh();
     }
     var dragging = false;
     canvas.addEventListener('pointerdown', function (ev) {
       playStop(); dragging = true;
       if (canvas.setPointerCapture) { try { canvas.setPointerCapture(ev.pointerId); } catch (e) {} }
       moveQueryTo(ev);
     });
     canvas.addEventListener('pointermove', function (ev) { if (dragging) moveQueryTo(ev); });
     canvas.addEventListener('pointerup', function () { dragging = false; });
     canvas.addEventListener('pointercancel', function () { dragging = false; });
     canvas.addEventListener('keydown', function (ev) {
       var step = ev.shiftKey ? 0.5 : 0.1, used = true;
       if (ev.key === 'ArrowLeft') qx -= step;
       else if (ev.key === 'ArrowRight') qx += step;
       else if (ev.key === 'ArrowUp') qy += step;
       else if (ev.key === 'ArrowDown') qy -= step;
       else used = false;
       if (!used) return;
       ev.preventDefault(); playStop();
       qx = Math.min(XMAX - 0.75, Math.max(XMIN + 0.75, qx));
       qy = Math.min(YMAX - 0.75, Math.max(YMIN + 0.75, qy));
       refresh();
     });

     playBtn.addEventListener('click', function () {
       if (playTimer) { playStop(true); return; }
       var demo = document.getElementById('kDemo');
       if (demo) playScrollEnsure(demo);
       playK = 1; playIdx = 0;
       playing = true;
       stats.setAttribute('aria-live', 'off');
       playBtn.textContent = 'Stop';
       playTick();
     });

     if (resetBtn) resetBtn.addEventListener('click', function () {
       playStop(); playK = 1;
       computed = true;
       computeBoundary(17);
       curK = 17;
       slider.value = '17';
       qx = QX0; qy = QY0;
       refresh();
     });

     var kDemoEl = document.getElementById('kDemo');
     if (kDemoEl) kDemoEl.wtStep = function (ordinal) {
       var o = Math.max(0, Math.min(PLAY_KS.length - 1, Math.round(ordinal) || 0));
       playStop(); playK = PLAY_KS[o]; playIdx = o;
       curK = PLAY_KS[o];
       slider.value = String(curK);
       qx = QX0; qy = QY0;
       computed = true;
       computeBoundary(curK);
       refresh();
     };

     /* Init at the resting voter count, the smooth-boundary value. */
     computeBoundary(17);
     refresh();
     new MutationObserver(function () { draw(); }).observe(document.documentElement,
       { attributes: true, attributeFilter: ['data-theme'] });
   })();
   
