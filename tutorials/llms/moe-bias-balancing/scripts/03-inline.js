
var BB = (function () {
  var NS = 'http://www.w3.org/2000/svg';
  function el(t, a, txt) { var e = document.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); if (txt) e.textContent = txt; return e; }
  function clear(s) { while (s.firstChild) s.removeChild(s.firstChild); }
  function loads(svg, L, y0, h, opt) {
    opt = opt || {};
    var mean = L.reduce(function (a, b) { return a + b; }, 0) / L.length, mx = opt.max || Math.max.apply(null, L) * 1.1;
    var host = opt.parent || svg;
    L.forEach(function (v, i) {
      var x = 22 + i * 42, hh = h * v / mx, cls = 'bb-load';
      if (opt.colour) cls += v > mean * 1.08 ? ' bb-over' : v < mean * .92 ? ' bb-under' : '';
      host.appendChild(el('rect', { 'class': cls, x: x, y: (y0 + h - hh).toFixed(1), width: 30, height: hh.toFixed(1), rx: 2 }));
      host.appendChild(el('text', { 'class': 'bb-s', x: x + 15, y: y0 + h + 14, 'text-anchor': 'middle' }, 'E' + (i + 1)));
    });
    if (opt.avg) { var ya = y0 + h - h * mean / mx; host.appendChild(el('line', { 'class': 'bb-avg', x1: 16, y1: ya.toFixed(1), x2: 352, y2: ya.toFixed(1) })); }
    if (opt.gap) {
      var top = Math.max.apply(null, L), it = L.indexOf(top), xg = 22 + it * 42 + 36;
      host.appendChild(el('line', { 'class': 'bb-gap', x1: xg, y1: (y0 + h - h * top / mx).toFixed(1), x2: xg, y2: (y0 + h - h * mean / mx).toFixed(1) }));
    }
  }
  return { el: el, clear: clear, loads: loads };
})();

