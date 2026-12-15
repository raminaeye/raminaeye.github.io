
/* "Three LMS updates" walkthrough (adaptive-filters section 3). PATH, MU and S below set the echo path, the step and the far-end stretch; the taps start at zero.
   P87: the readout shows one outcome per step, in words; the error shrinks each step.
   Opens on step 1; Reset returns to step 1 (ruling 41). Earlier arrows stay, dimmed. Its own one-line eq-card sits last (fix wave 1, P3); the orange term is the arrow. */
(function () {
  var root = document.getElementById('afWalk'); if (!root) return;
  var g = document.getElementById('afWalkArrows'), rd = document.getElementById('afWalkRead'), st = document.getElementById('afWalkStep'), wy = document.getElementById('afWalkWhy');
  var NS = 'http://www.w3.org/2000/svg', PATH = [0.6, 0.3], MU = 0.1, S = [0.5, 1.0, 1.0, 0.5];
  function X(w) { return 64 + (w + 0.1) * 300 / 0.9; }
  function Y(v) { return 310 - (v + 0.25) * 300 / 0.9; }
  var W = [[0, 0]], ROWS = [];
  for (var k = 1; k <= 3; k++) {
    var x = [S[k], S[k - 1]], w = W[k - 1], d = PATH[0] * x[0] + PATH[1] * x[1], y = w[0] * x[0] + w[1] * x[1], e = d - y;
    W.push([w[0] + 2 * MU * e * x[0], w[1] + 2 * MU * e * x[1]]); ROWS.push({ x: x, d: d, y: y, e: e });
  }
  function el(tag, at) { var n = document.createElementNS(NS, tag); for (var a in at) n.setAttribute(a, at[a]); g.appendChild(n); return n; }
  var STEPS = ['Step 1 of 3: the first pair', 'Step 2 of 3: along the steep axis', 'Step 3 of 3: the third pair'];
  /* step number tags sit beside each arrow on its upper left, where the bowl is empty (checked on renders) */
  var TAG = [[-16, -14], [-16, -12], [-8, -24]];
  function show(i) {
    while (g.firstChild) g.removeChild(g.firstChild);
    for (var j = 0; j <= i; j++) {
      var a = W[j], b = W[j + 1], old = j < i;
      el('line', { x1: X(a[0]), y1: Y(a[1]), x2: X(b[0]), y2: Y(b[1]), 'marker-end': 'url(#af-wa)', 'class': old ? 'af-old' : '', style: 'stroke:#a3540f;stroke-width:3px' });
      el('circle', { cx: X(b[0]), cy: Y(b[1]), r: 4, 'class': old ? 'af-old' : '', style: 'fill:#a3540f' });
      var mx = (X(a[0]) + X(b[0])) / 2 + TAG[j][0], my = (Y(a[1]) + Y(b[1])) / 2 + TAG[j][1];
      var t = el('text', { x: mx, y: my + 6, 'text-anchor': 'middle', 'class': 'af-lab' + (old ? ' af-old' : ''), style: 'fill:#a3540f;font-size:20px;font-weight:700;font-family:sans-serif' }); t.textContent = String(j + 1);
    }
    st.textContent = STEPS[i];
    /* P87: one outcome per step, in words; the error shrinks each step */
    var OUT = ['The error is large: the guess is still far from the echo.', 'The error shrinks a little: the guess moves closer.', 'The error shrinks a lot: the guess is now close to the echo.'];
    var txt = OUT[i] + ' The arrow is <var>\\(2\\mu\\, e\\, x\\)</var>, pointing along the input pair <var>\\(x\\)</var>.';
    if (i === 2) txt += '<br>Most of the way along the steep direction, little along the flat one.';
    rd.innerHTML = txt;
    if (window.siteMath) siteMath.typeset(rd);
    wy.innerHTML = 'The orange term is the arrow; a bigger error <var>\\(e\\)</var> makes it longer, and it points along the input pair <var>\\(x\\)</var>.'; if (window.siteMath) siteMath.typeset(wy);
    hl();
  }
  /* every step's text names the orange term 2 mu e x, so it carries eqt-active on every step (key read from the inner [data-k] or the af-stp class) */
  function hl() { var c = document.getElementById('afWalkEq'); if (!c) return; c.querySelectorAll('.eqt').forEach(function (n) { n.classList.toggle('eqt-active', n.classList.contains('af-stp')); }); }
  document.addEventListener('sitemath:ready', hl);
  var api = AUI.stepper(root, 3, show);
  document.getElementById('afWalkReset').addEventListener('click', function () { api.go(0, true); });
})();
