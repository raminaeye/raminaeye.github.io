
(function () {
  var svg = document.getElementById('cgSvg'); if (!svg) return;
  var K = window.OPK, sl = document.getElementById('cgTau'), seg = document.getElementById('cgSeg'), rd = document.getElementById('cgRead');
  var mode = 'norm', N = 120, X0 = 47.5, X1 = 365;
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  var G = (function () { var r = rng(5), o = []; for (var i = 0; i < N; i++) { var big = (i === 31 || i === 77 || i === 98) ? (i === 77 ? 3.4 : 2.4) : 1; var ang = r() * 6.283; var len = (0.35 + 0.35 * r()) * big; if (big > 1) ang = 0.55 + (i === 77 ? -0.25 : 0.7); o.push([len * Math.cos(ang), len * Math.sin(ang)]); } return o; })();
  function clip(g, tau) {
    if (mode === 'norm') { var L = Math.hypot(g[0], g[1]), f = Math.min(1, tau / L); return [g[0] * f, g[1] * f]; }
    return [Math.max(-tau, Math.min(tau, g[0])), Math.max(-tau, Math.min(tau, g[1]))];
  }
  function arrow(x1, y1, x2, y2, c, mk, w, d) {
    return '<line x1="' + K.n(x1) + '" y1="' + K.n(y1) + '" x2="' + K.n(x2) + '" y2="' + K.n(y2) + '" style="stroke:' + c + ';stroke-width:' + w + 'px' + (d ? ';stroke-dasharray:' + d : '') + '" marker-end="url(#' + mk + ')"/>';
  }
  function draw() {
    K.seg(seg, mode);
    var tau = parseFloat(sl.value);
    var h = '<defs>'
      + '<marker id="f3-arr-rose" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 1 1.5 L 9 5 L 1 8.5 z" style="fill:var(--fig-rose);stroke:none"/></marker>'
      + '<marker id="f3-arr-blue" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 1 1.5 L 9 5 L 1 8.5 z" style="fill:var(--fig-blue);stroke:none"/></marker></defs>'
      + '<rect x="1" y="1" width="398" height="358" rx="14" style="fill:var(--fig-bg);stroke:var(--fig-border);stroke-width:1.2px"/>';
    h += K.tx(22.5, 22.5, 'gradient length', 15, 'start', 'var(--fig-ink)');
    h += '<rect x="22.5" y="32.5" width="355" height="106.25" rx="12" style="fill:var(--fig-panel);stroke:var(--fig-border);stroke-width:1.2px"/>';
    var tv = document.getElementById('cgTauVal'); if (tv) tv.textContent = tau < 0.55 ? 'low' : tau < 1.05 ? 'medium' : 'high';
    function X(t) { return X0 + t / (N - 1) * (X1 - X0); }
    function Y(l) { return 125 - Math.min(3.6, l) / 3.6 * 80; }
    h += K.ln(X0, Y(1.8), X1, Y(1.8), 'var(--fig-grid)', 1, '3 4');
    h += K.ln(X0, 125, X1, 125, 'var(--fig-muted)', 1.5) + K.ln(X0, 45, X0, 125, 'var(--fig-muted)', 1.5);
    var a = [], b = [], big = 0;
    for (var i = 0; i < N; i++) { var L = Math.hypot(G[i][0], G[i][1]), c = clip(G[i], tau); a.push([X(i), Y(L)]); b.push([X(i), Y(Math.hypot(c[0], c[1]))]); if (L > Math.hypot(G[big][0], G[big][1])) big = i; }
    h += K.pl(a, 'var(--fig-rose)', 1.8, '4 3', 0.7) + K.pl(b, 'var(--fig-blue)', 2.6);
    h += K.ln(X0, Y(tau), X1, Y(tau), 'var(--fig-amber)', 1.8, '6 4') + K.tx(X0 - 3, Y(tau) + 5, '\u03c4', 15, 'end', 'var(--fig-amber)');
    h += K.tx(X1, 153.75, 'training steps', 15, 'end', 'var(--fig-muted)');
    /* vector panel for the largest spike */
    /* zoomed so the threshold always spans R px: the arrows stay long and a turn is easy to see */
    var CX = 68.75, CY = 316.25, R = 106.25, S = R / tau, g = G[big], c = clip(g, tau);
    h += K.tx(22.5, 170, 'largest spike', 15, 'start', 'var(--fig-ink)');
    h += '<rect x="22.5" y="180" width="355" height="157.5" rx="12" style="fill:var(--fig-panel);stroke:var(--fig-border);stroke-width:1.2px"/>';
    h += K.ln(CX, CY, CX + 150, CY, 'var(--fig-grid)', 1.2) + K.ln(CX, CY, CX, CY - 122.5, 'var(--fig-grid)', 1.2);
    if (mode === 'norm') h += '<path d="M' + CX + ' ' + CY + ' L' + (CX + R) + ' ' + CY + ' A' + R + ' ' + R + ' 0 0 0 ' + CX + ' ' + (CY - R) + ' Z" style="fill:var(--fig-amber-fill);stroke:var(--fig-amber);stroke-width:1.8px;stroke-dasharray:5 4"/>';
    else h += K.rc(CX, CY - R, R, R, 'var(--fig-amber-fill)', 'var(--fig-amber)');
    var gl = Math.hypot(g[0], g[1]) * S, gk = Math.min(1, 175 / gl);
    h += arrow(CX, CY, CX + g[0] * S * gk, CY - g[1] * S * gk, 'var(--fig-rose)', 'f3-arr-rose', 2.2, '6 4');
    h += arrow(CX, CY, CX + c[0] * S, CY - c[1] * S, 'var(--fig-blue)', 'f3-arr-blue', 2.8);
    h += K.ci(CX, CY, 5, 'var(--fig-ink)');
    h += K.ln(240, 207.5, 260, 207.5, 'var(--fig-rose)', 2, '5 4') + K.tx(266, 212.5, 'raw', 15, 'start', 'var(--fig-rose)');
    h += K.ln(240, 227.5, 260, 227.5, 'var(--fig-blue)', 2.8) + K.tx(266, 232.5, 'clipped', 15, 'start', 'var(--fig-blue)');
    h += K.tx(240, 256, mode === 'norm' ? 'circle: length \u03c4' : 'box: each value \u00b1\u03c4', 15, 'start', 'var(--fig-amber)');
    svg.innerHTML = h;
    var clipped = 0, rawMax = 0, keptMax = 0; for (var j = 0; j < N; j++) { var rl = Math.hypot(G[j][0], G[j][1]), cc = clip(G[j], tau), kl = Math.hypot(cc[0], cc[1]); if (kl < rl - 1e-9) clipped++; rawMax = Math.max(rawMax, rl); keptMax = Math.max(keptMax, kl); }
    var a1 = Math.atan2(g[1], g[0]), a2 = Math.atan2(c[1], c[0]), turned = Math.abs(a1 - a2) > 0.02;
    rd.innerHTML = 'Tau ' + tau.toFixed(2) + ' clips ' + clipped + ' of ' + N + ' gradients, longest ' + rawMax.toFixed(2) + ' to ' + keptMax.toFixed(2) + '. Direction kept: <strong>' + (turned ? 'no' : 'yes') + '</strong>.' + (turned ? ' Value clipping cut the larger coordinate more, so the step turned.' : '');
    sl.setAttribute('aria-valuetext', rd.textContent);
  }
  var root = document.getElementById('optClipFig'); if (root) root.wtStep = function (ordinal) { sl.value = String([0.2, 0.7, 1.6][Math.max(0, Math.min(2, ordinal || 0))]); draw(); };
  sl.addEventListener('input', draw);
  Array.prototype.forEach.call(seg.querySelectorAll('button'), function (b) { b.addEventListener('click', function () { mode = b.getAttribute('data-v'); draw(); }); });
  draw();
})();
