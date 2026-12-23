
var FT = (function () {
  var NS = 'http://www.w3.org/2000/svg';
  function el(t, a, txt) { var e = document.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); if (txt) e.textContent = txt; return e; }
  function clear(s) { while (s.firstChild) s.removeChild(s.firstChild); }
  function bg(svg, h) {
    svg.appendChild(el('rect', { x: 1, y: 1, width: 638, height: h - 2, rx: 14,
      style: 'fill:var(--fig-bg);stroke:none' }));
  }
  function text(x, y, txt, opt) {
    opt = opt || {};
    var a = { 'class': opt.cls || 'ft-s', x: x, y: y,
      style: 'font-size:' + (opt.size || 12.5) + 'px;font-weight:400;fill:var(--fig-' + (opt.fill || 'muted') + ')' };
    if (opt.anchor) a['text-anchor'] = opt.anchor;
    if (opt.id) a.id = opt.id;
    return el('text', a, txt);
  }
  /* a stack of 12 layers drawn bottom-up; each rung = attention box + FFN box (dense) or 8 expert boxes (MoE every 4th).
     Geometry comes from opt so the walkthrough and the tool share one stack at the new 640 scale. */
  function stack(svg, x0, y0, opt) {
    var rows = [];
    var gAtt = el('g', { id: opt.idp + '-attention' }); svg.appendChild(gAtt);
    var gDense = el('g', { id: opt.idp + '-dense' }); svg.appendChild(gDense);
    var gExp = el('g', { id: opt.idp + '-experts' }); svg.appendChild(gExp);
    var gDrop = el('g', { id: opt.idp + '-dropout' }); svg.appendChild(gDrop);
    var attW = opt.attW, mainX = x0 + attW + opt.gap, mainW = opt.mainW;
    var expW = (mainW - 7 * opt.expGap) / 8;
    for (var l = 0; l < 12; l++) {
      var y = y0 + (11 - l) * opt.pitch, moe = (l % 4) === 3;
      var tAtt = opt.train('att', moe), tF = opt.train(moe ? 'moe' : 'ffn', moe);
      gAtt.appendChild(el('rect', { 'class': tAtt ? 'ft-att' : 'ft-att ft-frozen', x: x0, y: y, width: attW, height: opt.rowH, rx: 4 }));
      if (moe) {
        for (var e = 0; e < 8; e++) {
          var hit = opt.path && (e === (l % 8) || e === ((l + 3) % 8));
          gExp.appendChild(el('rect', { 'class': (tF ? 'ft-exp' : 'ft-exp ft-frozen') + (hit && tF && opt.ring ? ' ft-on' : ''),
            x: (mainX + e * (expW + opt.expGap)).toFixed(1), y: y, width: expW.toFixed(1), height: opt.rowH, rx: 4 }));
          if (opt.drop && hit) gDrop.appendChild(el('circle', { 'class': 'ft-drop',
            cx: (mainX + e * (expW + opt.expGap) + expW / 2).toFixed(1), cy: y + opt.rowH / 2, r: 3.2 }));
        }
      } else {
        gDense.appendChild(el('rect', { 'class': (tF ? 'ft-ffn' : 'ft-ffn ft-frozen') + (opt.path && tF && opt.ring ? ' ft-on' : ''),
          x: mainX, y: y, width: mainW, height: opt.rowH, rx: 4 }));
      }
      if (opt.path && tAtt && opt.ring) gAtt.appendChild(el('rect', { 'class': 'ft-att ft-on', x: x0, y: y, width: attW, height: opt.rowH, rx: 4, 'fill-opacity': 0 }));
      rows.push({ y: y, moe: moe });
    }
    return rows;
  }
  return { el: el, clear: clear, stack: stack, bg: bg, text: text };
})();

