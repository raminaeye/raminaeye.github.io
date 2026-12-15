
(function () {
  var svg = document.getElementById('cgSvg'); if (!svg) return;
  var K = window.OPK, sl = document.getElementById('cgTau'), seg = document.getElementById('cgSeg'), rd = document.getElementById('cgRead');
  var mode = 'norm', N = 120, X0 = 40, X1 = 332;
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  var G = (function () { var r = rng(5), o = []; for (var i = 0; i < N; i++) { var big = (i === 31 || i === 77 || i === 98) ? (i === 77 ? 3.4 : 2.4) : 1; var ang = r() * 6.283; var len = (0.35 + 0.35 * r()) * big; if (big > 1) ang = 0.55 + (i === 77 ? -0.25 : 0.7); o.push([len * Math.cos(ang), len * Math.sin(ang)]); } return o; })();
  function clip(g, tau) {
    if (mode === 'norm') { var L = Math.hypot(g[0], g[1]), f = Math.min(1, tau / L); return [g[0] * f, g[1] * f]; }
    return [Math.max(-tau, Math.min(tau, g[0])), Math.max(-tau, Math.min(tau, g[1]))];
  }
  function draw() {
    K.seg(seg, mode);
    var tau = parseFloat(sl.value), h = K.tx(4, 16, 'gradient length', 15.5, 'start', '#555');
    var tv = document.getElementById('cgTauVal'); if (tv) tv.textContent = tau < 0.55 ? 'low' : tau < 1.05 ? 'medium' : 'high';
    function X(t) { return X0 + t / (N - 1) * (X1 - X0); }
    function Y(l) { return 124 - Math.min(3.6, l) / 3.6 * 100; }
    h += K.ln(X0, 124, X1, 124, '#7f8c8d', 1.5) + K.ln(X0, 22, X0, 124, '#7f8c8d', 1.5);
    var a = [], b = [], big = 0;
    for (var i = 0; i < N; i++) { var L = Math.hypot(G[i][0], G[i][1]), c = clip(G[i], tau); a.push([X(i), Y(L)]); b.push([X(i), Y(Math.hypot(c[0], c[1]))]); if (L > Math.hypot(G[big][0], G[big][1])) big = i; }
    h += K.pl(a, '#c0392b', 1.6, '4 3', 0.7) + K.pl(b, '#1f618d', 2.6);
    h += K.ln(X0, Y(tau), X1, Y(tau), '#a04000', 1.5, '6 4') + K.tx(X0 - 4, Y(tau) + 5, '\u03c4', 15.5, 'end', '#a04000', 1);
    h += K.tx(X1, 144, 'training steps', 15.5, 'end', '#555');
    /* vector panel for the largest spike */
    /* zoomed so the threshold always spans R px: the arrows stay long and a turn is easy to see */
    var CX = 24, CY = 318, R = 100, S = R / tau, g = G[big], c = clip(g, tau);
    h += K.tx(4, 170, 'largest spike', 15.5, 'start', '#555');
    h += K.ln(CX, CY, CX + 166, CY, '#d0d4d9', 1) + K.ln(CX, CY, CX, CY - 128, '#d0d4d9', 1);
    if (mode === 'norm') h += '<path d="M' + CX + ' ' + CY + ' L' + (CX + R) + ' ' + CY + ' A' + R + ' ' + R + ' 0 0 0 ' + CX + ' ' + (CY - R) + ' Z" style="fill:#a04000;fill-opacity:.08;stroke:#a04000;stroke-width:1.5px;stroke-dasharray:5 4"/>';
    else h += K.rc(CX, CY - R, R, R, 'rgba(160,64,0,.08)', '#a04000');
    var gl = Math.hypot(g[0], g[1]) * S, gk = Math.min(1, 150 / gl);
    h += K.ln(CX, CY, CX + g[0] * S * gk, CY - g[1] * S * gk, '#c0392b', 2.4, '6 4') + K.edge(CX + g[0] * S * gk, CY - g[1] * S * gk, CX, CY, '#c0392b');
    h += K.ln(CX, CY, CX + c[0] * S, CY - c[1] * S, '#1f618d', 4) + K.edge(CX + c[0] * S, CY - c[1] * S, CX, CY, '#1f618d');
    h += K.ln(196, 192, 218, 192, '#c0392b', 2, '5 4') + K.tx(222, 198, 'raw', 15.5, 'start', '#c0392b');
    h += K.ln(196, 218, 218, 218, '#1f618d', 3.2) + K.tx(222, 224, 'clipped', 15.5, 'start', '#1f618d');
    h += K.tx(196, 250, mode === 'norm' ? 'circle: length \u03c4' : 'box: each value \u00b1\u03c4', 15.5, 'start', '#a04000');
    svg.innerHTML = h;
    var a1 = Math.atan2(g[1], g[0]), a2 = Math.atan2(c[1], c[0]), turned = Math.abs(a1 - a2) > 0.02;
    rd.innerHTML = 'Direction kept: <strong>' + (turned ? 'no' : 'yes') + '</strong>.' + (turned ? ' Value clipping cut the larger coordinate more, so the step turned.' : '');
  }
  sl.addEventListener('input', draw);
  Array.prototype.forEach.call(seg.querySelectorAll('button'), function (b) { b.addEventListener('click', function () { mode = b.getAttribute('data-v'); draw(); }); });
  draw();
})();
