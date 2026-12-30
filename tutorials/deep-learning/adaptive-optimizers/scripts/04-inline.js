
(function () {
  var svg = document.getElementById('raceSvg'), sl = document.getElementById('raceLr'), seg = document.getElementById('raceSeg');
  var lv = document.getElementById('raceLrVal'), rd = document.getElementById('raceRead');
  if (!svg) return; var K = window.OPK, noise = 0, N = 200, k = N, timer = null, paths = {}, gone = [], bx, by;
  var NAMES = { gd: 'SGD', mom: 'Momentum', rms: 'RMSProp', adam: 'Adam' }, COL = { gd: 'var(--fig-blue)', mom: 'var(--fig-violet)', rms: 'var(--fig-teal)', adam: 'var(--fig-amber)' };
  function mul(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  var NZ = (function () { var r = mul(7), out = []; for (var i = 0; i < N; i++) { var u1 = Math.max(r(), 1e-12), u2 = r(), rr = Math.sqrt(-2 * Math.log(u1)); out.push([rr * Math.cos(2 * Math.PI * u2), rr * Math.sin(2 * Math.PI * u2)]); } return out; })();
  function L(p) { return 5 * p[0] * p[0] + 0.2 * p[1] * p[1]; }
  /* same toy valley and update rules as the 2026-11-05 tool; only the play-through and the readout are new (one-topic split) */
  function run(kind, lr) {
    var p = [-3.5, 5], v = [0, 0], m = [0, 0], s = [0, 0], out = [p.slice()];
    for (var t = 1; t <= N; t++) {
      var g = [10 * p[0] + noise * NZ[t - 1][0], 0.4 * p[1] + noise * NZ[t - 1][1]];
      for (var i = 0; i < 2; i++) {
        if (kind === 'gd') p[i] -= lr * g[i];
        else if (kind === 'mom') { v[i] = 0.9 * v[i] + g[i]; p[i] -= lr * v[i]; }
        else if (kind === 'rms') { s[i] = 0.99 * s[i] + 0.01 * g[i] * g[i]; p[i] -= lr * g[i] / (Math.sqrt(s[i]) + 1e-8); }
        else { m[i] = 0.9 * m[i] + 0.1 * g[i]; s[i] = 0.999 * s[i] + 0.001 * g[i] * g[i]; p[i] -= lr * (m[i] / (1 - Math.pow(0.9, t))) / (Math.sqrt(s[i] / (1 - Math.pow(0.999, t))) + 1e-8); }
      }
      out.push(p.slice());
    }
    return out;
  }
  function build() {
    var lr = parseFloat(sl.value); lv.textContent = lr.toFixed(2) + ', ' + (lr < 0.12 ? 'small' : (lr <= 0.2 ? 'medium' : 'large'));
    gone = [];
    ['mom', 'rms', 'adam', 'gd'].forEach(function (q) {
      paths[q] = run(q, lr);
      var last = paths[q][N];
      if ((q === 'gd' && Math.abs(1 - 10 * lr) > 1.0001) || !isFinite(L(last)) || L(last) > 1e4) gone.push(q);
    });
    bx = [-4.2, 4.2]; by = [-2.6, 5.6];
    ['mom', 'rms', 'adam', 'gd'].forEach(function (q) { if (gone.indexOf(q) >= 0) return; paths[q].forEach(function (p) { bx[0] = Math.min(bx[0], p[0] * 1.08); bx[1] = Math.max(bx[1], p[0] * 1.08); by[0] = Math.min(by[0], p[1] - 0.3); by[1] = Math.max(by[1], p[1] + 0.3); }); });
  }
  var X0 = 12, X1 = 330, Y0 = 12, Y1 = 232;
  function X(x) { return X0 + (x - bx[0]) / (bx[1] - bx[0]) * (X1 - X0); }
  function Y(y) { return Y1 - (y - by[0]) / (by[1] - by[0]) * (Y1 - Y0); }
  function draw() {
    K.seg(seg, noise);
    var h = '<defs><clipPath id="raceClip"><rect x="' + X0 + '" y="' + Y0 + '" width="' + (X1 - X0) + '" height="' + (Y1 - Y0) + '"/></clipPath></defs>';
    h += K.rc(X0, Y0, X1 - X0, Y1 - Y0, 'var(--fig-bg)', 'var(--fig-border)');
    [2, 8, 20, 45, 80].forEach(function (q) { h += K.ell(X, Y, q, 'raceClip'); });
    h += K.ci(X(0), Y(0), 4, 'var(--fig-ink)');
    var res = {};
    ['gd', 'mom', 'rms', 'adam'].forEach(function (q) {
      if (gone.indexOf(q) >= 0) { res[q] = Infinity; return; }
      var tail = paths[q].slice(Math.max(0, k - 49), k + 1);
      res[q] = tail.reduce(function (a, p) { return a + L(p); }, 0) / tail.length;
    });
    var alive = ['gd', 'mom', 'rms', 'adam'].filter(function (q) { return gone.indexOf(q) < 0; });
    alive.sort(function (a, b) { return res[a] - res[b]; });
    var best = alive[0], tags = [];
    [best].concat(['adam', 'mom', 'rms', 'gd'].filter(function (q) { return q !== best; })).forEach(function (q) {
      var pth = paths[q], pts = [], edge = null;
      for (var i = 0; i <= k; i++) {
        var p = pth[i];
        if (!isFinite(p[0]) || !isFinite(p[1]) || p[0] < bx[0] || p[0] > bx[1] || p[1] < by[0] || p[1] > by[1]) {
          if (isFinite(p[0]) && isFinite(p[1]) && pts.length) { var pr = pth[i - 1], f = 1; if (p[0] > bx[1]) f = Math.min(f, (bx[1] - pr[0]) / (p[0] - pr[0])); if (p[0] < bx[0]) f = Math.min(f, (bx[0] - pr[0]) / (p[0] - pr[0])); if (p[1] > by[1]) f = Math.min(f, (by[1] - pr[1]) / (p[1] - pr[1])); if (p[1] < by[0]) f = Math.min(f, (by[0] - pr[1]) / (p[1] - pr[1])); edge = [X(pr[0] + f * (p[0] - pr[0])), Y(pr[1] + f * (p[1] - pr[1]))]; pts.push(edge); }
          break;
        }
        pts.push([X(p[0]), Y(p[1])]);
      }
      if (q === 'adam') h += K.pl(pts, COL[q], q === best ? 7 : 2.4, q === best ? null : '5 4', q === best ? 0.6 : 0.75, 'raceClip');
      else h += K.pl(pts, COL[q], q === best ? 4.5 : 1.3, q === 'gd' ? '6 4' : null, q === best ? 1 : (q === 'mom' ? 0.22 : 0.35), 'raceClip');
      if (edge && pts.length > 1) { h += K.edge(edge[0], edge[1], pts[pts.length - 2][0], pts[pts.length - 2][1], COL[q]); tags.push([q, edge]); }
    });
    tags.forEach(function (t, j) {
      var ex = Math.min(Math.max(t[1][0], 100), 240), ey = Math.min(Math.max(t[1][1] + (t[1][1] < 60 ? 26 : -12), 34), 222) + j * 20;
      h += K.tx(ex, ey, NAMES[t[0]] + ' diverged', 15.5, 'middle', COL[t[0]], 1);
    });
    h += K.ci(X(-3.5), Y(5), 5.5, 'var(--fig-ink)');
    var LX = [8, 66, 174, 272]; ['gd', 'mom', 'rms', 'adam'].forEach(function (q, i) { var x = LX[i]; h += K.rc(x, 252, 14, 14, COL[q]) + K.tx(x + 19, 264, NAMES[q], 15.5, 'start', COL[q], 1); });
    svg.innerHTML = h;
    rd.innerHTML = k >= N ? 'Lowest final loss: <span style="color:' + COL[best] + '">' + NAMES[best] + '</span>' : 'Running: the thick path is lowest so far';
  }
  function stop() { if (timer) { clearInterval(timer); timer = null; } }
  function play() { stop(); if (k >= N) k = 0; timer = setInterval(function () { k = Math.min(N, k + 2); draw(); if (k >= N) stop(); }, 100); }
  document.getElementById('racePlay').addEventListener('click', play);
  document.getElementById('racePause').addEventListener('click', stop);
  document.getElementById('raceStep').addEventListener('click', function () { stop(); if (k >= N) k = 0; k = Math.min(N, k + 10); draw(); });
  sl.addEventListener('input', function () { build(); k = 0; play(); });
  Array.prototype.forEach.call(seg.querySelectorAll('button'), function (b) { b.addEventListener('click', function () { noise = parseInt(b.getAttribute('data-v'), 10); build(); k = 0; play(); }); });
  var root = document.getElementById('optRace');
  if (root) root.wtStep = function (o) { stop(); sl.value = [0.05, 0.16, 0.3][Math.max(0, Math.min(2, o | 0))]; build(); k = N; draw(); };
  build(); draw();
})();
