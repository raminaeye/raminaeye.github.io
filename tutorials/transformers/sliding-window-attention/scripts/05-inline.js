
(function () {
  var svg = document.getElementById('swReachSvg'); if (!svg) return;
  var NS = 'http://www.w3.org/2000/svg';
  var Ws = document.getElementById('swW'), Ks = document.getElementById('swK'), read = document.getElementById('swReachRead');
  var N = 44, x0 = 10, tw = 340 / N;
  function el(t, a, txt) { var e = document.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); if (txt) e.textContent = txt; svg.appendChild(e); return e; }
  function draw() {
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var w = +Ws.value, k = +Ks.value, rowH = 24, top = 30, newest = N - 1;
    el('text', { x: 4, y: 16, style: 'font-size:14px;font-weight:400;fill:var(--fig-blue)' }, 'last layer at top');
    var start = newest, reachedStart = false;
    for (var r = 0; r < k; r++) {
      var y = top + r * rowH;
      el('rect', { x: x0, y: y, width: 340, height: rowH - 6, rx: 3, style: 'fill:var(--fig-panel);stroke:var(--fig-panel)' });
      var a = Math.max(0, start - (w - 1));
      el('rect', { x: x0 + a * tw, y: y, width: (start - a + 1) * tw, height: rowH - 6, rx: 3, class: 'tc-flash', style: 'fill:var(--fig-teal-fill);stroke:var(--fig-teal);stroke-width:1.5px' });
      if (r < k - 1 || true) el('line', { x1: x0 + a * tw + tw / 2, y1: y + rowH - 6, x2: x0 + a * tw + tw / 2, y2: y + rowH, style: 'stroke:var(--fig-teal);stroke-width:1.5px' });
      if (a === 0) reachedStart = true;
      start = a;
    }
    var yi = top + 6 * rowH + 18;
    el('text', { x: 4, y: yi - 8, style: 'font-size:14px;font-weight:400' }, 'input tokens');
    for (var i = 0; i < N; i++) el('rect', { x: x0 + i * tw, y: yi, width: tw - 1, height: 16, style: 'fill:' + (i >= start ? 'var(--fig-teal)' : 'var(--fig-panel)') });
    el('rect', { x: x0 + newest * tw - 1, y: yi - 2, width: tw + 1, height: 20, style: 'fill:none;stroke:var(--fig-violet);stroke-width:2px' });
    el('text', { x: x0 + 340, y: yi - 8, 'text-anchor': 'end', style: 'font-size:14px;fill:var(--fig-violet)' }, 'newest token');
    var one = Math.max(0, newest - (w - 1));
    el('path', { d: 'M' + (x0 + one * tw) + ' ' + (yi + 22) + ' l0 6 L' + (x0 + 340) + ' ' + (yi + 28), style: 'fill:none;stroke:var(--fig-muted);stroke-width:1.2px;stroke-dasharray:3 2' });
    el('text', { x: x0, y: yi + 32, style: 'font-size:14px;fill:var(--fig-muted)' }, 'dashed: one window');
    var span = 1 + k * (w - 1);
    var msg;
    if (w === 1) msg = 'Window 1, layers ' + k + ', exact span 1 token: each layer sees only itself, so stacking layers adds no reach.';
    else if (reachedStart) msg = 'Window ' + w + ', layers ' + k + ', exact span ' + span + ' tokens: reaches past the start of the text shown, so the stacked windows cover every input token drawn.';
    else if (k === 1) msg = 'Window ' + w + ', layers ' + k + ', exact span ' + span + ' tokens: one layer reaches one window back. Add layers to step further.';
    else msg = 'Window ' + w + ', layers ' + k + ', exact span ' + span + ' tokens: reaches several windows back. Each lower window ends where the one above it starts, sharing that endpoint token.';
    Ws.setAttribute('aria-valuetext', 'window ' + w + ' tokens'); Ks.setAttribute('aria-valuetext', k + ' layers');
    svg.setAttribute('aria-label', 'Stacked layer rows, last layer at the top and earlier layers below stepping back, window ' + w + ', layers ' + k + ', exact span ' + span + ' tokens. Each layer steps back window minus one token, so neighbouring layer windows share the endpoint token, over an input strip showing how far back the top token reaches.');
    read.textContent = msg;
  }
  Ws.addEventListener('input', draw); Ks.addEventListener('input', draw);
  /* walkthrough stages: one narrow window, wider window, more layers, default reach */
  document.getElementById('swReach').wtStep = function (ordinal) {
    var stages = [[4, 1], [12, 1], [4, 6], [4, 5]];
    var s = stages[Math.max(0, Math.min(stages.length - 1, ordinal | 0))];
    Ws.value = s[0]; Ks.value = s[1]; draw();
  };
  draw();
})();
