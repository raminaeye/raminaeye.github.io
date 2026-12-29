
/* Walkthrough stepper: each step lights diagram parts, eq lines and terms; the whole diagram stays drawn. */
function mdWalk(rootId, steps, onStep) {
  var root = document.getElementById(rootId); if (!root) return;
  var parts = root.querySelectorAll('.wt-part[data-part]');
  /* Height split: the equation card stands below the demo as its own
     unit, so fall back to the first eq-card after the demo. */
  var card = root.querySelector('.eq-card');
  if (!card) {
    var sib = root.nextElementSibling;
    while (sib && !sib.classList.contains('eq-card')) sib = sib.nextElementSibling;
    card = sib;
  }
  var read = root.querySelector('.wt-readout');
  var dotsBox = root.querySelector('.wt-dots');
  var prev = root.querySelector('.wt-prev'), next = root.querySelector('.wt-next');
  var cur = 0, dots = [];
  steps.forEach(function (s, i) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'wt-dot';
    b.textContent = String(i + 1); b.setAttribute('aria-label', 'Step ' + (i + 1));
    b.addEventListener('click', function () { show(i); });
    dotsBox.appendChild(b); dots.push(b);
  });
  function show(i) {
    cur = Math.max(0, Math.min(steps.length - 1, i));
    var s = steps[cur];
    for (var p = 0; p < parts.length; p++) {
      var keys = parts[p].getAttribute('data-part').split(' ');
      var on = keys.some(function (k) { return (s.hl || []).indexOf(k) >= 0; });
      var seen = keys.some(function (k) { return (s.show || s.hl || []).indexOf(k) >= 0; });
      parts[p].classList.toggle('eq-dim', !on);
      parts[p].style.visibility = (parts[p].hasAttribute('data-from') && cur + 1 < +parts[p].getAttribute('data-from')) ? 'hidden' : '';
    }
    if (card) {
      var ls = card.querySelectorAll('[data-eqline]');
      for (var k = 0; k < ls.length; k++) ls[k].classList.toggle('eq-active', (s.lines || []).indexOf(+ls[k].getAttribute('data-eqline')) >= 0);
      /* Height split: only the active stage's equation dropdowns stand in
         the card, heads included. A dropdown the reader or the marker
         opens stays visible through its eq-open class in page.css. */
      card.querySelectorAll('.eq-drop').forEach(function (el2) {
        var on = false;
        el2.querySelectorAll('[data-eqline]').forEach(function (el3) {
          if ((s.lines || []).indexOf(parseInt(el3.getAttribute('data-eqline'), 10)) !== -1) on = true;
        });
        el2.classList.toggle('eq-step-on', on);
      });
      var ts = card.querySelectorAll('.eqt');
      for (var t = 0; t < ts.length; t++) {
        var hit = (s.terms || []).some(function (c) { return ts[t].classList.contains(c); });
        ts[t].classList.toggle('eqt-active', hit);
      }
    }
    read.innerHTML = '<strong>Step ' + (cur + 1) + ' of ' + steps.length + '.</strong> ' + s.text;
    if (window.siteMath) siteMath.typeset(read);
    dots.forEach(function (d, j) { d.classList.toggle('active', j === cur); d.setAttribute('aria-pressed', j === cur ? 'true' : 'false'); });
    prev.disabled = cur === 0; next.disabled = cur === steps.length - 1;
    if (onStep) onStep(cur);
  }
  prev.addEventListener('click', function () { show(cur - 1); });
  next.addEventListener('click', function () { show(cur + 1); });
  root.wtStep = function (ordinal) { show(ordinal); };
  show(0);
  /* The shared chrome splits the source dropdowns on DOMContentLoaded,
     after this script first runs; resync then so the active stage's
     dropdowns carry eq-step-on. */
  document.addEventListener('DOMContentLoaded', function () { show(cur); });
}
