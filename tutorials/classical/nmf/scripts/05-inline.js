
/* NMF tools build (plan rev 4). Three IIFEs, one per tool, same discipline
   as muDemo/rkDemo: pure core, persistent SVG elements, shading not numbers.
   NMF-1 and NMF-3 bake their rest state as static SVG in the page and only
   update attributes; NMF-2 builds its grids once and updates opacities. */

/* NMF-1: parts builder. Two part buttons add or remove a template column
   and its activation row; the rebuild grid fills in live. */
(function () {
  var svg = document.getElementById('nmfPartsSvg');
  var read = document.getElementById('nmfPartsRead');
  var btns = Array.prototype.slice.call(document.querySelectorAll('#nmfParts .rk-b'));
  if (!svg || !read || !btns.length) return;
  /* bins low to high; cols low note, high note. The page's own two-note data. */
  var W = [[2, 0], [1, 0], [0, 1], [0, 2]];
  var H = [[1, 0, 1], [0, 1, 1]];
  var on = [true, true];
  var B = 'var(--fig-blue)', O = 'var(--fig-amber)', G = 'var(--fig-muted)';
  function opW(v) { return (0.10 + 0.42 * v).toFixed(2); }   /* Figure 1's W scale */
  function opH(v) { return (0.10 + 0.70 * v).toFixed(2); }   /* Figure 1's H scale */
  function opV(v) { return (0.12 + 0.36 * v).toFixed(2); }   /* Figure 1's V scale */
  function draw() {
    var i, j, k;
    for (i = 0; i < 4; i++) for (k = 0; k < 2; k++) {
      var c = svg.querySelector('[data-w="' + i + ',' + k + '"]');
      if (!c) continue;
      var v = on[k] ? W[i][k] : 0;
      c.setAttribute('style', 'fill:' + (k ? O : B) + ';fill-opacity:' + (on[k] ? opW(v) : '0.06'));
    }
    for (k = 0; k < 2; k++) for (j = 0; j < 3; j++) {
      var h = svg.querySelector('[data-h="' + k + ',' + j + '"]');
      if (!h) continue;
      var hv = on[k] ? H[k][j] : 0;
      h.setAttribute('style', 'fill:' + (k ? O : B) + ';fill-opacity:' + (on[k] ? opH(hv) : '0.06'));
    }
    for (i = 0; i < 4; i++) for (j = 0; j < 3; j++) {
      var r = svg.querySelector('[data-r="' + i + ',' + j + '"]');
      if (!r) continue;
      var rv = 0;
      for (k = 0; k < 2; k++) if (on[k]) rv += W[i][k] * H[k][j];
      r.setAttribute('style', 'fill:' + G + ';fill-opacity:' + opV(rv));
    }
    for (k = 0; k < 2; k++) for (i = 0; i < 4; i++) {
      var cc = svg.querySelector('[data-c="' + k + ',' + i + '"]');
      if (cc) cc.setAttribute('style', 'fill:' + (k ? O : B) + ';fill-opacity:' + (on[k] ? opW(W[i][k]) : '0.06'));
    }
    for (i = 0; i < 4; i++) {
      var sc = svg.querySelector('[data-s="' + i + '"]');
      if (!sc) continue;
      var sv = 0;
      for (k = 0; k < 2; k++) if (on[k]) sv += W[i][k] * H[k][2];
      sc.setAttribute('style', 'fill:' + G + ';fill-opacity:' + opV(sv));
    }
    read.textContent = (on[0] && on[1] ? 'Rebuild matches the data, last frame 2, 1, 1, 2'
      : on[0] ? 'Rebuild is missing the high note, last frame 2, 1, 0, 0'
      : on[1] ? 'Rebuild is missing the low note, last frame 0, 0, 1, 2'
      : 'Rebuild is empty, both parts off, last frame 0, 0, 0, 0');
    btns.forEach(function (b, k) {
      b.classList.toggle('active', on[k]);
      b.setAttribute('aria-pressed', on[k] ? 'true' : 'false');
    });
  }
  btns.forEach(function (b, k) {
    b.addEventListener('click', function () { on[k] = !on[k]; draw(); });
  });
  draw();
})();

