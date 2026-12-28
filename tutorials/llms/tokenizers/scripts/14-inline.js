
  /* tokCompare rev2 (P86): a toy byte-level BPE, the first 3,840 merges trained on this site's tutorial text (plans/tokenizers/train_bpe.js), runs live. */
  (function () {
    var root = document.getElementById('tokCompare');
    if (!root) return;
    /* tc-const-start */
    var TC = {"N":400,"V_MIN":256,"V_MAX":4096,"P_REST":200,"MAX_BYTES":40,"VBW":320,"CELL_X0":2,"CELL_W":316,"CELL_H":28,"CELL_GAP":4,"ROW_PITCH":42,"CELL_PAD":5,"CHAR_W":8.4,"FRAG_W":20,"CELLS_TOP":34,"R_MIN":1,"R_MAX":3,"BADGE_R":9,"BADGE_DY":-4,"LEG2_X":152,"PLOT_L":50,"PLOT_R":290,"PLOT_H":96,"TICKS":[256,512,1024,2048,4096]};
    var TC_PRESETS = {"tik":"tiktoken is great!","fa":"تولدت مبارک","anti":"antidisestablishmentarianism","math":"2 + 2 = 4"};
    var TC_MERGES = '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';
    /* tc-const-end */
    /* tok-pure-start */
// Byte-level BPE, GPT-2 style: a regex cuts text into chunks, each chunk is UTF-8 bytes,
// and the learned merges are replayed inside each chunk in the order they were learned.
// Token ids: 0..255 are the bytes, 256 + k is merge k (k = 0 .. M - 1). V = 256 + M.
// This block is copied verbatim into tokenizers.html (between the tok-pure markers).
var TOK_PAT = /'s|'t|'re|'ve|'m|'ll|'d| ?\p{L}+| ?\p{N}+| ?[^\s\p{L}\p{N}]+|\s+(?!\S)|\s+/gu;
function tokChunks(text) { return text.match(TOK_PAT) || []; }
function tokUtf8(s) { return Array.from(new TextEncoder().encode(s)); }
// Merge table text form: every id is 2 characters of TOK_ALPH (id = 64 * hi + lo, ids < 4096);
// all left ids first, then all right ids (two columns compress better than pairs).
var TOK_ALPH = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
function tokDecodeMerges(s) {
  var n = s.length / 4, m = new Array(2 * n), D = {};
  for (var i = 0; i < 64; i++) D[TOK_ALPH.charCodeAt(i)] = i;
  for (var k = 0; k < n; k++) {
    m[2 * k] = 64 * D[s.charCodeAt(2 * k)] + D[s.charCodeAt(2 * k + 1)];
    m[2 * k + 1] = 64 * D[s.charCodeAt(2 * n + 2 * k)] + D[s.charCodeAt(2 * n + 2 * k + 1)];
  }
  return m;
}
// One sequential pass over the merges: apply merge 0, then merge 1, ... to every chunk.
// Ms: ascending list of merge counts; returns the token ids after exactly Ms[i] merges, for every i.
function tokStaircase(text, MERGES, Ms) {
  var chunks = tokChunks(text).map(tokUtf8), out = [], i = 0, last = null, dirty = true;
  // A snapshot is rebuilt only after a merge applied; unchanged steps share the previous array.
  function snap() { if (!dirty) return last; var s = []; chunks.forEach(function (c) { for (var j = 0; j < c.length; j++) s.push(c[j]); }); dirty = false; return (last = s); }
  for (var k = 0; ; k++) {
    while (i < Ms.length && Ms[i] === k) { out.push(snap()); i++; }
    if (i >= Ms.length || 2 * k >= MERGES.length) break;
    var a = MERGES[2 * k], b = MERGES[2 * k + 1];
    for (var ci = 0; ci < chunks.length; ci++) {
      var w = chunks[ci], hit = false;
      for (var p = 0; p + 1 < w.length; p++) if (w[p] === a && w[p + 1] === b) { hit = true; break; }
      if (!hit) continue;
      var nw = [];
      for (var q = 0; q < w.length; q++) { if (q + 1 < w.length && w[q] === a && w[q + 1] === b) { nw.push(256 + k); q++; } else nw.push(w[q]); }
      chunks[ci] = nw; dirty = true;
    }
  }
  while (out.length < Ms.length) out.push(snap());
  return out;
}
// Bytes of every id, built from the merge list.
function tokBytesTable(MERGES) {
  var t = [];
  for (var i = 0; i < 256; i++) t.push([i]);
  for (var k = 0; k < MERGES.length / 2; k++) t.push(t[MERGES[2 * k]].concat(t[MERGES[2 * k + 1]]));
  return t;
}
// Text shown in a cell: the token's bytes as text with a space drawn as U+2581,
// or null when the bytes are not whole UTF-8 characters (a byte fragment, drawn hatched).
var TOK_DEC = null;
function tokLabel(bytes) {
  try {
    var s = (TOK_DEC || (TOK_DEC = new TextDecoder('utf-8', { fatal: true }))).decode(new Uint8Array(bytes));
    return s.replace(/ /g, '\u2581');
  } catch (e) { return null; }
}
// Display width of a label in character advances: wide (East Asian W/F) characters count 2.
function tokAdv(label) {
  var n = 0;
  Array.from(label).forEach(function (ch) {
    var c = ch.codePointAt(0);
    n += (c >= 0x1100 && (c <= 0x115f || (c >= 0x2e80 && c <= 0xa4cf) || (c >= 0xac00 && c <= 0xd7a3) ||
      (c >= 0xf900 && c <= 0xfaff) || (c >= 0xfe30 && c <= 0xfe4f) || (c >= 0xff00 && c <= 0xff60) ||
      (c >= 0xffe0 && c <= 0xffe6) || c >= 0x1f300)) ? 2 : 1;
  });
  return n;
}
// Cut a string to at most maxBytes UTF-8 bytes on a character boundary.
function tokClip(s, maxBytes) {
  var out = '', n = 0;
  var chars = Array.from(s);
  for (var i = 0; i < chars.length; i++) {
    var b = tokUtf8(chars[i]).length;
    if (n + b > maxBytes) break;
    out += chars[i]; n += b;
  }
  return out;
}
/* tok-pure-end */
    // The merge table is decoded and the first draw made only when the tool nears the viewport (init, below).
    var MERGES = null, BT = null, LAB = {};
    // Labels are decoded on first use (cached), so page load does not decode all 4,096 entries.
    function labOf(id) { return id in LAB ? LAB[id] : (LAB[id] = tokLabel(BT[id])); }
    var NS = 'http://www.w3.org/2000/svg';
    var svgW = document.getElementById('tcSvgWide'), svg = document.getElementById('tcSvg');
    var input = document.getElementById('tcText'), range = document.getElementById('tcV');
    var read = document.getElementById('tcRead');
    var vval = document.getElementById('tcVVal');
    var btns = Array.prototype.slice.call(root.querySelectorAll('.tc-chips button'));
    function vOf(p) { return Math.round(TC.V_MIN * Math.pow(TC.V_MAX / TC.V_MIN, p / TC.N)); }
    var MS = []; for (var p0 = 0; p0 <= TC.N; p0++) MS.push(vOf(p0) - 256);
    function fmt(n) { return n.toLocaleString('en-US'); }
    // Clip to 40 bytes by grapheme (an emoji with a skin tone or a flag stays whole); code points without Intl.Segmenter.
    var SEG;
    function clipG(s, max) {
      if (SEG === undefined) SEG = (typeof Intl !== 'undefined' && Intl.Segmenter) ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;
      if (!SEG || tokUtf8(s).length <= max) return tokClip(s, max);
      var out = '', n = 0, gs = Array.from(SEG.segment(s));
      for (var i = 0; i < gs.length; i++) { var b = tokUtf8(gs[i].segment).length; if (n + b > max) break; out += gs[i].segment; n += b; }
      return out;
    }
    function pl(n, one, many) { return n === 1 ? n + ' ' + one : fmt(n) + ' ' + many; }
    function readout(B, V, T) {
      if (B === 0) return 'Type some text or pick an example.';
      if (V === 256) return B === 1 ? 'One byte, one token.' : fmt(B) + ' bytes, one token each.';
      if (T === B) return B === 1 ? 'No merge fits this one byte.' : 'No merge fits these ' + fmt(B) + ' bytes.';
      return pl(B, 'byte becomes', 'bytes become') + ' ' + pl(T, 'token', 'tokens') + '.';
    }
    // The space mark shown in cells is U+2581, the one space mark on both pages.
    function showLabel(lab) { return lab; }
    function el(tag, attrs, parent, text) {
      var e = document.createElementNS(NS, tag);
      for (var k in attrs) e.setAttribute(k, attrs[k]);
      if (text !== undefined) e.textContent = text;
      parent.appendChild(e); return e;
    }
    function varText(attrs, before, cls, sym, after, parent) {
      var t = el('text', attrs, parent);
      t.appendChild(document.createTextNode(before));
      var v = document.createElementNS(NS, 'tspan'); v.setAttribute('class', 'mvar ' + cls); v.textContent = sym; t.appendChild(v);
      if (after) t.appendChild(document.createTextNode(after));
      return t;
    }
    // Wrap rule: the hatched cells that make one character are one unit and never split across rows,
    // so each character sits on one row under one bracket. Any other cell wraps on its own. When keeping
    // units whole would need more than R_MAX rows, cells wrap one by one and a split character gets
    // open-ended brackets (drawn in draw, below).
    function layout(ids, v) { var L = layoutU(ids, true, v); return L.rows > TC.R_MAX ? layoutU(ids, false, v) : L; }
    function layoutU(ids, whole, v) {
      var cells = [], x = v.x0, row = 0, items = [], i = 0;
      var cs = ids.map(function (id) { var lab = labOf(id); return { id: id, label: lab, w: lab === null ? TC.FRAG_W : 2 * TC.CELL_PAD + TC.CHAR_W * tokAdv(lab) }; });
      while (i < cs.length) {
        var j = i, by = [];
        if (whole && cs[i].label === null) {
          while (j < cs.length && cs[j].label === null) { by = by.concat(BT[cs[j].id]); j++; if (tokLabel(by) !== null) break; }
          if (tokLabel(by) === null) j = i + 1;
        } else j = i + 1;
        items.push(cs.slice(i, j)); i = j;
      }
      items.forEach(function (u) {
        var uw = u.reduce(function (a, c) { return a + c.w; }, 0) + TC.CELL_GAP * (u.length - 1);
        if (uw > v.cellW) u = u.map(function (c) { return [c]; }); else u = [u];
        u.forEach(function (part) {
          var pw = part.reduce(function (a, c) { return a + c.w; }, 0) + TC.CELL_GAP * (part.length - 1);
          if (x > v.x0 && x + pw > v.x0 + v.cellW) { row++; x = v.x0; }
          part.forEach(function (c) { cells.push({ id: c.id, x: x, w: c.w, row: row, label: c.label }); x += c.w + TC.CELL_GAP; });
        });
      });
      return { cells: cells, rows: ids.length ? row + 1 : 0 };
    }
    /* One geometry per SVG variant (F-477, F-506). The plot X axis is the slider position, 0 to 400. */
    var VARIANTS = [
      { svg: svgW, slug: 'wide', w: 600, x0: 10, cellW: 580, cellsTop: 40, rowPitch: 40, plotL: 60, plotR: 580, plotH: 110, leg2X: 300 },
      { svg: svg, slug: 'narrow', w: 320, x0: 2, cellW: 316, cellsTop: 30, rowPitch: 40, plotL: 50, plotR: 290, plotH: 82, leg2X: 152 }
    ];
    function geom(v, R) {
      var cb = v.cellsTop + (R - 1) * v.rowPitch + TC.CELL_H, legY = cb + 24, toyY = legY + 28, top = toyY + 26, bot = top + v.plotH;
      var H = bot + 44;
      return { legY: legY, toyY: toyY, top: top, bot: bot, tickY: bot + 18, xTitleY: bot + 38, H: Math.ceil(H / 10) * 10 };
    }
    var text = '', B = 0, SNAP = [], Ts = [];
    /* Round 5: fit the text box font to its width, so a preset is never
       truncated at phone width. The base size is the stylesheet size; the
       font only shrinks, and never below 11px, so very long typed text
       still scrolls in the box as before. */
    var fitCanvas = null;
    function fitInput() {
      if (!input.clientWidth) return;
      var base = window.innerWidth <= 480 ? 14 : 16;
      if (!fitCanvas) fitCanvas = document.createElement('canvas').getContext('2d');
      fitCanvas.font = base + 'px ' + getComputedStyle(input).fontFamily;
      var w = fitCanvas.measureText(input.value).width;
      var avail = input.clientWidth - 24;
      var size = w > avail && w > 0 ? Math.max(11, Math.floor(base * avail / w * 10) / 10) : base;
      input.style.fontSize = size + 'px';
    }
    function setText(s) {
      text = clipG(s, TC.MAX_BYTES);
      var fa = /[\u0600-\u06FF]/.test(text);
      [input, svg, svgW].forEach(function (e) {
        if (fa) e.setAttribute('lang', 'fa'); else e.removeAttribute('lang');
      });
      if (fa) input.setAttribute('dir', 'rtl'); else input.removeAttribute('dir');
      if (input.value !== text) input.value = text;
      fitInput();
      B = tokUtf8(text).length;
      SNAP = tokStaircase(text, MERGES, MS);
      Ts = SNAP.map(function (ids) { return ids.length; });
      VARIANTS.forEach(function (v) {
        /* Round 3: every preset, and any typed text, gets the same cell
           area height, so switching presets never moves the plot. */
        v.R = TC.R_MAX;
        v.G = geom(v, v.R);
        v.plotter = DC.plotter({ x: { type: 'linear', min: 0, max: TC.N, px0: v.plotL, px1: v.plotR },
          y: { type: 'linear', min: 0, max: Math.max(B, 1), px0: v.G.bot, px1: v.G.top } });
      });
      btns.forEach(function (b) { b.setAttribute('aria-pressed', TC_PRESETS[b.getAttribute('data-k')] === text ? 'true' : 'false'); });
      VARIANTS.forEach(drawStatic);
      draw();
    }
    // Static layer per variant: defs, axes, ticks, titles, the full T-against-V curve.
    // Dynamic elements (guide, tangent, dot, point label, newest-merge badge) are created once here
    // and only their attributes change in draw().
    function drawStatic(v) {
      var s = v.svg;
      while (s.firstChild) s.removeChild(s.firstChild);
      s.setAttribute('viewBox', '0 0 ' + v.w + ' ' + v.G.H);
      var defs = el('defs', {}, s);
      var pat = el('pattern', { id: 'fig11-' + v.slug + '-hatch', width: 6, height: 6, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, defs);
      el('rect', { width: 6, height: 6, style: 'fill:#ffffff' }, pat);
      el('rect', { width: 3, height: 6, style: 'fill:#d5dde5' }, pat);
      var grid = el('pattern', { id: 'fig11-' + v.slug + '-grid', width: 20, height: 20, patternUnits: 'userSpaceOnUse' }, defs);
      el('circle', { cx: 1, cy: 1, r: 1, fill: '#e1e4e8' }, grid);
      var mk = el('marker', { id: 'fig11-' + v.slug + '-arrow', viewBox: '0 0 10 10', refX: 0, refY: 5, markerWidth: 4, markerHeight: 4, markerUnits: 'userSpaceOnUse', orient: 'auto-start-reverse' }, defs);
      el('path', { d: 'M0,0 L10,5 L0,10 z', fill: '#1f6aa5' }, mk);
      var mka = el('marker', { id: 'fig11-' + v.slug + '-arrow-active', viewBox: '0 0 10 10', refX: 0, refY: 5, markerWidth: 4, markerHeight: 4, markerUnits: 'userSpaceOnUse', orient: 'auto-start-reverse' }, defs);
      el('path', { d: 'M0,0 L10,5 L0,10 z', fill: '#1f6aa5' }, mka);
      var mkt = el('marker', { id: 'fig11-' + v.slug + '-arrow-tangent', viewBox: '0 0 10 10', refX: 10, refY: 5, markerWidth: 4, markerHeight: 4, markerUnits: 'userSpaceOnUse', orient: 'auto-start-reverse' }, defs);
      el('path', { d: 'M0,0 L10,5 L0,10 z', fill: '#1f6aa5' }, mkt);
      var clip = el('clipPath', { id: 'fig11-' + v.slug + '-clip' }, defs);
      el('rect', { x: v.plotL, y: v.G.top, width: v.plotR - v.plotL, height: v.plotH }, clip);
      var gBg = el('g', { 'class': 'tc-layer-bg' }, s);
      el('rect', { x: 0, y: 0, width: v.w, height: v.G.H, fill: '#fbfcfd' }, gBg);
      el('rect', { x: 0, y: 0, width: v.w, height: v.G.H, fill: 'url(#fig11-' + v.slug + '-grid)' }, gBg);
      var gE = el('g', { 'class': 'tc-layer-edges' }, s);
      var gN = el('g', { 'class': 'tc-layer-nodes' }, s);
      var gL = el('g', { 'class': 'tc-layer-labels' }, s);
      v.gE = gE; v.gN = gN; v.gL = gL;
      v.cellTx = el('text', { 'class': 'tc-t tc-s', x: v.x0, y: 16 }, gL, 'one cell per token, \u2581 is a space');
      v.fragSw = el('rect', { 'class': 'tc-frag', x: v.x0, y: v.G.legY - 11, width: 14, height: 14, rx: 2 }, gL);
      v.fragTx = el('text', { 'class': 'tc-t tc-s', x: v.x0 + 20, y: v.G.legY }, gL, 'part of a character');
      v.mergeSw = el('rect', { 'class': 'tk-cell tk-fused', x: v.leg2X, y: v.G.legY - 11, width: 14, height: 14, rx: 2 }, gL);
      v.mergeTx = el('text', { 'class': 'tc-t tc-orange', x: v.leg2X + 20, y: v.G.legY }, gL, 'newest merge used (1)');
      /* R1-N2: the blue tangent arrow shows the slope of the curve at the current
         point. A second legend row names it; the sample line carries
         data-dc-tangent so the geometric check skips it as a connector. */
      el('line', { 'class': 'tc-tangent', 'data-dc-tangent': 'true', x1: v.x0, y1: v.G.legY + 11, x2: v.x0 + 16, y2: v.G.legY + 11, 'marker-end': 'url(#fig11-' + v.slug + '-arrow-active)' }, gL);
      v.slopeTx = el('text', { 'class': 'tc-t tc-s', x: v.x0 + 28, y: v.G.legY + 15 }, gL, 'blue arrow shows slope over 10 ticks around');
      el('text', { 'class': 'tc-t tc-s tk-toy', x: v.x0, y: v.G.toyY }, gL, 'toy BPE trained on this site\u2019s tutorial text');
      el('line', { 'class': 'tc-axis', x1: v.plotL, y1: v.G.top, x2: v.plotL, y2: v.G.bot }, gE);
      el('line', { 'class': 'tc-axis', x1: v.plotL, y1: v.G.bot, x2: v.plotR, y2: v.G.bot }, gE);
      varText({ 'class': 'tc-t tc-blue', x: 0, y: 0, 'text-anchor': 'middle', transform: 'translate(16,' + ((v.G.top + v.G.bot) / 2) + ') rotate(-90)' }, 'tokens ', 'tc-tt', 'T', '', gL);
      el('text', { 'class': 'tc-t tc-s', x: v.plotL - 10, y: v.G.bot + 4, 'text-anchor': 'end' }, gL, '0');
      if (B) el('text', { 'class': 'tc-t tc-s', x: v.plotL - 10, y: v.G.top + 4, 'text-anchor': 'end' }, gL, fmt(B));
      [0, 100, 200, 300, 400].forEach(function (q) {
        var x = v.plotter.mapX(q);
        el('line', { 'class': 'tc-axis', x1: x, y1: v.G.bot, x2: x, y2: v.G.bot + 4 }, gE);
        el('text', { 'class': 'tc-t tc-s', x: x, y: v.G.tickY, 'text-anchor': 'middle' }, gL, String(q));
      });
      el('text', { 'class': 'tc-t tc-s', x: (v.plotL + v.plotR) / 2, y: v.G.xTitleY, 'text-anchor': 'middle' }, gL, 'slider position');
      var d = 'M' + v.plotter.mapX(0).toFixed(2) + ',' + v.plotter.mapY(Ts[0]).toFixed(2);
      for (var q = 1; q <= TC.N; q++) { d += 'H' + v.plotter.mapX(q).toFixed(2); if (Ts[q] !== Ts[q - 1]) d += 'V' + v.plotter.mapY(Ts[q]).toFixed(2); }
      el('path', { 'class': 'tc-curve', d: d }, gE);
      v.guide = el('line', { 'class': 'tc-guide' }, gE);
      v.tangentHalo = el('line', { 'class': 'tc-tangent-halo', 'data-dc-tangent': 'true', 'clip-path': 'url(#fig11-' + v.slug + '-clip)' }, gE);
      v.tangent = el('line', { 'class': 'tc-tangent', 'data-dc-tangent': 'true', 'clip-path': 'url(#fig11-' + v.slug + '-clip)', 'marker-end': 'url(#fig11-' + v.slug + '-arrow-tangent)' }, gE);
      v.dot = el('circle', { 'class': 'tc-dot', r: 6 }, gN);
      v.ptLab = el('text', { 'class': 'tc-ptlab' }, gL);
      v.b1c = el('circle', { 'class': 'tc-badge-c', r: TC.BADGE_R }, gL);
      v.b1t = el('text', { 'class': 'tc-badge-t', 'text-anchor': 'middle' }, gL, '1');
    }
    // Slider move (and text change): redraw cells, brackets, badge, guide, dot, tangent and point label.
    function draw() {
      var p = +range.value, V = vOf(p);
      var ids = SNAP[p] || [], T = ids.length;
      VARIANTS.forEach(function (v) {
        var L = layout(ids, v);
        var last = -1; ids.forEach(function (id) { if (id >= 256 && id > last) last = id; });
        /* R1-N7: the legend entry names a marker that exists only when a merge is
           in use; hide it (and its swatch) when no merge fits, so the reader
           does not hunt for a marker that is not there. */
        var mergeUsed = last >= 256;
        if (v.mergeSw) v.mergeSw.style.display = mergeUsed ? '' : 'none';
        if (v.mergeTx) v.mergeTx.style.display = mergeUsed ? '' : 'none';
        /* Round 6: the hatched-cell legend shows only when a hatched cell
           is on screen, the same rule as the newest-merge legend. */
        var hatched = L.cells.some(function (c) { return c.label === null; });
        if (v.fragSw) v.fragSw.style.display = hatched ? '' : 'none';
        if (v.fragTx) v.fragTx.style.display = hatched ? '' : 'none';
        while (v.gN.firstChild) v.gN.removeChild(v.gN.firstChild);
        var badge1 = null;
        L.cells.forEach(function (c) {
          var y = v.cellsTop + c.row * v.rowPitch, frag = c.label === null;
          el('rect', { 'class': frag ? (c.id === last ? 'tc-frag tc-last' : 'tc-frag') : (c.id === last ? 'tk-cell tk-fused' : 'tk-cell'), x: c.x, y: y, width: c.w, height: TC.CELL_H, rx: 4 }, v.gN);
          if (!frag) {
            var lab = showLabel(c.label);
            var t = el('text', { 'class': 'tk-tok', x: c.x + c.w / 2, y: y + 19, 'text-anchor': 'middle' }, v.gN, lab);
            if (2 * TC.CELL_PAD + TC.CHAR_W * tokAdv(lab) > c.w + 0.5) { t.setAttribute('textLength', c.w - 2 * TC.CELL_PAD); t.setAttribute('lengthAdjust', 'spacingAndGlyphs'); }
          }
          if (c.id === last && !badge1) badge1 = [c.x + c.w / 2, y + TC.BADGE_DY];
        });
        // Hatched cells that together make whole characters: a bracket under each row piece, the character on the widest piece.
        var runs = [], cur = null;
        L.cells.forEach(function (c) {
          if (c.label !== null) { cur = null; return; }
          if (!cur) { cur = { bytes: [], cells: [] }; runs.push(cur); }
          cur.cells.push(c); cur.bytes = cur.bytes.concat(BT[c.id]);
          var s = tokLabel(cur.bytes); if (s !== null) { cur.ch = s; cur = null; }
        });
        runs.forEach(function (u) {
          if (u.ch === undefined) return;
          var segs = [];
          u.cells.forEach(function (c) { var sg = segs[segs.length - 1]; if (sg && sg.row === c.row) sg.x1 = c.x + c.w; else segs.push({ row: c.row, x0: c.x, x1: c.x + c.w }); });
          var wide = segs.reduce(function (a, b) { return b.x1 - b.x0 > a.x1 - a.x0 ? b : a; });
          segs.forEach(function (sg, si) {
            var top = v.cellsTop + sg.row * v.rowPitch, cb = top + TC.CELL_H;
            var l = si === 0 ? 'M' + (sg.x0 + 1) + ',' + (cb + 2) + 'V' + (cb + 6) : 'M' + (sg.x0 + 1) + ',' + (cb + 6);
            el('path', { 'class': 'tc-brk', d: l + 'H' + (sg.x1 - 1) + (si === segs.length - 1 ? 'V' + (cb + 2) : '') }, v.gN);
            if (sg === wide) {
              var ch = showLabel(u.ch);
              /* Round 3: a white pill behind the character, so the letter
                 does not have to be read through hatch and cell borders. */
              if (sg.x1 - sg.x0 >= 36) el('rect', { 'class': 'tc-ch-bg', x: (sg.x0 + sg.x1) / 2 - 17, y: top + 3, width: 34, height: 22, rx: 4 }, v.gN);
              var bt = el('text', { 'class': 'tk-tok tc-ch', x: (sg.x0 + sg.x1) / 2, y: top + 19, 'text-anchor': 'middle' }, v.gN, ch);
              var room = sg.x1 - sg.x0 - 4;
              if (TC.CHAR_W * tokAdv(ch) > room) { bt.setAttribute('textLength', room); bt.setAttribute('lengthAdjust', 'spacingAndGlyphs'); }
            }
          });
        });
        v.gN.appendChild(v.dot);
        if (badge1) {
          v.b1c.setAttribute('cx', badge1[0]); v.b1c.setAttribute('cy', badge1[1]);
          v.b1t.setAttribute('x', badge1[0]); v.b1t.setAttribute('y', badge1[1] + 5);
          v.b1c.style.display = ''; v.b1t.style.display = '';
        } else { v.b1c.style.display = 'none'; v.b1t.style.display = 'none'; }
        var dx = v.plotter.mapX(p), dy = v.plotter.mapY(T);
        v.guide.setAttribute('x1', dx); v.guide.setAttribute('y1', v.G.top);
        v.guide.setAttribute('x2', dx); v.guide.setAttribute('y2', v.G.bot);
        v.dot.setAttribute('cx', dx); v.dot.setAttribute('cy', dy);
        var p1 = Math.max(0, p - 5), p2 = Math.min(TC.N, p + 5);
        var slope = (v.plotter.mapY(Ts[p2]) - v.plotter.mapY(Ts[p1])) / (v.plotter.mapX(p2) - v.plotter.mapX(p1));
        /* Round 2: a flat stretch (the Persian preset, T 21 at every setting)
           draws a horizontal arrow; the legend must say T is not changing,
           not invite the reader to read a slope into it.
           Round 5: the slope is taken over the ticks from p1 to p2, and at
           the slider ends that window is one sided (the next 5 ticks at
           zero, where the long word is flat for 5 ticks and drops on the
           sixth, and the tiktoken line is flat for 4 ticks then drops).
           The legend names the window, so it stays true at the boundary
           for every preset. */
        if (v.slopeTx) {
          var win = (p2 - p1) + ' ticks' + (p === 0 ? ' ahead' : p === TC.N ? ' behind' : ' around');
          v.slopeTx.textContent = slope === 0
            ? 'blue arrow flat, T unchanged over ' + win
            : 'blue arrow shows slope over ' + win;
        }
        /* Fixwave 3: when hatched byte cells show, the count line says why
           the cell count beats the pill count, inside the figure itself.
           The Persian line reads 21 cells under 10 letter pills and a
           space cell, because each letter holds 2 byte cells. */
        if (v.cellTx) v.cellTx.textContent = hatched
          ? T + ' cells, one per token, pills group bytes by letter'
          : 'one cell per token, \u2581 is a space, ' + T + (T === 1 ? ' cell' : ' cells');
        /* Round 8: the arrow is drawn only across the tick window the
           legend names, from p1 to p2, so its tail sits at the first tick
           of the window and its tip at the last. The tangent marker has
           refX 10, so the tip lands on the line end, not past it. The
           line keeps the slope over that window. It sits offset from
           the dot, above it unless the dot is near the plot top, because
           a window this short drawn through the dot would hide under it;
           the offset is clamped so both ends stay inside the plot. */
        var tx1 = v.plotter.mapX(p1), tx2 = v.plotter.mapX(p2);
        var oyPref = dy < v.G.top + 16 ? 12 : -12;
        var oyLo = Math.max(v.G.top + 2 - (dy + (tx1 - dx) * slope), v.G.top + 2 - (dy + (tx2 - dx) * slope));
        var oyHi = Math.min(v.G.bot - 2 - (dy + (tx1 - dx) * slope), v.G.bot - 2 - (dy + (tx2 - dx) * slope));
        var oy = oyLo <= oyHi ? Math.max(oyLo, Math.min(oyHi, oyPref)) : (oyLo + oyHi) / 2;
        var ty1 = dy + oy + (tx1 - dx) * slope, ty2 = dy + oy + (tx2 - dx) * slope;
        v.tangent.setAttribute('x1', tx1); v.tangent.setAttribute('y1', ty1);
        v.tangent.setAttribute('x2', tx2); v.tangent.setAttribute('y2', ty2);
        if (v.tangentHalo) {
          v.tangentHalo.setAttribute('x1', tx1); v.tangentHalo.setAttribute('y1', ty1);
          v.tangentHalo.setAttribute('x2', tx2); v.tangentHalo.setAttribute('y2', ty2);
        }
        /* R2-D2: the dot label sat at dy - 10 on the side the anchor rule
           chose, and the staircase curve passes through that band on the
           dot's left (the step above the dot is one token up, inside the
           12px band on the narrow plot). The label now goes where the curve
           cannot reach it: above the dot on the right while it fits inside
           the plot (the curve right of the dot is never above the dot), else
           below the dot on the left (the curve left of the dot is never
           below it). Both keep the "V 1,024, T 9" wording and the 14-unit
           anchor offset. The width uses the F-478 budget (chars x 12 x
           0.61), which overstates the rendered width, so a fit verdict is
           safe. The last branch is only for typed text whose T is tiny
           against B, where below-left would cross the plot bottom; it parks
           the label above the plot top, where the curve never reaches. */
        v.ptLab.textContent = 'V ' + fmt(V) + ', T ' + T;
        var lw = v.ptLab.textContent.length * 12 * 0.61;
        if (dx + 14 + lw <= v.plotR) {
          v.ptLab.setAttribute('x', dx + 14); v.ptLab.setAttribute('text-anchor', 'start');
          v.ptLab.setAttribute('y', dy - 10);
        } else if (dy + 25 <= v.G.bot) {
          v.ptLab.setAttribute('x', dx - 14); v.ptLab.setAttribute('text-anchor', 'end');
          v.ptLab.setAttribute('y', dy + 22);
        } else {
          v.ptLab.setAttribute('x', dx - 14); v.ptLab.setAttribute('text-anchor', 'end');
          v.ptLab.setAttribute('y', v.G.top - 8);
        }
      });
      var narrowL = layout(ids, VARIANTS[1]);
      range.setAttribute('aria-valuetext', 'slider position ' + p + ' of 400, vocabulary V ' + fmt(V) + ', ' + (B ? pl(T, 'token', 'tokens') : 'no text'));
      var aria = 'Token cells above a plot of tokens T against slider position from 0 to 400, the dot at slider position ' + p + ' with vocabulary V ' + fmt(V) + ' and ' + pl(T, 'token', 'tokens') + '. ' + (B ? 'The token cells read ' + narrowL.cells.map(function (c) { return c.label === null ? 'part of a character' : c.label.replace(/\u2581/g, 'space '); }).join(', ') + '.' : 'No text to split.');
      svg.setAttribute('aria-label', aria);
      svgW.setAttribute('aria-label', aria);
      read.textContent = readout(B, V, T);
      vval.textContent = fmt(V);
    }
    // First draw from the controls' own values, run once when the tool nears the viewport or on first use.
    var READY = false;
    function init() {
      if (READY) return; READY = true;
      MERGES = tokDecodeMerges(TC_MERGES); BT = tokBytesTable(MERGES);
      setText(input.value);
    }
    // Typing: past 40 bytes only the new input is cut, so the text after the caret stays and the caret stays put.
    function onType() {
      var v = input.value;
      if (tokUtf8(v).length > TC.MAX_BYTES && typeof input.selectionStart === 'number') {
        var c = input.selectionStart, suf = v.slice(c), room = TC.MAX_BYTES - tokUtf8(suf).length;
        if (room >= 0) { var pre = clipG(v.slice(0, c), room); input.value = pre + suf; try { input.setSelectionRange(pre.length, pre.length); } catch (e) {} }
      }
      setText(input.value);
    }
    btns.forEach(function (b) { b.addEventListener('click', function () { init(); setText(TC_PRESETS[b.getAttribute('data-k')]); }); });
    // No clipping while an IME composition is open; the committed text is clipped on compositionend.
    input.addEventListener('input', function (e) { if (e && e.isComposing) return; init(); onType(); });
    input.addEventListener('compositionend', function () { init(); onType(); });
    range.addEventListener('input', function () { if (READY) draw(); else init(); });
    if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('resize', fitInput);
    range.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Spacebar') e.preventDefault(); });
    root.addEventListener('focusin', init); root.addEventListener('pointerdown', init);
    // Back or Forward: redraw from the restored controls so the thumb and the drawing agree.
    if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('pageshow', function () { if (!READY) return; if (input.value !== text) setText(input.value); else draw(); });
    // A jump to the tool (a link, a hash change or a load at #tokCompare or #compare) draws it before the browser scrolls there.
    function isJump(h) { return h === '#tokCompare' || h === '#compare'; }
    if (typeof document.addEventListener === 'function') document.addEventListener('click', function (e) {
      var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (a && isJump(a.hash) && a.pathname === location.pathname) init();
    }, true);
    if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('hashchange', function () { if (isJump(location.hash)) init(); });
    // Reveal at 0.15 (F-490, F-491): the first reveal draws the tool; leaving the viewport pauses it
    // through the DC registry (DC.reveal calls DC.pauseFigure on leave). The tool draws on input only,
    // so there is no continuous loop to pause; the registry hook is the pause mechanism.
    if (window.DC && DC.reveal) {
      DC.reveal(root, function (visible) { if (visible) init(); });
    } else if (typeof IntersectionObserver === 'undefined' || (typeof location !== 'undefined' && isJump(location.hash))) init();
    else {
      var io = new IntersectionObserver(function (es) {
        if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); init(); }
      }, { rootMargin: '600px 0px' });
      io.observe(root);
    }
    // Keyboard on the slider (F-474, DC.bindSliderKeyboard): snap values 0 to 400 step 1.
    if (window.DC && DC.bindSliderKeyboard) {
      var snaps = []; for (var si = 0; si <= 400; si++) snaps.push(si);
      DC.bindSliderKeyboard(range, snaps);
    }
    // Walkthrough steps: 1 rest vocabulary, 2 largest, 3 Persian at smallest.
    root.wtStep = function (stage) {
      var steps = [[TC_PRESETS.tik, TC.P_REST], [TC_PRESETS.tik, TC.N], [TC_PRESETS.fa, 0]];
      var s = steps[Math.max(0, Math.min(steps.length - 1, (stage || 1) - 1))];
      init(); range.value = s[1]; setText(s[0]);
    };
    if (window.DC && DC.bindKeys) DC.bindKeys(root);
  })();
