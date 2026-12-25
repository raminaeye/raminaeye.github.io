
/* Shared bar drawing for the walkthrough and the decBars tool (logits, no digits shown). */
var SP = (function () {
  var NS = 'http://www.w3.org/2000/svg';
  var CTX = {
    unsure: { prompt: 'Write a story about a', w: ['dragon', 'robot', 'ghost', 'pirate', 'garden', 'clock', 'storm', 'spoon'], z: [2.0, 1.85, 1.6, 1.45, 1.2, .9, .6, -.6] },
    sure: { prompt: 'The capital of France is', w: ['Paris', 'a', 'the', 'located', 'known', 'home', 'not', 'Lyon'], z: [4.2, 2.4, 2.0, 1.4, 1.0, .5, .1, -.6] }
  };
  function softmax(z, t) { var m = Math.max.apply(null, z), e = z.map(function (x) { return Math.exp((x - m) / t); }), s = e.reduce(function (a, b) { return a + b; }, 0); return e.map(function (x) { return x / s; }); }
  function keepK(p, k) { return p.map(function (x, i) { return i < k; }); }
  function keepP(p, pt) { var acc = 0, done = false; return p.map(function (x) { if (done) return false; acc += x; if (acc >= pt) done = true; return true; }); }
  function keepM(p, pb) { var m = Math.max.apply(null, p); return p.map(function (x) { return x >= pb * m; }); }
  function renorm(p, keep) { var s = 0; p.forEach(function (x, i) { if (keep[i]) s += x; }); return p.map(function (x, i) { return keep[i] ? x / s : 0; }); }
  function el(t, a) { var e = document.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); return e; }
  function bars(svg, words, vals, opt) {
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    opt = opt || {};
    var H = opt.h || 70, top = opt.top || 6, base = top + H, n = words.length, cw = 360 / n;
    var lo = opt.min != null ? opt.min : (opt.signed ? Math.min(0, Math.min.apply(null, vals)) : 0), hi = opt.max || Math.max.apply(null, vals.map(Math.abs)), span = hi - lo || 1;
    var zeroY = base - H * (0 - lo) / span;
    words.forEach(function (w, i) {
      var v = vals[i], y1 = zeroY - H * v / span, y = Math.min(y1, zeroY), h = Math.abs(zeroY - y1);
      var c = opt.cls ? opt.cls[i] : 'sp-bp';
      if (opt.ghost && c === 'sp-bx') {
        var gy = base - H * opt.ghost[i] / span;
        svg.appendChild(el('rect', { x: (i * cw + cw * .2).toFixed(1), y: gy.toFixed(1), width: (cw * .6).toFixed(1), height: (base - gy).toFixed(1), rx: 1.5, 'class': 'sp-ghost' }));
      }
      svg.appendChild(el('rect', { x: (i * cw + cw * .2).toFixed(1), y: y.toFixed(1), width: (cw * .6).toFixed(1), height: h.toFixed(1), rx: 1.5, 'class': c }));
      var t = el('text', { x: (i * cw + cw / 2).toFixed(1), y: base + 14, 'text-anchor': 'middle' }); t.textContent = w; svg.appendChild(t);
      if (opt.ticks && c === 'sp-bp') svg.appendChild(el('polygon', { 'class': 'sp-kepttick', points: (i * cw + cw / 2 - 4) + ',' + (base + 18) + ' ' + (i * cw + cw / 2 + 4) + ',' + (base + 18) + ' ' + (i * cw + cw / 2) + ',' + (base + 23) }));
      if (opt.mark === i) svg.appendChild(el('polygon', { 'class': 'sp-mark', points: (i * cw + cw / 2 - 6) + ',' + (y - 10) + ' ' + (i * cw + cw / 2 + 6) + ',' + (y - 10) + ' ' + (i * cw + cw / 2) + ',' + (y - 2) }));
    });
    if (opt.signed) { svg.appendChild(el('line', { 'class': 'sp-zero', x1: 0, y1: zeroY.toFixed(1), x2: 360, y2: zeroY.toFixed(1) }));
      var zl = el('text', { x: 356, y: (zeroY - 4).toFixed(1), 'text-anchor': 'end', 'class': 'sp-s sp-zerolab' }); zl.textContent = '0'; svg.appendChild(zl); }
    if (opt.cut != null) { var cy = base - H * opt.cut / span; svg.appendChild(el('line', { 'class': 'sp-cut', x1: 0, y1: cy.toFixed(1), x2: 360, y2: cy.toFixed(1) }));
      if (opt.cutLabel) { var cl = el('text', { x: 356, y: top + 11, 'text-anchor': 'end', 'class': 'sp-s sp-lab' }); cl.textContent = opt.cutLabel; svg.appendChild(cl); } }
    if (opt.boundary != null && opt.boundary > 0 && opt.boundary < n) {
      var bx = opt.boundary * cw;
      var bnd = el('line', { 'class': 'sp-bound', x1: bx.toFixed(1), y1: top, x2: bx.toFixed(1), y2: base });
      svg.appendChild(bnd);
      if (opt.boundaryLabel) { var bl = el('text', { x: 356, y: top + 11, 'text-anchor': 'end', 'class': 'sp-s sp-lab' }); bl.textContent = opt.boundaryLabel; svg.appendChild(bl);
        var bb = bl.getBBox(); if (bx >= bb.x - 2 && bx <= bb.x + bb.width + 2) bnd.setAttribute('y1', top + 17); }
    }
    if (opt.label) { var l = el('text', { x: opt.labelLeft ? 4 : 356, y: top + 10, 'text-anchor': opt.labelLeft ? 'start' : 'end', 'class': 'sp-s' }); l.textContent = opt.label; svg.appendChild(l); }
  }
  return { CTX: CTX, softmax: softmax, keepK: keepK, keepP: keepP, keepM: keepM, renorm: renorm, bars: bars };
})();

