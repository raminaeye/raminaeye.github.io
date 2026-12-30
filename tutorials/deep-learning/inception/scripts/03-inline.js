
(function () {
  var root = document.getElementById('reduceTool'); if (!root) return;
  var NS = 'http://www.w3.org/2000/svg';
  function el(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, String(a[k])); p.appendChild(e); return e; }
  /* Module 3a (paper Table 1): 192 channels in; 1x1 64; 3x3 reduce 96 then 128; 5x5 reduce 16 then 32; pool projection 32.
     Costs per pixel from cost ~ k^2 C_in C_out, drawn as lengths, never printed. The slider sets the 5x5 reduce width. */
  var CIN = 192, C5 = 32, MAXR = 192, MINR = 8;
  var C1 = CIN * 64, C3 = CIN * 96 + 9 * 96 * 128, CP = CIN * 32, UN5 = 25 * CIN * C5, MOD_UN = C1 + C3 + UN5 + CP;
  var sl = root.querySelector('#rtSlider'), rd = root.querySelector('.rt-read');
  var pipe = root.querySelector('.rt-pipe'), b5 = root.querySelector('.rt-b5'), gS = root.querySelector('.rt-stack'), gO = root.querySelector('.rt-out');
  var MID = 84, TH = 108;  /* pipe centre line and the thickness of 192 channels */
  function slab(x, ch, col, label) {
    var h = TH * ch / CIN, r = el('rect', { x: x, y: MID - h / 2, width: 54, height: h, 'class': 'rt-slab', style: 'fill:' + col + ';fill-opacity:.85' }, pipe);
    var t = el('text', { x: x + 27, y: 155, 'text-anchor': 'middle' }, pipe); t.textContent = label;
    return r;
  }
  var sIn = slab(14, CIN, 'var(--fig-blue)', 'input');
  var sRed = slab(118, 16, 'var(--fig-teal)', '1\u00d71 reduce');
  var sK = slab(222, C5, 'var(--fig-violet)', '5\u00d75');
  var sOut = slab(326, C5, 'var(--fig-violet)', 'output');
  [[68, 118], [172, 222], [276, 326]].forEach(function (a) { el('path', { d: 'M' + (a[0] + 4) + ' ' + MID + 'H' + (a[1] - 4), 'class': 'nm-arrow' }, pipe); });
  var segs = [['1\u00d71', 'var(--fig-blue)', C1], ['3\u00d73', 'var(--fig-teal)', C3], ['5\u00d75', 'var(--fig-violet)', 0], ['pool', 'var(--fig-amber)', CP]];
  var segR = segs.map(function (s) { return el('rect', { y: 260, height: 22, 'class': 'rt-bar', style: 'fill:' + s[1] + ';stroke:var(--fig-panel);stroke-width:1.5px' }, gS); });
  var x = 10;
  [[64, 'var(--fig-blue)', '1\u00d71'], [128, 'var(--fig-teal)', '3\u00d73'], [32, 'var(--fig-violet)', '5\u00d75'], [32, 'var(--fig-amber)', 'pool']].forEach(function (o) {
    var w = 380 * o[0] / 256; el('rect', { x: x, y: 318, width: w, height: 22, style: 'fill:' + o[1] + ';fill-opacity:.85;stroke:var(--fig-panel);stroke-width:1.5px' }, gO);
    var t = el('text', { x: x + w / 2, y: 334, 'text-anchor': 'middle', style: 'fill:var(--fig-panel);font-size:15px' }, gO); t.textContent = w > 40 ? o[2] : ''; x += w;
  });
  function draw() {
    var v = +sl.value, none = v < 4, r = none ? CIN : Math.round(MAXR * Math.pow(MINR / MAXR, v / 100));
    var cost5 = none ? UN5 : CIN * r + 25 * r * C5;
    var h = TH * r / CIN; sRed.setAttribute('y', MID - h / 2); sRed.setAttribute('height', h);
    sRed.style.opacity = none ? '0.15' : '1';
    b5.setAttribute('width', (380 * cost5 / UN5).toFixed(1));
    segs[2][2] = cost5; var xx = 10;
    segs.forEach(function (s, i) { var w = 380 * s[2] / MOD_UN; segR[i].setAttribute('x', xx.toFixed(1)); segR[i].setAttribute('width', w.toFixed(1)); xx += w; });
    sl.setAttribute('aria-valuetext', none ? 'no reduction' : r + ' channels, ' + (v < 50 ? 'wide reduce' : 'narrow reduce') + (r === 16 ? ', like module 3a' : ''));
    rd.textContent = none ? 'Without a reduce, the 5\u00d75 runs on every input channel: the full cost; the output shape is the same.'
      : 'Reduce to ' + r + ' channels and the 5\u00d75 branch costs ' + Math.round(100 * cost5 / UN5) + ' percent of the unreduced one; the output shape is unchanged.';
  }
  root.wtStep = function (ordinal) { var vals = [0, 78, 100]; sl.value = String(vals[Math.max(0, Math.min(2, ordinal || 0))]); draw(); };
  sl.addEventListener('input', draw);
  draw();
})();
siteWalk('incepWalk', { n: 5, eq: [[], [], [0], [], []], read: [
  'The input feature map arrives with many channels.',
  'Four branches read the same input side by side: 1&#215;1, 3&#215;3, 5&#215;5 and pooling.',
  'The 1&#215;1 reduce layers shrink the channels before the 3&#215;3 and the 5&#215;5, so the big kernels run on fewer.',
  'Padding keeps every branch&#8217;s map at the input&#8217;s height and width.',
  'The four maps are stacked along channels into one output map.'] });