/* Walkthrough */
(function () {
  var svg = document.getElementById('ftwSvg'); if (!svg) return;
  var gDials = null;
  function dial(cx, cy, label, ang) {
    gDials.appendChild(FT.el('path', { 'class': 'ft-dial', d: 'M' + (cx - 38) + ' ' + cy + ' A38 38 0 0 1 ' + (cx + 38) + ' ' + cy }));
    for (var i = 0; i <= 4; i++) {
      var ta = Math.PI * (1 - i / 4);
      gDials.appendChild(FT.el('line', { 'class': 'ft-tick',
        x1: (cx + 32 * Math.cos(ta)).toFixed(1), y1: (cy - 32 * Math.sin(ta)).toFixed(1),
        x2: (cx + 38 * Math.cos(ta)).toFixed(1), y2: (cy - 38 * Math.sin(ta)).toFixed(1) }));
    }
    var a = Math.PI * (1 - ang), x2 = cx + 30 * Math.cos(a), y2 = cy - 30 * Math.sin(a);
    gDials.appendChild(FT.el('line', { 'class': 'ft-needle', x1: cx, y1: cy, x2: x2.toFixed(1), y2: y2.toFixed(1) }));
    gDials.appendChild(FT.el('circle', { 'class': 'ft-hub', cx: cx, cy: cy, r: 4 }));
    gDials.appendChild(FT.text(cx, cy + 24, label, { anchor: 'middle' }));
  }
  function draw(st) {
    FT.clear(svg); FT.bg(svg, 500);
    svg.appendChild(FT.text(28, 38, st.label, { cls: 'ft-b', id: 'ftwalkfig-label', size: 13.5, fill: 'ink' }));
    svg.appendChild(FT.text(60, 68, 'attention', { anchor: 'middle' }));
    svg.appendChild(FT.text(228, 68, 'dense / experts', { anchor: 'middle' }));
    FT.stack(svg, 28, 84, { idp: 'ftwalkfig', attW: 64, gap: 12, mainW: 248, expGap: 4.5, rowH: 25, pitch: 32,
      train: function (g, moe) { return !(st.freeze && g === 'moe'); }, path: st.drop, drop: st.drop, ring: false });
    gDials = FT.el('g', { id: 'ftwalkfig-dials' }); svg.appendChild(gDials);
    dial(452, 142, 'batch size', st.proto ? .2 : .65);
    dial(556, 142, 'learning rate', st.proto ? .8 : .35);
    var gBal = FT.el('g', { id: 'ftwalkfig-balance' }); svg.appendChild(gBal);
    gBal.appendChild(FT.text(404, 252, 'balance loss', {}));
    for (var i = 0; i < 5; i++) gBal.appendChild(FT.el('rect', { 'class': 'ft-gauge' + (st.aux && i < 2 ? ' ft-lit' : ''), x: 404 + i * 44, y: 266, width: 36, height: 16, rx: 4 }));
    var gCap = FT.el('g', { id: 'ftwalkfig-capacity' }); svg.appendChild(gCap);
    gCap.appendChild(FT.text(404, 340, 'capacity, one expert', {}));
    var n = st.aux ? 8 : 5;
    for (i = 0; i < n; i++) gCap.appendChild(FT.el('rect', { 'class': 'ft-slot' + (i >= 5 ? ' ft-new' : ''), x: 404 + i * 27, y: 354, width: 21, height: 24, rx: 4 }));
    if (st.aux) gCap.appendChild(FT.text(404, 406, 'raised for evaluation', {}));
  }
  var S = [
    { text: 'Load the pretrained MoE: every layer trains; the amber rungs, the MoE layers, hold the experts.', d: { label: 'pretrained model' } },
    { text: 'Freeze the experts: the amber rungs turn grey and only the shared weights train.', d: { label: 'experts frozen', freeze: 1 } },
    { text: 'Turn the batch size down and the learning rate up, the direction ST-MoE found sparse models prefer.', d: { label: 'sparse-model settings', freeze: 1, proto: 1 } },
    { text: 'Expert dropout: dots mark expert output entries, single numbers an expert hands on, zeroed at random inside the two dotted expert boxes a token visits in each MoE layer.', d: { label: 'expert dropout', freeze: 1, proto: 1, drop: 1 } },
    { text: 'Keep a small balance loss; raise capacity at evaluation so few tokens drop.', d: { label: 'balance loss kept', freeze: 1, proto: 1, drop: 1, aux: 1 } }
  ];
  mdWalk('ftWalkFig', S, function (i) { draw(S[i].d); });
})();

