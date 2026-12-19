
var FT = (function () {
  var NS = 'http://www.w3.org/2000/svg';
  function el(t, a, txt) { var e = document.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); if (txt) e.textContent = txt; return e; }
  function clear(s) { while (s.firstChild) s.removeChild(s.firstChild); }
  /* a stack of 12 layers drawn bottom-up; each rung = attention box + FFN box (dense) or 8 expert boxes (MoE every 4th) */
  function stack(svg, x0, y0, opt) {
    var rows = [];
    var gAtt = el('g', { id: opt.idp + '-attention' }); svg.appendChild(gAtt);
    var gDense = el('g', { id: opt.idp + '-dense' }); svg.appendChild(gDense);
    var gExp = el('g', { id: opt.idp + '-experts' }); svg.appendChild(gExp);
    var gDrop = el('g', { id: opt.idp + '-dropout' }); svg.appendChild(gDrop);
    for (var l = 0; l < 12; l++) {
      var y = y0 + (11 - l) * 21, moe = (l % 4) === 3;
      var tAtt = opt.train('att', moe), tF = opt.train(moe ? 'moe' : 'ffn', moe);
      gAtt.appendChild(el('rect', { 'class': tAtt ? 'ft-att' : 'ft-att ft-frozen', x: x0, y: y, width: 34, height: 16, rx: 2 }));
      if (moe) {
        for (var e = 0; e < 8; e++) {
          var hit = opt.path && (e === (l % 8) || e === ((l + 3) % 8));
          gExp.appendChild(el('rect', { 'class': (tF ? 'ft-exp' : 'ft-exp ft-frozen') + (hit && tF && opt.ring ? ' ft-on' : ''), x: x0 + 40 + e * 16, y: y, width: 13, height: 16, rx: 2 }));
          if (opt.drop && hit) gDrop.appendChild(el('circle', { 'class': 'ft-drop', cx: x0 + 46.5 + e * 16, cy: y + 8, r: 2.4 }));
        }
      } else {
        gDense.appendChild(el('rect', { 'class': (tF ? 'ft-ffn' : 'ft-ffn ft-frozen') + (opt.path && tF && opt.ring ? ' ft-on' : ''), x: x0 + 40, y: y, width: 125, height: 16, rx: 2 }));
      }
      if (opt.path && tAtt && opt.ring) gAtt.appendChild(el('rect', { 'class': 'ft-att ft-on', x: x0, y: y, width: 34, height: 16, rx: 2, 'fill-opacity': 0 }));
      rows.push({ y: y, moe: moe });
    }
    return rows;
  }
  return { el: el, clear: clear, stack: stack };
})();

