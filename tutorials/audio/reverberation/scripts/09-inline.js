
/* Late-tail walkthrough (reverberation section 9; fix wave 1). T60 0.5 s, beta 0.1 (teaching value).
   T_d slider 10 to 100 ms (rest at its fourth stop): factor e^(-2 Delta T_d); earlier powers 2.0, 0.2, 4.0; now 1.0 each.
   Every value is in fixwave1/lt_numbers.out.
   Rest = step 1; Reset returns to step 1 and the rest split. One eq line per step. */
(function () {
  var root = document.getElementById('ltWalk'); if (!root) return;
  var sv = document.getElementById('ltSvg'), rd = document.getElementById('ltRead'), st = document.getElementById('ltStep'), eq = document.getElementById('ltEq');
  var sTd = document.getElementById('ltTd');
  var NS = 'http://www.w3.org/2000/svg', DELTA = 3 * Math.LN10 / 0.5, BETA = 0.1;
  var EARLY = [2.0, 0.2, 4.0], NOW = [1.0, 1.0, 1.0];
  var COL = ['#a3540f', '#7d3c98', '#1f618d', '#0e6b59'];
  var BASE = 150, U = 24, CX = [58, 170, 282], OFF = [-33, -11, 11, 33], BW = 18, FONT = 18;
  function el(tag, at, parent) { var e = document.createElementNS(NS, tag); for (var a in at) e.setAttribute(a, at[a]); (parent || sv).appendChild(e); return e; }
  function txt(x, y, s, color, anchor, bold, parent) { var e = el('text', { x: x, y: y, 'font-size': FONT, 'text-anchor': anchor || 'middle', 'font-family': 'sans-serif', 'class': 'lt-lab', style: 'fill:' + color + (bold ? ';font-weight:700' : '') }, parent); e.textContent = s; return e; }
  function f3(v) { return v.toFixed(3); }
  function nums() {
    var td = 10 * (+sTd.value), fac = Math.exp(-2 * DELTA * td / 1000);
    var late = EARLY.map(function (v) { return v * fac; });
    var raw = late.map(function (l, i) { return 1 - l / NOW[i]; });
    var G = raw.map(function (g) { return Math.max(g, BETA); });
    return { td: td, fac: fac, late: late, G: G, floored: raw.map(function (g) { return g < BETA; }), kept: G.map(function (g, i) { return g * NOW[i]; }) };
  }
  var LIT = [[0, 1], [1, 2], [2, 3]];
  var STEPS = ['Step 1 of 3: predict the late tail', 'Step 2 of 3: the gain per bin', 'Step 3 of 3: apply the gain'];
  function list(a) { return f3(a[0]) + ', ' + f3(a[1]) + ' and ' + f3(a[2]); }
  function show(k) {
    var N = nums();
    while (sv.firstChild) sv.removeChild(sv.firstChild);
    var names = ['earlier', 'late', 'now', 'kept'], lx = [2, 125, 192, 259];
    names.forEach(function (nm, j) {
      var g = el('g', { 'class': LIT[k].indexOf(j) >= 0 ? '' : 'lt-dim' });
      el('rect', { x: lx[j], y: 8, width: 14, height: 14, style: 'fill:' + COL[j] }, g);
      txt(lx[j] + 19, 22, nm, '#2c3e50', 'start', false, g);
    });
    el('line', { x1: 4, y1: BASE, x2: 336, y2: BASE, style: 'stroke:#95a5a6;stroke-width:1px' });
    var vals = [EARLY, N.late, NOW, N.kept];
    for (var b = 0; b < 3; b++) {
      for (var j = 0; j < 4; j++) {
        var on = LIT[k].indexOf(j) >= 0, x = CX[b] + OFF[j] - BW / 2;
        var hgt = Math.max(1.5, vals[j][b] * U);
        if (j === 2 && k === 1) {   /* step 2: the gain G is the solid share of the now bar */
          el('rect', { x: x, y: BASE - hgt, width: BW, height: hgt, 'class': 'lt-pale', style: 'fill:' + COL[2] });
          var gh = Math.max(1.5, N.G[b] * hgt);
          el('rect', { x: x, y: BASE - gh, width: BW, height: gh, style: 'fill:' + COL[2] });
        } else el('rect', { x: x, y: BASE - hgt, width: BW, height: hgt, 'class': on ? '' : 'lt-dim', style: 'fill:' + COL[j] });
      }
      txt(CX[b], BASE + 22, 'bin ' + (b + 1), '#5d6d7e', 'middle', true);
    }
    if (k === 0) txt(170, 46, 'faded over the look-back', COL[1], 'middle', true);
    /* fix wave 2 N1: marker 1 beside bin 3, the bin that loses the most at every T_d */
    var gm = el('g', { 'class': 'fw3mk', 'aria-hidden': 'true' });
    el('circle', { cx: CX[2] - 42, cy: BASE + 16, r: 11, style: 'fill:#2c3e50' }, gm);
    var t = el('text', { x: CX[2] - 42, y: BASE + 22, 'text-anchor': 'middle', style: 'fill:#fff;font-size:17px;font-weight:700;font-family:sans-serif' }, gm); t.textContent = '1';
    st.textContent = STEPS[k];
    var fl = N.floored.map(function (f, i) { return f ? ['first', 'second', 'third'][i] + ' bin' : null; }).filter(Boolean);
    /* P87: one labelled outcome per step, the rest in words and symbols */
    if (k === 0) rd.innerHTML = 'Fade factor <var>\\(e^{-2\\Delta T_{d}}\\)</var>: each bin&#8217;s late tail <var>\\(P_{\\text{late}}[t]\\)</var> is its power <var>\\(T_{d}\\)</var> ago, <var>\\(P_{y}[t - T_{d}]\\)</var>, times this. ' + (N.td > 40 ? 'A longer split fades the tail more.' : (N.td < 40 ? 'A shorter split fades the tail less.' : 'The tail fades over this split.'));
    else if (k === 1) rd.innerHTML = '<var>\\(G[t]\\)</var> is 1 minus the late tail&#8217;s share <var>\\(P_{\\text{late}}[t]/P_{y}[t]\\)</var> of the power now, never below the floor <var>\\(\\beta\\)</var>. Held at the floor: ' + (fl.length ? fl.join(' and ') : 'none') + '.';
    else rd.innerHTML = 'Each bin keeps <var>\\(P_{\\text{kept}}[t]\\)</var>, its gain <var>\\(G[t]\\)</var> times its power now <var>\\(P_{y}[t]\\)</var>.';
    if (window.siteMath) siteMath.typeset(rd);
    AUI.syncEq(eq, [k]);
    ltTerms(k);
  }
  /* P88: the terms each step's readout names get the soft highlight (key read from the inner [data-k] span) */
  var LTKEYS = [['late', 'fac', 'ago'], ['G', 'late', 'now', 'beta'], ['kept', 'G', 'now']], ltCur = 0;
  function ltTerms(k) {
    ltCur = k;
    eq.querySelectorAll('.eqt').forEach(function (t) { var d = t.hasAttribute('data-k') ? t : t.querySelector('[data-k]'); var key = d ? d.getAttribute('data-k') : null; var line = t.closest('.eq-line'); var on = !!line && +line.getAttribute('data-eqline') === k && LTKEYS[k].indexOf(key) >= 0; t.classList.toggle('eqt-active', on); });
  }
  document.addEventListener('sitemath:ready', function () { ltTerms(ltCur); });
  var api = AUI.stepper(root, 3, show);
  sTd.addEventListener('input', function () { show(api.cur()); });
  document.getElementById('ltReset').addEventListener('click', function () { sTd.value = 4; api.go(0, true); });
})();