/* NMF-2: separation. Fixed speech templates (2) and noise template (1),
   baked noisy spectrogram (6 bins by 8 frames). Refit runs 20 rounds of the
   KL H-line of the eqUpdateKL card with both template sets fixed, fitting
   only the activations. Baked data and acceptance: build/bake_sep.py. */
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  var svg = document.getElementById('nmfSepSvg');
  var slider = document.getElementById('nmfSepNoise');
  var val = document.getElementById('nmfSepNoiseVal');
  var refit = document.getElementById('nmfSepRefit');
  var read = document.getElementById('nmfSepRead');
  if (!svg || !slider || !refit || !read) return;
  var EPS = 1e-12, ROUNDS = 20, VMAX = 4;
  /* columns: low speech, high speech, noise */
  var W = [[2, 0, 0.3], [1.2, 0.1, 0.6], [0.4, 0.4, 1], [0.1, 1.2, 1], [0, 2, 0.6], [0, 1, 0.3]];
  var VS = [[3, 2.4, 2, 1.6, 0, 0, 0, 0], [1.8, 1.44, 1.2, 0.96, 0.15, 0.12, 0.1, 0.08], [0.6, 0.48, 0.4, 0.32, 0.6, 0.48, 0.4, 0.32], [0.15, 0.12, 0.1, 0.08, 1.8, 1.44, 1.2, 0.96], [0, 0, 0, 0, 3, 2.4, 2, 1.6], [0, 0, 0, 0, 1.5, 1.2, 1, 0.8]];
  var VN = [[0.24, 0.3, 0.27, 0.33, 0.21, 0.3, 0.27, 0.3], [0.48, 0.6, 0.54, 0.66, 0.42, 0.6, 0.54, 0.6], [0.8, 1, 0.9, 1.1, 0.7, 1, 0.9, 1], [0.8, 1, 0.9, 1.1, 0.7, 1, 0.9, 1], [0.48, 0.6, 0.54, 0.66, 0.42, 0.6, 0.54, 0.6], [0.24, 0.3, 0.27, 0.33, 0.21, 0.3, 0.27, 0.3]];
  var level = 1, H = null, V = null;
  function mul(A, B) {
    var C = [], i, j, k, s;
    for (i = 0; i < A.length; i++) {
      C.push([]);
      for (j = 0; j < B[0].length; j++) {
        s = 0;
        for (k = 0; k < B.length; k++) s += A[i][k] * B[k][j];
        C[i].push(s);
      }
    }
    return C;
  }
  function tr(A) {
    var C = [], i, j;
    for (j = 0; j < A[0].length; j++) { C.push([]); for (i = 0; i < A.length; i++) C[j].push(A[i][j]); }
    return C;
  }
  function klCost(Vv, Hh) {
    var WH = mul(W, Hh), c = 0, i, j;
    for (i = 0; i < 6; i++) for (j = 0; j < 8; j++) {
      var v = Vv[i][j], w = Math.max(WH[i][j], EPS);
      c += v > 0 ? v * Math.log(v / w) - v + w : w;
    }
    return c;
  }
  function fit() {
    H = [[1, 1, 1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 1, 1]];
    var ones = [];
    for (var i = 0; i < 6; i++) { ones.push([]); for (var j = 0; j < 8; j++) ones[i].push(1); }
    var Wt = tr(W), den0 = mul(Wt, ones);
    for (var r = 0; r < ROUNDS; r++) {
      var WH = mul(W, H), ratio = [];
      for (i = 0; i < 6; i++) { ratio.push([]); for (j = 0; j < 8; j++) ratio[i].push(V[i][j] / Math.max(WH[i][j], EPS)); }
      var num = mul(Wt, ratio);
      for (var k = 0; k < 3; k++) for (j = 0; j < 8; j++) H[k][j] *= num[k][j] / (den0[k][j] + EPS);
    }
  }
  function mix() {
    V = [];
    for (var i = 0; i < 6; i++) { V.push([]); for (var j = 0; j < 8; j++) V[i].push(VS[i][j] + level * VN[i][j]); }
  }
  function el(n, a, t) {
    var e = document.createElementNS(NS, n);
    for (var q in a) e.setAttribute(q, a[q]);
    if (t !== undefined) e.textContent = t;
    return e;
  }
  function plate(svgEl, id, W, H2) { var defs = el('defs', {}), grad = el('linearGradient', { id: id, x1: 0, y1: 0, x2: 0, y2: 1 }); grad.appendChild(el('stop', { offset: '0%', style: 'stop-color:var(--fig-panel)' })); grad.appendChild(el('stop', { offset: '100%', style: 'stop-color:var(--fig-bg)' })); defs.appendChild(grad); svgEl.appendChild(defs); svgEl.appendChild(el('rect', { x: 1, y: 1, width: 638, height: H2 - 2, rx: 14, style: 'fill:url(#' + id + ');stroke:var(--fig-border);stroke-width:1.2' })); var root = el('g', { transform: 'translate(20 20) scale(' + (600 / W) + ')' }); svgEl.appendChild(root); return root; }
  var G = 'var(--fig-muted)', B = 'var(--fig-blue)', O = 'var(--fig-amber)';
  var CW = 24, CH = 16, X0 = 94, Y0 = [24, 168, 312];
  var LAB = ['noisy recording', 'speech rebuild', 'noise rebuild'];
  var COL = [G, B, O];
  var cells = [[], [], []];
  function op(v) { return (0.10 + 0.85 * Math.min(v, VMAX) / VMAX).toFixed(2); }
  var i, j, g;
  var root = plate(svg, 'f6-plate', 380, 719);
  for (g = 0; g < 3; g++) {
    root.appendChild(el('text', { x: 190, y: Y0[g] - 8, 'text-anchor': 'middle', style: 'font-size:16px;font-weight:400' }, LAB[g]));
    for (i = 0; i < 6; i++) for (j = 0; j < 8; j++) {
      var c = el('rect', { x: X0 + j * CW, y: Y0[g] + (5 - i) * CH, width: CW, height: CH, 'class': 'nmf-cell', style: 'fill:' + COL[g] + ';fill-opacity:0.10' });
      root.appendChild(c);
      cells[g].push(c);
    }
    root.appendChild(el('text', { x: X0 - 6, y: Y0[g] + 16, 'text-anchor': 'end', 'class': 'mtd-sub', style: 'font-size:15px' }, 'high'));
    root.appendChild(el('text', { x: X0 - 6, y: Y0[g] + 96, 'text-anchor': 'end', 'class': 'mtd-sub', style: 'font-size:15px' }, 'low'));
    for (j = 0; j < 8; j++) root.appendChild(el('text', { x: X0 + j * CW + CW / 2, y: Y0[g] + 112, 'text-anchor': 'middle', 'class': 'mtd-sub', style: 'font-size:14px' }, String(j + 1)));
  }
  function draw() {
    var Ws = W.map(function (r) { return [r[0], r[1]]; });
    var Wn = W.map(function (r) { return [r[2]]; });
    var Rs = mul(Ws, H.slice(0, 2));
    var Rn = mul(Wn, H.slice(2, 3));
    var grids = [V, Rs, Rn];
    for (g = 0; g < 3; g++) for (i = 0; i < 6; i++) for (j = 0; j < 8; j++) {
      cells[g][i * 8 + j].setAttribute('style', 'fill:' + COL[g] + ';fill-opacity:' + op(grids[g][i][j]));
    }
    read.textContent = 'KL cost ' + klCost(V, H).toFixed(2);
  }
  slider.addEventListener('input', function () {
    level = parseFloat(slider.value);
    val.textContent = String(level);
    mix();
    draw();
  });
  refit.addEventListener('click', function () { fit(); draw(); });
  window.addEventListener('pageshow', function () { level = parseFloat(slider.value); val.textContent = String(level); mix(); draw(); });
  mix();
  fit();
  draw();
})();

