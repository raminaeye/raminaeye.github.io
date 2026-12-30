
(function () {
  var svg = document.getElementById('aiSvg'); if (!svg) return;
  var K = window.OPK, sl = document.getElementById('aiSteep'), seg = document.getElementById('aiSeg'), rd = document.getElementById('aiRead');
  var mode = 'on', st = {}, N = 3000, b1 = 0.9, b2 = 0.999, X0 = 64, X1 = 332;
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  var NZ = (function () { var r = rng(7), o = []; for (var i = 0; i < 2 * N; i++) o.push(r() - 0.5); return o; })();
  function X(t) { return X0 + Math.log(t) / Math.log(N) * (X1 - X0); }
  function Yg(l) { return 92 - (l + 0.4) / 3.8 * 66; }      /* log10 gradient size, -0.4..3.4 */
  function Ys(r) { var l = Math.max(-3.2, Math.min(1.2, Math.log(r) / Math.LN10)); return 282 - (l + 3.2) / 4.4 * 150; }
  function steepWord(s) { return s < 0.3 ? 'same' : s < 1.3 ? 'steeper' : s < 2.3 ? 'much steeper' : 'far steeper'; }
  var lblV = document.getElementById('aiSteepVal');
  function run(s) {
    var size = [Math.pow(10, s), 1], m = [0, 0], v = [0, 0], out = { g: [[], []], st: [[], []] };
    for (var t = 1; t <= N; t++) {
      for (var i = 0; i < 2; i++) {
        var g = size[i] * (1 + 0.6 * NZ[2 * t - 2 + i]);
        m[i] = b1 * m[i] + (1 - b1) * g; v[i] = b2 * v[i] + (1 - b2) * g * g;
        var r = mode === 'on' ? (m[i] / (1 - Math.pow(b1, t))) / Math.sqrt(v[i] / (1 - Math.pow(b2, t))) : m[i] / Math.sqrt(v[i]);
        out.g[i].push(Math.log(Math.abs(g)) / Math.LN10); out.st[i].push(Math.abs(r));
      }
    }
    return out;
  }
  var COL = ['var(--fig-rose)', 'var(--fig-blue)'], NAME = ['steep axis', 'shallow axis'];
  function draw(r, upto) {
    var h = K.tx(4, 16, 'gradient size', 15.5, 'start', 'var(--fig-muted)');
    h += K.ln(X0, 94, X1, 94, 'var(--fig-grid)', 1);
    for (var i = 0; i < 2; i++) {
      var p = []; for (var t = 1; t <= upto; t += (t < 50 ? 1 : 8)) p.push([X(t), Yg(r.g[i][t - 1])]);
      if (p.length > 1) h += K.pl(p, COL[i], 1.6, null, 0.8);
      h += K.tx(X1, (i === 0 ? Yg(r.g[0][N - 1]) - 8 : Yg(0) + 18), NAME[i], 15.5, 'end', COL[i], 1);
    }
    h += K.tx(4, 122, 'Adam&#8217;s step length', 15.5, 'start', 'var(--fig-muted)');
    h += K.ln(X0, 282, X1, 282, 'var(--fig-muted)', 1.5) + K.ln(X0, 130, X0, 282, 'var(--fig-muted)', 1.5);
    h += K.ln(X0, Ys(1), X1, Ys(1), 'var(--fig-violet)', 1, '2 4') + K.tx(X0 - 6, Ys(1) + 5, '\u03b1', 15.5, 'end', 'var(--fig-violet)', 1);
    h += K.tx(X0 - 6, 146, 'longer', 15.5, 'end', 'var(--fig-muted)') + K.tx(X0 - 6, 278, 'shorter', 15.5, 'end', 'var(--fig-muted)');
    if (mode === 'off') {
      var f = []; for (var t = 1; t <= upto; t += (t < 50 ? 1 : 8)) f.push([X(t), Ys((1 - Math.pow(b1, t)) / Math.sqrt(1 - Math.pow(b2, t)))]);
      if (f.length > 1) h += K.pl(f, 'var(--fig-muted)', 5, null, 0.35);
    }
    /* SGD with its rate set so the steep axis steps alpha: the shallow axis steps alpha over the steepness ratio */
    var ys = Ys(1 / r.ratio);
    h += K.ln(X0, ys, X1, ys, 'var(--fig-muted)', 3.5, '2 5');
    h += K.tx(X1, ys + (ys > 262 ? -8 : 20), 'SGD, shallow axis', 15.5, 'end', 'var(--fig-muted)', 1);
    for (var i = 1; i >= 0; i--) {
      var q = []; for (var t = 1; t <= upto; t += (t < 50 ? 1 : 8)) q.push([X(t), Ys(r.st[i][t - 1])]);
      if (q.length > 1) h += K.pl(q, COL[i], 2.2, i === 1 ? '6 4' : null);
    }
    h += K.tx(X1, 304, 'training steps (log scale)', 15.5, 'end', 'var(--fig-muted)');
    h += K.ln(X0, 320, X0 + 22, 320, 'var(--fig-rose)', 2.2) + K.tx(X0 + 26, 325, 'steep', 15.5, 'start', 'var(--fig-rose)');
    h += K.ln(X0 + 88, 320, X0 + 110, 320, 'var(--fig-blue)', 2.2, '6 4') + K.tx(X0 + 114, 325, 'shallow', 15.5, 'start', 'var(--fig-blue)');
    h += K.ln(X0 + 186, 320, X0 + 208, 320, 'var(--fig-muted)', 3.5, '2 5') + K.tx(X0 + 212, 325, 'SGD', 15.5, 'start', 'var(--fig-muted)');
    svg.innerHTML = h;
  }
  function go() {
    K.seg(seg, mode);
    var s = parseFloat(sl.value);
    if (lblV) lblV.textContent = steepWord(s);
    sl.setAttribute('aria-valuetext', steepWord(s) + ', steep axis gradient ' + Math.round(Math.pow(10, s)) + ' times the shallow axis');
    var r = run(s); r.ratio = Math.pow(10, s);
    var sgd = s < 0.3 ? 'about as long' : s < 1.3 ? 'shorter' : s < 2.3 ? 'much shorter' : 'far shorter';
    rd.innerHTML = (mode === 'on' ? 'Adam&#8217;s steps: <strong>equal on both axes</strong>, about \u03b1 from the first step.' : 'Adam&#8217;s steps: equal on both axes, but <strong>too long at the start</strong>.') + ' The steep axis gradient is <strong>' + Math.round(Math.pow(10, s)) + (Math.round(Math.pow(10, s)) === 1 ? ' time</strong> the shallow one' : ' times</strong> the shallow one') + ', so SGD&#8217;s shallow-axis step is <strong>' + sgd + '</strong>.';
    if (window.siteMath) window.siteMath.typeset(rd);
    window.OPANIM(st, N, 2200, function (u) { draw(r, u); });
  }
  document.getElementById('optAdamInside').wtStep = function (ordinal) { var v = [['0', 'on'], ['2', 'on'], ['2', 'off']][Math.max(0, Math.min(2, ordinal || 0))]; sl.value = v[0]; mode = v[1]; go(); };
  sl.addEventListener('input', go);
  Array.prototype.forEach.call(seg.querySelectorAll('button'), function (b) { b.addEventListener('click', function () { mode = b.getAttribute('data-v'); go(); }); });
  go();
})();
