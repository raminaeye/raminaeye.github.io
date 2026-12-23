
/* Step-through walkthroughs: controls, diagram, readout, equation card last. */
window.siteWalk = function (id, opts) {
  var root = document.getElementById(id); if (!root) return;
  var n = opts.n, step = 1;
  var dots = [].slice.call(root.querySelectorAll('.gdot'));
  var out = root.querySelector('.wk-out');
  var lines = [].slice.call(root.querySelectorAll('.eq-card [data-eqline]'));
  function show() {
    dots.forEach(function (d) { var on = +d.getAttribute('data-step') === step; d.classList.toggle('active', on); d.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    [].forEach.call(root.querySelectorAll('[data-wk]'), function (el) {
      var s = el.getAttribute('data-wk').split(/\s+/).map(Number), on = s.indexOf(step) >= 0;
      el.classList.toggle('wk-lit', on); el.classList.toggle('wk-dim', !on);
    });
    if (out) out.innerHTML = opts.read[step - 1];
    var li = opts.eq ? opts.eq[step - 1] : step - 1; if (!(li instanceof Array)) li = [li];
    lines.forEach(function (l) { l.classList.toggle('eq-active', li.indexOf(+l.getAttribute('data-eqline')) >= 0); });
    if (opts.on) opts.on(step);
    var pv = root.querySelector('.wk-prev'), nx = root.querySelector('.wk-next'); if (pv) pv.disabled = step <= 1; if (nx) nx.disabled = step >= n;
    if (out && window.siteMath && siteMath.typeset) siteMath.typeset(out);
  }
  dots.forEach(function (d) { d.addEventListener('click', function () { step = +d.getAttribute('data-step'); show(); }); });
  var p = root.querySelector('.wk-prev'), x = root.querySelector('.wk-next');
  if (p) p.addEventListener('click', function () { if (step > 1) { step -= 1; show(); } });
  if (x) x.addEventListener('click', function () { if (step < n) { step += 1; show(); } });
  var r = root.querySelector('.wk-reset'); if (r) r.addEventListener('click', function () { step = 1; show(); });
  root.wtStep = function (ordinal) { step = Math.max(1, Math.min(n, (ordinal | 0) + 1)); show(); };
  show();
};