/* NMF-3: room knob. One beta slider; the dry row stays, the smeared row
   is the dry row convolved with the tail R raised to beta. At beta 1 the
   smeared row equals Figure 9's smeared row; beta 2 and 0.5 reproduce
   Figure 9's drier and wetter rows. */
(function () {
  var svg = document.getElementById('nmfRoomSvg');
  var slider = document.getElementById('nmfRoomBeta');
  var val = document.getElementById('nmfRoomBetaVal');
  if (!svg || !slider || !val) return;
  var HD = [1, 0, 0, 0.5, 0, 0];
  var R = [1, 0.5, 0.25];
  function draw() {
    var beta = parseFloat(slider.value);
    val.textContent = 'β = ' + beta.toFixed(1); var rr=document.getElementById('nmfRoomRead'); if(rr){var Rb2=R.map(function(r){return Math.pow(r,beta);}); var s2=[0,0,0,0,0,0]; for(var j2=0;j2<6;j2++)for(var t2=0;t2<3;t2++)if(j2+t2<6)s2[j2+t2]+=HD[j2]*Rb2[t2]; rr.textContent='Dry row 1, 0, 0, 0.5, 0, 0. Smeared row '+s2.map(function(v){return v.toFixed(2);}).join(', ')+'.';}
    var Rb = R.map(function (r) { return Math.pow(r, beta); });
    var s = [0, 0, 0, 0, 0, 0];
    for (var j = 0; j < 6; j++) for (var t = 0; t < 3; t++) s[j + t] += HD[j] * Rb[t];
    for (var k = 0; k < 6; k++) {
      var bar = svg.querySelector('[data-s="' + k + '"]');
      if (!bar) continue;
      var h = Math.max(1, s[k] * 30);
      bar.setAttribute('y', (114 - h).toFixed(2));
      bar.setAttribute('height', h.toFixed(2));
    }
  }
  slider.addEventListener('input', draw);
  window.addEventListener('pageshow', draw);
  draw();
})();
