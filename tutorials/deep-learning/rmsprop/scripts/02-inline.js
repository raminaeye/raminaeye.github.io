
/* Walkthrough stepper shared by the optimizer pages (2026-11-08): controls, diagram, readout, eq-card last.
   id+'Prev', 'Next', 'Reset', 'Lbl', 'Svg', 'Read', 'Card'; lines[i] is the eq-card line for step i. */
window.OPWALK = function (id, n, draw, reads, lines) {
  var $ = function (s) { return document.getElementById(id + s); };
  var prev = $('Prev'), next = $('Next'), reset = $('Reset'), lbl = $('Lbl'), svg = $('Svg'), rd = $('Read'), card = $('Card');
  if (!svg) return;
  var cur = 0;
  function show() {
    svg.innerHTML = draw(cur);
    rd.innerHTML = reads[cur];
    if (window.siteMath) window.siteMath.typeset(rd);
    lbl.textContent = 'Step ' + (cur + 1) + ' of ' + n;
    if (card) Array.prototype.forEach.call(card.querySelectorAll('.eq-line, .eq-why'), function (e) {
      e.classList.toggle('eq-active', String(lines[cur]) === e.getAttribute('data-eqline'));
    });
    prev.disabled = cur === 0; next.disabled = cur === n - 1;
  }
  prev.addEventListener('click', function () { if (cur > 0) { cur--; show(); } });
  next.addEventListener('click', function () { if (cur < n - 1) { cur++; show(); } });
  reset.addEventListener('click', function () { cur = 0; show(); });
  show();
  var demo = document.getElementById(id);
  if (demo) demo.wtStep = function (ordinal) {
    cur = Math.max(0, Math.min(n - 1, ordinal | 0));
    show();
  };
};
/* Animate a run: calls frame(k) for k = 1..total over about ms milliseconds; a newer call cancels the older one. */
window.OPANIM = function (state, total, ms, frame) {
  state.tok = (state.tok || 0) + 1; var tok = state.tok, t0 = null;
  function go(ts) {
    if (tok !== state.tok) return;
    if (t0 === null) t0 = ts;
    var k = Math.min(total, Math.max(1, Math.round((ts - t0) / ms * total)));
    frame(k);
    if (k < total) requestAnimationFrame(go);
  }
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { frame(total); return; }
  requestAnimationFrame(go);
};