/* Walkthrough */
(function () {
  var svg = document.getElementById('ftwSvg'); if (!svg) return;
  var gDials = null;
  function dial(cx, cy, label, ang) {
    gDials.appendChild(FT.el('path', { 'class': 'ft-dial', d: 'M' + (cx - 26) + ' ' + cy + ' A26 26 0 0 1 ' + (cx + 26) + ' ' + cy }));
    var a = Math.PI * (1 - ang), x2 = cx + 22 * Math.cos(a), y2 = cy - 22 * Math.sin(a);
    gDials.appendChild(FT.el('line', { 'class': 'ft-needle', x1: cx, y1: cy, x2: x2.toFixed(1), y2: y2.toFixed(1) }));
    gDials.appendChild(FT.el('text', { 'class': 'ft-s', x: cx, y: cy + 16, 'text-anchor': 'middle' }, label));
  }
  function draw(st) {
    FT.clear(svg);
    svg.appendChild(FT.el('text', { 'class': 'ft-b', id: 'ftwalkfig-label', x: 6, y: 14 }, st.label));
    FT.stack(svg, 6, 24, { idp: 'ftwalkfig', train: function (g, moe) { return !(st.freeze && g === 'moe'); }, path: st.drop, drop: st.drop, ring: false });
    gDials = FT.el('g', { id: 'ftwalkfig-dials' }); svg.appendChild(gDials);
    dial(240, 60, 'batch size', st.proto ? .2 : .65);
    dial(310, 60, 'learning rate', st.proto ? .8 : .35);
    var gBal = FT.el('g', { id: 'ftwalkfig-balance' }); svg.appendChild(gBal);
    gBal.appendChild(FT.el('text', { 'class': 'ft-s', x: 200, y: 110 }, 'balance loss'));
    for (var i = 0; i < 5; i++) gBal.appendChild(FT.el('rect', { 'class': 'ft-gauge' + (st.aux && i < 2 ? ' ft-lit' : ''), x: 200 + i * 28, y: 118, width: 24, height: 10, rx: 2 }));
    var gCap = FT.el('g', { id: 'ftwalkfig-capacity' }); svg.appendChild(gCap);
    gCap.appendChild(FT.el('text', { 'class': 'ft-s', x: 200, y: 156 }, 'capacity slots, one expert'));
    var n = st.aux ? 8 : 5;
    for (i = 0; i < n; i++) gCap.appendChild(FT.el('rect', { 'class': 'ft-slot' + (i >= 5 ? ' ft-new' : ''), x: 200 + i * 18, y: 164, width: 14, height: 14, rx: 2 }));
    if (st.aux) gCap.appendChild(FT.el('text', { 'class': 'ft-s', x: 200, y: 196 }, 'raised for evaluation'));
  }
  var S = [
    { text: 'Load the pretrained MoE: every layer trains; the orange rungs, the MoE layers, hold the experts.', d: { label: 'pretrained model' } },
    { text: 'Freeze the experts: the orange rungs turn grey and only the shared weights train.', d: { label: 'experts frozen', freeze: 1 } },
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
    FT.clear(svg);
    var tr = TRAIN[cur];
    var defs = FT.el('defs', {}); svg.appendChild(defs);
    var mk = FT.el('marker', { id: 'fttool-arr-green', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 8, markerHeight: 8, markerUnits: 'userSpaceOnUse', orient: 'auto-start-reverse' });
    mk.appendChild(FT.el('path', { d: 'M0 0 L10 5 L0 10 z', style: 'fill:#117864' }));
    defs.appendChild(mk);
    var gW = FT.el('g', { id: 'fttool-weights' }); svg.appendChild(gW);
    gW.appendChild(FT.el('text', { 'class': 'ft-b', x: 4, y: 14 }, 'all weights'));
    var y = 24, H = 252, order = ['moe', 'att', 'ffn', 'rest'], names = { moe: 'experts', att: 'attention', ffn: 'dense FFN', rest: 'embeddings, routers' };
    order.forEach(function (g) {
      var h = H * AREA[g], on = tr.indexOf(g) >= 0;
      gW.appendChild(FT.el('rect', { 'class': on ? 'ft-area-t' : 'ft-area-f', x: 4, y: y.toFixed(1), width: 54, height: (h - 2).toFixed(1), rx: 2 }));
      if (h > 14) gW.appendChild(FT.el('text', { 'class': 'ft-s', x: 62, y: (y + Math.min(h / 2 + 4, 16)).toFixed(1) }, names[g]));
      if (g === 'rest') {
        gW.appendChild(FT.el('text', { 'class': 'ft-s', x: 62, y: 272 }, 'embeddings,'));
        gW.appendChild(FT.el('text', { 'class': 'ft-s', x: 62, y: 284 }, 'routers'));
      }
      y += h;
    });
    var gTok = FT.el('g', { id: 'fttool-token' }); svg.appendChild(gTok);
    gTok.appendChild(FT.el('path', { 'class': 'ft-path', d: 'M142 280 V32 H149.2', 'marker-end': 'url(#fttool-arr-green)' }));
    gTok.appendChild(FT.el('circle', { 'class': 'ft-tok', cx: 142, cy: 284, r: 5 }));
    svg.appendChild(FT.el('text', { 'class': 'ft-b', id: 'fttool-path-label', x: 150, y: 14 }, 'one token\u2019s path'));
    var rows = FT.stack(svg, 150, 24, { idp: 'fttool', train: function (g) { return tr.indexOf(g) >= 0; }, path: true, ring: true });
    var lit = 0;
    rows.forEach(function (r, l) {
      if (tr.indexOf('att') >= 0) lit++;
      if (r.moe ? tr.indexOf('moe') >= 0 : tr.indexOf('ffn') >= 0) lit++;
    });
    var gOut = FT.el('g', { id: 'fttool-outcome' }); svg.appendChild(gOut);
    gOut.appendChild(FT.el('text', { 'class': 'ft-b', x: 4, y: 300 }, 'ST-MoE outcome'));
    gOut.appendChild(FT.el('text', { x: 4, y: 320 }, OUT[cur]));
    var share = tr.reduce(function (a, g) { return a + AREA[g]; }, 0);
    read.textContent = (share > .5 ? 'Most of the weights train, ' : 'Only a small part of the weights trains, ') +
      ('and the token passes trained layers at ' + lit + ' of its 24 steps.');
  }
  btns.forEach(function (bt) { bt.addEventListener('click', function () { cur = bt.getAttribute('data-g'); btns.forEach(function (o) { var on = o === bt; o.classList.toggle('active', on); o.setAttribute('aria-pressed', on ? 'true' : 'false'); }); draw(); }); });
  var demo = document.getElementById('ftTool');
  if (demo) demo.wtStep = function (ordinal) { var order = ['all', 'non', 'moe', 'att', 'ffn']; cur = order[Math.max(0, Math.min(4, ordinal | 0))]; btns.forEach(function (o) { var on = o.getAttribute('data-g') === cur; o.classList.toggle('active', on); o.setAttribute('aria-pressed', on ? 'true' : 'false'); }); draw(); };
  draw();
})();
