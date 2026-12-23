
(function () {
  var root = document.getElementById('vggCostTool'); if (!root) return;
  var NS = 'http://www.w3.org/2000/svg';
  function el(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, String(a[k])); p.appendChild(e); return e; }
  /* VGG Table 1: per stage, the kernel size of each conv layer. Values are computed from the layer shapes and drawn, never printed. */
  var CFG = {
    A: [[3], [3], [3, 3], [3, 3], [3, 3]],
    B: [[3, 3], [3, 3], [3, 3], [3, 3], [3, 3]],
    C: [[3, 3], [3, 3], [3, 3, 1], [3, 3, 1], [3, 3, 1]],
    D: [[3, 3], [3, 3], [3, 3, 3], [3, 3, 3], [3, 3, 3]],
    E: [[3, 3], [3, 3], [3, 3, 3, 3], [3, 3, 3, 3], [3, 3, 3, 3]] };
  var NAME = { A: 'VGG-11 (A)', B: 'VGG-13 (B)', C: 'Configuration C', D: 'VGG-16 (D)', E: 'VGG-19 (E)' };
  var WID = [64, 128, 256, 512, 512], SIDE = [224, 112, 56, 28, 14];
  var SCOL = ['var(--fig-blue)', 'var(--fig-teal)', 'var(--fig-violet)', 'var(--fig-amber)', 'var(--fig-rose)'], FCOL = 'var(--fig-amber)';
  var FC = [[25088, 4096], [4096, 4096], [4096, 1000]];
  var ROWS = [{ base: 124, h: 64 }, { base: 252, h: 64 }, { base: 380, h: 64 }];
  var gB = root.querySelector('.vc-bars'), gL = root.querySelector('.vc-labels'), rd = root.querySelector('.vc-read');
  var bars = {};
  function layers(c) {
    var out = [], cin = 3;
    CFG[c].forEach(function (st, s) {
      st.forEach(function (k, i) {
        var co = WID[s], hw = SIDE[s] * SIDE[s];
        out.push({ key: 's' + s + 'l' + i + (k === 1 ? 'x' : ''), s: s, v: [hw * cin * co * k * k, cin * co * k * k, hw * co], col: SCOL[s] });
        cin = co;
      });
    });
    FC.forEach(function (f, i) { out.push({ key: 'fc' + i, s: 5, v: [f[0] * f[1], f[0] * f[1], f[1]], col: FCOL }); });
    return out;
  }
  /* Fixed scales across configurations, so switching changes only which bars exist. Compute and memory: the largest layer of
     any configuration fills the row. Weights: the second fully connected layer fills it; the first is taller and drawn broken. */
  var ALL = []; Object.keys(CFG).forEach(function (c) { ALL = ALL.concat(layers(c)); });
  var MAX = [0, 0, 0]; ALL.forEach(function (l) { MAX[0] = Math.max(MAX[0], l.v[0]); MAX[2] = Math.max(MAX[2], l.v[2]); });
  MAX[1] = 4096 * 4096;
  function draw(c) {
    var L = layers(c), x = 36, seen = {}, prevS = 0, W = 13, G = 4, SG = 14, spans = {};
    var n = L.length, groups = 6, avail = 604 - 36 - (groups - 1) * SG;
    W = Math.min(22, (avail - (n - groups) * G) / n);
    while (gL.firstChild) gL.removeChild(gL.firstChild);
    L.forEach(function (l, i) {
      if (i && l.s !== prevS) x += SG - G; prevS = l.s;
      seen[l.key] = 1; if (!spans[l.s]) spans[l.s] = [x, x]; spans[l.s][1] = x + W;
      var b = bars[l.key];
      if (!b) { b = bars[l.key] = ROWS.map(function (r) { return el('rect', { x: x, width: W, y: r.base, height: 0, 'class': 'vc-bar', style: 'fill:' + l.col }, gB); }); }
      ROWS.forEach(function (r, k) {
        var frac = l.v[k] / MAX[k], broken = frac > 1.02; frac = Math.min(frac, 1.12);
        var h = Math.max(1, r.h * frac);
        b[k].setAttribute('x', x.toFixed(1)); b[k].setAttribute('width', W.toFixed(1));
        b[k].setAttribute('y', (r.base - h).toFixed(1)); b[k].setAttribute('height', h.toFixed(1));
        if (broken) {
          el('path', { d: 'M' + (x - 2) + ' ' + (r.base - h + 10) + 'l' + (W + 4) + ' -5M' + (x - 2) + ' ' + (r.base - h + 15) + 'l' + (W + 4) + ' -5', style: 'stroke:var(--fig-bg);stroke-width:2.5px' }, gL);
          el('text', { x: x - 4, y: r.base - h + 12, 'text-anchor': 'end', 'class': 'mtd-sub', style: 'font-size:12.5px;font-weight:400;fill:var(--fig-muted)' }, gL).textContent = 'continues';
        }
      });
      x += W + G;
    });
    Object.keys(bars).forEach(function (k) {
      if (!seen[k]) { bars[k].forEach(function (r) { r.parentNode.removeChild(r); }); delete bars[k]; }
    });
    ['1', '2', '3', '4', '5', 'FC'].forEach(function (lab, s) {
      if (spans[s]) el('text', { x: ((spans[s][0] + spans[s][1]) / 2).toFixed(1), y: 408, 'text-anchor': 'middle', style: 'font-size:12.5px;font-weight:400;fill:var(--fig-muted)' }, gL).textContent = lab;
    });
    var T = { A: 'A (VGG-11): one layer in stages 1 and 2, two in stages 3 to 5. Every later configuration adds to this.',
      B: 'B (VGG-13): adds a second layer to stages 1 and 2.',
      C: 'C: adds a third layer to stages 3 to 5, a 1\u00d71 one; the short bars are those 1\u00d71 layers.',
      D: 'D (VGG-16): that third layer in stages 3 to 5 becomes a 3\u00d73: more compute, same pattern.',
      E: 'E (VGG-19): adds a fourth 3\u00d73 layer to stages 3 to 5: more compute, same pattern.' };
    rd.textContent = T[c];
  }
  [].forEach.call(root.querySelectorAll('.vc-seg button'), function (bt) {
    bt.addEventListener('click', function () {
      [].forEach.call(root.querySelectorAll('.vc-seg button'), function (o) { o.setAttribute('aria-pressed', String(o === bt)); });
      draw(bt.getAttribute('data-c'));
    });
  });
  root.wtStep = function (ordinal) {
    var cs = ['A', 'B', 'C', 'D', 'E'], c = cs[Math.max(0, Math.min(4, ordinal | 0))];
    [].forEach.call(root.querySelectorAll('.vc-seg button'), function (o) { o.setAttribute('aria-pressed', String(o.getAttribute('data-c') === c)); });
    draw(c);
  };
  draw('D');
})();
siteWalk('vggWalk', { n: 5, eq: [[0], [], [], [], []], read: [
  'Stage 1: the full 224&#215;224 image, 64 channels, two 3&#215;3 layers, then a pool.',
  'Stage 2: half the input\u2019s width and height, 128 channels, two 3&#215;3 layers.',
  'Stage 3: a quarter of the input\u2019s width and height, 256 channels, three 3&#215;3 layers.',
  'Stage 4: an eighth of the width and height, 512 channels, three 3&#215;3 layers.',
  'Stage 5: a sixteenth of the width and height, still 512 channels, pooled to 7&#215;7 maps.'] });