/* Tool */
(function () {
  var svg = document.getElementById('fttSvg'); if (!svg) return;
  var read = document.getElementById('fttRead'), btns = document.querySelectorAll('#ftTool button[data-g]');
  var AREA = { att: .09, ffn: .07, moe: .8, rest: .04 };   /* illustrative shares of all weights */
  var TRAIN = { all: ['att', 'ffn', 'moe', 'rest'], non: ['att', 'ffn', 'rest'], moe: ['moe'], att: ['att'], ffn: ['ffn'] };
  var OUT = { all: 'about as good as the best', non: 'about as good as training everything', moe: 'much worse', att: 'a little lower', ffn: 'the best, by a little' };
  var cur = 'moe';
  function draw() {
    FT.clear(svg); FT.bg(svg, 520);
    var tr = TRAIN[cur];
    var defs = FT.el('defs', {}); svg.appendChild(defs);
    var mk = FT.el('marker', { id: 'fttool-arr-green', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 9, markerHeight: 9, markerUnits: 'userSpaceOnUse', orient: 'auto-start-reverse' });
    mk.appendChild(FT.el('path', { d: 'M1 1.5 L9 5 L1 8.5 z', style: 'fill:var(--fig-teal);stroke:none' }));
    defs.appendChild(mk);
    var gW = FT.el('g', { id: 'fttool-weights' }); svg.appendChild(gW);
    gW.appendChild(FT.text(36, 40, 'all weights', { cls: 'ft-b', size: 13.5, fill: 'ink' }));
    var y = 56, H = 340, order = ['moe', 'att', 'ffn', 'rest'], names = { moe: 'experts', att: 'attention', ffn: 'dense FFN', rest: 'embeddings, routers' };
    order.forEach(function (g) {
      var h = H * AREA[g], on = tr.indexOf(g) >= 0;
      gW.appendChild(FT.el('rect', { 'class': on ? 'ft-area-t' : 'ft-area-f', x: 36, y: y.toFixed(1), width: 92, height: (h - 3).toFixed(1), rx: 5 }));
      if (g !== 'rest') gW.appendChild(FT.text(142, (y + h / 2 + 4.5).toFixed(1), names[g], {}));
      if (g === 'rest') {
        gW.appendChild(FT.text(142, 396, 'embeddings,', {}));
        gW.appendChild(FT.text(142, 418, 'routers', {}));
      }
      y += h;
    });
    /* connector behind the stack cards, tip touching the top attention box edge */
    var gTok = FT.el('g', { id: 'fttool-token' }); svg.appendChild(gTok);
    gTok.appendChild(FT.el('path', { 'class': 'ft-path', d: 'M292 402 V66 H316', 'marker-end': 'url(#fttool-arr-green)' }));
    gTok.appendChild(FT.el('circle', { 'class': 'ft-tok', cx: 292, cy: 410, r: 6 }));
    svg.appendChild(FT.text(316, 40, 'one token\u2019s path', { cls: 'ft-b', id: 'fttool-path-label', size: 13.5, fill: 'ink' }));
    var rows = FT.stack(svg, 316, 56, { idp: 'fttool', attW: 58, gap: 12, mainW: 218, expGap: 4, rowH: 20, pitch: 27.5,
      train: function (g) { return tr.indexOf(g) >= 0; }, path: true, ring: true });
    var lit = 0;
    rows.forEach(function (r, l) {
      if (tr.indexOf('att') >= 0) lit++;
      if (r.moe ? tr.indexOf('moe') >= 0 : tr.indexOf('ffn') >= 0) lit++;
    });
    var gOut = FT.el('g', { id: 'fttool-outcome' }); svg.appendChild(gOut);
    gOut.appendChild(FT.text(36, 458, 'ST-MoE outcome', { cls: 'ft-b', size: 13.5, fill: 'ink' }));
    gOut.appendChild(FT.text(36, 486, OUT[cur], { size: 13, fill: 'ink' }));
    var share = tr.reduce(function (a, g) { return a + AREA[g]; }, 0);
    read.textContent = (share > .5 ? 'Most of the weights train, ' : 'Only a small part of the weights trains, ') +
      ('and the token passes trained layers at ' + lit + ' of its 24 steps.');
  }
  btns.forEach(function (bt) { bt.addEventListener('click', function () { cur = bt.getAttribute('data-g'); btns.forEach(function (o) { var on = o === bt; o.classList.toggle('active', on); o.setAttribute('aria-pressed', on ? 'true' : 'false'); }); draw(); }); });
  var demo = document.getElementById('ftTool');
  if (demo) demo.wtStep = function (ordinal) { var order = ['all', 'non', 'moe', 'att', 'ffn']; cur = order[Math.max(0, Math.min(4, ordinal | 0))]; btns.forEach(function (o) { var on = o.getAttribute('data-g') === cur; o.classList.toggle('active', on); o.setAttribute('aria-pressed', on ? 'true' : 'false'); }); draw(); };
  draw();
})();
