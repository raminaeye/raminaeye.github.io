
(function () {
  var svg = document.getElementById('arRareSvg'); if (!svg) return;
  var K = window.OPK, sl = document.getElementById('arRare'), seg = document.getElementById('arSeg'), rd = document.getElementById('arRareRead');
  var mode = 'ada', st = {}, T = 240, COL = ['var(--fig-blue)', 'var(--fig-amber)'];
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  var NZ = (function () { var r = rng(11), o = []; for (var i = 0; i < 2 * T; i++) { var u = Math.max(r(), 1e-9), w = r(); o.push(Math.sqrt(-2 * Math.log(u)) * Math.cos(6.2832 * w)); } return o; })();
  function run(k, nz) {
    var w = [0, 0], Gs = [0, 0], out = { rate: [[], []], dist: [[], []], hit: [[], []] };
    for (var t = 0; t < T; t++) {
      for (var i = 0; i < 2; i++) {
        var on = i === 0 ? true : (t % k === 0);
        if (on) {
          var g = 2 * (w[i] - 1) + nz * NZ[2 * t + i];
          if (mode === 'ada') { Gs[i] += g * g; w[i] -= 0.5 * g / (Math.sqrt(Gs[i]) + 1e-8); }
          else w[i] -= 0.02 * g;
          out.hit[i].push(t);
        }
        out.rate[i].push(mode === 'ada' ? (Gs[i] > 0 ? 0.5 / Math.sqrt(Gs[i]) : 0.5) : 0.02);
        out.dist[i].push(Math.abs(w[i] - 1));
      }
    }
    return out;
  }
  function draw(r, upto, k) {
    var h = '', X0 = 70, X1 = 332;
    function X(t) { return X0 + t / (T - 1) * (X1 - X0); }
    var lab = ['common', 'rare'];
    for (var i = 0; i < 2; i++) {
      var y = 10 + i * 22;
      h += K.tx(X0 - 6, y + 14, lab[i], 15.5, 'end', COL[i], 1);
      h += K.ln(X0, y + 9, X1, y + 9, 'var(--fig-grid)', 1);
      if (i === 0) { if (upto > 1) h += K.ln(X0, y + 9, X(Math.min(upto, T - 1)), y + 9, COL[0], 8); }
      else r.hit[i].forEach(function (t) { if (t < upto) h += K.ln(X(t), y + 2, X(t), y + 16, COL[i], 2.2); });
    }
    /* step size, log scale, fixed range so the panel never rescales */
    var A0 = 80, A1 = 192, lo = Math.log(0.005), hi = Math.log(0.6);
    function Y(v) { return A1 - (Math.log(Math.max(v, 0.005)) - lo) / (hi - lo) * (A1 - A0); }
    h += K.tx(4, A0 - 8, 'step size', 15.5, 'start', 'var(--fig-muted)');
    h += K.ln(X0, A1, X1, A1, 'var(--fig-muted)', 1.5) + K.ln(X0, A0, X0, A1, 'var(--fig-muted)', 1.5);
    h += K.tx(X0 - 6, A0 + 14, 'big', 15.5, 'end', 'var(--fig-muted)') + K.tx(X0 - 6, A1 - 2, 'small', 15.5, 'end', 'var(--fig-muted)');
    for (var i = 1; i >= 0; i--) {
      var pts = []; for (var t = 0; t < upto; t++) pts.push([X(t), Y(r.rate[i][t])]);
      if (pts.length) h += K.pl(pts, COL[i], i === 1 ? 3.2 : 2.4, i === 1 && mode === 'sgd' ? '7 5' : null);
    }
    /* distance to target */
    var B0 = 230, B1 = 302;
    function YD(v) { return B1 - Math.min(1.05, v) / 1.05 * (B1 - B0); }
    h += K.tx(4, B0 - 6, 'distance to target', 15.5, 'start', 'var(--fig-muted)');
    h += K.ln(X0, B1, X1, B1, 'var(--fig-muted)', 1.5) + K.ln(X0, B0, X0, B1, 'var(--fig-muted)', 1.5);
    h += K.tx(X0 - 6, B1 - 2, 'there', 15.5, 'end', 'var(--fig-muted)') + K.tx(X0 - 6, B0 + 14, 'far', 15.5, 'end', 'var(--fig-muted)');
    for (var i = 1; i >= 0; i--) {
      var p2 = [], sm = r.dist[i][0]; for (var t = 0; t < upto; t++) { sm = 0.8 * sm + 0.2 * r.dist[i][t]; p2.push([X(t), YD(sm)]); }
      if (p2.length) h += K.pl(p2, COL[i], 2.6, i === 1 && mode === 'sgd' ? '7 5' : null);
    }
    h += K.tx(X1, 322, 'training steps', 15.5, 'end', 'var(--fig-muted)');
    svg.innerHTML = h;
  }
  var kV = document.getElementById('arRareVal');
  function go() {
    K.seg(seg, mode);
    var k = parseInt(sl.value, 10), r = run(k, 0.8);
    sl.setAttribute('aria-valuetext', 'second feature appears once every ' + k + (k === 1 ? ' step' : ' steps'));
    if (kV) kV.textContent = k <= 2 ? 'as common as the first' : k <= 8 ? 'less common' : k <= 24 ? 'rare' : 'very rare';
    /* verdict from the noise-free path, so batch noise cannot flip it */
    var tail = run(k, 0).dist[1][T - 1];
    rd.innerHTML = (mode === 'ada' ? 'AdaGrad' : 'SGD') + ': the rare weight appears once every <strong>' + k + (k === 1 ? ' step' : ' steps') + '</strong> and ends <strong>' + tail.toFixed(2) + '</strong> from its target, so it reaches it: <strong>' + (tail < 0.2 ? 'yes' : 'not yet') + '</strong>.';
    window.OPANIM(st, T, 2400, function (u) { draw(r, u, k); });
  }
  document.getElementById('optAdagradRare').wtStep = function (ordinal) { var v = [[1, 'ada'], [20, 'ada'], [20, 'sgd']][Math.max(0, Math.min(2, ordinal || 0))]; sl.value = v[0]; mode = v[1]; go(); };
  sl.addEventListener('input', go);
  Array.prototype.forEach.call(seg.querySelectorAll('button'), function (b) { b.addEventListener('click', function () { mode = b.getAttribute('data-v'); go(); }); });
  go();
})();
