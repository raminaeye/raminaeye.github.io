
(function () {
  var svg = document.getElementById('faSvg'); if (!svg) return;
  var NS = 'http://www.w3.org/2000/svg';
  var J = document.getElementById('faJ'), read = document.getElementById('faRead');
  var sBtns = document.querySelectorAll('#faSize button');
  /* fixed illustrative score row, 24 keys; the row maximum rises in a late tile at every tile size */
  var S = [0.2,0.9,0.4,1.1, 0.6,1.4,0.8,0.3, 1.0,1.6,0.7,1.2, 0.5,1.3,1.9,0.9, 1.1,0.6,1.5,2.3, 1.2,0.8,1.7,1.0];
  var N = S.length, sizes = [3, 6, 12], sIdx = 1, last = { j: -1, s: -1 };
  var gmax = Math.max.apply(null, S), gmin = Math.min.apply(null, S);
  var tru = S.map(function (x) { return Math.exp(x - gmax); }); var ts = tru.reduce(function (a, b) { return a + b; }, 0); tru = tru.map(function (x) { return x / ts; });
  var YMAX = 0.3;
  function el(t, a, txt, parent) { var e = document.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); if (txt) e.textContent = txt; (parent || svg).appendChild(e); return e; }
  function tiles() { return N / sizes[sIdx]; }
  function draw(animate) {
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var B = sizes[sIdx], T = tiles(), j = +J.value, seen = j * B, big = sIdx === 2;
    document.getElementById('faPrev').disabled = j === 1;
    document.getElementById('faNext').disabled = j === T;
    var mPrev = -Infinity, mNow = -Infinity, raised = false;
    for (var t = 1; t <= j; t++) { mPrev = mNow; var mt = Math.max.apply(null, S.slice((t - 1) * B, t * B)); mNow = Math.max(mNow, mt); if (t === j) raised = (t > 1 && mNow > mPrev); }
    var cw = 12, x0 = 40;
    /* lane 1: standard */
    el('text', { x: 4, y: 14, style: 'font-size:14px;font-weight:400' }, 'standard attention');
    el('rect', { x: 4, y: 20, width: 352, height: 92, rx: 8, style: 'fill:var(--fig-panel);stroke:var(--fig-muted);stroke-width:1.4px' });
    el('text', { x: 10, y: 36, style: 'font-size:14px;font-weight:400;fill:var(--fig-ink)' }, 'HBM');
    for (var r = 0; r < 4; r++) for (var c = 0; c < N; c++) el('rect', { x: x0 + c * cw, y: 42 + r * 9, width: cw - 1, height: 8, style: 'fill:var(--fig-amber-fill)' });
    el('rect', { x: x0 - 1, y: 41, width: seen * cw + 1, height: 37, style: 'fill:none;stroke:var(--fig-blue);stroke-width:1.8px' });
    el('text', { x: 10, y: 98, style: 'font-size:14px;fill:var(--fig-ink)' }, 'table trips:');
    for (var k = 0; k < 24; k++) el('rect', { x: 96 + k * 10, y: 89, width: 6, height: 13, rx: 1, style: 'fill:var(--fig-muted)' });
    /* lane 2: tiled */
    var y2 = 124;
    el('text', { x: 4, y: y2 + 10, style: 'font-size:14px;font-weight:400' }, 'FlashAttention, tile by tile');
    el('rect', { x: 4, y: y2 + 16, width: 352, height: 34, rx: 8, style: 'fill:var(--fig-panel);stroke:var(--fig-muted);stroke-width:1.4px' });
    el('text', { x: 10, y: y2 + 37, style: 'font-size:14px;font-weight:400;fill:var(--fig-ink)' }, 'HBM');
    for (var c2 = 0; c2 < N; c2++) {
      var on = c2 >= (j - 1) * B && c2 < seen;
      el('rect', { x: x0 + c2 * cw, y: y2 + 24, width: cw - 1, height: 18, style: 'fill:' + (on ? 'var(--fig-amber)' : 'var(--fig-amber-fill)') + ';stroke:var(--fig-amber);stroke-width:.6px' });
    }
    el('text', { x: x0 + N * cw + 4, y: y2 + 37, style: 'font-size:14px;fill:var(--fig-amber)' }, 'K, V');
    /* SRAM box with current tile, O~ and l boxes inside */
    var sy = y2 + 64, sw = 220;
    el('rect', { x: 4, y: sy, width: sw, height: 84, rx: 8, style: 'fill:var(--fig-teal-fill);stroke:var(--fig-teal);stroke-width:1.6px' });
    el('text', { x: 10, y: sy + 15, style: 'font-size:14px;font-weight:400;fill:var(--fig-teal)' }, 'SRAM');
    var tw = B * cw;
    el('rect', { x: 10, y: sy + 22, width: tw, height: 40, rx: 3, style: 'fill:var(--fig-amber-fill);stroke:' + (big ? 'var(--fig-rose)' : 'var(--fig-amber)') + ';stroke-width:' + (big ? 2.4 : 1.4) + 'px' + (big ? ';stroke-dasharray:5 3' : '') });
    el('text', { x: 10 + tw / 2, y: sy + 46, 'text-anchor': 'middle', style: 'font-size:14px' }, 'tile');
    var bx = sw - 60;   /* O~ and l always sit inside the SRAM box, right of the tile area */
    var ob = el('rect', { x: bx, y: sy + 22, width: 32, height: 40, rx: 3, style: 'fill:var(--fig-bg);stroke:var(--fig-teal);stroke-width:1.6px' });
    el('text', { x: bx + 16, y: sy + 47, 'text-anchor': 'middle', class: 'mvar', style: 'font-size:14px;fill:var(--fig-teal)' }, '\u00D5');
    var lb = el('rect', { x: bx + 36, y: sy + 22, width: 20, height: 40, rx: 3, style: 'fill:var(--fig-bg);stroke:var(--fig-blue);stroke-width:1.6px' });
    el('text', { x: bx + 46, y: sy + 47, 'text-anchor': 'middle', class: 'mvar', style: 'font-size:14px;fill:var(--fig-blue)' }, '\u2113');
    if (big) el('text', { x: 10 + tw / 2, y: sy + 76, 'text-anchor': 'middle', style: 'font-size:14px;font-weight:400;fill:var(--fig-rose)' }, 'does not fit');
    if (raised) {
      var tk = el('text', { x: bx + 28, y: sy + 77, 'text-anchor': 'middle', class: 'tc-flash', style: 'font-size:14px;font-weight:400;fill:var(--fig-rose)' }, 'rebased');
    }
    /* pulse arrow from the HBM tile to SRAM */
    var ax = x0 + ((j - 1) * B + B / 2) * cw;
    var ar = el('path', { d: 'M' + ax + ' ' + (y2 + 44) + ' L' + Math.min(ax, 10 + tw / 2 + 4) + ' ' + (sy + 20), style: 'stroke:var(--fig-teal);stroke-width:3px;fill:none', class: animate ? 'tc-flash' : '' });
    el('text', { x: sw + 8, y: sy + 52, style: 'font-size:14px;fill:var(--fig-ink)' }, 'tile loads:');
    for (var k2 = 0; k2 < j; k2++) el('rect', { x: sw + 8 + k2 * 10, y: sy + 58, width: 6, height: 13, rx: 1, style: 'fill:var(--fig-teal)' });
    /* curve panel with gauge */
    var py0 = 312, ph = 112, px0 = x0, pw = N * cw;
    el('text', { x: 4, y: py0 - 10, style: 'font-size:14px;font-weight:400' }, 'weights of one query row');
    el('line', { x1: px0, y1: py0 + ph, x2: px0 + pw, y2: py0 + ph, style: 'stroke:var(--fig-muted)' });
    el('text', { x: px0 + pw / 2, y: py0 + ph + 14, 'text-anchor': 'middle', style: 'font-size:14px;fill:var(--fig-muted)' }, 'key position');
    var YM = 0; for (var jj = 1; jj <= T; jj++) { var mj = Math.max.apply(null, S.slice(0, jj * B)), sj = 0; for (var u = 0; u < jj * B; u++) sj += Math.exp(S[u] - mj); YM = Math.max(YM, 1 / sj); }
    YM *= 1.08;
    function Y(w) { return py0 + ph - Math.min(w, YM) / YM * ph; }
    var d = ''; for (var i = 0; i < N; i++) d += (i ? 'L' : 'M') + (px0 + i * cw + cw / 2).toFixed(1) + ' ' + Y(tru[i]).toFixed(1);
    el('path', { d: d, style: 'fill:none;stroke:var(--fig-ink);stroke-width:1.6px;stroke-dasharray:5 4' });
    var ex = [], l = 0; for (var q = 0; q < seen; q++) { ex.push(Math.exp(S[q] - mNow)); l += ex[q]; }
    var d2 = ''; for (var q2 = 0; q2 < seen; q2++) d2 += (q2 ? 'L' : 'M') + (px0 + q2 * cw + cw / 2).toFixed(1) + ' ' + Y(ex[q2] / l).toFixed(1);
    el('path', { d: d2, style: 'fill:none;stroke:var(--fig-teal);stroke-width:2.6px' });
    for (var q3 = 0; q3 < seen; q3++) el('circle', { cx: px0 + q3 * cw + cw / 2, cy: Y(ex[q3] / l), r: 2.6, style: 'fill:var(--fig-teal)' });
    /* legend */
    el('line', { x1: px0 + 4, y1: py0 + ph + 30, x2: px0 + 24, y2: py0 + ph + 30, style: 'stroke:var(--fig-teal);stroke-width:2.6px' });
    el('text', { x: px0 + 28, y: py0 + ph + 34, style: 'font-size:14px' }, 'running weights');
    el('line', { x1: px0 + 130, y1: py0 + ph + 30, x2: px0 + 150, y2: py0 + ph + 30, style: 'stroke:var(--fig-ink);stroke-width:1.6px;stroke-dasharray:5 4' });
    el('text', { x: px0 + 154, y: py0 + ph + 34, style: 'font-size:14px' }, 'true softmax (standard)');
    /* gauge */
    var gx = 14, gy0 = py0 + 6, gh = ph - 12;
    el('line', { x1: gx, y1: gy0, x2: gx, y2: gy0 + gh, style: 'stroke:var(--fig-rose);stroke-width:2px' });
    function GY(m) { return gy0 + gh - (m - gmin) / (gmax - gmin) * gh; }
    var ny = GY(mNow);
    el('path', { d: 'M' + (gx + 2) + ' ' + ny + ' l10 -5 l0 10 z', style: 'fill:var(--fig-rose)', class: raised && animate ? 'tc-flash' : '' });
    el('text', { x: 2, y: gy0 + gh + 14, style: 'font-size:14px;fill:var(--fig-rose)' }, 'max');
    var msg = '';
    msg = 'Tile ' + j + ' of ' + T + ', ' + B + ' keys per tile. ';
    if (big) msg += 'This tile is too big for on-chip memory. ';
    if (j === T) msg += 'Last tile: the same answer as standard attention. The running curve lies on the dashed one.';
    else if (j === 1) msg += 'First tile: weights from this tile alone. The sum so far is small, so they sit above the dashed curve.';
    else msg += 'The sum grew, so earlier weights shrink, and the running curve closes in on the dashed one.';
    if (raised) msg += ' Bigger maximum: the stored sum and output were scaled down together; that alone leaves the weights unchanged.';
    J.setAttribute('aria-valuetext', 'tile ' + j + ' of ' + T);
    read.textContent = msg;
    last = { j: j, s: sIdx };
  }
  function setMax() { J.max = String(tiles()); J.setAttribute('aria-label', 'Key tile, from 1 to ' + tiles()); }
  J.addEventListener('input', function () { draw(true); });
  document.getElementById('faPrev').addEventListener('click', function () { if (+J.value > 1) { J.value = +J.value - 1; draw(true); } });
  document.getElementById('faNext').addEventListener('click', function () { if (+J.value < tiles()) { J.value = +J.value + 1; draw(true); } });
  for (var i = 0; i < sBtns.length; i++) sBtns[i].addEventListener('click', function () {
    sIdx = +this.getAttribute('data-s');
    for (var k = 0; k < sBtns.length; k++) { sBtns[k].classList.toggle('active', sBtns[k] === this); sBtns[k].setAttribute('aria-pressed', sBtns[k] === this ? 'true' : 'false'); }
    setMax(); J.value = "1"; draw(true);
  });
  /* walkthrough stages: medium tiles all landed, large tiles all landed, default medium first tile */
  document.getElementById('faTool').wtStep = function (ordinal) {
    var stages = [[1, 4], [2, 2], [1, 1]];
    var s = stages[Math.max(0, Math.min(stages.length - 1, ordinal | 0))];
    sIdx = s[0]; setMax(); J.value = String(s[1]);
    for (var k = 0; k < sBtns.length; k++) { var on = +sBtns[k].getAttribute('data-s') === sIdx; sBtns[k].classList.toggle('active', on); sBtns[k].setAttribute('aria-pressed', on ? 'true' : 'false'); }
    draw(false);
  };
  setMax(); J.value = "1"; draw(false);
})();
