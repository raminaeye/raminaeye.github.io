
     (function () {
       "use strict";
       var NS = 'http://www.w3.org/2000/svg';
       var svg = document.getElementById('qswSvg');
       var out = document.getElementById('qswOutcome');
       var prev = document.getElementById('qswPrev');
       var next = document.getElementById('qswNext');
       var dots = Array.prototype.slice.call(document.querySelectorAll('#fig-3 .qsw-dot'));
       if (!svg || !out || !prev || !next) return;

       /* Fixed toy tensor; every number on the panel is computed from it. */
       var vals = [-0.21, -0.05, 0.12, 0.34, 0.52, 0.77];
       var lo = vals[0], hi = vals[vals.length - 1];
       var scale = (hi - lo) / 255; /* 8-bit asymmetric: 256 buckets */
       var MAG = 40; /* gap arrows are magnified; real offsets are sub-pixel */
       var z = Math.round(-lo / scale); /* the zero point, as displayed above */
       var qi = vals.map(function (x) { return Math.round(x / scale) + z; });
       var xhat = qi.map(function (q) { return scale * (q - z); });
       var totalErr = vals.reduce(function (a, x, i) { return a + Math.abs(xhat[i] - x); }, 0);
              var scaleTxt = 's = one bucket wide';
       var errTxt = 'errors within half a bucket';

       var BLUE = 'var(--fig-blue)', PURPLE = 'var(--fig-violet)', INK = 'var(--fig-ink)', MUT = 'var(--fig-muted)';

       var outcomes = [
                  'The range runs from the smallest to the largest float; split into 255 gaps it gives one bucket width.',
         'Float 0 sits a whole number of buckets above the bottom of the range, so the zero point is that bucket and 0 reads back exactly.',
         'Each float moves to its nearest bucket center (gaps drawn 40 times larger).',
         'Read back, every float lands within half a bucket of where it started.'
       ];

       function el(t, a) {
         var e = document.createElementNS(NS, t);
         for (var k in a) { if (k === 'fill' || k === 'stroke') e.style[k] = a[k]; else e.setAttribute(k, a[k]); }
         return e;
       }
       function tx(x, y, s, size, anchor, fill, weight) {
         var t = el('text', { x: x, y: y, 'text-anchor': anchor || 'start', 'font-size': Math.max(size || 16, 19), fill: fill || INK });
         if (weight) t.setAttribute('font-weight', weight);
         t.textContent = s;
         return t;
       }
       function xPx(v) { return 30 + (v - lo) / (hi - lo) * 360; }

       function render(k) {
         while (svg.firstChild) svg.removeChild(svg.firstChild);
         /* Step 2: dense tick strip over the range (ticks, not rects). */
         if (k >= 1) {
           for (var i = 0; i < 256; i++) {
             var gx = 30 + i * (360 / 255);
             svg.appendChild(el('line', { x1: gx, x2: gx, y1: 100, y2: 122, stroke: BLUE, 'stroke-width': 1 }));
           }
         }
         /* Steps 2-4: a dashed tick at bucket z marks where float 0 lands. */
         if (k >= 1) {
           var zx = 30 + z * (360 / 255);
           svg.appendChild(el('line', { x1: zx, x2: zx, y1: 92, y2: 178, stroke: INK, 'stroke-width': 2, 'stroke-dasharray': '4 3' }));
           svg.appendChild(tx(zx - 6, 86, 'z (float 0)', 17, 'start', INK, 700));
         }
         /* Steps 3-4: bucket-center squares for the snapped values. The gap
            arrows themselves are drawn last (below), on top of the dots and
            squares, so each shaft visibly touches both ends. */
         var gapColor = null, gapPts = [];
         if (k >= 2) {
           svg.appendChild(tx(210, 48, 'gap arrows magnified 40x', 17, 'middle', MUT));
           gapColor = (k === 3) ? 'var(--fig-rose)' : 'var(--fig-amber)';
           for (var j = 0; j < vals.length; j++) {
             var gx0 = xPx(vals[j]);
             var gdx = (xhat[j] - vals[j]) * MAG * 360 / (hi - lo);
             var gx1 = gx0 + gdx;
             gapPts.push([gx0, gx1, gdx]);
             svg.appendChild(el('rect', { x: gx1 - 5, y: 111 - 5, width: 10, height: 10, fill: gapColor, stroke: 'var(--fig-bg)', 'stroke-width': 1.5 }));
           }
         }
         /* Always: the number line with the six floats. */
         svg.appendChild(el('line', { x1: 18, x2: 402, y1: 170, y2: 170, stroke: INK, 'stroke-width': 2 }));
         for (var j = 0; j < vals.length; j++) {
           var xp = xPx(vals[j]);
           svg.appendChild(el('circle', { cx: xp, cy: 170, r: 8, fill: BLUE, stroke: 'var(--fig-bg)', 'stroke-width': 2 }));
         }
         /* Steps 3-4: magnified gap arrows, drawn on top so the shaft runs
            from inside the float dot (center y=170, top edge y=162) to
            inside the bucket-center square on the bucket strip (center y=111, bottom edge
            y=116): endpoints along the slant at y=166 and y=115. */
         if (k >= 2) {
           for (var j = 0; j < gapPts.length; j++) {
             var bx = gapPts[j][0], txp = gapPts[j][1], ddx = gapPts[j][2];
             var xb = bx + ddx * (170 - 166) / (170 - 111);
             var xt = bx + ddx * (170 - 115) / (170 - 111);
             if (Math.abs(ddx) > 1) {
               var ang2 = Math.atan2(115 - 166, xt - xb);
               svg.appendChild(el('line', { x1: xb, x2: xt, y1: 166, y2: 115, stroke: gapColor, 'stroke-width': 2 }));
               var s2 = 7;
               svg.appendChild(el('polygon', {
                 points: xt + ',' + 115 + ' ' +
                   (xt - s2 * Math.cos(ang2 - 0.42)) + ',' + (115 - s2 * Math.sin(ang2 - 0.42)) + ' ' +
                   (xt - s2 * Math.cos(ang2 + 0.42)) + ',' + (115 - s2 * Math.sin(ang2 + 0.42)),
                 fill: gapColor
               }));
             } else {
               /* Zero gap: the value sits exactly on its bucket center. */
               svg.appendChild(el('line', { x1: bx, x2: bx, y1: 166, y2: 115, stroke: gapColor, 'stroke-width': 1, 'stroke-dasharray': '4 3' }));
             }
           }
         }
         /* Step 1: the min-max bracket. */
         if (k >= 0) {
           svg.appendChild(el('line', { x1: 30, x2: 390, y1: 212, y2: 212, stroke: PURPLE, 'stroke-width': 2 }));
           svg.appendChild(el('line', { x1: 30, x2: 30, y1: 212, y2: 222, stroke: PURPLE, 'stroke-width': 2 }));
           svg.appendChild(el('line', { x1: 390, x2: 390, y1: 212, y2: 222, stroke: PURPLE, 'stroke-width': 2 }));
           svg.appendChild(tx(210, 242, 'min to max', 17, 'middle', PURPLE));
         }
         /* Panel readouts. */
                  svg.appendChild(tx(20, 272, scaleTxt, 17, 'start', BLUE, 700));
         if (k >= 1) svg.appendChild(tx(220, 272, 'z = the zero point', 17, 'start', INK, 700));
         if (k >= 3) svg.appendChild(tx(20, 298, errTxt, 17, 'start', INK, 700));

        out.textContent = outcomes[k];
        dots.forEach(function (d, i) {
          d.classList.toggle('active', i === k);
          d.setAttribute('aria-pressed', i === k ? 'true' : 'false');
          if (i === k) d.setAttribute('aria-current', 'step');
          else d.removeAttribute('aria-current');
        });
        var stepNames = ['find the range and the scale', 'place the zero point',
          'snap each float to a bucket', 'read back and measure the error'];
        svg.setAttribute('aria-label', 'Step ' + (k + 1) + ' of 4, ' +
          stepNames[k] + ': ' + outcomes[k]);
        prev.disabled = (k === 0);
        next.disabled = (k === 3);
        if (document.activeElement === next && next.disabled) dots[k].focus();
        if (document.activeElement === prev && prev.disabled) dots[k].focus();
        if (qswLiveTimer) clearTimeout(qswLiveTimer);
        qswLiveTimer = setTimeout(function () {
          qswLiveTimer = null;
          var t = 'Step ' + (k + 1) + ' of 4. ' + outcomes[k];
          var live = document.getElementById('qswLive');
          if (live && live.textContent !== t) live.textContent = t;
        }, 700);
         syncEq('qswStepEq', EQMAP[k].lines, EQMAP[k].terms);
       }

       var EQMAP = [
         { lines: [0], terms: ['s', 'min', 'max', 'n255'] },
         { lines: [1], terms: ['z'] },
         { lines: [2], terms: ['xq', 'x', 'round'] },
         { lines: [3], terms: ['xhat'] }
       ];
              function syncEq(cardId, lines, terms){
             var card = document.getElementById(cardId);
             if(!card) return;
             lines = lines || []; terms = terms || [];
             var stepped = false; /* whole card stays visible; the active line is highlighted */
             card.classList.toggle('eq-stepped', stepped);
             var ls = card.querySelectorAll('.eq-line');
             for(var i = 0; i < ls.length; i++)
               ls[i].classList.toggle('eq-active', lines.indexOf(i) >= 0);
             var ws = card.querySelectorAll('.eq-why-part');
             for(var i = 0; i < ws.length; i++){
               var ln = parseInt(ws[i].getAttribute('data-eqline'), 10);
               ws[i].classList.toggle('eq-active', true);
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
             for(var j = 0; j < ts.length; j++){
               /* KaTeX puts htmlData on an inner span, so read the key there */
               var kEl = ts[j].hasAttribute('data-k') ? ts[j] : ts[j].querySelector('[data-k]');
               ts[j].classList.toggle('eqt-active',
                 !!kEl && terms.indexOf(kEl.getAttribute('data-k')) >= 0);
             }
           }

      var qswLiveTimer = null;
      var cur = 0;
      var qswPlayBtn = document.getElementById('qswPlay');
      var qswTimer = null, qswPlaying = false;
      function qswStopPlay() {
        qswPlaying = false;
        if (qswTimer) { clearTimeout(qswTimer); qswTimer = null; }
        if (qswPlayBtn) qswPlayBtn.textContent = 'Play';
      }
      function go(k) { var card=document.getElementById('qswStepEq'); if(card) card.classList.add('eq-linked'); cur = Math.max(0, Math.min(3, k)); render(cur); }
      function qswAdvance() {
        if (cur >= 3) { qswStopPlay(); return; }
        go(cur + 1);
        if (cur >= 3) { qswTimer = setTimeout(qswStopPlay, 3000); return; }
        qswTimer = setTimeout(qswAdvance, 3000);
      }
      if (qswPlayBtn) qswPlayBtn.addEventListener('click', function () {
        if (qswPlaying) { qswStopPlay(); return; } /* Pause holds the step */
        if (window.matchMedia &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          go(cur >= 3 ? 0 : cur + 1); /* one step per press, wrapping */
          return;
        }
        qswPlaying = true;
        qswPlayBtn.textContent = 'Pause';
        if (cur >= 3) {
          go(0); /* wrap, visible at once */
          qswTimer = setTimeout(qswAdvance, 3000);
          return;
        }
        qswAdvance(); /* first press advances at once */
      });
       prev.addEventListener('click', function () { qswStopPlay(); go(cur - 1); });
       next.addEventListener('click', function () { qswStopPlay(); go(cur + 1); });
       dots.forEach(function (d) {
         d.addEventListener('click', function () { qswStopPlay(); go(parseInt(d.getAttribute('data-s'), 10)); });
       });
       render(0);
       document.addEventListener('sitemath:ready', function () { render(cur); });
       var wtDemo = document.getElementById('fig-3');
       if (wtDemo) wtDemo.wtStep = function (ordinal) { qswStopPlay(); go(ordinal | 0); };
     })();
     