
(function () {
  var svg = document.getElementById('rmSvg'); if (!svg) return;
  var K = window.OPK, sl = document.getElementById('rmB2'), seg = document.getElementById('rmSeg'), rd = document.getElementById('rmRead');
  var mode = 'down', st = {}, N = 1000, EV = 250, X0 = 60, X1 = 332;
  function X(t) { return X0 + t / (N - 1) * (X1 - X0); }
  function run(b2) {
    var f = mode === 'down' ? 0.1 : 10, E = 1, Gs = EV, ada = [], rms = [], gs = [];
    for (var t = 0; t < N; t++) {
      var g = t < EV ? 1 : f;
      E = b2 * E + (1 - b2) * g * g; Gs += g * g;
      gs.push(g); rms.push(g / Math.sqrt(E)); ada.push(g / Math.sqrt(Gs) * Math.sqrt(EV));
    }
    return { g: gs, rms: rms, ada: ada };
  }
  /* fixed log ranges: nothing leaves the frame */
  function Yg(v) { var l = Math.log(v) / Math.LN10; return 74 - (l + 1.2) / 2.4 * 56; }
  function Ys(v) { var l = Math.max(-1.6, Math.min(1.1, Math.log(v) / Math.LN10)); return 262 - (l + 1.6) / 2.7 * 150; }
  function draw(r, upto, W) {
    var h = '';
    h += K.tx(4, 14, 'gradient size', 15.5, 'start', 'var(--fig-muted)');
    h += K.ln(X0, 74, X1, 74, 'var(--fig-grid)', 1);
    var p = []; for (var t = 0; t < upto; t++) p.push([X(t), Yg(r.g[t])]);
    if (p.length) h += K.pl(p, 'var(--fig-rose)', 2.6);
    h += K.ln(X(EV), 22, X(EV), 266, 'var(--fig-muted)', 1.2, '4 4');
    h += K.tx(X(EV) + 4, 38, 'change', 15.5, 'start', 'var(--fig-muted)');
    var wx = Math.min(X1, X(EV + W));
    if (upto > EV) h += '<rect x="' + K.n(X(EV)) + '" y="104" width="' + K.n(Math.max(2, wx - X(EV))) + '" height="160" style="fill:var(--fig-teal);fill-opacity:.12;stroke:none"/>';
    h += K.tx(4, 100, 'step length', 15.5, 'start', 'var(--fig-muted)');
    h += K.ln(X0, 262, X1, 262, 'var(--fig-muted)', 1.5) + K.ln(X0, 104, X0, 262, 'var(--fig-muted)', 1.5);
    h += K.ln(X0, Ys(1), X1, Ys(1), 'var(--fig-violet)', 1, '2 4');
    h += K.tx(X0 - 4, Ys(1) + 5, '\u03b1', 15.5, 'end', 'var(--fig-violet)', 1);
    var a = [], m = [];
    for (var t = 0; t < upto; t++) { a.push([X(t), Ys(r.ada[t])]); m.push([X(t), Ys(r.rms[t])]); }
    if (a.length) { h += K.pl(a, 'var(--fig-amber)', 2.6, '7 5'); h += K.pl(m, 'var(--fig-teal)', 3); }
    h += K.ln(X0 + 6, 284, X0 + 30, 284, 'var(--fig-teal)', 3) + K.tx(X0 + 34, 290, 'RMSProp', 15.5, 'start', 'var(--fig-teal)', 1);
    h += K.ln(X0 + 130, 284, X0 + 154, 284, 'var(--fig-amber)', 2.6, '7 5') + K.tx(X0 + 158, 290, 'AdaGrad', 15.5, 'start', 'var(--fig-amber)', 1);
    svg.innerHTML = h;
  }
  var bV = document.getElementById('rmB2Val');
  function go() {
    K.seg(seg, mode);
    var k = parseFloat(sl.value), b2 = 1 - Math.pow(10, -k), W = 1 / (1 - b2), r = run(b2);
    if (bV) bV.textContent = k < 1.6 ? 'short' : k < 2.3 ? 'medium' : k < 2.9 ? 'long' : 'very long';
    var back = Math.abs(Math.log(r.rms[N - 1])) < 0.12;
    var ada = mode === 'up' ? ' AdaGrad <strong>keeps shrinking</strong>: its total never forgets.' : ' AdaGrad <strong>stays too short</strong>: its total keeps the old large gradients.';
    rd.innerHTML = (back ? 'RMSProp&#8217;s step is <strong>back</strong>.' : 'RMSProp is <strong>still recovering</strong>: its window outlasts the run.') + ada;
    window.OPANIM(st, N, 2200, function (u) { draw(r, u, W); });
  }
  sl.addEventListener('input', go);
  Array.prototype.forEach.call(seg.querySelectorAll('button'), function (b) { b.addEventListener('click', function () { mode = b.getAttribute('data-v'); go(); }); });
  go();
  var wtDemo = document.getElementById('optAdaRms');
  if (wtDemo && sl) wtDemo.wtStep = function (ordinal) {
    var lo = +sl.min || 1, hi = +sl.max || lo, stepN = +sl.step || 0.1;
    sl.value = String(Math.min(hi, lo + Math.max(0, ordinal | 0) * stepN));
    var k = parseFloat(sl.value), b2 = 1 - Math.pow(10, -k), W = 1 / (1 - b2), r = run(b2);
    if (bV) bV.textContent = k < 1.6 ? 'short' : k < 2.3 ? 'medium' : k < 2.9 ? 'long' : 'very long';
    draw(r, N, W);
  };
})();
