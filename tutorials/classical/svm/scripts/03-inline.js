
   /* Step-through walkthrough: the linear SVM on a small hand-set example.
      Four fixed steps, Prev/Next plus numbered dots, one panel, no sliders. */
   (function () {
  function tok(n){ var v=getComputedStyle(document.documentElement).getPropertyValue(n).trim(); return v||'#888888'; }
  function tokA(n,a){ var v=tok(n), m=/^#([0-9a-f]{6})$/i.exec(v); if(!m) return v; var x=parseInt(m[1],16); return 'rgba('+((x>>16)&255)+','+((x>>8)&255)+','+(x&255)+','+a+')'; }
     var canvas = document.getElementById('walkCanvas');
     var stepText = document.getElementById('walkStepText');
     var prevBtn = document.getElementById('walkPrev');
     var nextBtn = document.getElementById('walkNext');
     var dotsEl = document.getElementById('walkDots');
     if (!canvas || !canvas.getContext || !stepText || !prevBtn || !nextBtn || !dotsEl) return;
     var ctx = canvas.getContext('2d');
     var W = canvas.width, H = canvas.height;

     function mulberry32(a) {
       return function () {
         a |= 0; a = (a + 0x6D2B79F5) | 0;
         var t = Math.imul(a ^ (a >>> 15), 1 | a);
         t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
         return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
       };
     }

     /* Hand-set two-class example: green circles on the left, magenta squares on the right. */
     var BLUE = [
       { x: -2.6, y: 1.2, cls: 1 }, { x: -2.2, y: -0.8, cls: 1 },
       { x: -2.8, y: 0.2, cls: 1 }, { x: -1.9, y: 1.7, cls: 1 },
       { x: -2.4, y: -1.7, cls: 1 }, { x: -1.5, y: 0.1, cls: 1 }
     ];
     var ORANGE = [
       { x: 2.6, y: 1.0, cls: -1 }, { x: 2.2, y: -0.9, cls: -1 },
       { x: 2.8, y: -0.2, cls: -1 }, { x: 1.9, y: 1.6, cls: -1 },
       { x: 2.4, y: -1.8, cls: -1 }, { x: 1.5, y: 0.1, cls: -1 }
     ];
     var PTS12 = BLUE.concat(ORANGE);
     var SVA = { x: -1.5, y: 0.1 }, SVB = { x: 1.5, y: 0.1 };

     /* Circles for steps 4-5: 8 inner (class +1), 12 outer (class -1),
        angles evenly spaced, radius jitter from seed 20261011. */
     var RINGS = (function () {
       var r = mulberry32(20261011), out = [], i, a, rad;
       for (i = 0; i < 8; i++) {
         a = i * 2 * Math.PI / 8;
         rad = 0.8 + (r() - 0.5) * 0.24;
         out.push({ x: rad * Math.cos(a), y: rad * Math.sin(a), cls: 1, rad: rad });
       }
       for (i = 0; i < 12; i++) {
         a = i * 2 * Math.PI / 12;
         rad = 2.2 + (r() - 0.5) * 0.24;
         out.push({ x: rad * Math.cos(a), y: rad * Math.sin(a), cls: -1, rad: rad });
       }
       return out;
     })();

     /* Canvas text scales with canvas.width / canvas.clientWidth so labels
        stay at 12px or larger when the canvas shrinks to phone widths. */
     var SC = 1, FS = 12, V = null, PHONE = false;
     function measure() {
       var cssW = canvas.clientWidth || W;
       PHONE = cssW < 420;
       /* phones: a taller canvas, so each plot gets real height */
       var wantH = PHONE ? 480 : 380;
       if (canvas.height !== wantH) canvas.height = wantH;
       H = canvas.height;
       SC = W / cssW;
       FS = Math.ceil(12 * SC);
     }
     function haloText(t, x, y) {
       ctx.save();
       ctx.strokeStyle = tok('--fig-bg'); ctx.lineWidth = Math.max(3, Math.round(4 * SC)); ctx.lineJoin = 'round';
       ctx.strokeText(t, x, y);
       ctx.restore();
       ctx.fillText(t, x, y);
     }
     /* opts: square (circle-true plot), padB (taller bottom pad for axis labels) */
     function setView(xmin, xmax, ymin, ymax, opts) {
       opts = opts || {};
       var padT = Math.round(10 * SC), padB = Math.round((opts.padB || 28) * SC);
       var padL, padR;
       if (opts.square) {
         var side = Math.min(W - 2 * Math.round(12 * SC), H - padT - padB);
         padL = Math.round((W - side) / 2);
         padR = W - side - padL;
       } else {
         padL = Math.ceil(40 * SC);
         padR = Math.round(12 * SC);
       }
       V = { xmin: xmin, xmax: xmax, ymin: ymin, ymax: ymax,
             padL: padL, padR: padR, padT: padT, padB: padB };
     }
     function px(x) { return V.padL + (x - V.xmin) / (V.xmax - V.xmin) * (W - V.padL - V.padR); }
     function py(y) { return H - V.padB - (y - V.ymin) / (V.ymax - V.ymin) * (H - V.padT - V.padB); }

     function frame() {
       ctx.strokeStyle = tok('--fig-grid');
       ctx.lineWidth = Math.max(1, Math.round(SC));
       ctx.strokeRect(V.padL, V.padT, W - V.padL - V.padR, H - V.padT - V.padB);
     }
     function ticks(xs, ys) {
       ctx.font = FS + 'px sans-serif';
       ctx.fillStyle = tok('--fig-muted');
       var i, v;
       ctx.textAlign = 'center';
       for (i = 0; i < xs.length; i++) {
         v = xs[i];
         ctx.fillText(String(v), px(v), H - V.padB + Math.round(16 * SC));
       }
       ctx.textAlign = 'right';
       for (i = 0; i < ys.length; i++) {
         v = ys[i];
         ctx.fillText(String(v), V.padL - Math.round(6 * SC), py(v) + Math.round(4 * SC));
       }
     }
     function dot(p, r) {
       var x = px(p.x), y = py(p.y);
       ctx.beginPath();
       if (p.cls === 1) { ctx.arc(x, y, r, 0, 2 * Math.PI); }
       else { ctx.rect(x - r, y - r, 2 * r, 2 * r); }
       ctx.fillStyle = p.cls === 1 ? tok('--fig-teal') : tok('--fig-rose');
       ctx.fill();
       ctx.strokeStyle = tok('--fig-bg');
       ctx.lineWidth = Math.max(1, Math.round(1.2 * SC));
       ctx.stroke();
     }
     function ring(p, r) {
       ctx.beginPath();
       ctx.arc(px(p.x), py(p.y), r, 0, 2 * Math.PI);
       ctx.strokeStyle = tok('--fig-ink');
       ctx.lineWidth = Math.max(2, Math.round(2.2 * SC));
       ctx.stroke();
     }
     function dashed(x1, y1, x2, y2, color, lw) {
       ctx.strokeStyle = color;
       ctx.lineWidth = Math.max(1, Math.round(lw * SC));
       ctx.setLineDash([Math.round(6 * SC), Math.round(5 * SC)]);
       ctx.beginPath();
       ctx.moveTo(px(x1), py(y1));
       ctx.lineTo(px(x2), py(y2));
       ctx.stroke();
       ctx.setLineDash([]);
     }
     function solid(x1, y1, x2, y2, color, lw) {
       ctx.strokeStyle = color;
       ctx.lineWidth = Math.max(1, Math.round(lw * SC));
       ctx.beginPath();
       ctx.moveTo(px(x1), py(y1));
       ctx.lineTo(px(x2), py(y2));
       ctx.stroke();
     }
     function axisLabels(xLab, yLab) {
       ctx.font = FS + 'px sans-serif';
       ctx.fillStyle = tok('--fig-muted');
       ctx.textAlign = 'center';
       ctx.fillText(xLab, (V.padL + W - V.padR) / 2, H - Math.round(6 * SC));
       ctx.save();
       ctx.translate(Math.round(12 * SC), (V.padT + H - V.padB) / 2);
       ctx.rotate(-Math.PI / 2);
       ctx.fillText(yLab, 0, 0);
       ctx.restore();
     }

     /* Two persistent scenes (the sanctioned two-scene exception: one scene
        cannot hold the linear-margin concept and the kernel-lift concept
        legibly). Steps 1-3 share the linear scene: dataset, candidate
        separators, boundary, support vectors, and margin, fully drawn every
        step; the highlight moves separators -> support vectors -> margin.
        Steps 4-5 share the rings scene: rings + lifted view, fully drawn;
        the highlight moves rings -> lift. */
     /* The walk steps name lines on the real cards above the demo, the
        multi-card shape pca uses. Step 1 names no card. The old single
        walk card lines were primal line 0, primal line 1, hinge line 1
        in that order, and the term keys below are the real data-k keys
        on those lines. */
     var EQMAP = [
       null,
       { card: 'svmEqPrimal', lines: [1], terms: ['svmEqPrimal-outside-margin-yi-1', 'svmEqPrimal-outside-margin-xi-1', 'svmEqPrimal-outside-margin-b-1'] },
       { card: 'svmEqPrimal', lines: [0], terms: ['svmEqPrimal-smallest-weights-w-1'] },
       { card: 'svmEqHinge', lines: [1], terms: ['svmEqHinge-hinge-charge-hinge-1', 'svmEqHinge-hinge-charge-yi-1'] }
     ];
     var WALK_CARDS = ['svmEqPrimal', 'svmEqHinge'];
     function syncWalkEq() {
       var m = EQMAP[cur];
       for (var i = 0; i < WALK_CARDS.length; i++)
         if (!m || WALK_CARDS[i] !== m.card) syncEq(WALK_CARDS[i], [-1], []);
       if (m) syncEq(m.card, m.lines, m.terms);
     }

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

     function withAlpha(a, fn) {
       ctx.save();
       ctx.globalAlpha = a;
       fn();
       ctx.restore();
     }
     function dim(group, hi) { return group === hi ? 1 : 0.32; }

     function drawLinear(hi) {
       setView(-3.4, 3.4, -3, 3);
       frame(); ticks([-2, 0, 2], [-2, 0, 2]);
       var r = Math.max(2, Math.round(3.4 * SC)), i;
       for (i = 0; i < PTS12.length; i++) dot(PTS12[i], r);
       /* cumulative reveal: each step adds its layer; the step 1 candidates
          drop out once the margin has picked one of them */
       var lvl = { seps: 0, sv: 1, margin: 2, hinge: 3 }[hi];
       ctx.font = '400 ' + FS + 'px sans-serif';
       if (lvl <= 1) {
         withAlpha(dim('seps', hi), function () {
           dashed(0, -3, 0, 3, tok('--fig-muted'), 1.6);
           dashed(-0.35, 2.9, 0.35, -2.9, tok('--fig-muted'), 1.6);
           dashed(0.4, 2.9, -0.25, -2.9, tok('--fig-muted'), 1.6);
         });
         ctx.fillStyle = tok('--fig-ink'); ctx.textAlign = 'left';
         haloText('candidate lines', px(0.55), py(2.55));
       }
       if (lvl >= 2) {
         withAlpha(lvl === 3 ? 0.6 : dim('margin', hi), function () {
           ctx.fillStyle = tokA('--fig-blue',0.22);
           ctx.fillRect(px(-1.5), V.padT, px(1.5) - px(-1.5), H - V.padT - V.padB);
           dashed(-1.5, -3, -1.5, 3, tok('--fig-muted'), 1.6);
           dashed(1.5, -3, 1.5, 3, tok('--fig-muted'), 1.6);
           solid(0, -3, 0, 3, tok('--fig-ink'), 2.5);
         });
         ctx.fillStyle = tok('--fig-blue'); ctx.textAlign = 'center';
         haloText('margin', px(-0.75), py(-2.55));
         haloText('margin', px(0.75), py(-2.55));
       }
       if (lvl >= 1) withAlpha(lvl === 1 ? 1 : 0.6, function () {
         solid(SVA.x, SVA.y, SVB.x, SVB.y, tok('--fig-ink'), 2.2);
         ring(SVA, r + Math.round(3.5 * SC));
         ring(SVB, r + Math.round(3.5 * SC));
         if (lvl === 1) {
           ctx.fillStyle = tok('--fig-ink'); ctx.textAlign = 'center';
           haloText('closest pair', px(0), py(0.1) - Math.round(12 * SC));
         }
       });
     }

     function drawRingsScene(hi) {
       /* step 4: the rings fill the canvas (the lift is not shown yet);
          step 5: rings (dimmed) left, lifted right */
       var i, r, p, q, X, Y, vi;
       var showLift = (hi === 'lift');
       var RG = showLift ? [0, 0, W / 2, H] : [0, 0, W, H];
       var LG = [W / 2, 0, W / 2, H];
       withAlpha(showLift ? 0.32 : 1, function () {
         ctx.fillStyle = tok('--fig-muted');
         ctx.font = FS + 'px sans-serif';
         ctx.textAlign = 'center';
         ctx.fillText('rings', RG[0] + RG[2] / 2, RG[1] + Math.round(14 * SC));
         var padT = Math.round(24 * SC), padB = Math.round(30 * SC), padL = Math.round(30 * SC);
         var side = Math.min(RG[2] - padL - Math.round(12 * SC), RG[3] - padT - padB);
         var ox = RG[0] + padL + (RG[2] - padL - Math.round(12 * SC) - side) / 2, oy = RG[1] + padT;
         function qx(x) { return ox + (x + 3) / 6 * side; }
         function qy(y) { return oy + (3 - y) / 6 * side; }
         ctx.strokeStyle = tok('--fig-grid');
         ctx.lineWidth = Math.max(1, Math.round(SC));
         ctx.strokeRect(ox, oy, side, side);
         ctx.fillStyle = tok('--fig-muted');
         var vs = [-2, 0, 2];
         ctx.textAlign = 'center';
         for (vi = 0; vi < vs.length; vi++) ctx.fillText(String(vs[vi]), qx(vs[vi]), oy + side + Math.round(16 * SC));
         ctx.textAlign = 'right';
         for (vi = 0; vi < vs.length; vi++) ctx.fillText(String(vs[vi]), ox - Math.round(6 * SC), qy(vs[vi]) + Math.round(4 * SC));
         r = Math.max(2, Math.round(3.2 * SC));
         for (i = 0; i < RINGS.length; i++) {
           p = RINGS[i]; X = qx(p.x); Y = qy(p.y);
           ctx.beginPath();
           if (p.cls === 1) ctx.arc(X, Y, r, 0, 2 * Math.PI);
           else ctx.rect(X - r, Y - r, 2 * r, 2 * r);
           ctx.fillStyle = p.cls === 1 ? tok('--fig-teal') : tok('--fig-rose');
           ctx.fill();
           ctx.strokeStyle = tok('--fig-bg');
           ctx.lineWidth = Math.max(1, Math.round(1.2 * SC));
           ctx.stroke();
         }
         ctx.strokeStyle = tok('--fig-muted');
         ctx.lineWidth = Math.max(1, Math.round(1.6 * SC));
         ctx.setLineDash([Math.round(6 * SC), Math.round(5 * SC)]);
         ctx.beginPath();
         ctx.moveTo(qx(1.2), qy(-3));
         ctx.lineTo(qx(1.2), qy(3));
         ctx.stroke();
         ctx.setLineDash([]);
         /* name the dashed line on the line itself, in the empty band above
            the outer ring */
         ctx.font = '400 ' + FS + 'px sans-serif';
         ctx.fillStyle = tok('--fig-muted');
         var lab = 'straight cut fails', lw = ctx.measureText(lab).width;
         var ly0 = oy + Math.round(13 * SC);
         if (!showLift) {
           if (qx(1.2) - ox - Math.round(8 * SC) >= lw) { ctx.textAlign = 'right'; haloText(lab, qx(1.2) - Math.round(5 * SC), ly0); }
           else { ctx.textAlign = 'left'; haloText(lab, qx(1.2) + Math.round(5 * SC), ly0); }
         }
       });
       if (showLift) {
         ctx.fillStyle = tok('--fig-muted');
         ctx.font = FS + 'px sans-serif';
         ctx.textAlign = 'center';
         var padT = Math.round(24 * SC), padB = Math.round(40 * SC);
         var ox = LG[0] + Math.round(40 * SC), oy = LG[1] + padT;
         var pw = LG[2] - Math.round(40 * SC) - Math.round(12 * SC);
         var ph = LG[3] - padT - padB;
         ctx.fillText('lifted', ox + pw / 2, LG[1] + Math.round(14 * SC));
         function lx(x) { return ox + x / 2.9 * pw; }
         function ly(y) { return oy + ph - (y + 0.5) / 6.4 * ph; }
         ctx.strokeStyle = tok('--fig-grid');
         ctx.lineWidth = Math.max(1, Math.round(SC));
         ctx.strokeRect(ox, oy, pw, ph);
         ctx.fillStyle = tok('--fig-muted');
         var xs = [0, 1, 2], ys = [0, 2, 4];
         ctx.textAlign = 'center';
         for (vi = 0; vi < xs.length; vi++) ctx.fillText(String(xs[vi]), lx(xs[vi]), oy + ph + Math.round(16 * SC));
         ctx.textAlign = 'right';
         for (vi = 0; vi < ys.length; vi++) ctx.fillText(String(ys[vi]), ox - Math.round(6 * SC), ly(ys[vi]) + Math.round(4 * SC));
         r = Math.max(2, Math.round(3.4 * SC));
         for (i = 0; i < RINGS.length; i++) {
           q = RINGS[i]; X = lx(q.rad); Y = ly(q.rad * q.rad);
           ctx.beginPath();
           if (q.cls === 1) ctx.arc(X, Y, r, 0, 2 * Math.PI);
           else ctx.rect(X - r, Y - r, 2 * r, 2 * r);
           ctx.fillStyle = q.cls === 1 ? tok('--fig-teal') : tok('--fig-rose');
           ctx.fill();
           ctx.strokeStyle = tok('--fig-bg');
           ctx.lineWidth = Math.max(1, Math.round(1.2 * SC));
           ctx.stroke();
         }
         ctx.strokeStyle = tok('--fig-ink');
         ctx.lineWidth = Math.max(2, Math.round(2.5 * SC));
         ctx.beginPath();
         ctx.moveTo(lx(0), ly(2.5));
         ctx.lineTo(lx(2.9), ly(2.5));
         ctx.stroke();
         ctx.font = '400 ' + FS + 'px sans-serif';
         ctx.fillStyle = tok('--fig-ink'); ctx.textAlign = 'left';
         haloText('flat cut', lx(0) + Math.round(6 * SC), ly(2.5) - Math.round(7 * SC));
         ctx.font = FS + 'px sans-serif';
         ctx.fillStyle = tok('--fig-muted');
         ctx.textAlign = 'center';
         /* keep the axis title inside the canvas on narrow phones */
         var xtw = ctx.measureText('distance from center').width;
         var xtc = Math.max(LG[0] + xtw / 2 + 2, Math.min(LG[0] + LG[2] - xtw / 2 - Math.round(3 * SC), ox + pw / 2));
         ctx.fillText('distance from center', xtc, LG[1] + LG[3] - Math.round(6 * SC));
         ctx.save();
         ctx.translate(LG[0] + Math.round(12 * SC), oy + ph / 2);
         ctx.rotate(-Math.PI / 2);
         ctx.fillText('lifted height', 0, 0);
         ctx.restore();
       }
     }

     var steps = [
       {
         caption: 'Step 1 of 4. Twelve hand-set points, six green circles of class plus one and six magenta squares of class minus one. Many lines separate them and all get every point right, so accuracy alone cannot pick one.',
         draw: function () { drawLinear('seps'); }
       },
       {
         caption: 'Step 2 of 4. The closest pair sits at horizontal position minus one point five and plus one point five, both at height zero point one. Those two support vectors decide the boundary and moving any other point changes nothing.',
         draw: function () { drawLinear('sv'); }
       },
       {
         caption: 'Step 3 of 4. The decision line is horizontal position zero and the margin lines are minus one point five and plus one point five, so the margin width is three. That is the widest separator.',
         draw: function () { drawLinear('margin'); }
       },
       {
         caption: 'Step 4 of 4. A new green point at horizontal position minus zero point six and height minus one point two lands inside the margin. Its score is plus zero point four, on the correct side but inside the margin, against a target of plus one, so its hinge charge is one minus zero point four, which is zero point six.',
         draw: function () {
           drawLinear('hinge');
           var q = { x: -0.6, y: -1.2, cls: 1 }, r = Math.max(2, Math.round(3.4 * SC));
           dot(q, r + 1);
           ctx.beginPath();
           ctx.arc(px(q.x), py(q.y), r + Math.round(5 * SC), 0, 2 * Math.PI);
           ctx.strokeStyle = tok('--fig-rose'); ctx.lineWidth = Math.max(2, Math.round(2.4 * SC)); ctx.stroke();
           dashed(q.x, q.y, -1.5, q.y, tok('--fig-rose'), 2);
           ctx.font = '400 ' + FS + 'px sans-serif';
           ctx.fillStyle = tok('--fig-rose'); ctx.textAlign = 'center';
           haloText('pays a hinge', px(-0.9), py(q.y) + Math.round(26 * SC));
         }
       }
     ];

     var cur = 0, dots = [], i, b;
     for (i = 0; i < steps.length; i++) {
       b = document.createElement('button');
       b.type = 'button';
       b.textContent = String(i + 1);
       b.setAttribute('aria-label', ['Step 1, candidate lines','Step 2, closest pair','Step 3, widest margin','Step 4, hinge charge'][i]);
       (function (k) {
         b.addEventListener('click', function () { go(k); });
       })(i);
       dotsEl.appendChild(b);
       dots.push(b);
     }
     function draw() {
       measure();
       ctx.clearRect(0, 0, W, H);
       steps[cur].draw();
     }
     function go(k) {
       cur = Math.max(0, Math.min(steps.length - 1, k));
       draw();
       stepText.textContent = steps[cur].caption;
       prevBtn.disabled = (cur === 0);
       nextBtn.disabled = (cur === steps.length - 1);
       for (var d = 0; d < dots.length; d++) {
         dots[d].classList.toggle('on', d === cur);
         if (d === cur) dots[d].setAttribute('aria-current', 'step'); else dots[d].removeAttribute('aria-current');
       }
       canvas.setAttribute('aria-label', 'SVM margin walkthrough. ' + steps[cur].caption);
       syncWalkEq();
     }
     var walkDemoEl = document.getElementById('walkDemo');
     if (walkDemoEl) walkDemoEl.wtStep = function (ordinal) { go(Math.round(ordinal)); };
     prevBtn.addEventListener('click', function () { go(cur - 1); });
     nextBtn.addEventListener('click', function () { go(cur + 1); });
     document.addEventListener('sitemath:ready', syncWalkEq);
     if (typeof window !== 'undefined' && window.addEventListener) {
       window.addEventListener('resize', draw);
     }
     go(0);
  if (window.MutationObserver) new MutationObserver(function(){ draw(); }).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});

   })();
   