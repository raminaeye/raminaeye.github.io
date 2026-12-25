
(function () {
  var svg = document.getElementById('sqSvg'); if (!svg) return;
  var NS = 'http://www.w3.org/2000/svg';
  var slider = document.getElementById('sqN'), read = document.getElementById('sqRead');
  var dBtns = document.querySelectorAll('#sqD button');
  var widths = [256, 512, 1024];       /* the three model widths drawn: narrow, medium, wide */
  var dIdx = 1, NMIN = 256, NMAX = 8192, K = 210 / NMAX;
  function nOf(p) { return NMIN * Math.pow(NMAX / NMIN, p / 100); }
  function el(t, a, txt) { var e = document.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); if (txt) e.textContent = txt; svg.appendChild(e); return e; }
  function ts(txt, cls) { var t = document.createElementNS(NS, 'tspan'); if (cls) t.setAttribute('class', cls); t.textContent = txt; return t; }
  function draw() {
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var n = nOf(+slider.value), d = widths[dIdx], s = n * K, w = 4 * d * K, c = 4 * d * K;
    var top = 34, x0 = 10, xs = 226;
    el('text', { x: x0, y: 18, style: 'font-size:14px;font-weight:400;fill:var(--fig-amber)' }, 'attention: n by n');
    var ffLab = el('text', { x: xs, y: 18, style: 'font-size:14px;font-weight:400;fill:var(--fig-muted)' });
    ffLab.appendChild(ts('FFN: '));
    ffLab.appendChild(ts('n', 'mvar'));
    ffLab.appendChild(ts(' by '));
    ffLab.appendChild(ts('d', 'mvar'));
    var ffSub = ts('ff', 'mvar'); ffSub.setAttribute('style', 'font-size:11px'); ffSub.setAttribute('dy', '3'); ffLab.appendChild(ffSub);
    el('rect', { x: x0, y: top, width: c, height: c, style: 'fill:none;stroke:var(--fig-muted);stroke-width:1.4px;stroke-dasharray:5 4' });
    el('rect', { x: x0, y: top, width: Math.max(s, 1), height: Math.max(s, 1), style: 'fill:rgba(243,156,18,.55);stroke:var(--fig-amber);stroke-width:1.6px' });
    el('rect', { x: xs, y: top, width: w, height: Math.max(s, 1), style: 'fill:rgba(93,109,126,.45);stroke:var(--fig-muted);stroke-width:1.6px' });
    /* log-log inset */
    var ix = 226, iy = 254, iw = 124, ih = 76;
    el('rect', { x: ix, y: iy, width: iw, height: ih, style: 'fill:var(--fig-panel);stroke:var(--fig-border)' });
    var lo = Math.log(NMIN), hi = Math.log(NMAX);
    function px(nv) { return ix + (Math.log(nv) - lo) / (hi - lo) * iw; }
    var fmin = Math.log(16 * NMIN * 256 * 256 * 0.5), fmax = Math.log(4 * NMAX * NMAX * 1024 * 2);
    function py(f) { return iy + ih - (Math.log(f) - fmin) / (fmax - fmin) * ih; }
    function line(fn, col, dash) {
      var p = ''; for (var i = 0; i <= 24; i++) { var nv = NMIN * Math.pow(NMAX / NMIN, i / 24); p += (i ? 'L' : 'M') + px(nv).toFixed(1) + ' ' + Math.max(iy, Math.min(iy + ih, py(fn(nv)))).toFixed(1); }
      el('path', { d: p, style: 'fill:none;stroke:' + col + ';stroke-width:2px' + (dash ? ';stroke-dasharray:4 3' : '') });
    }
    line(function (nv) { return 4 * nv * nv * d; }, 'var(--fig-amber)');
    line(function (nv) { return 16 * nv * d * d; }, 'var(--fig-muted)');
    el('line', { x1: px(n), y1: iy, x2: px(n), y2: iy + ih, style: 'stroke:var(--fig-blue);stroke-width:1.5px' });
    /* inset legend: names the two curves and the vertical marker */
    el('rect', { x: ix + 2, y: iy + 2, width: 88, height: 44, style: 'fill:var(--fig-panel);stroke:none' });
    el('line', { x1: ix + 6, y1: iy + 11, x2: ix + 18, y2: iy + 11, style: 'stroke:var(--fig-amber);stroke-width:2px' });
    el('text', { x: ix + 22, y: iy + 15, style: 'font-size:11px;fill:var(--fig-amber)' }, 'attention');
    el('line', { x1: ix + 6, y1: iy + 23, x2: ix + 18, y2: iy + 23, style: 'stroke:var(--fig-muted);stroke-width:2px' });
    el('text', { x: ix + 22, y: iy + 27, style: 'font-size:11px;fill:var(--fig-muted)' }, 'FFN');
    el('line', { x1: ix + 12, y1: iy + 33, x2: ix + 12, y2: iy + 41, style: 'stroke:var(--fig-blue);stroke-width:1.5px' });
    el('text', { x: ix + 22, y: iy + 39, style: 'font-size:11px;fill:var(--fig-blue)' }, 'this length');
    el('text', { x: ix + iw / 2, y: iy + ih + 14, 'text-anchor': 'middle', style: 'font-size:14px;fill:var(--fig-muted)' }, 'length, log scale');
    el('text', { x: ix - 4, y: iy + 10, 'text-anchor': 'end', style: 'font-size:14px;fill:var(--fig-muted)' }, 'FLOPs,');
    el('text', { x: ix - 4, y: iy + 48, 'text-anchor': 'end', style: 'font-size:14px;fill:var(--fig-muted)' }, 'log scale');
    el('rect', { x: ix + 1, y: iy + ih - 15, width: 26, height: 14, style: 'fill:var(--fig-panel);stroke:none' });
    el('rect', { x: ix + iw - 31, y: iy + ih - 15, width: 30, height: 14, style: 'fill:var(--fig-panel);stroke:none' });
    el('text', { x: ix + 2, y: iy + ih - 4, style: 'font-size:11px;font-weight:400;fill:var(--fig-muted)' }, '256');
    el('text', { x: ix + iw - 2, y: iy + ih - 4, 'text-anchor': 'end', style: 'font-size:11px;font-weight:400;fill:var(--fig-muted)' }, '8192');
    var r = n / (4 * d), msg;
    if (r < 0.93) msg = 'Of the two parts counted here, the feed-forward network costs more at this length. The square is still smaller than the strip.';
    else if (r <= 1.07) msg = 'The two counted costs are about equal here, where the square reaches the dashed outline.';
    else msg = 'Of the two parts counted here, attention costs more. The square has passed the dashed outline and grows faster than the strip with every extra token.';
    slider.setAttribute('aria-valuetext', 'length ' + Math.round(n) + ' tokens');
    read.textContent = msg + ' Current length ' + Math.round(n) + ' tokens, current width ' + d + '.';
    svg.setAttribute('aria-label', 'A square for attention and a strip for the feed-forward network, drawn to one scale. ' + msg + ' Current length ' + Math.round(n) + ' tokens, current width ' + d + '.');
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
