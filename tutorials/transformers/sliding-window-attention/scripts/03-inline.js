
/* Walkthrough stepper (shared by the transformer-cost family). Steps carry the parts to light,
   the eq lines and the eq terms. Whole diagram stays drawn; the active part is lit. */
function tcWalk(rootId, steps) {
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
    b.textContent = String(i + 1); b.setAttribute('aria-label', 'Step ' + (i + 1) + ': ' + s.text.replace(/<[^>]*>/g, ''));
    b.addEventListener('click', function () { show(i); });
    dotsBox.appendChild(b); dots.push(b);
  });
  function show(i) {
    cur = Math.max(0, Math.min(steps.length - 1, i));
    var s = steps[cur];
    for (var p = 0; p < parts.length; p++) {
      var keys = parts[p].getAttribute('data-part').split(' ');
      var on = keys.some(function (k) { return s.hl.indexOf(k) >= 0; });
      var hide = parts[p].hasAttribute('data-only') &&
        !parts[p].getAttribute('data-only').split(' ').some(function (k) { return String(cur + 1) === k; });
      parts[p].classList.toggle('eq-hl', on);
      parts[p].classList.toggle('eq-dim', !on);
      parts[p].style.visibility = hide ? 'hidden' : '';
    }
    if (card) {
      /* a step with no equation keeps the nearest step's lines on screen, so the layout never jumps; the #swWalkEq override keeps the card clear at rest, never dimmed */
      var lines = s.lines, dimCard = !lines.length;
      if (dimCard) {
        for (var dd = 1; dd < steps.length && !lines.length; dd++) {
          if (cur + dd < steps.length && steps[cur + dd].lines.length) lines = steps[cur + dd].lines;
          else if (cur - dd >= 0 && steps[cur - dd].lines.length) lines = steps[cur - dd].lines;
        }
      }
      card.classList.toggle('eq-card-dim', dimCard);
      var ls = card.querySelectorAll('[data-eqline]');
      for (var k = 0; k < ls.length; k++) {
        var n = +ls[k].getAttribute('data-eqline');
        ls[k].classList.toggle('eq-active', lines.indexOf(n) >= 0);
      }
      /* Height split: only the active stage's equation dropdowns stand in
         the card, heads included. A dropdown the reader or the marker
         opens stays visible through its eq-open class in page.css. */
      card.querySelectorAll('.eq-drop').forEach(function (el2) {
        var on = false;
        el2.querySelectorAll('[data-eqline]').forEach(function (el3) {
          if (lines.indexOf(parseInt(el3.getAttribute('data-eqline'), 10)) !== -1) on = true;
        });
        el2.classList.toggle('eq-step-on', on);
      });
      /* Height split: only the active stage's legend items show. The
         window item belongs to every line, the layers item to line 5. */
      card.querySelectorAll('.eq-legend .eq-item').forEach(function (el2) {
        var t = el2.textContent.trim();
        el2.classList.toggle('eq-active', t === 'layers' ? lines.indexOf(4) !== -1 : lines.length > 0);
      });
      var pt = card.querySelectorAll('.eq-part');   /* a part heading shows only when one of its lines is lit */
      for (var q = 0; q < pt.length; q++) {
        var any = false, e2 = pt[q].nextElementSibling;
        while (e2 && !e2.classList.contains('eq-part')) { if (e2.classList.contains('eq-active')) any = true; e2 = e2.nextElementSibling; }
        pt[q].style.display = any ? '' : 'none';
      }
      var ts = card.querySelectorAll('.eqt');
      for (var t = 0; t < ts.length; t++) {
        var hit = !dimCard && (s.terms || []).some(function (c) { return ts[t].classList.contains(c); });
        ts[t].classList.toggle('eqt-active', hit);
      }
    }
    read.innerHTML = 'Step ' + (cur + 1) + ' of ' + steps.length + '. ' + s.text;
    if (window.siteMath) siteMath.typeset(read);
    dots.forEach(function (d, j) { d.classList.toggle('active', j === cur); d.setAttribute('aria-pressed', j === cur ? 'true' : 'false'); if (j === cur) { d.setAttribute('aria-current', 'step'); } else { d.removeAttribute('aria-current'); } });
    prev.disabled = cur === 0; next.disabled = cur === steps.length - 1;
  }
  prev.addEventListener('click', function () { show(cur - 1); });
  next.addEventListener('click', function () { show(cur + 1); });
  root.wtStep = function (ordinal) { show(ordinal | 0); };
  show(0);
  /* The shared chrome splits the source dropdowns on DOMContentLoaded,
     after this script first runs; resync then so the active stage's
     dropdowns carry eq-step-on. */
  document.addEventListener('DOMContentLoaded', function () { show(cur); });
}