/* One sampling step, start to finish for the story idea */
(function () {
  var svg = document.getElementById('swSvg'); if (!svg) return;
  var C = SP.CTX.unsure, TAU = 1.6, PB = .55;
  var z = C.z, zt = z.map(function (x) { return x / TAU; }), p = SP.softmax(z, TAU), keep = SP.keepM(p, PB), q = SP.renorm(p, keep);
  var mx = Math.max.apply(null, q) * 1.15, drawn = 1;
  var cls = keep.map(function (k) { return k ? 'sp-bp' : 'sp-bx'; });
  var WHAT = [
    'Why start here: every sampling step begins from these scores, before any dial or cut touches them.',
    'Why the dial first: it sets how bold this draw can be, before anyone is cut.',
    'Why chances next: every cut that follows reads chances, not raw scores.',
    'Why this cut: it is the guard that keeps the tail out of the draw.',
    'Why rescale here: the final draw needs odds that add up again.',
    'Why this last: this pick is the payoff the whole step was shaping.'
  ];
  var S = [
    { text: 'The prompt is Write a story about a. The candidates are dragon, robot, ghost, pirate, garden, clock, storm, spoon. One logit per token; only the order and gaps matter. The dashed line is zero, and spoon sits below it.', lines: [-1], v: z, o: { signed: true, min: -0.6, max: 2, cls: z.map(function () { return 'sp-bz'; }), label: 'logits' } },
    { text: 'Every logit is divided by the temperature, \u03c4 = 1.6. Above one, the gaps shrink, as the temperature line states.', lines: [0], terms: ['sym-tau'], v: zt, o: { signed: true, min: -0.6, max: 2, cls: z.map(function () { return 'sp-bz'; }), label: 'logits divided by \u03c4 = 1.6' } },
    { text: 'Softmax turns the scaled logits into chances over the eight candidates, all positive, adding to one.', lines: [0], terms: ['sym-p'], v: p, o: { max: mx, label: 'chances' } },
    { text: 'Min-p draws its bar at the fraction 0.55 of the top chance. Clock, storm and spoon fall under the line, turn grey, and are cut, as the min-p line states.', lines: [1], terms: ['sym-pb'], v: p, o: { max: mx, cls: cls, cut: PB * Math.max.apply(null, p), cutLabel: 'threshold 0.55 of the top', label: 'chances', labelLeft: true, ticks: true } },
    { text: 'Kept tokens rescale to share the whole chance; cut tokens drop to nothing, with dashed outlines at their pre-cut height, as the renormalize line states.', lines: [2], terms: ['sym-pp'], v: q, o: { max: mx, cls: cls, ghost: p, label: 'renormalized chances', ticks: true } },
    { text: 'One token is drawn, <em>robot</em>, marked in pink; clock, storm and spoon stay grey, as the draw line states. Robot is a close second to dragon, so its odds are nearly as good. See <a href="distributions.html#sampling">categorical draws</a>.', lines: [3], terms: ['sym-x'], v: q, o: { max: mx, cls: cls, ghost: p, mark: drawn, label: 'one draw', ticks: true } }
  ];
  var ARIA = [
    'Step 1 of 6, logits for eight candidate tokens: dragon, robot, ghost, pirate, garden, clock, storm and spoon. No token is cut yet; spoon sits below zero.',
    'Step 2 of 6, logits divided by temperature 1.6 for eight tokens: dragon, robot, ghost, pirate, garden, clock, storm and spoon. No token is cut yet.',
    'Step 3 of 6, chances for eight tokens: dragon, robot, ghost, pirate, garden, clock, storm and spoon. No token is cut yet.',
    'Step 4 of 6, min-p cut at 0.55 of the top chance: keeps 5 of 8 tokens, dragon, robot, ghost, pirate and garden; cuts 3, clock, storm and spoon, shown grey.',
    'Step 5 of 6, renormalized chances: 5 kept tokens, dragon, robot, ghost, pirate and garden, share the whole chance; 3 cut tokens, clock, storm and spoon, drop to nothing with dashed outlines.',
    'Step 6 of 6, one draw from the 5 kept tokens, dragon, robot, ghost, pirate and garden: robot is drawn and marked in pink; clock, storm and spoon stay grey and cut.'
  ];
  mdWalk('sampleWalkFig', S, function (i) { var o = S[i].o; o.h = 122; o.top = 20; SP.bars(svg, C.w, S[i].v, o); svg.setAttribute('aria-label', ARIA[i]); document.getElementById('swWhat').textContent = WHAT[i]; });
})();

