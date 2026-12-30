
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  function el(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, String(a[k])); if (p) p.appendChild(e); return e; }
  var GC = ['var(--fig-blue)', 'var(--fig-amber)', 'var(--fig-teal)', 'var(--fig-violet)'];
  function col(v) { v = Math.max(-2.2, Math.min(2.2, v)) / 2.2; var a = Math.abs(v);
    var c = v >= 0 ? 'var(--fig-amber)' : 'var(--fig-blue)';
    return 'color-mix(in srgb, ' + c + ' ' + Math.round(a * 90) + '%, var(--fig-panel))'; }
  /* one image: 16 channels, each a 3x3 pattern with its own offset and scale*/
  var P = [[1, 0, -1, 1, 0, -1, 1, 0, -1], [1, 1, 1, 0, 0, 0, -1, -1, -1], [0, 1, 0, 1, -2, 1, 0, 1, 0], [1, -1, 1, -1, 1, -1, 1, -1, 1]];
  var OFF = [1.6, 1.2, 0.9, 1.4, -1.3, -0.9, -1.6, -1.1, 0.4, 0.2, 0.6, 0.1, -0.3, 1.8, -1.8, 0.0];
  var SC = [0.5, 0.7, 0.4, 0.6, 0.5, 0.8, 0.4, 0.6, 1.4, 1.1, 1.6, 1.2, 0.7, 0.4, 0.5, 1.0];
  var X = OFF.map(function (o, c) { return P[c % 4].map(function (p) { return o + SC[c] * p * 0.8; }); });
  function norm(X, G) { var C = X.length, per = C / G, out = [];
    for (var g = 0; g < G; g++) { var vals = []; for (var c = g * per; c < (g + 1) * per; c++) vals = vals.concat(X[c]);
      var mu = vals.reduce(function (a, b) { return a + b; }, 0) / vals.length;
      var sd = Math.sqrt(vals.reduce(function (a, b) { return a + (b - mu) * (b - mu); }, 0) / vals.length + 1e-5);
      for (c = g * per; c < (g + 1) * per; c++) out[c] = X[c].map(function (v) { return (v - mu) / sd; }); }
    return out; }
  function sheet(g, x, y, s) { var cells = [];
    for (var i = 0; i < 9; i++) cells.push(el('rect', { x: x + (i % 3) * s, y: y + Math.floor(i / 3) * s, width: s, height: s, 'class': 'gn-c' }, g));
    el('rect', { x: x, y: y, width: 3 * s, height: 3 * s, 'class': 'gn-sh' }, g); return cells; }
  function paint(cells, vals) { cells.forEach(function (r, i) { r.style.fill = col(vals[i]); }); }
  /* Figure 2: family rows */
  (function () { var g = document.getElementById('gnFamRows'); if (!g) return;
    var rows = [['G = 1: LayerNorm', 1], ['GroupNorm', 4], ['G = C: InstanceNorm', 8]];
    var rowIds = ['gn-fam-ln', 'gn-fam-gn', 'gn-fam-in'];
    rows.forEach(function (r, k) { var y = 35 + k * 60, rg = el('g', { id: rowIds[k] }, g);
      var t = el('text', { x: 20, y: y - 9, style: 'fill:var(--fig-ink);font-size:15px;font-weight:400' }, rg); t.textContent = r[0];
      for (var c = 0; c < 8; c++) { el('rect', { x: 20 + c * 45, y: y, width: 35, height: 23, rx: 3, style: 'fill:var(--fig-panel);stroke:var(--fig-border);stroke-width:1px' }, rg); }
      var per = 8 / r[1]; for (var q = 0; q < r[1]; q++) el('rect', { x: 18 + q * per * 45, y: y - 4, width: per * 45 - 5, height: 30, rx: 5, 'class': 'gn-br', style: 'stroke:' + GC[q % 4] }, rg); });
  })();
  /* Walkthrough */
  (function () { var g = document.getElementById('gnWalkSheets'); if (!g) return;
    var bars = g.querySelectorAll('.gn-bar'), dots = g.querySelectorAll('.gn-dot');
    var RAW = [[62, 66], [76, 44], [58, 80], [84, 38], [142, 66], [158, 40], [138, 82], [162, 36]];
    var FIN = [[75, 92], [103, 56], [105, 76], [129, 44], [93, 64], [89, 96], [122, 50], [115, 80]];
    function show(v) { bars.forEach(function (b, c) { b.setAttribute('y', v[c][0]); b.setAttribute('height', v[c][1]);
      dots[c].setAttribute('cy', v[c][0] + v[c][1] / 2); }); }
    show(RAW);
    siteWalk('gnWalk', { n: 4, eq: [[], [0], [1], [2]], read: [
      'One image\u2019s channels, each with its own level and contrast.',
      'The channels split into groups of neighbors.',
      'Each group gets one mean and one spread, from all its channels and pixels.',
      'Each group is centered and scaled with its own numbers; each channel then gets its own scale and shift.'],
      on: function (s) { show(s === 4 ? FIN : RAW); } });
  })();
  /* Tool */
  (function () { var fig = document.getElementById('gnGroupFig'); if (!fig) return;
    var Gs = [1, 2, 4, 8, 16], gS = fig.querySelector('.gt-sheets'), gB = fig.querySelector('.gt-br'), gO = fig.querySelector('.gt-other');
    var sl = fig.querySelector('#gnG'), bt = fig.querySelector('.gn-norm'), rd = fig.querySelector('.gt-read'), gv = fig.querySelector('.gn-gv');
    var S = 16.25, W = 3 * S, GAP = 12.5, X0 = 18, Y0 = 18, cells = [], brs = [];
    for (var c = 0; c < 16; c++) cells.push(sheet(gS, X0 + (c % 4) * (W + GAP), Y0 + Math.floor(c / 4) * (W + GAP + 4), S));
    for (var k = 0; k < 16; k++) brs.push(el('rect', { rx: 6, 'class': 'gn-br' }, gB));
    for (c = 0; c < 16; c++) { var r = el('rect', { x: 295 + (c % 4) * 16.25, y: 53 + Math.floor(c / 4) * 16.25, width: 14, height: 14, style: 'fill:' + col(OFF[(c * 7) % 16] * 0.8) + ';stroke:var(--fig-border);stroke-width:1px' }, gO); }
    gO.setAttribute('class', 'gn-off');
    var normed = true;
    function boxOf(c0, c1) { var r0 = Math.floor(c0 / 4), r1 = Math.floor(c1 / 4), x0 = (r0 === r1) ? c0 % 4 : 0, x1 = (r0 === r1) ? c1 % 4 : 3;
      return { x: X0 + x0 * (W + GAP) - 3, y: Y0 + r0 * (W + GAP + 4) - 3, w: (x1 - x0 + 1) * W + (x1 - x0) * GAP + 6, h: (r1 - r0 + 1) * W + (r1 - r0) * (GAP + 4) + 6 }; }
    function groupSpread(G) { var per = 16 / G, tot = 0;
      for (var g = 0; g < G; g++) { var vals = []; for (var c = g * per; c < (g + 1) * per; c++) vals = vals.concat(X[c]);
        var mu = vals.reduce(function (a, b) { return a + b; }, 0) / vals.length;
        tot += Math.sqrt(vals.reduce(function (a, b) { return a + (b - mu) * (b - mu); }, 0) / vals.length); }
      return tot / G; }
    var spreads = Gs.map(groupSpread), sMax = Math.max.apply(null, spreads);
    function plotXY(k) { return [70 + k * 72, 394 - 72 * spreads[k] / sMax]; }
    (function () { var path = fig.querySelector('.gt-curve'), gp = fig.querySelector('.gt-points');
      if (!path) return;
      path.setAttribute('d', Gs.map(function (g, k) { var xy = plotXY(k); return (k ? 'L' : 'M') + xy[0] + ' ' + xy[1].toFixed(1); }).join(' '));
      Gs.forEach(function (g, k) { var xy = plotXY(k);
        el('circle', { cx: xy[0], cy: xy[1], r: 4.5, style: 'fill:var(--fig-teal);stroke:var(--fig-bg);stroke-width:1.5px' }, gp);
        var t = el('text', { x: xy[0], y: 412, 'text-anchor': 'middle', style: 'font-size:15px;font-weight:400;fill:var(--fig-muted)' }, gp);
        t.textContent = String(g); });
    })();
    function drawPlot(G) { var m = fig.querySelector('.gt-marker'); if (!m) return;
      var xy = plotXY(Gs.indexOf(G)); m.setAttribute('cx', xy[0]); m.setAttribute('cy', xy[1]); }
    function draw() { var G = Gs[+sl.value], per = 16 / G, V = normed ? norm(X, G) : X;
      gv.textContent = String(G); sl.setAttribute('aria-valuetext', G + (G === 1 ? ' group, ' : ' groups, ') + per + (per === 1 ? ' channel' : ' channels') + ' per group');
      cells.forEach(function (cs, c) { paint(cs, V[c]); });
      brs.forEach(function (b, k) { if (k >= G) { b.style.display = 'none'; return; } var o = boxOf(k * per, (k + 1) * per - 1);
        b.style.display = ''; b.setAttribute('x', o.x); b.setAttribute('y', o.y); b.setAttribute('width', o.w); b.setAttribute('height', o.h); b.style.stroke = GC[k % 4]; });
      var name = G === 1 ? ' (this is LayerNorm)' : G === 16 ? ' (this is InstanceNorm)' : '';
      rd.textContent = !normed ? 'Raw channels: each has its own level and contrast.' :
        (G === 1 ? 'One group gets one mean' : G === 16 ? 'Each channel gets its own mean' : 'Groups of channels; each group gets one mean') + name + '.' +
        ' The amber dot rides the spread curve: more groups, less spread inside each group, but each mean comes from fewer numbers.' +
        ' With ' + G + (G === 1 ? ' group' : ' groups') + ' of ' + per + (per === 1 ? ' channel' : ' channels') + ', each mean comes from ' + (per * 9) + ' numbers and the average spread inside a group is ' + spreads[Gs.indexOf(G)].toFixed(2) + '.';
      drawPlot(G);
    }
    sl.addEventListener('input', draw);
    fig.wtStep = function (ordinal) { sl.value = String(Math.max(0, Math.min(4, ordinal | 0))); normed = true; bt.setAttribute('aria-pressed', 'true'); bt.textContent = 'Normalized'; draw(); };
    var anchor = document.getElementById('gnGroupTool'); if (anchor) anchor.wtStep = fig.wtStep; var demo = fig.querySelector('.demo'); if (demo) demo.wtStep = fig.wtStep;
    bt.addEventListener('click', function () { normed = !normed; bt.setAttribute('aria-pressed', String(normed)); bt.textContent = normed ? 'Normalized' : 'Raw'; draw(); });
    draw();
  })();
  /* Figure 5: style maps */
  (function () { var g = document.getElementById('inStyleMaps'); if (!g) return;
    var dim = [0.2, 0.3, 0.25, 0.35, 0.3, 0.2, 0.25, 0.3, 0.35].map(function (v) { return v - 1.0; });
    var hi = [2.0, -1.8, 1.6, -1.5, 1.9, -1.7, 1.4, -2.0, 1.8];
    function inorm(v) { var mu = v.reduce(function (a, b) { return a + b; }, 0) / 9, sd = Math.sqrt(v.reduce(function (a, b) { return a + (b - mu) * (b - mu); }, 0) / 9 + 1e-5); return v.map(function (x) { return (x - mu) / sd; }); }
    [['before', [dim, hi], 20, 'gn-style-before'], ['after InstanceNorm', [inorm(dim), inorm(hi)], 220, 'gn-style-after']].forEach(function (p) {
      var pg = el('g', { id: p[3] }, g);
      var t = el('text', { x: p[2] + 79, y: 25, 'text-anchor': 'middle', style: 'fill:var(--fig-ink);font-size:15px;font-weight:400' }, pg); t.textContent = p[0];
      p[1].forEach(function (v, j) { var cs = sheet(pg, p[2] + j * 90, 40, 22.5); paint(cs, v); var l = el('text', { x: p[2] + j * 90 + 34, y: 126, 'text-anchor': 'middle', 'class': 'mtd-sub', style: 'font-size:15px;font-weight:400' }, pg); l.textContent = j ? 'channel 2' : 'channel 1'; });
    });
  })();
})();
