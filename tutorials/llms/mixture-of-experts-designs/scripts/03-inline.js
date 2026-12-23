
/* Expert tiles shared by the walkthrough and the tool. Total stored area is constant; lit area is the work per token. */
var DZ = (function () {
  var NS = 'http://www.w3.org/2000/svg';
  function el(t, a, txt) { var e = document.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); if (txt) e.textContent = txt; return e; }
  function lgC(n, r) { var s = 0; for (var i = 0; i < r; i++) s += Math.log10((n - i) / (i + 1)); return s; }
  function draw(svg, o) {
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var P = svg.id === 'dwSvg' ? 'moedesignfig' : 'moedesigntool';
    function grp(name) { var g = el('g', { id: P + '-' + name }); svg.appendChild(g); return g; }
    var defs = el('defs', {}), mk = el('marker', { id: P + '-arr-grey', markerHeight: 6, markerWidth: 6, orient: 'auto-start-reverse', refX: 9, refY: 5, viewBox: '0 0 10 10' });
    mk.appendChild(el('path', { d: 'M 1 1.5 L 9 5 L 1 8.5 z', style: 'fill:var(--fig-muted);stroke:none' }));
    defs.appendChild(mk); svg.appendChild(defs);    var gConn = grp('connectors');
    var gTok = grp('token'), gRouter = grp('router'), gExp = grp('experts');
    var ar = 'url(#' + P + '-arr-grey)';
    if (o.dense) {
      gConn.appendChild(el('path', { 'class': 'dz-ar', d: 'M320 48 V140', 'marker-end': ar }));
    } else {
      gConn.appendChild(el('path', { 'class': 'dz-ar', d: 'M320 48 V72', 'marker-end': ar }));
      gConn.appendChild(el('path', { 'class': 'dz-ar', d: 'M320 112 V140', 'marker-end': ar }));
    }
    gTok.appendChild(el('rect', { 'class': 'dz-tok', x: 262, y: 8, width: 116, height: 40, rx: 20 }));
    gTok.appendChild(el('text', { x: 320, y: 35, 'text-anchor': 'middle' }, 'token'));
    if (!o.dense) { gRouter.appendChild(el('rect', { 'class': 'dz-router', x: 240, y: 72, width: 160, height: 40, rx: 9 })); gRouter.appendChild(el('text', { x: 320, y: 99, 'text-anchor': 'middle' }, 'router')); }
    var X0 = 40, Y0 = 140, W = 560, H = 190;
    if (o.dense) {
      gExp.appendChild(el('rect', { 'class': 'dz-dense', x: 270, y: Y0, width: 100, height: H, rx: 6 }));
      gExp.appendChild(el('text', { 'class': 'dz-s', x: 388, y: Y0 + H / 2 + 7 }, 'one dense FFN'));
    } else {
      var cols = 8, rows = o.m, tw = W / cols, th = H / rows;
      for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
        var idx = r * cols + c, cls = 'dz-t';
        if (idx < o.ks) cls += ' dz-sh'; else if (o.lit.indexOf(idx) >= 0) cls += ' dz-on';
        gExp.appendChild(el('rect', { 'class': cls, x: (X0 + c * tw + 2).toFixed(1), y: (Y0 + r * th + 2).toFixed(1), width: (tw - 4).toFixed(1), height: Math.max(2, th - 4).toFixed(1), rx: 4 }));
      }
    }
    var groups = o.dense ? 0 : lgC(o.m * 8 - o.ks, o.m * o.k - o.ks);
    var bars = [['work per token', 'dz-bw', o.dense ? 1 : o.k, 'bar-work'], ['weights stored', 'dz-bs', o.dense ? 1 : 8, 'bar-weights'], ['possible groups', 'dz-bc', null, 'bar-groups']];
    bars.forEach(function (bb, i) {
      var y = 356 + i * 44, gBar = grp(bb[3]);
      gBar.appendChild(el('text', { 'class': 'dz-s', x: 40, y: y + 19 }, bb[0]));
      gBar.appendChild(el('rect', { 'class': 'dz-bar0', x: 228, y: y, width: 372, height: 26, rx: 4 }));
      var w = bb[2] === null ? Math.max(6, 372 * groups / 15) : 372 * bb[2] / 8;
      gBar.appendChild(el('rect', { 'class': bb[1], x: 228, y: y, width: w.toFixed(1), height: 26, rx: 4 }));
    });
  }
  function pick(n, r, ks, seed) {
    var out = [], s = seed * 9301 + 49297;
    while (out.length < r) { s = (s * 9301 + 49297) % 233280; var c = ks + Math.floor(s / 233280 * (n - ks)); if (out.indexOf(c) < 0) out.push(c); }
    return out;
  }
  return { draw: draw, pick: pick };
})();

/* Walkthrough */
(function () {
  var svg = document.getElementById('dwSvg'); if (!svg) return;
  var S = [
    { text: 'A dense feed-forward layer: one block, and every weight in it works on every token.', lines: [0], o: { dense: true } },
    { text: 'Switch: many experts, one lit per token. Work of one, memory of all.', lines: [1], terms: ['sym-r'], o: { m: 1, k: 1, ks: 0, lit: [5] } },
    { text: 'Mixtral: two experts lit. Twice the work, the same memory, more choices.', lines: [2], terms: ['sym-r'], o: { m: 1, k: 2, ks: 0, lit: [2, 5] } },
    { text: 'DeepSeekMoE: finer experts, more lit, one shared always on. Same cost, far more choices.', lines: [3], terms: ['sym-s'], o: { m: 4, k: 2, ks: 1, lit: [3, 10, 14, 17, 22, 27, 30] } }
  ];
  mdWalk('moeDesignFig', S, function (i) { DZ.draw(svg, S[i].o); });
})();

/* Tool */
(function () {
  var svg = document.getElementById('mdtSvg'); if (!svg) return;
  var mS = document.getElementById('mdtM'), on = document.getElementById('mdtS1'), off = document.getElementById('mdtS0'), read = document.getElementById('mdtRead');
  var MV = [1, 2, 4, 8], WORD = ['not split', 'cut in two', 'cut in four', 'cut in eight'], shared = true, seed = 1, timer = null;
  function upd() {
    var m = MV[+mS.value], ks = shared ? 1 : 0, n = m * 8, r = m * 2 - ks;
    DZ.draw(svg, { m: m, k: 2, ks: ks, lit: DZ.pick(n, r, ks, seed) });
    document.getElementById('mdtMVal').textContent = '= ' + m;
    mS.setAttribute('aria-valuetext', 'split each expert into ' + m);
    read.textContent = 'Experts ' + WORD[+mS.value] + (m === 1 ? ': a token has few groups to pick from.' : ': same work and memory, more groups to pick from.') +
      (shared ? ' Purple is always on.' : '');
  }
  function setShared(s) { shared = s; on.classList.toggle('active', s); off.classList.toggle('active', !s); on.setAttribute('aria-pressed', s); off.setAttribute('aria-pressed', !s); upd(); }
  mS.addEventListener('input', upd); on.addEventListener('click', function () { setShared(true); }); off.addEventListener('click', function () { setShared(false); });
  function tick() { seed++; upd(); }
  if (!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) timer = null;
  var demo = document.getElementById('moeDesignTool');
  if (demo) demo.wtStep = function (ordinal) { mS.value = String(Math.max(0, Math.min(3, ordinal | 0))); setShared(true); };
  upd();
})();
