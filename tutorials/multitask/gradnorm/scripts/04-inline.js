
  /* ============ Tool (b): GradNorm one-step walkthrough ============ */
  (function () {
    var NS = 'http://www.w3.org/2000/svg';
    var svg = document.getElementById('gsSvg');
    var out = document.getElementById('gsOutcome');
    var prev = document.getElementById('gsPrev');
    var next = document.getElementById('gsNext');
    var dots = Array.prototype.slice.call(document.querySelectorAll('#gsStep .gs-dot'));
    if (!svg || !out || !prev || !next) return;

    var BH = 22;
    /* Two layouts: side by side on desktop, stacked on phones. Each layout
       carries its own label sizes (sm, md) so every label, subscripts
       included, renders at 12 px or more at 360 px wide. */
    var DESK = { W: 560, H: 240, title: [280, 24], lLab: [160, 46], rLab: [441, 46],
      div: [283, 44, 283, 196], lx: 8, rx: 292, X0L: 70, BWL: 180, X0R: 356, BWR: 170,
      L1: 86, L2: 146, R1: 86, R2: 146, lNote: [160, 216], rNote: [441, 216],
      meanY: 70, lDashTop: 76, rDashTop: 76, sm: 12, md: 14 };
    var PHONE = { W: 380, H: 252, title: [190, 24], titleSize: 20,
      lLab: [95, 48], rLab: [285, 48],
      div: [190, 44, 190, 196], lx: 12, rx: 202, X0L: 12, BWL: 164,
      X0R: 202, BWR: 164,
      L1: 90, L2: 158, R1: 90, R2: 158, lNote: [95, 236], rNote: [190, 214],
      meanY: 214, lDashTop: 78, rDashTop: 78, sm: 16, md: 17,
      taskAbove: true };
    var LY = DESK, X0L, BWL, X0R, BWR, ROW1, ROW2;
    function pickLayout() {
      var w = svg.getBoundingClientRect().width || window.innerWidth;
      LY = (w && w < 440) ? PHONE : DESK;
      X0L = LY.X0L; BWL = LY.BWL; X0R = LY.X0R; BWR = LY.BWR; ROW1 = LY.L1; ROW2 = LY.L2;
      svg.setAttribute('viewBox', '0 0 ' + LY.W + ' ' + LY.H);
    }
    /* Label with a real subscript: base text, then a lowered smaller part. */
    function txSub(x, y, base, sub, after, size, anchor, fill) {
      var t = el('text', { x: x, y: y, 'text-anchor': anchor || 'start', 'font-size': size, fill: fill || INK });
      /* P70: the symbol (the last letter of base) is drawn in the math style. */
      var bm = /^(.*?)([A-Za-z])$/.exec(base);
      if (bm) {
        t.appendChild(document.createTextNode(bm[1]));
        var tv = el('tspan', { 'class': 'mvar' }); tv.textContent = bm[2]; t.appendChild(tv);
      } else t.appendChild(document.createTextNode(base));
      var ts = el('tspan', { 'baseline-shift': 'sub', 'font-size': '90%' });
      ts.textContent = sub;
      t.appendChild(ts);
      if (after) {
        var ta = el('tspan', { 'baseline-shift': '0' });
        var am = /^\((\w)\)$/.exec(after);
        if (am) {
          ta.appendChild(document.createTextNode('('));
          var av = el('tspan', { 'class': 'mvar' }); av.textContent = am[1]; ta.appendChild(av);
          ta.appendChild(document.createTextNode(')'));
        } else ta.textContent = after;
        t.appendChild(ta);
      }
      return t;
    }
    /* Bar colors follow the eq-card terms: loudness bars in G_W(i)'s purple,
       weight bars in w_i's green. The row labels name the tasks. */
    var CG = '#8e44ad', CW = '#196f3d', INK = '#2c3e50', MUT = '#5d6d7e', TGT = '#7d6608';

    var titles = ['1 \u00b7 Measure', '2 \u00b7 Set targets', '3 \u00b7 Update the weights', '4 \u00b7 Rescale the weights'];
    /* Per-task progress (step 1) and pace (step 2), tagged under each row so
       the reader can see why task 1 counts as behind. */
    var rowTags = [
      ['loss ratio high', 'loss ratio low'],
      ['rate high, behind', 'rate low, ahead']
    ];
    var outcomes = [
      'Task 2\'s gradient is far longer, so the sum is almost task 2\'s gradient.',
      'Task 1 is behind, so its target is far above its norm; task 2\'s target is below its norm.',
      'Task 2\'s weight drops most, since plain gradient descent scales with its far longer gradient. Adam would move both by about the same amount.',
      'Rescaling hands task 2\'s lost weight to task 1.'
    ];

    function el(t, a) {
      var e = document.createElementNS(NS, t);
      for (var k in a) e.setAttribute(k, a[k]);
      return e;
    }
    function tx(x, y, s, size, anchor, fill, weight) {
      var t = el('text', { x: x, y: y, 'text-anchor': anchor || 'start', 'font-size': size || 14, fill: fill || INK });
      if (weight) t.setAttribute('font-weight', weight);
      t.textContent = s;
      return t;
    }
    function logxL(v) { return X0L + (Math.log10(Math.max(v, 1)) / Math.log10(400)) * BWL; }
    function linxR(v) { return X0R + (v / 1.12) * BWR; }
    function barX(x0, y, xEnd, color) {
      return el('rect', { x: x0, y: y, width: Math.max(1, xEnd - x0), height: BH, rx: 4, fill: color });
    }
    function dash(x, y1, y2, color) {
      return el('line', { x1: x, x2: x, y1: y1, y2: y2, stroke: color || '#7f8c8d', 'stroke-width': 1.5, 'stroke-dasharray': '5 4' });
    }
    function arrow(x1, x2, y, color) {
      var g = el('g', {});
      g.appendChild(el('line', { x1: x1, x2: x2, y1: y, y2: y, stroke: color, 'stroke-width': 2 }));
      var s = (x2 > x1) ? 1 : -1;
      g.appendChild(el('polygon', { points: (x2 - 4 * s) + ',' + (y - 4.5) + ' ' + (x2 - 4 * s) + ',' + (y + 4.5) + ' ' + (x2 + 3 * s) + ',' + y, fill: color }));
      return g;
    }

    /* Walkthrough standard: equation-card sync map (indexed by step 0..3). */
    var EQMAP = [
      { lines: [0], terms: ['Gw'] },
      { lines: [1], terms: ['T'] },
      { lines: [2], terms: ['Lgrad'] },
      { lines: [3], terms: ['w', 'const'] }
    ];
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
          /* Height split: only the active stage's equation dropdowns stand in
             the card, heads included. A dropdown the reader or the marker
             opens stays visible through its eq-open class in page.css. */
          card.querySelectorAll('.eq-drop').forEach(function (el2) {
            var on = false;
            el2.querySelectorAll('[data-eqline]').forEach(function (el3) {
              if (lines.indexOf(parseInt(el3.getAttribute('data-eqline'), 10)) !== -1) on = true;
            });
            el2.classList.toggle('eq-step-on', on);
          });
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
          /* KaTeX puts data-k on the inner span; .eqt is its wrapper, and
             keys are namespaced (gsStepEq-line1-Gw-1), so match the term
             segment, scoped to the active lines. */
          var ts = card.querySelectorAll('.eq-line [data-k]');
          for(var j = 0; j < ts.length; j++){
            var dk = ts[j].getAttribute('data-k') || '';
            var wrap = ts[j].closest('.eqt') || ts[j];
            var lineEl = ts[j].closest('.eq-line');
            var ln2 = lineEl ? parseInt(lineEl.getAttribute('data-eqline'), 10) : -1;
            wrap.classList.toggle('eqt-active',
              (!stepped || lines.indexOf(ln2) >= 0) &&
              terms.some(function(t){ return dk === t || dk.indexOf('-' + t + '-') >= 0; }));
          }
        }

    function render(k) {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      pickLayout();
      var R1 = LY.R1, R2 = LY.R2;
      var tt = tx(LY.title[0], LY.title[1], titles[k], LY.titleSize || 16, 'middle', INK, 700);
      if (titles[k].indexOf('\u03b1') >= 0) {
        var tp = titles[k].split('\u03b1'); tt.textContent = tp[0];
        var tav = el('tspan', { 'class': 'mvar' }); tav.textContent = '\u03b1'; tt.appendChild(tav);
        tt.appendChild(document.createTextNode(tp[1]));
      }
      svg.appendChild(tt);
      /* One scene: loudness bars and weight bars, shared dash convention. */
      svg.appendChild(txSub(LY.lLab[0], LY.lLab[1], 'gradient norm G', 'W', '(i)', LY.md, 'middle', MUT));
      svg.appendChild(txSub(LY.rLab[0], LY.rLab[1], 'weights w', 'i', '', LY.md, 'middle', MUT));
      svg.appendChild(el('line', { x1: LY.div[0], y1: LY.div[1], x2: LY.div[2], y2: LY.div[3], stroke: '#e2e8f0', 'stroke-width': 1 }));
      /* LEFT group: loudness bars (log scale), always drawn. */
      var lg = el('g', { 'data-eqk': 'Gw' });
      lg.appendChild(tx(LY.lx, LY.taskAbove ? ROW1 - 6 : ROW1 + 15, 'task 1', LY.sm, 'start', MUT));
      lg.appendChild(barX(X0L, ROW1, logxL(3), CG));
      lg.appendChild(tx(LY.lx, LY.taskAbove ? ROW2 - 6 : ROW2 + 15, 'task 2', LY.sm, 'start', MUT));
      lg.appendChild(barX(X0L, ROW2, logxL(300), CG));
      lg.appendChild(tx(LY.lNote[0], LY.lNote[1], 'log scale', LY.sm, 'middle', MUT));
      if (k < 2) {
        var tc = (k === 1) ? TGT : MUT;
        lg.appendChild(tx(LY.lx, ROW1 + BH + 15, rowTags[k][0], LY.sm, 'start', tc, 600));
        lg.appendChild(tx(LY.lx, ROW2 + BH + 15, rowTags[k][1], LY.sm, 'start', tc, 600));
      }
      if (k >= 2) lg.classList.add('eq-dim');
      svg.appendChild(lg);
      /* RIGHT group: weight bars, always drawn. */
      var rg = el('g', { 'data-eqk': 'w' });
      if (k === 2) {
        var o1 = linxR(1), n1 = linxR(1.0015), o2 = linxR(1), n2 = linxR(0.85);
        rg.appendChild(tx(LY.rx, LY.taskAbove ? R1 - 6 : R1 + 15, 'task 1', LY.sm, 'start', MUT));
        rg.appendChild(barX(X0R, R1, o1, '#d5dbdb'));
        rg.appendChild(barX(X0R, R1, n1, CW));
        rg.appendChild(tx(LY.rx, LY.taskAbove ? R2 - 6 : R2 + 15, 'task 2', LY.sm, 'start', MUT));
        rg.appendChild(barX(X0R, R2, o2, '#d5dbdb'));
        rg.appendChild(barX(X0R, R2, n2, CW));
        rg.appendChild(tx(LY.rNote[0], LY.rNote[1], 'the weights moved a little', LY.sm, 'middle', MUT));
      } else if (k === 3) {
        var w1 = linxR(1.082), w2 = linxR(0.918);
        rg.appendChild(tx(LY.rx, LY.taskAbove ? R1 - 6 : R1 + 15, 'task 1', LY.sm, 'start', MUT));
        rg.appendChild(barX(X0R, R1, w1, CW));
        rg.appendChild(tx(LY.rx, LY.taskAbove ? R2 - 6 : R2 + 15, 'task 2', LY.sm, 'start', MUT));
        rg.appendChild(barX(X0R, R2, w2, CW));
      } else {
        var u = linxR(1);
        rg.appendChild(tx(LY.rx, LY.taskAbove ? R1 - 6 : R1 + 15, 'task 1', LY.sm, 'start', MUT));
        rg.appendChild(barX(X0R, R1, u, CW));
        rg.appendChild(tx(LY.rx, LY.taskAbove ? R2 - 6 : R2 + 15, 'task 2', LY.sm, 'start', MUT));
        rg.appendChild(barX(X0R, R2, u, CW));
      }
      if (k < 2) rg.classList.add('eq-dim');
      svg.appendChild(rg);
      /* Nudge arrows: step 3 only, on the weight group. */
      if (k === 2) {
        var ng = el('g', { 'data-eqk': 'Lgrad' });
        ng.appendChild(arrow(linxR(1) - 4, linxR(0.85) + 4, R2 + BH / 2, INK));
        svg.appendChild(ng);
      }
      /* Dash layer: the same dashed-line convention in both groups. */
      if (k === 0) {
        var mx = logxL(151.5);
        var dg = el('g', { 'data-eqk': 'Gbar' });
        dg.appendChild(dash(mx, LY.lDashTop, ROW2 + BH + 8));
        dg.appendChild(tx(mx, LY.meanY, 'average norm', LY.sm, 'middle', MUT));
        svg.appendChild(dg);
      } else if (k === 1) {
        var t1 = logxL(179.7), t2 = logxL(116.6);
        var tg = el('g', { 'data-eqk': 'T' });
        /* Target 1's label sits above its row, target 2's below its row, so
           neither label crosses the other target's dashed line. */
        tg.appendChild(dash(t1, ROW1 - 6, ROW1 + BH + 6, TGT));
        tg.appendChild(tx(t1, ROW1 - 12, 'target', LY.sm, 'middle', TGT));
        tg.appendChild(dash(t2, ROW2 - 6, ROW2 + BH + 6, TGT));
        if (LY.taskAbove) tg.appendChild(tx(t2 + 6, ROW2 + BH + 20, 'target', LY.sm, 'start', TGT));
        else tg.appendChild(tx(t2, ROW2 + BH + 20, 'target', LY.sm, 'middle', TGT));
        svg.appendChild(tg);
      } else if (k === 3) {
        var b = linxR(1);
        var bg = el('g', { 'data-eqk': 'const' });
        bg.appendChild(dash(b, LY.rDashTop, R2 + BH + 8));
        bg.appendChild(tx(LY.rNote[0], LY.rNote[1], 'weights sum to the number of tasks', LY.sm, 'middle', MUT));
        svg.appendChild(bg);
      }
      out.textContent = outcomes[k];
      dots.forEach(function (d, i) { d.classList.toggle('active', i === k); });
      prev.disabled = (k === 0);
      next.disabled = (k === 3);
      syncEq('gsStepEq', EQMAP[k].lines, EQMAP[k].terms);
    }

    var cur = 0;
    function go(k) {
      cur = Math.max(0, Math.min(3, k));
      render(cur);
    }
    prev.addEventListener('click', function () { go(cur - 1); });
    next.addEventListener('click', function () { go(cur + 1); });
    dots.forEach(function (d) {
      d.addEventListener('click', function () { go(parseInt(d.getAttribute('data-s'), 10)); });
    });
    render(0);
    /* The shared chrome splits the source dropdowns on
       DOMContentLoaded, after this script first runs; resync then
       so the active step's dropdowns carry eq-step-on. */
    document.addEventListener('DOMContentLoaded', function () {
      syncEq('gsStepEq', EQMAP[cur].lines, EQMAP[cur].terms);
    });
    /* KaTeX builds the .eqt spans after this script runs; re-sync then. */
    document.addEventListener('sitemath:ready', function () {
      syncEq('gsStepEq', EQMAP[cur].lines, EQMAP[cur].terms);
    });
    var wtDemo = document.getElementById('gsStep');
    if (wtDemo) wtDemo.wtStep = function (ordinal) { go(ordinal | 0); };
    var lastLY = LY;
    window.addEventListener('resize', function () {
      var w = svg.getBoundingClientRect().width || window.innerWidth;
      var want = (w && w < 440) ? PHONE : DESK;
      if (want !== lastLY) { lastLY = want; render(cur); }
    });
  })();
  