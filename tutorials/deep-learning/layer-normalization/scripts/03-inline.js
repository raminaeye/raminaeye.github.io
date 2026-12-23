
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
    o = o || {}; var x0 = 72, step = 31, lim = o.lim || 61;
    var t = el('text', { x: 72, y: y0 - lim - 10 }, g); t.textContent = label;
    el('line', { x1: x0 - 4, x2: x0 + D * step, y1: y0, y2: y0, 'class': 'lr-zero' }, g);
    var bars = [];
    for (var i = 0; i < D; i++) bars.push(el('rect', { x: x0 + i * step, width: 23, 'class': 'lr-bar ' + cls }, g));
    var m = el('line', { x1: x0 - 4, x2: x0 + D * step, 'class': 'lr-mean' }, g);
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
      var e = el('g', { transform: 'translate(' + (j * 213) + ',0)', id: 'normRmsExample-' + ['input','layernorm','rmsnorm'][j] }, g), base = 128, step = 11.8;
      var t = el('text', { x: 102, y: 32, 'text-anchor': 'middle' }, e); t.textContent = c[0];
      el('line', { x1: 8, x2: 198, y1: base, y2: base, 'class': 'lr-zero' }, e);
      var mu = 0; c[1].forEach(function (v) { mu += v; }); mu /= D;
      c[1].forEach(function (v, i) { var h = Math.max(-80, Math.min(80, v * 35)); el('rect', { x: 10 + i * step, width: 9, y: h >= 0 ? base - h : base, height: Math.max(1, Math.abs(h)), 'class': c[2] }, e); });
      el('line', { x1: 8, x2: 198, y1: base - mu * 35, y2: base - mu * 35, 'class': 'lr-mean' }, e);
    });
  })();
  /* Walkthrough */
  (function () { var g = document.querySelector('#lnWalk .lw-rows'); if (!g) return;
    var x = F.map(function (v) { return 1.2 * v + 1.0; });
    var setL = row(g, 102, 'LayerNorm', x, 'lr-ln', 35), setR = row(g, 284, 'RMSNorm', x, 'lr-rms', 35);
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
    var svg = fig.querySelector('svg'), g = fig.querySelector('.lt-rows'), off = 1.0, sc = 1.0, Y0 = 154, K = 32;
    var setI = row(g, Y0, 'one token\u2019s features', [], 'lr-in', K, { lim: 67 });
    var setL = row(g, 330, 'LayerNorm output', [], 'lr-ln', 26, { lim: 61 });
    var setR = row(g, 509, 'RMSNorm output', [], 'lr-rms', 26, { lim: 61 });
    var hO = fig.querySelector('.lt-off'), hS = fig.querySelector('.lt-sc'), rd = fig.querySelector('.lt-read');
    function offY() { return Y0 - Math.max(-67, Math.min(67, off * K)); }
    function draw() {
      var x = F.map(function (v) { return off + sc * v; });
      setI(x); setL(ln(x)); setR(rms(x));
      hO.setAttribute('cy', String(offY()));
      hS.setAttribute('x', String(72 + (sc - 0.3) / 1.3 * 478 - 16));
      hO.setAttribute('aria-valuenow', off.toFixed(1)); hS.setAttribute('aria-valuenow', sc.toFixed(1));
      hO.setAttribute('aria-valuetext', Math.abs(off) < 0.15 ? 'no shift' : off > 0 ? 'shifted up' : 'shifted down');
      hS.setAttribute('aria-valuetext', sc > 1.05 ? 'stretched' : sc < 0.95 ? 'squeezed' : 'unstretched');
      rd.textContent = Math.abs(off) < 0.15 ? 'No offset: LayerNorm and RMSNorm give the same output.' : 'Offset added: LayerNorm removes it; RMSNorm keeps it in the shape.';
    }
    function toY(ev) { var r = svg.getBoundingClientRect(); return (ev.clientY - r.top) * 576 / r.height; }
    function toX(ev) { var r = svg.getBoundingClientRect(); return (ev.clientX - r.left) * 640 / r.width; }
    function drag(h, fn) {
      h.addEventListener('pointerdown', function (e) { e.preventDefault(); h.setPointerCapture(e.pointerId);
        function mv(ev) { fn(ev); draw(); }
        function up() { h.removeEventListener('pointermove', mv); h.removeEventListener('pointerup', up); }
        h.addEventListener('pointermove', mv); h.addEventListener('pointerup', up); });
    }
    drag(hO, function (ev) { off = Math.max(-2, Math.min(2, (Y0 - toY(ev)) / K)); if (Math.abs(off) < 0.15) off = 0; });
    drag(hS, function (ev) { sc = Math.max(0.3, Math.min(1.6, 0.3 + (toX(ev) - 72) / 478 * 1.3)); });
    hO.addEventListener('keydown', function (e) { if (e.key === 'ArrowUp') off = Math.min(2, off + 0.2); else if (e.key === 'ArrowDown') off = Math.max(-2, off - 0.2); else return; if (Math.abs(off) < 0.1) off = 0; e.preventDefault(); draw(); });
    hS.addEventListener('keydown', function (e) { if (e.key === 'ArrowUp' || e.key === 'ArrowRight') sc = Math.min(1.6, sc + 0.1); else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') sc = Math.max(0.3, sc - 0.1); else return; e.preventDefault(); draw(); });
    draw();
  })();
})();
