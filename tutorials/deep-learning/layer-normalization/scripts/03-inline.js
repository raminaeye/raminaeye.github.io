
(function () {
  var NS = 'http://www.w3.org/2000/svg', D = 16;
  var F = [1.1, -0.4, 0.7, -1.3, 0.2, 1.6, -0.9, 0.3, -0.2, 0.9, -1.5, 0.5, -0.6, 1.2, -0.8, -0.8];
  var GAIN = [1.2, 0.8, 1, 1.1, 0.9, 1.3, 1, 0.7, 1, 1.2, 0.9, 1, 1.1, 0.8, 1, 0.9];
  (function () { var m = 0; F.forEach(function (v) { m += v; }); m /= D; F = F.map(function (v) { return v - m; }); })();
  function el(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, String(a[k])); if (p) p.appendChild(e); return e; }
  function stats(x) { var mu = 0, ms = 0; x.forEach(function (v) { mu += v; ms += v * v; }); mu /= D; ms /= D; return { mu: mu, sd: Math.sqrt(Math.max(ms - mu * mu, 0) + 1e-5), rms: Math.sqrt(ms + 1e-5) }; }
  function ln(x) { var s = stats(x); return x.map(function (v) { return (v - s.mu) / s.sd; }); }
  function rms(x) { var s = stats(x); return x.map(function (v) { return v / s.rms; }); }
  function row(g, y0, label, vals, cls, k, o) {
    o = o || {}; var x0 = 45, step = 19.375, lim = o.lim || 38.125;
    var t = el('text', { x: 45, y: y0 - lim - 6.25 }, g); t.textContent = label;
    el('line', { x1: x0 - 2.5, x2: x0 + D * step, y1: y0, y2: y0, 'class': 'lr-zero' }, g);
    var bars = [];
    for (var i = 0; i < D; i++) bars.push(el('rect', { x: x0 + i * step, width: 14.375, 'class': 'lr-bar ' + cls }, g));
    var m = el('line', { x1: x0 - 2.5, x2: x0 + D * step, 'class': 'lr-mean' }, g);
    function set(v, skip) { var mu = 0; v.forEach(function (a) { mu += a; }); mu /= D;
      for (var i = 0; i < D; i++) { var h = Math.max(-lim, Math.min(lim, v[i] * k)); bars[i].setAttribute('y', String(h >= 0 ? y0 - h : y0)); bars[i].setAttribute('height', String(Math.max(1, Math.abs(h)))); bars[i].setAttribute('class', 'lr-bar ' + (skip ? 'lr-skip' : cls)); }
      var my = y0 - Math.max(-lim, Math.min(lim, mu * k)); m.setAttribute('y1', String(my)); m.setAttribute('y2', String(my)); }
    if (vals.length) set(vals); set.label = t; return set;
  }
  /* Figure 3: static three panels */
  (function () { var g = document.querySelector('#normRmsExample .rx-rows'); if (!g) return;
    var x = F.map(function (v) { return v + 1.1; });
    var cols = [['input', x, 'lr-in'], ['LayerNorm', ln(x), 'lr-ln'], ['RMSNorm', rms(x), 'lr-rms']];
    cols.forEach(function (c, j) {
      var e = el('g', { transform: 'translate(' + (j * 133.125) + ',0)', id: 'normRmsExample-' + ['input','layernorm','rmsnorm'][j] }, g), base = 80, step = 7.375;
      var t = el('text', { x: 63.75, y: 20, 'text-anchor': 'middle' }, e); t.textContent = c[0];
      el('line', { x1: 5, x2: 123.75, y1: base, y2: base, 'class': 'lr-zero' }, e);
      var mu = 0; c[1].forEach(function (v) { mu += v; }); mu /= D;
      c[1].forEach(function (v, i) { var h = Math.max(-50, Math.min(50, v * 21.875)); el('rect', { x: 6.25 + i * step, width: 5.625, y: h >= 0 ? base - h : base, height: Math.max(1, Math.abs(h)), 'class': c[2] }, e); });
      el('line', { x1: 5, x2: 123.75, y1: base - mu * 21.875, y2: base - mu * 21.875, 'class': 'lr-mean' }, e);
    });
  })();
  /* Walkthrough */
  (function () { var g = document.querySelector('#lnWalk .lw-rows'); if (!g) return;
    var x = F.map(function (v) { return 1.2 * v + 1.0; });
    var setL = row(g, 63.75, 'LayerNorm', x, 'lr-ln', 21.875), setR = row(g, 177.5, 'RMSNorm', x, 'lr-rms', 21.875);
    var mu = stats(x).mu, cent = x.map(function (v) { return v - mu; });
    var LNs = [x, cent, ln(x), ln(x).map(function (v, i) { return v * GAIN[i]; })];
    var RMs = [x, x, rms(x), rms(x).map(function (v, i) { return v * GAIN[i]; })];
    siteWalk('lnWalk', { n: 4, eq: [[], [0], [1], [2]], read: [
      'One token\u2019s features, the same input in both rows. The dashed line is the mean.',
      'LayerNorm subtracts the mean, so its row is centered on zero. RMSNorm skips this step.',
      'LayerNorm divides by the spread; RMSNorm divides by the root mean square and keeps its offset.',
      'Both multiply each feature by its learned gain.'],
      on: function (s) { setL(LNs[s - 1]); setR(RMs[s - 1], s === 2); setR.label.textContent = s === 2 ? 'RMSNorm (skips this step)' : 'RMSNorm'; } });
  })();
  /* Tool */
  (function () { var fig = document.getElementById('lnRmsFig'); if (!fig) return;
    var svg = fig.querySelector('svg'), g = fig.querySelector('.lt-rows'), off = 1.0, sc = 1.0, Y0 = 96.25, K = 20;
    var setI = row(g, Y0, 'one token\u2019s features', [], 'lr-in', K, { lim: 41.875 });
    var setL = row(g, 206.25, 'LayerNorm output', [], 'lr-ln', 16.25, { lim: 38.125 });
    var setR = row(g, 318.125, 'RMSNorm output', [], 'lr-rms', 16.25, { lim: 38.125 });
    var hO = fig.querySelector('.lt-off'), hS = fig.querySelector('.lt-sc'), rd = fig.querySelector('.lt-read');
    function offY() { return Y0 - Math.max(-41.875, Math.min(41.875, off * K)); }
    function draw() {
      var x = F.map(function (v) { return off + sc * v; });
      setI(x); setL(ln(x)); setR(rms(x));
      hO.setAttribute('cy', String(offY()));
      hS.setAttribute('x', String(45 + (sc - 0.3) / 1.3 * 298.75 - 10));
      hO.setAttribute('aria-valuenow', off.toFixed(1)); hS.setAttribute('aria-valuenow', sc.toFixed(1));
      hO.setAttribute('aria-valuetext', Math.abs(off) < 0.15 ? 'no shift' : off > 0 ? 'shifted up' : 'shifted down');
      hS.setAttribute('aria-valuetext', sc > 1.05 ? 'stretched' : sc < 0.95 ? 'squeezed' : 'unstretched');
      var rm = 0; rms(x).forEach(function (v) { rm += v; }); rm /= D;
      rd.textContent = (Math.abs(off) < 0.15 ? 'No offset: LayerNorm and RMSNorm give the same output.' : 'Offset added: LayerNorm removes it; RMSNorm keeps it in the shape.') + ' Offset ' + off.toFixed(1) + ', stretch ' + sc.toFixed(1) + ' times. LayerNorm output mean 0.00, RMSNorm output mean ' + rm.toFixed(2) + '.';
    }
    function toY(ev) { var r = svg.getBoundingClientRect(); return (ev.clientY - r.top) * 360 / r.height; }
    function toX(ev) { var r = svg.getBoundingClientRect(); return (ev.clientX - r.left) * 400 / r.width; }
    function drag(h, fn) {
      h.addEventListener('pointerdown', function (e) { e.preventDefault(); h.setPointerCapture(e.pointerId);
        function mv(ev) { fn(ev); draw(); }
        function up() { h.removeEventListener('pointermove', mv); h.removeEventListener('pointerup', up); }
        h.addEventListener('pointermove', mv); h.addEventListener('pointerup', up); });
    }
    drag(hO, function (ev) { off = Math.max(-2, Math.min(2, (Y0 - toY(ev)) / K)); if (Math.abs(off) < 0.15) off = 0; });
    drag(hS, function (ev) { sc = Math.max(0.3, Math.min(1.6, 0.3 + (toX(ev) - 45) / 298.75 * 1.3)); });
    hO.addEventListener('keydown', function (e) { if (e.key === 'ArrowUp') off = Math.min(2, off + 0.2); else if (e.key === 'ArrowDown') off = Math.max(-2, off - 0.2); else return; if (Math.abs(off) < 0.1) off = 0; e.preventDefault(); draw(); });
    hS.addEventListener('keydown', function (e) { if (e.key === 'ArrowUp' || e.key === 'ArrowRight') sc = Math.min(1.6, sc + 0.1); else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') sc = Math.max(0.3, sc - 0.1); else return; e.preventDefault(); draw(); });
    var stepFn = function (ordinal) { var p = [[0, 1], [1, 1], [1, 1.6]][Math.max(0, Math.min(2, ordinal | 0))]; off = p[0]; sc = p[1]; draw(); };
    fig.wtStep = stepFn; document.getElementById('lnRmsTool').wtStep = stepFn;
    draw();
  })();
})();
(function () {
  var fig = document.getElementById('lnDist'); if (!fig) return;
  var NS = 'http://www.w3.org/2000/svg';
  var sl = fig.querySelector('#lnGain'), rd = fig.querySelector('.lnDist-read');
  var pin = fig.querySelector('.ld-in'), pout = fig.querySelector('.ld-out'), gd = fig.querySelector('.ld-dots');
  var raw = [-0.6, 0.1, 0.5, 0.8, 1.0, 1.2, 1.4, 1.7, 2.0, 2.4, 0.3, 1.9];
  var mu = raw.reduce(function (a, b) { return a + b; }, 0) / raw.length;
  var sd = Math.sqrt(raw.reduce(function (a, b) { return a + (b - mu) * (b - mu); }, 0) / raw.length);
  function X(v) { return 210 + v * 39.5; }
  function curve(m, s) { var d = '';
    for (var i = 0; i <= 80; i++) { var v = -4 + i * 0.10625;
      var y = 248 - 160 * Math.exp(-(v - m) * (v - m) / (2 * s * s)) / s;
      d += (i ? 'L' : 'M') + X(v).toFixed(1) + ' ' + Math.max(52, y).toFixed(1) + ' '; }
    return d; }
  var dots = raw.map(function () { var c = document.createElementNS(NS, 'circle');
    c.setAttribute('r', '5'); c.setAttribute('style', 'fill:var(--fig-teal);stroke:var(--fig-bg);stroke-width:1.5px'); gd.appendChild(c); return c; });
  var rawDots = raw.map(function (v) { var c = document.createElementNS(NS, 'circle');
    c.setAttribute('r', '4'); c.setAttribute('cx', X(v)); c.setAttribute('cy', '238');
    c.setAttribute('style', 'fill:var(--fig-amber);stroke:var(--fig-bg);stroke-width:1.5px'); gd.appendChild(c); return c; });
  function draw() { var t = +sl.value / 100, gain = 0.35 + 1.5 * t, bias = 0.3;
    pin.setAttribute('d', curve(mu, sd)); pout.setAttribute('d', curve(bias, gain));
    dots.forEach(function (c, i) { var v = gain * (raw[i] - mu) / sd + bias;
      c.setAttribute('cx', X(v)); c.setAttribute('cy', '222'); });
    sl.setAttribute('aria-valuetext', 'learned gain ' + gain.toFixed(2));
    rd.textContent = (t < 0.3 ? 'With a small learned gain the teal dots huddle near the shift, narrower than the raw token. The raw amber dots never move.' :
      t < 0.75 ? 'LayerNorm centers the token at zero, then the learned gain stretches the teal curve and dots to a chosen spread. The raw amber dots never move.' :
      'With a large learned gain the teal curve spreads wider than the raw token, undoing the squeeze where that helps. The raw amber dots never move.') + ' Learned gain ' + gain.toFixed(2) + ', so the teal spread is ' + gain.toFixed(2) + ' against the raw spread ' + sd.toFixed(2) + '.';
  }
  sl.addEventListener('input', draw);
  var demo = document.getElementById('lnDistTool');
  if (demo) demo.wtStep = function (o) { sl.value = [10, 55, 95][Math.max(0, Math.min(2, o | 0))]; draw(); };
  draw();
})();
