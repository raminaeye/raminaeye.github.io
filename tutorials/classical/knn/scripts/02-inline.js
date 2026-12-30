
   /* Step-through: classifying one query in four beats. One panel, Prev/Next +
      numbered dots, no sliders. The tally text is rendered dynamically from the
      computed neighbor lists (never hardcoded). Verified: k=5 -> blue wins
      (4 vs 1), k=15 -> orange wins (6 vs 9). See /tmp/knn-coord/verify_stepthrough.js. */
   (function () {
     var canvas = document.getElementById('stCanvas');
     if (!canvas || !canvas.getContext) return;
     var ctx = canvas.getContext('2d');
     var W = canvas.width, H = canvas.height;
     /* Dark-native adaptive colors: read the shared --fig tokens at draw
        time so the canvas matches the page theme in both modes. */
     var BLUE = 'var(--fig-blue)', ORANGE = 'var(--fig-amber)', DARK = 'var(--fig-blue)';
     var BG = 'var(--fig-blue-fill)', PANEL = 'var(--fig-panel)', GRID = 'var(--fig-blue-fill)', MUTED = 'var(--fig-muted)', BORDER = 'var(--fig-blue-fill)';
     function themeColors() {
       var cs = getComputedStyle(document.documentElement);
       function tok(name, fallback) {
         var v = cs.getPropertyValue(name).trim();
         return v || fallback;
       }
       BLUE = tok('--fig-blue', BLUE); ORANGE = tok('--fig-amber', ORANGE);
       DARK = tok('--fig-ink', DARK); BG = tok('--fig-bg', BG);
       PANEL = tok('--fig-panel', PANEL); GRID = tok('--fig-grid', GRID);
       MUTED = tok('--fig-muted', MUTED); BORDER = tok('--fig-border', BORDER);
     }
     function inkAlpha(a) {
       var m = DARK.match(/^#([0-9a-f]{6})$/i);
       if (!m) return DARK;
       var n = parseInt(m[1], 16);
       return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
     }
     /* Frozen dataset: query at (0,0) sits in a blue pocket surrounded by orange. */
     /* fix wave 2: spread so the 5 voters sit 1.2 to 1.6 from the query, the
        next ring 2.0 to 2.55, the far clumps beyond 3.2 (same verdicts) */
     var bluePts = [
       [0.98, 0.69], [-0.75, 1.06], [-0.32, -1.21], [-1.3, -0.35],
       [-2.6, 1.9], [-3.1, 2.4], [-3.0, 1.4], [-3.5, 2.0],
       [2.6, -2.0], [3.1, -2.4], [2.9, -1.6]
     ];
     var orangePts = [
       [1.23, -1.03],
       [2.15, 0.0], [1.1, 1.91], [-0.17, 1.99], [-1.99, 1.15], [-1.61, -1.35],
       [0.39, -2.22], [2.51, -0.44], [-2.45, 0.0],
       [2.8, 2.0], [3.3, 2.4], [3.0, 1.6],
       [-2.8, -2.0], [-3.3, -2.4], [-2.9, -1.6]
     ];
     var qx = 0, qy = 0;
     var XMIN = -4, XMAX = 4, YMIN = -2.75, YMAX = 2.75;
     var padL = 14, padR = 14, padT = 12, padB = 28, SC = 1, U = 1, OX = 0, OY = 0;
     /* scale text, dots and pads with canvas.width / clientWidth so labels stay
        about 13 px on a phone; a top band holds the step's on-canvas label */
     function measure() {
       var cssW = canvas.clientWidth || W;
       SC = W / cssW;
       padL = Math.round(26 * SC); padR = Math.round(14 * SC);
       padT = Math.round(34 * SC); padB = Math.round(22 * SC);
       /* one scale on both axes, so equal distances look equal and the
          radius circle is a true circle */
       var pw = W - padL - padR, ph = H - padT - padB;
       U = Math.min(pw / (XMAX - XMIN), ph / (YMAX - YMIN));
       OX = padL + (pw - U * (XMAX - XMIN)) / 2; OY = padT + (ph - U * (YMAX - YMIN)) / 2;
     }
     function xPix(x) { return OX + (x - XMIN) * U; }
     function yPix(y) { return OY + (YMAX - y) * U; }

     function nearest(k) {
       var all = [], i, dx, dy;
       for (i = 0; i < bluePts.length; i++) {
         dx = bluePts[i][0] - qx; dy = bluePts[i][1] - qy;
         all.push({ x: bluePts[i][0], y: bluePts[i][1], c: 0, d: dx * dx + dy * dy });
       }
       for (i = 0; i < orangePts.length; i++) {
         dx = orangePts[i][0] - qx; dy = orangePts[i][1] - qy;
         all.push({ x: orangePts[i][0], y: orangePts[i][1], c: 1, d: dx * dx + dy * dy });
       }
       all.sort(function (a, b) { return a.d - b.d; });
       return all.slice(0, k);
     }
     function countBlue(nb) {
       var b = 0, i;
       for (i = 0; i < nb.length; i++) if (nb[i].c === 0) b++;
       return b;
     }
     function winner(b, k) { return (b * 2 >= k) ? 'blue' : 'orange'; }

     var titles = [
       'Step 1. Plot the query',
       'Step 2. Find the 5 nearest neighbors',
       'Step 3. Take the majority vote of 5',
       'Step 4. Widen to 15 voters'
     ];
     var descs = [
       'The query diamond sits at the origin among blue and orange points. Press Next or a numbered dot to step.',
       'Lines join the query to its 5 nearest points inside the dashed circle, 4 blue and 1 orange.',
       'Each of the 5 voters counts once, and the most common label among them wins.',
       'The data never moved. Widening the circle to 15 voters, 6 blue and 9 orange, changes who gets a say.'
     ];
     var canvasLabels = [
       'the query, a point never seen in training',
       'the 5 nearest points get a vote',
       'blue wins the vote 4 to 1, so the query turns blue',
       'with 15 voters orange wins 9 to 6'
     ];
     var beatK = [0, 5, 5, 15]; /* beat 0: no neighbors yet */
     var beat = 0;
     /* Shared walkthrough equation-card sync (verbatim, all pages). */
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
     /* Step map on the real cards above the demo, the multi-card shape
        pca uses. The old single demo card line 0 was the distance line,
        now knnEqDist line 0, and its line 1 was the vote line, now
        knnEqVote line 0. Term keys are the real data-k keys, and a named
        symbol highlights every occurrence of it on the line. Step 1
        highlights the query, step 2 the distance to the neighbors who
        vote, step 3 the vote itself, and step 4 the voter set when k
        changes. */
     var EQMAP = [
       { card: 'knnEqDist', lines: [0], terms: ['knnEqDist-near-every-feature-q-1', 'knnEqDist-near-every-feature-q-2'] },
       { card: 'knnEqDist', lines: [0], terms: ['knnEqDist-near-every-feature-d-1', 'knnEqDist-near-every-feature-x-1', 'knnEqDist-near-every-feature-x-2', 'knnEqDist-near-every-feature-q-1', 'knnEqDist-near-every-feature-q-2'] },
       { card: 'knnEqVote', lines: [0], terms: ['knnEqVote-most-common-label-yhat-1', 'knnEqVote-most-common-label-yi-1', 'knnEqVote-most-common-label-nk-1'] },
       { card: 'knnEqVote', lines: [0], terms: ['knnEqVote-most-common-label-nk-1'] }
     ];
     var ST_CARDS = ['knnEqDist', 'knnEqVote'];
     function syncStEq() {
       var m = EQMAP[beat];
       for (var i = 0; i < ST_CARDS.length; i++)
         if (ST_CARDS[i] !== m.card) syncEq(ST_CARDS[i], [-1], []);
       syncEq(m.card, m.lines, m.terms);
     }
     /* Canvas regions: the full scene draws every step; the step’s region
        stays at full opacity and the rest dims to 0.32. */
     function withAlpha(a, fn) {
       ctx.save(); ctx.globalAlpha = a; fn(); ctx.restore();
     }
     function dim(group, hi) { return hi.indexOf(group) >= 0 ? 1 : 0.62; }
     var HI = [
       ['query'],
       ['query', 'links', 'voters'],
       ['query', 'voters'],
       ['query', 'voters']
     ];

     var titleEl = document.getElementById('stBeatTitle');
     var descEl = document.getElementById('stBeatDesc');
     var tallyEl = document.getElementById('stTally');
     var prevBtn = document.getElementById('stPrev');
     var nextBtn = document.getElementById('stNext');
     var dots = Array.prototype.slice.call(document.querySelectorAll('#stDots .st-dot'));

     function drawPoint(x, y, r, fill, stroke, lw) {
       ctx.fillStyle = fill;
       ctx.beginPath(); ctx.arc(xPix(x), yPix(y), r, 0, 2 * Math.PI); ctx.fill();
       ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke();
     }

     function draw() {
       measure();
       themeColors();
       ctx.clearRect(0, 0, W, H);
       ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H);
       ctx.strokeStyle = BORDER; ctx.lineWidth = Math.max(1, Math.round(SC));
       ctx.strokeRect(0.5, 0.5, W - 1, H - 1);
       var t, x, y, i;
       /* faint grid */
       ctx.strokeStyle = GRID; ctx.lineWidth = 1;
       for (t = -12; t <= 12; t += 1) {
         x = xPix(t); if (x < padL || x > W - padR) continue;
         ctx.beginPath(); ctx.moveTo(x, padT); ctx.lineTo(x, H - padB); ctx.stroke();
       }
       for (t = -8; t <= 8; t += 1) {
         y = yPix(t); if (y < padT || y > H - padB) continue;
         ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(W - padR, y); ctx.stroke();
       }
       /* training points */
       var hi = HI[beat];
       withAlpha(dim('pts', hi), function () {
         for (i = 0; i < bluePts.length; i++) drawPoint(bluePts[i][0], bluePts[i][1], 5 * SC, BLUE, BG, 1.2 * SC);
         for (i = 0; i < orangePts.length; i++) drawPoint(orangePts[i][0], orangePts[i][1], 5 * SC, ORANGE, BG, 1.2 * SC);
       });
       var k = beatK[beat], nb = null;
       var qpx = xPix(qx), qpy = yPix(qy);
       if (k > 0) {
         nb = nearest(k);
         /* lines to the voters */
         /* links belong to step 2 (finding the neighbors) only */
         /* the dashed circle reaches the k-th nearest point: everyone inside votes */
         var rk = Math.sqrt(nb[nb.length - 1].d) * U + 8 * SC;
         ctx.save();
         ctx.beginPath(); ctx.rect(padL, padT, W - padL - padR, H - padT - padB); ctx.clip();
         ctx.setLineDash([6 * SC, 5 * SC]); ctx.strokeStyle = inkAlpha(0.6); ctx.lineWidth = 1.6 * SC;
         ctx.beginPath(); ctx.arc(qpx, qpy, rk, 0, 2 * Math.PI); ctx.stroke();
         ctx.restore();
         if (beat === 1) withAlpha(dim('links', hi), function () {
           ctx.strokeStyle = inkAlpha(0.7); ctx.lineWidth = 2 * SC;
           for (i = 0; i < nb.length; i++) {
             ctx.beginPath();
             ctx.moveTo(qpx, qpy);
             ctx.lineTo(xPix(nb[i].x), yPix(nb[i].y));
             ctx.stroke();
           }
         });
         /* voters enlarged with a dark outline */
         withAlpha(dim('voters', hi), function () {
           for (i = 0; i < nb.length; i++) {
             drawPoint(nb[i].x, nb[i].y, 7.5 * SC, nb[i].c === 0 ? BLUE : ORANGE, DARK, 2.5 * SC);
           }
         });
       }
       /* the query diamond */
       withAlpha(dim('query', hi), function () {
         var ds = 11 * SC;
         var fill = PANEL;
         if (beat === 2) fill = BLUE;
         if (beat === 3) fill = ORANGE;
         ctx.fillStyle = fill; ctx.strokeStyle = DARK; ctx.lineWidth = 2.5 * SC;
         ctx.beginPath();
         ctx.moveTo(qpx, qpy - ds); ctx.lineTo(qpx + ds, qpy);
         ctx.lineTo(qpx, qpy + ds); ctx.lineTo(qpx - ds, qpy);
         ctx.closePath(); ctx.fill(); ctx.stroke();
       });
       /* axes through the origin, so the query position can be checked */
       ctx.strokeStyle = inkAlpha(0.45); ctx.lineWidth = Math.max(1, Math.round(1.2 * SC));
       ctx.beginPath(); ctx.moveTo(padL, yPix(0)); ctx.lineTo(W - padR, yPix(0)); ctx.stroke();
       ctx.beginPath(); ctx.moveTo(xPix(0), padT); ctx.lineTo(xPix(0), H - padB); ctx.stroke();
       /* origin label sits upper left of the query with a white halo, drawn
          after points, voter circles and joining lines, so no step covers it */
       ctx.font = Math.round(12 * SC) + 'px sans-serif'; ctx.textAlign = 'right';
       ctx.strokeStyle = BG; ctx.lineWidth = Math.round(5 * SC); ctx.lineJoin = 'round';
       ctx.strokeText('origin (0, 0)', xPix(0) - Math.round(16 * SC), yPix(0) - Math.round(16 * SC));
       ctx.fillStyle = DARK;
       ctx.fillText('origin (0, 0)', xPix(0) - Math.round(16 * SC), yPix(0) - Math.round(16 * SC));
       ctx.fillStyle = MUTED; ctx.textAlign = 'center'; ctx.font = Math.round(12 * SC) + 'px sans-serif';
       ctx.fillText('feature 1', (padL + W - padR) / 2, H - Math.round(6 * SC));
       ctx.save();
       ctx.translate(Math.round(13 * SC), padT + (H - padT - padB) / 2); ctx.rotate(-Math.PI / 2);
       ctx.fillText('feature 2', 0, 0);
       ctx.restore();
       /* the step's label, in the top band above the plot */
       ctx.font = '400 ' + Math.round(13 * SC) + 'px sans-serif';
       ctx.fillStyle = (beat === 2) ? BLUE : (beat === 3 ? ORANGE : DARK);
       ctx.fillText(canvasLabels[beat], W / 2, Math.round(22 * SC));
     }

     function tallyHtml() {
       var k = beatK[beat];
       if (k === 0) return 'query placed among the training points, no vote yet';
       var nb = nearest(k);
       var b = countBlue(nb), o = k - b, w = winner(b, k);
       if (beat === 1) return k + ' voters inside the circle, ' + b + ' blue and ' + o + ' orange';
       return k + ' voters, ' + b + ' blue and ' + o + ' orange, so the nearest voters vote <strong>' + w + '</strong>';
     }

     function setBeat(b) {
       beat = Math.max(0, Math.min(3, b));
       titleEl.innerHTML = titles[beat];
       if (window.siteMath) siteMath.typeset(titleEl);
       descEl.textContent = descs[beat];
       tallyEl.innerHTML = tallyHtml();
       dots.forEach(function (d, i) { d.classList.toggle('active', i === beat); if (i === beat) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current'); });
       prevBtn.disabled = (beat === 0);
       nextBtn.disabled = (beat === 3);
       canvas.setAttribute('aria-label', 'Step ' + (beat + 1) + ' of 4. ' + descs[beat] + ' ' + tallyEl.textContent + '. Use the left and right arrow keys to step.');
       draw();
       syncStEq();
     }

     canvas.addEventListener('keydown', function (ev) {
       if (ev.key === 'ArrowRight') { ev.preventDefault(); setBeat(beat + 1); }
       else if (ev.key === 'ArrowLeft') { ev.preventDefault(); setBeat(beat - 1); }
       else if (ev.key === 'Home') { ev.preventDefault(); setBeat(0); }
       else if (ev.key === 'End') { ev.preventDefault(); setBeat(3); }
     });
     prevBtn.addEventListener('click', function () { setBeat(beat - 1); });
     nextBtn.addEventListener('click', function () { setBeat(beat + 1); });
     dots.forEach(function (d) {
       d.addEventListener('click', function () {
         setBeat(parseInt(d.getAttribute('data-s'), 10));
       });
     });

     var stDemoEl = document.getElementById('stDemo');
     if (stDemoEl) stDemoEl.wtStep = function (ordinal) {
       var o = Math.max(0, Math.min(3, Math.round(ordinal) || 0));
       setBeat(o);
     };
     setBeat(0);
     new MutationObserver(function () { draw(); }).observe(document.documentElement,
       { attributes: true, attributeFilter: ['data-theme'] });
     /* fix wave 2: title, description, tally and card keep the height of
        their longest step, so stepping never moves what sits below */
     function reserve() {
       var els = [titleEl, descEl, tallyEl], mx = [0, 0, 0], keep = beat, s, i;
       els.forEach(function (e) { if (e) e.style.minHeight = ''; });
       for (s = 0; s < 4; s++) {
         setBeat(s);
         for (i = 0; i < els.length; i++) if (els[i]) mx[i] = Math.max(mx[i], els[i].getBoundingClientRect().height);
       }
       els.forEach(function (e, j) { if (e) e.style.minHeight = Math.ceil(mx[j]) + 'px'; });
       setBeat(keep);
     }
     reserve();
     var stW = window.innerWidth;
     window.addEventListener('resize', function () { if (window.innerWidth !== stW) { stW = window.innerWidth; reserve(); } });
     /* P88: KaTeX changes the card's height, so reserve again once math has typeset */
     document.addEventListener('sitemath:ready', reserve);
   })();
   
