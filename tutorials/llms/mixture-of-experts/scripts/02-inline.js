
  /* moeRoute (mixture-of-experts.html): one token, then all of them, through the router and top-k.
     Teaching values from checks/rev3_numbers.out (Cards 1 and 2). Rest state: step 5, k = 1. */
  (function () {
    var svg = document.getElementById('mrSvg');
    if (!svg) return;
    var NS = 'http://www.w3.org/2000/svg';
    var read = document.getElementById('mrRead');
    var prev = document.getElementById('mrPrev'), next = document.getElementById('mrNext');
    var dots = document.getElementById('mrDots');
    var bK1 = document.getElementById('mrK1'), bK2 = document.getElementById('mrK2');
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var TOK = ['the', 'cat', 'has', '3'];
    var Z = [1.2, 1.0, -0.2, 0.0];
    var PV = [0.423, 0.346, 0.104, 0.127];
    var GATE = { 1: [[0, '0.42']], 2: [[0, '0.55'], [1, '0.45']] };
    // per expert: list of [token index, first pick?]
    var ROUTED = {
      1: [[[0, 1], [1, 1], [2, 1]], [], [], [[3, 1]]],
      2: [[[0, 1], [1, 1], [2, 1], [3, 0]], [[0, 0], [1, 0]], [[2, 0]], [[3, 1]]]
    };
    var BOX = [[4, 246], [184, 246], [4, 338], [184, 338]];
    var TEXT = {
      1: ['The token \u201ccat\u201d arrives, and the experts wait.',
          'The router scores \u201ccat\u201d highest for E1, then E2, with E3 and E4 far behind.',
          'Softmax turns the scores into shares that add to 1, largest for E1.',
          'With one expert per token, only E1 runs for \u201ccat\u201d; the rest stay idle.',
          'All tokens routed: E1 holds the, cat and has, E4 holds 3, and E2 and E3 get nothing.'],
      2: ['The token \u201ccat\u201d arrives, and the experts wait.',
          'The router scores \u201ccat\u201d highest for E1, then E2, with E3 and E4 far behind.',
          'Softmax turns the scores into shares that add to 1, largest for E1.',
          'With two experts per token, E1 and E2 run for \u201ccat\u201d; the rest stay idle.',
          'All tokens routed twice: E1 holds the most chips; outlined pills mark the picks, dots the second picks.']
    };
    var CHANGE = {
      2: { 3: '\u201ccat\u201d now also runs E2, and the two gates are renormalized to add to 1.',
           4: 'Every token now also runs its second pick: E2 gains the and cat, E3 gains has, and E1 gains 3.' },
      1: { 3: '\u201ccat\u201d drops E2 and runs E1 alone, weighted by its raw share.',
           4: 'Second picks removed: E1 keeps the, cat and has, E4 keeps 3, and E2 and E3 go idle.' }
    };
    var step = 4, k = 1;

    function el(name, attrs, text, cls) {
      var e = document.createElementNS(NS, name);
      for (var a in attrs) e.setAttribute(a, attrs[a]);
      if (cls) e.setAttribute('class', cls);
      if (text != null) e.textContent = text;
      return e;
    }
    function sub(textEl, base, s) {
      textEl.appendChild(document.createTextNode(base));
      var ts = el('tspan', { 'baseline-shift': 'sub', 'font-size': '9.5' }, s);
      textEl.appendChild(ts);
      return textEl;
    }
    function markerEl(id, w, h, fill, refX) {
      var m = el('marker', { id: id, markerHeight: h, markerUnits: 'userSpaceOnUse', markerWidth: w, orient: 'auto-start-reverse', refX: refX == null ? 8 : refX, refY: 5, viewBox: '0 0 10 10' });
      var mp = el('path', { d: 'M0 0 L10 5 L0 10 z' });
      mp.setAttribute('style', 'fill:' + fill);
      m.appendChild(mp);
      return m;
    }
    function arrowEl(g, x1, y1, x2, y2, w, cls, marker, over) {
      var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy), ux = dx / L, uy = dy / L;
      g.appendChild(el('line', { x1: x1, y1: y1, x2: x2 - ux * over, y2: y2 - uy * over, 'stroke-width': w, 'marker-end': 'url(#' + marker + ')' }, null, cls));
    }
    function chip(g, x, y, w, label, cls) {
      g.appendChild(el('rect', { x: x, y: y, width: w, height: 30, rx: 15 }, null, cls || 'mo-chip'));
      g.appendChild(el('text', { x: x + w / 2, y: y + 20, 'text-anchor': 'middle' }, label, 'c-x mo-b'));
    }

    function draw(fadeK) {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      svg.appendChild(el('rect', { x: 1, y: 1, width: 638, height: 762, rx: 16, style: 'fill:var(--fig-bg);stroke:var(--fig-border);stroke-width:1.2px' }));
      var g = el('g', { transform: 'scale(1.7778)' });
      svg.appendChild(g);
      var defs = el('defs', {});
      defs.appendChild(markerEl('f-moeroute-arr', 5.6, 6.2, 'var(--fig-muted)'));
      defs.appendChild(markerEl('f-moeroute-arr-dim', 5.6, 6.2, 'var(--fig-grid)'));
      defs.appendChild(markerEl('f-moeroute-arr-gate', 6.5, 7.5, 'var(--fig-amber)', 0));
      g.appendChild(defs);
      var fade = function (node) { if (!reduce) node.setAttribute('class', (node.getAttribute('class') || '') + ' mo-in'); return node; };
      // tokens
      if (step < 4) {
        var gt = el('g', {}); chip(gt, 150, 6, 60, 'cat'); g.appendChild(step === 0 ? fade(gt) : gt);
        arrowEl(g, 180, 36, 180, 62, 1.0, 'mo-ar', 'f-moeroute-arr', 1.2);
      } else {
        var gt4 = el('g', {});
        for (var i = 0; i < 4; i++) chip(gt4, 24 + i * 84, 6, 60, TOK[i]);
        g.appendChild(gt4);
      }
      // router box
      g.appendChild(el('rect', { x: 60, y: 62, width: 240, height: 152, rx: 8 }, null, 'mo-rbox'));
      g.appendChild(el('text', { x: 72, y: 84 }, 'router', 'mo-b c-z'));
      var xs = [120, 160, 200, 240], gb = el('g', {});
      if (step === 1) {
        g.appendChild(el('line', { x1: 96, y1: 150, x2: 264, y2: 150 }, null, 'mo-base'));
        g.appendChild(el('text', { x: 288, y: 84, 'text-anchor': 'end' }, 'scores z', 'mo-sm c-z'));
        for (var j = 0; j < 4; j++) {
          var h = Math.abs(Z[j]) * 34, y = Z[j] >= 0 ? 150 - h : 150;
          gb.appendChild(el('rect', { x: xs[j] - 14, y: y, width: 28, height: Math.max(h, 1.5), rx: 2 }, null, 'b-z'));
          var ly = Z[j] >= 0 ? 150 - h - 6 : 150 + h + 15;
          gb.appendChild(sub(el('text', { x: xs[j], y: 198, 'text-anchor': 'middle' }, null, 'mo-sm c-e'), 'E', String(j + 1)));
        }
        g.appendChild(fade(gb));
      } else if (step >= 2) {
        g.appendChild(el('line', { x1: 96, y1: 180, x2: 264, y2: 180 }, null, 'mo-base'));
        g.appendChild(el('text', { x: 288, y: 84, 'text-anchor': 'end' }, step < 4 ? 'shares p, sum 1' : 'shares p of \u201ccat\u201d', 'mo-sm c-p'));
        for (var m = 0; m < 4; m++) {
          var hp = PV[m] * 150;
          gb.appendChild(el('rect', { x: xs[m] - 14, y: 180 - hp, width: 28, height: hp, rx: 2 }, null, 'b-p'));
          gb.appendChild(sub(el('text', { x: xs[m], y: 198, 'text-anchor': 'middle' }, null, 'mo-sm c-e'), 'E', String(m + 1)));
        }
        g.appendChild(step === 2 ? fade(gb) : gb);
      }
      // rest state: faint route from the router to each lit expert, behind the boxes
      if (step === 4) {
        ROUTED[k].forEach(function (lst, e) {
          if (lst.length) arrowEl(g, 180 + (BOX[e][0] === 4 ? -20 : 20), 214, BOX[e][0] + 86, BOX[e][1], 0.85, 'mo-dimar', 'f-moeroute-arr-dim', 1.2);
        });
      }
      // experts
      var lit = [false, false, false, false];
      if (step === 3) GATE[k].forEach(function (pr) { lit[pr[0]] = true; });
      if (step === 4) ROUTED[k].forEach(function (lst, e) { lit[e] = lst.length > 0; });
      for (var e = 0; e < 4; e++) {
        var bx = BOX[e][0], by = BOX[e][1];
        var cls = step < 3 ? 'mo-ebox' : (lit[e] ? 'mo-elit' : 'mo-edim');
        g.appendChild(el('rect', { x: bx, y: by, width: 172, height: 84, rx: 8 }, null, cls + ' mo-tr'));
        g.appendChild(sub(el('text', { x: bx + 10, y: by + 22 }, null, 'mo-b ' + (step >= 3 && !lit[e] ? 'c-mut' : 'c-e')), 'E', String(e + 1)));
        if (step >= 3 && !lit[e]) g.appendChild(el('text', { x: bx + 162, y: by + 22, 'text-anchor': 'end' }, 'idle', 'mo-sm c-mut'));
      }
      // step 4: arrows from the router to the lit experts, width = gate
      if (step === 3) {
        GATE[k].forEach(function (pr) {
          var e = pr[0], gv = parseFloat(pr[1]), tx = BOX[e][0] + 86, ga = el('g', {});
          arrowEl(ga, 180 + (e === 0 ? -20 : 20), 214, tx, 246, 1.1 + 6.5 * gv, 'mo-gar', 'f-moeroute-arr-gate', 8);
          g.appendChild((fadeK && e === 1) || !fadeK ? fade(ga) : ga);
        });
      }
      // step 5: chips inside experts, ring on first pick, dot on second
      if (step === 4) {
        ROUTED[k].forEach(function (lst, e) {
          lst.forEach(function (pr, n) {
            var cx = BOX[e][0] + 4 + n * 41, cy = BOX[e][1] + 40, gc = el('g', {});
            gc.appendChild(el('rect', { x: cx, y: cy, width: 38, height: 28, rx: 14 }, null, pr[1] ? 'mo-ring' : 'mo-chip'));
            gc.appendChild(el('text', { x: cx + 19, y: cy + 19, 'text-anchor': 'middle' }, TOK[pr[0]], 'mo-sm c-x mo-b'));
            if (!pr[1]) gc.appendChild(el('circle', { cx: cx + 36, cy: cy + 1, r: 4.5 }, null, 'mo-dot'));
            g.appendChild((fadeK ? !pr[1] : false) ? fade(gc) : gc);
          });
        });
      }
      svg.setAttribute('aria-label', TEXT[k][step]);
    }

    var dotBtns = [];
    for (var d = 0; d < 5; d++) {
      (function (d) {
        var b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('aria-label', 'Step ' + (d + 1) + ' of 5');
        b.appendChild(document.createElement('span'));
        b.addEventListener('click', function () { show(d); });
        dots.appendChild(b);
        dotBtns.push(b);
      })(d);
    }
    function show(s, fadeK) {
      step = s;
      draw(fadeK);
      dotBtns.forEach(function (b, i) { if (i === s) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
      prev.disabled = s === 0; next.disabled = s === 4;
      read.textContent = fadeK && CHANGE[k][s] ? CHANGE[k][s] : (fadeK ? 'One or two experts per token makes no difference until step 4. ' + TEXT[k][s] : TEXT[k][s]);
    }
    function setK(v) {
      if (v === k) return;
      k = v;
      bK1.setAttribute('aria-pressed', k === 1 ? 'true' : 'false');
      bK2.setAttribute('aria-pressed', k === 2 ? 'true' : 'false');
      show(step, true);
    }
    prev.addEventListener('click', function () { if (step > 0) show(step - 1); });
    next.addEventListener('click', function () { if (step < 4) show(step + 1); });
    bK1.addEventListener('click', function () { setK(1); });
    bK2.addEventListener('click', function () { setK(2); });
    function fitRead() {
      read.style.minHeight = '';
      var mx = 0, keep = read.textContent;
      [1, 2].forEach(function (kk) {
        TEXT[kk].concat([CHANGE[kk][3], CHANGE[kk][4]]).forEach(function (s) { read.textContent = s; mx = Math.max(mx, read.offsetHeight); });
      });
      read.style.minHeight = mx + 'px';
      read.textContent = keep;
    }
    var demo = document.getElementById('moeRoute');
    if (demo) demo.wtStep = function (ordinal) { show(Math.max(0, Math.min(4, ordinal | 0))); };
    show(4);
    fitRead();
    window.addEventListener('resize', fitRead);
  })();
  