/* Walkthrough */
(function () {
  var svg = document.getElementById('bwkSvg'); if (!svg) return;
  var SCORE = [.78, .74, .5, .46, .35, .3, .26, .2], BIAS = [-.02, -.02, .03, .03, .05, .05, .06, .06], BIAS2 = [-.07, -.07, .08, .08, .1, .1, .11, .11];
  var L1 = [70, 62, 20, 14, 8, 6, 4, 2], L2 = [26, 25, 23, 22, 21, 20, 22, 21];
  function draw(st) {
    BB.clear(svg);
    var defs = BB.el('defs', {}), mk = BB.el('marker', { id: 'fig-biaswalk-arr', markerHeight: 6, markerUnits: 'userSpaceOnUse', markerWidth: 6, orient: 'auto-start-reverse', refX: 9, refY: 5, viewBox: '0 0 10 10' });
    mk.appendChild(BB.el('path', { d: 'M0 0 L10 5 L0 10 z', style: 'fill:#a85a14;stroke:none' }));
    defs.appendChild(mk); svg.appendChild(defs);
    function grp(name) { var g = BB.el('g', { id: 'biaswalkfig-' + name }); svg.appendChild(g); return g; }
    var gLabel = grp('label'), gScores = grp('scores'), gBias = grp('bias'), gPicked = grp('picked'), gArrows = grp('arrows'), gLoads = grp('loads');
    gLabel.appendChild(BB.el('text', { 'class': 'bb-b', x: 10, y: 16 }, st.top));
    var bias = st.bias2 ? BIAS2 : BIAS, sum = SCORE.map(function (s, i) { return s + (st.bias ? bias[i] : 0); });
    var order = sum.map(function (v, i) { return i; }).sort(function (a, b) { return sum[b] - sum[a]; }).slice(0, 2);
    SCORE.forEach(function (s, i) {
      var x = 22 + i * 42, h = 100 * s, y = 128 - h;
      gScores.appendChild(BB.el('rect', { 'class': 'bb-score', x: x, y: y.toFixed(1), width: 30, height: h.toFixed(1), rx: 2 }));
      gScores.appendChild(BB.el('text', { 'class': 'bb-s', x: x + 15, y: 142, 'text-anchor': 'middle' }, 'E' + (i + 1)));
      if (st.bias) { var bh = 100 * Math.abs(bias[i]); gBias.appendChild(BB.el('rect', { 'class': 'bb-bias', x: x, y: (bias[i] > 0 ? y - bh : y).toFixed(1), width: 30, height: bh.toFixed(1) })); }
      if (st.pick && order.indexOf(i) >= 0) gPicked.appendChild(BB.el('rect', { 'class': 'bb-pick', x: x - 3, y: (y - 3 - (st.bias && bias[i] > 0 ? 100 * bias[i] : 0)).toFixed(1), width: 36, height: (128 - y + 6 + (st.bias && bias[i] > 0 ? 100 * bias[i] : 0)).toFixed(1), rx: 3 }));
      if (st.arrows) gArrows.appendChild(BB.el('path', { 'class': 'bb-nudge', d: BIAS2[i] > BIAS[i] ? 'M' + (x + 15) + ' 170 V148.6' : 'M' + (x + 15) + ' 148 V169.4', 'marker-end': 'url(#fig-biaswalk-arr)' }));
    });
    if (st.loads) {
      gLoads.appendChild(BB.el('text', { 'class': 'bb-b', x: 10, y: 186 }, st.loadsLabel));
      BB.loads(svg, st.loads, 196, 96, { avg: st.avg, colour: st.colour, gap: st.gap, max: 77, parent: gLoads });
    }
  }
  var S = [
    { text: 'The router scores one token against every expert, each between zero and one, the sigmoid score line.', lines: [0], terms: ['sym-s', 'sym-z'], d: { top: 'one token\u2019s scores' } },
    { text: 'Each expert&rsquo;s bias is added on top, and the two highest totals are picked, the bias pick line.', lines: [1], terms: ['sym-b'], d: { top: 'scores plus bias', bias: 1, pick: 1 } },
    { text: 'Weights come from the green scores alone; the orange bias is ignored, the gate line.', lines: [2], terms: ['sym-g', 'sym-s'], d: { top: 'gates use the green part only', bias: 1, pick: 1 } },
    { text: 'The step ends. Counting every token&rsquo;s picks gives each load: the first experts are swamped.', lines: [5], terms: ['sym-l'], d: { top: 'scores plus bias', bias: 1, pick: 1, loads: L1, loadsLabel: 'load in this step' } },
    { text: 'The dashed line is the average load. Red experts are above it, blue ones below.', lines: [5], terms: ['sym-l'], d: { top: 'scores plus bias', bias: 1, pick: 1, loads: L1, loadsLabel: 'load in this step', avg: 1, colour: 1 } },
    { text: 'Every bias moves one notch: down for red experts, up for blue ones (the bias update line).', lines: [3], terms: ['sym-b'], d: { top: 'biases after the update', bias: 1, bias2: 1, arrows: 1, loads: L1, loadsLabel: 'load in this step', avg: 1, colour: 1 } },
    { text: 'Next step, the same kind of tokens spread to idle experts; loads close in on the average.', lines: [1], terms: ['sym-b'], d: { top: 'scores plus bias, next step', bias: 1, bias2: 1, pick: 1, loads: L2, loadsLabel: 'load in the next step', avg: 1, colour: 1 } },
    { text: 'MaxVio measures the tallest bar&rsquo;s excess over the average; it has now shrunk, by the MaxVio measure.', lines: [4], terms: ['sym-l'], d: { top: 'scores plus bias, next step', bias: 1, bias2: 1, pick: 1, loads: L2, loadsLabel: 'load in the next step', avg: 1, gap: 1 } }
  ];
  mdWalk('biasWalkFig', S, function (i) { draw(S[i].d); });
})();