/* decBars: top-k, top-p and min-p side by side */
(function () {
  var root = document.getElementById('decBarsTool'); if (!root) return;
  var TAUS = [.35, .5, .7, 1, 1.4, 2, 3], K = 3, PT = .9, PB = .1;
  var ctx = 'unsure', seed = 11;
  var tS = document.getElementById('dbTau'), read = document.getElementById('dbRead'), pr = document.getElementById('dbPrompt'), tauVal = document.getElementById('dbTauVal');
  function rng() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function draws(el, w, q) {
    el.innerHTML = '<span class="sp-dl">draws</span>';
    for (var d = 0; d < 6; d++) { var u = rng(), acc = 0, j = 0; for (; j < q.length; j++) { acc += q[j]; if (u < acc) break; } var s = document.createElement('span'); s.className = 'sp-chip'; s.textContent = w[Math.min(j, w.length - 1)]; el.appendChild(s); }
  }
  function count(k) { return k.filter(Boolean).length; }
  function upd() {
    var C = SP.CTX[ctx], t = TAUS[+tS.value], p = SP.softmax(C.z, t), mx = 1;
    seed = 11 + (ctx === 'sure' ? 1000 : 0) + (+tS.value) * 97;
    tauVal.textContent = '\u03c4 = ' + t;
    tS.setAttribute('aria-valuetext', 'temperature ' + t);
    pr.textContent = 'Prompt \u201c' + C.prompt + ' \u2026\u201d';
    var rows = [['dbK', SP.keepK(p, K), null, 'threshold, 3 kept'], ['dbP', SP.keepP(p, PT), null, 'threshold, 0.9 reached'], ['dbM', SP.keepM(p, PB), PB * Math.max.apply(null, p), 'threshold, 0.1 of the top']];
    var rowNames = ['Top-k row, keeps 3', 'Top-p row, reaches 0.9 of the chance', 'Min-p row, 0.1 of the top chance'];
    rows.forEach(function (r, ri) {
      var keep = r[1];
      var keptW = C.w.filter(function (w, i) { return keep[i]; }), cutW = C.w.filter(function (w, i) { return !keep[i]; });
      document.getElementById(r[0]).setAttribute('aria-label', rowNames[ri] + ', ' + (ctx === 'sure' ? 'confident' : 'unsure') + ' step at temperature ' + t + ': keeps ' + keptW.length + ' of 8 tokens, ' + keptW.join(', ') + '; cuts ' + cutW.length + (cutW.length ? ', ' + cutW.join(', ') : '') + '. Green is kept, grey is cut.');
      SP.bars(document.getElementById(r[0]), C.w, p, { max: mx, h: 48, top: 6, ticks: true, cls: keep.map(function (k) { return k ? 'sp-bp' : 'sp-bx'; }), cut: r[2], cutLabel: r[2] != null ? r[3] : null, boundary: r[2] == null ? count(keep) : null, boundaryLabel: r[2] == null ? r[3] : null });
      draws(document.getElementById(r[0] + 'd'), C.w, SP.renorm(p, keep));
    });
    var nk = count(rows[0][1]), np = count(rows[1][1]), nm = count(rows[2][1]);
    var sliver = rows.some(function (r) { return r[1].some(function (k, i) { return k && p[i] < 0.03; }); });
    read.textContent = (ctx === 'sure' ? 'Confident step. ' : 'Unsure step. ') + 'top-k keeps ' + nk + ', top-p keeps ' + np + ', min-p keeps ' + nm + '.' + (sliver ? ' A tick can mark a kept sliver with almost no chance.' : '') + (ctx === 'sure' && t === 3 ? ' At \u03c4 = 3 even the confident step is flat: top-p keeps 7 of 8 and min-p keeps all 8, while top-k still keeps 3.' : '');
  }
  var segs = root.querySelectorAll('#dbCtx button');
  for (var i = 0; i < segs.length; i++) segs[i].addEventListener('click', function () {
    ctx = this.getAttribute('data-c');
    for (var j = 0; j < segs.length; j++) { segs[j].classList.toggle('active', segs[j] === this); segs[j].setAttribute('aria-pressed', segs[j] === this ? 'true' : 'false'); }
    upd();
  });
  for (var j = 0; j < segs.length; j++) segs[j].setAttribute('aria-pressed', segs[j].classList.contains('active') ? 'true' : 'false');
  tS.addEventListener('input', upd);
  root.wtStep = function () {
    ctx = 'unsure'; tS.value = 3;
    for (var j = 0; j < segs.length; j++) {
      var on = segs[j].getAttribute('data-c') === ctx;
      segs[j].classList.toggle('active', on);
      segs[j].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    upd();
  };
  upd();
})();
