
(function () {
  var svg = document.getElementById('sqSvg'); if (!svg) return;
  var NS = 'http://www.w3.org/2000/svg';
  var slider = document.getElementById('sqN'), read = document.getElementById('sqRead');
  var dBtns = document.querySelectorAll('#sqD button');
  var widths = [256, 512, 1024];       /* the three model widths drawn: narrow, medium, wide */
  var dIdx = 1, NMIN = 256, NMAX = 8192, K = 132 / NMAX;
  function nOf(p) { return NMIN * Math.pow(NMAX / NMIN, p / 100); }
  function el(t, a, txt) { var e = document.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); if (txt) e.textContent = txt; svg.appendChild(e); return e; }
  function ts(txt, cls) { var t = document.createElementNS(NS, 'tspan'); if (cls) t.setAttribute('class', cls); t.textContent = txt; return t; }
  function draw() {
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var n = nOf(+slider.value), d = widths[dIdx], s = n * K, w = 4 * d * K, c = 4 * d * K;

    /* Left subplot: equal-scale cost areas (x=6..234, y=34..186) */
    var lx = 6, ly = 34, lw = 228, lh = 152;
    el('rect', { x: lx, y: ly, width: lw, height: lh, rx: 6, style: 'fill:var(--fig-panel);stroke:var(--fig-border)' });
    el('text', { x: lx + 6, y: 22, style: 'font-size:14.5px;font-weight:400;fill:var(--fig-amber)' }, 'attention: n by n');
    var ffLab = el('text', { x: lx + 144, y: 22, style: 'font-size:14.5px;font-weight:400;fill:var(--fig-muted)' });
    ffLab.appendChild(ts('FFN: '));
    ffLab.appendChild(ts('n', 'mvar'));
    ffLab.appendChild(ts('·'));
    ffLab.appendChild(ts('d', 'mvar'));
    var ffSub = ts('ff', 'mvar'); ffSub.setAttribute('style', 'font-size:11px'); ffSub.setAttribute('dy', '3'); ffLab.appendChild(ffSub);

    var top = ly + 10, x0 = lx + 10, xs = lx + 150;
    el('rect', { x: x0, y: top, width: c, height: c, style: 'fill:none;stroke:var(--fig-muted);stroke-width:1.4px;stroke-dasharray:5 4' });
    el('rect', { x: x0, y: top, width: Math.max(s, 3), height: Math.max(s, 3), style: 'fill:rgba(243,156,18,.55);stroke:var(--fig-amber);stroke-width:1.6px' });
    el('rect', { x: xs, y: top, width: Math.max(w, 3), height: Math.max(s, 3), style: 'fill:rgba(93,109,126,.45);stroke:var(--fig-muted);stroke-width:1.6px' });
    el('text', { x: lx + lw / 2, y: ly + lh + 20, 'text-anchor': 'middle', style: 'font-size:14px;font-weight:400;fill:var(--fig-muted)' }, 'cost areas (dashed = match)');

    /* Right subplot: full-size log-log FLOPs plot (x=246..474, y=34..186) */
    var rx = 246, ry = 34, rw = 228, rh = 152;
    el('rect', { x: rx, y: ry, width: rw, height: rh, rx: 6, style: 'fill:var(--fig-panel);stroke:var(--fig-border)' });
    el('line', { x1: rx + 2, y1: 18, x2: rx + 16, y2: 18, style: 'stroke:var(--fig-amber);stroke-width:2.4px' });
    el('text', { x: rx + 20, y: 22, style: 'font-size:14px;font-weight:400;fill:var(--fig-amber)' }, 'attention');
    el('line', { x1: rx + 90, y1: 18, x2: rx + 104, y2: 18, style: 'stroke:var(--fig-muted);stroke-width:2.4px' });
    el('text', { x: rx + 108, y: 22, style: 'font-size:14px;font-weight:400;fill:var(--fig-muted)' }, 'FFN');
    el('line', { x1: rx + 148, y1: 11, x2: rx + 148, y2: 24, style: 'stroke:var(--fig-blue);stroke-width:2px' });
    el('text', { x: rx + 154, y: 22, style: 'font-size:14px;font-weight:400;fill:var(--fig-blue)' }, 'this n');

    var px0 = rx + 50, py0 = ry + 12, pw = rw - 60, ph = rh - 38;
    el('line', { x1: px0, y1: py0, x2: px0, y2: py0 + ph, style: 'stroke:var(--fig-border);stroke-width:1.2px' });
    el('line', { x1: px0, y1: py0 + ph, x2: px0 + pw, y2: py0 + ph, style: 'stroke:var(--fig-border);stroke-width:1.2px' });

    var lo = Math.log(NMIN), hi = Math.log(NMAX);
    function px(nv) { return px0 + (Math.log(nv) - lo) / (hi - lo) * pw; }
    var fmin = Math.log(16 * NMIN * 256 * 256 * 0.5), fmax = Math.log(4 * NMAX * NMAX * 1024 * 2);
    function py(f) { return py0 + ph - (Math.log(f) - fmin) / (fmax - fmin) * ph; }
    function line(fn, col, dash) {
      var p = '';
      for (var i = 0; i <= 28; i++) {
        var nv = NMIN * Math.pow(NMAX / NMIN, i / 28);
        p += (i ? 'L' : 'M') + px(nv).toFixed(1) + ' ' + Math.max(py0, Math.min(py0 + ph, py(fn(nv)))).toFixed(1);
      }
      el('path', { d: p, style: 'fill:none;stroke:' + col + ';stroke-width:2.6px' + (dash ? ';stroke-dasharray:4 3' : '') });
    }
    line(function (nv) { return 4 * nv * nv * d; }, 'var(--fig-amber)');
    line(function (nv) { return 16 * nv * d * d; }, 'var(--fig-muted)');

    var cxN = px(n);
    el('line', { x1: cxN, y1: py0, x2: cxN, y2: py0 + ph, style: 'stroke:var(--fig-blue);stroke-width:2px' });
    var crossN = 4 * d;
    if (crossN >= NMIN && crossN <= NMAX) {
      el('circle', { cx: px(crossN), cy: py(4 * crossN * crossN * d), r: 4.5, style: 'fill:var(--fig-amber);stroke:var(--fig-panel);stroke-width:1.5px' });
    }

    el('text', { x: rx + 24, y: py0 + ph / 2 - 4, 'text-anchor': 'middle', style: 'font-size:13.5px;font-weight:400;fill:var(--fig-muted)' }, 'FLOPs');
    el('text', { x: rx + 24, y: py0 + ph / 2 + 13, 'text-anchor': 'middle', style: 'font-size:13.5px;font-weight:400;fill:var(--fig-muted)' }, '(log)');
    el('text', { x: px0, y: py0 + ph + 18, 'text-anchor': 'start', style: 'font-size:13.5px;font-weight:400;fill:var(--fig-muted)' }, '256');
    el('text', { x: px(1024), y: py0 + ph + 18, 'text-anchor': 'middle', style: 'font-size:13.5px;font-weight:400;fill:var(--fig-muted)' }, '1024');
    el('text', { x: px0 + pw, y: py0 + ph + 18, 'text-anchor': 'end', style: 'font-size:13.5px;font-weight:400;fill:var(--fig-muted)' }, '8192');
    el('text', { x: px0 + pw / 2, y: ry + rh + 20, 'text-anchor': 'middle', style: 'font-size:14px;font-weight:400;fill:var(--fig-muted)' }, 'length (log scale)');

    var r = n / (4 * d), msg;
    if (r < 0.93) msg = 'Of the two parts counted here, the feed-forward network costs more at this length. The square is still smaller than the strip.';
    else if (r <= 1.07) msg = 'The two counted costs are about equal here, where the square reaches the dashed outline.';
    else msg = 'Of the two parts counted here, attention costs more. The square has passed the dashed outline and grows faster than the strip with every extra token.';
    slider.setAttribute('aria-valuetext', 'length ' + Math.round(n) + ' tokens');
    read.textContent = msg + ' Current length ' + Math.round(n) + ' tokens, current width ' + d + '.';
    svg.setAttribute('aria-label', 'Two equal subplots: a square for attention and a strip for the feed-forward network on the left, and their log-log FLOPs curves on the right. ' + msg + ' Current length ' + Math.round(n) + ' tokens, current width ' + d + '.');
  }
  slider.addEventListener('input', draw);
  for (var i = 0; i < dBtns.length; i++) dBtns[i].addEventListener('click', function () {
    dIdx = +this.getAttribute('data-d');
    for (var j = 0; j < dBtns.length; j++) { dBtns[j].classList.toggle('active', dBtns[j] === this); dBtns[j].setAttribute('aria-pressed', dBtns[j] === this ? 'true' : 'false'); }
    draw();
  });
  var root = document.getElementById('sqStrip');
  root.wtStep = function (ordinal) {
    var step = Math.max(0, Math.min(1, ordinal | 0));
    dIdx = step ? 2 : 1;
    slider.value = step ? 100 : 76;
    for (var j = 0; j < dBtns.length; j++) { dBtns[j].classList.toggle('active', j === dIdx); dBtns[j].setAttribute('aria-pressed', j === dIdx ? 'true' : 'false'); }
    draw();
  };
  draw();
})();