/* Tool: an illustrative router with a fixed pool of tokens; the bias is updated by the bias update line after every step. */
(function () {
  var svg = document.getElementById('mbsSvg'); if (!svg) return;
  var gS = document.getElementById('mbsG'), tS = document.getElementById('mbsT'), play = document.getElementById('mbsPlay'), read = document.getElementById('mbsRead');
  var G = [0.0001, 0.0003, 0.001, 0.003, 0.01, 0.03, 0.1], STEPS = 200, N = 8, TOK = 512, base = [0.9, 0.6, 0.35, 0.1, -0.1, -0.3, -0.55, -0.8];
  var seed = 12345; function rnd() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
  function gauss() { var u = rnd() || 1e-9, w = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * w); }
  var P = []; for (var q = 0; q < TOK; q++) { var row = []; for (var i = 0; i < N; i++) row.push(1 / (1 + Math.exp(-(base[i] + gauss())))); P.push(row); }
  var cache = {};
  function sim(g) {
    if (cache[g]) return cache[g];
    var b = new Array(N).fill(0), mv = [], LS = [];
    for (var t = 0; t < STEPS; t++) {
      var load = new Array(N).fill(0);
      for (var j = 0; j < TOK; j++) {
        var r = P[j], a = 0, c = -1, k;
        for (k = 1; k < N; k++) if (r[k] + b[k] > r[a] + b[a]) a = k;
        for (k = 0; k < N; k++) if (k !== a && (c < 0 || r[k] + b[k] > r[c] + b[c])) c = k;
        load[a]++; load[c]++;
      }
      var mean = 2 * TOK / N; mv.push((Math.max.apply(null, load) - mean) / mean); LS.push(load);
      for (k = 0; k < N; k++) b[k] += g * Math.sign(mean - load[k]);
    }
    return (cache[g] = { mv: mv, loads: LS });
  }
  var REF = 2, SW = 6;
  function smooth(mv) {
    if (mv.sm) return mv.sm;
    var s = [], lo = [], hi = [];
    for (var t = 0; t < mv.length; t++) {
      var a = Math.max(0, t - SW), b = Math.min(mv.length - 1, t + SW), m = 0, mn = Infinity, mx = -Infinity;
      for (var i = a; i <= b; i++) { m += mv[i]; mn = Math.min(mn, mv[i]); mx = Math.max(mx, mv[i]); }
      s.push(m / (b - a + 1)); lo.push(mn); hi.push(mx);
    }
    return (mv.sm = { s: s, lo: lo, hi: hi });
  }
  function yv(v, y0, h) { return (y0 + h - h * Math.min(1, v / 1.2)).toFixed(1); }
  function path(mv, x0, y0, w, h, upto) {
    var d = '', s = smooth(mv).s;
    for (var t = 0; t <= upto; t++) d += (t ? ' L' : 'M') + (x0 + w * t / (STEPS - 1)).toFixed(1) + ' ' + yv(s[t], y0, h);
    return d;
  }
  function band(mv, x0, y0, w, h, upto) {
    var S = smooth(mv), d = '', t;
    for (t = 0; t <= upto; t++) d += (t ? ' L' : 'M') + (x0 + w * t / (STEPS - 1)).toFixed(1) + ' ' + yv(S.hi[t], y0, h);
    for (t = upto; t >= 0; t--) d += ' L' + (x0 + w * t / (STEPS - 1)).toFixed(1) + ' ' + yv(S.lo[t], y0, h);
    return d + ' Z';
  }
  function verdict(mv, t) {
    var lo = Math.max(1, t - 19), m = 0, sw = 0;
    for (var i = lo; i <= t; i++) { m += mv[i]; sw += Math.abs(mv[i] - mv[i - 1]); }
    m /= (t - lo + 1); sw /= (t - lo + 1);
    if (t < 1) return 'At the start the router piles tokens onto its favourite experts.';
    if (sw > 0.04) return 'The loads are swinging: each update overshoots, so the busiest expert keeps changing.';
    if (m > 0.25) return 'Still unbalanced: the biases have not moved far enough yet.';
    return 'Balanced and steady: every expert carries close to an even share.';
  }
  function draw() {
    var g = G[+gS.value], t = +tS.value, r = sim(g), ref = sim(G[REF]);
    BB.clear(svg);
    function grp(name) { var g = BB.el('g', { id: 'moebias-' + name }); svg.appendChild(g); return g; }
    var gLabel = grp('label'), gLoads = grp('loads'), gCurve = grp('curve');
    gLabel.appendChild(BB.el('text', { 'class': 'bb-b', x: 10, y: 16 }, 'load per expert at this point'));
    BB.loads(svg, r.loads[t], 24, 110, { avg: 1, colour: 1, max: 2 * TOK / N * 2.4, parent: gLoads });
    var x0 = 44, y0 = 178, w = 300, h = 110;
    gCurve.appendChild(BB.el('path', { 'class': 'bb-ax', d: 'M' + x0 + ' ' + y0 + ' V' + (y0 + h) + ' H' + (x0 + w) }));
    gCurve.appendChild(BB.el('text', { 'class': 'bb-s', x: x0 + w / 2, y: y0 + h + 16, 'text-anchor': 'middle' }, 'training steps'));
    gCurve.appendChild(BB.el('text', { 'class': 'bb-s', x: 14, y: y0 + h / 2, transform: 'rotate(-90 14 ' + (y0 + h / 2) + ')', 'text-anchor': 'middle' }, 'imbalance'));
    gCurve.appendChild(BB.el('path', { 'class': 'bb-ref', d: path(ref.mv, x0, y0, w, h, STEPS - 1) }));
    gCurve.appendChild(BB.el('path', { 'class': 'bb-swing', d: band(r.mv, x0, y0, w, h, t) }));
    gCurve.appendChild(BB.el('path', { 'class': 'bb-cur', d: path(r.mv, x0, y0, w, h, t) }));
    var xn = x0 + w * t / (STEPS - 1);
    gCurve.appendChild(BB.el('line', { 'class': 'bb-now', x1: xn.toFixed(1), y1: y0, x2: xn.toFixed(1), y2: y0 + h }));
    gCurve.appendChild(BB.el('circle', { 'class': 'bb-mk', cx: xn.toFixed(1), cy: yv(smooth(r.mv).s[t], y0, h), r: 4 }));
    document.getElementById('mbsGVal').textContent = '= ' + g;
    document.getElementById('mbsTVal').textContent = t + ' of ' + (STEPS - 1);
    gS.setAttribute('aria-valuetext', 'update speed gamma ' + g);
    tS.setAttribute('aria-valuetext', 'training step ' + t + ' of ' + (STEPS - 1));
    read.textContent = 'Step ' + t + ' at update speed ' + g + '. ' + verdict(r.mv, t);
  }
  var playing = false, last = 0, beat = 0;
  function frame(ts) {
    beat = Date.now();
    if (!playing) return;
    if (ts - last > 2100) { last = ts; var t = +tS.value + 20; if (t >= STEPS - 1) { t = STEPS - 1; playing = false; play.innerHTML = '&#9654;'; } tS.value = t; draw(); }
    requestAnimationFrame(frame);
  }
  function start() { if (+tS.value >= STEPS - 1) tS.value = 0; last = performance.now(); draw(); playing = true; play.innerHTML = '&#10074;&#10074;'; requestAnimationFrame(frame); }
  play.addEventListener('click', function () { if (playing && Date.now() - beat < 500) { playing = false; play.innerHTML = '&#9654;'; } else start(); });
  gS.addEventListener('input', draw); tS.addEventListener('input', function () { playing = false; play.innerHTML = '&#9654;'; draw(); });
  var demo = document.getElementById('moeBias');
  if (demo) demo.wtStep = function (ordinal) { playing = false; tS.value = String([0, 50, 120, 199][Math.max(0, Math.min(3, ordinal | 0))]); draw(); };
  draw();
})();
