
/* Walkthrough stepper: each step lights diagram parts, eq lines and terms; the whole diagram stays drawn. */
function mdWalk(rootId, steps, onStep) {
  var root = document.getElementById(rootId); if (!root) return;
  var parts = root.querySelectorAll('.wt-part[data-part]');
  var card = root.querySelector('.eq-card');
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
      var ts = card.querySelectorAll('.eqt');
      for (var t = 0; t < ts.length; t++) {
        var hit = (s.terms || []).some(function (c) { return ts[t].classList.contains(c); });
        ts[t].classList.toggle('eqt-active', hit);
      }
    }
    read.innerHTML = '<strong>Step ' + (cur + 1) + ' of ' + steps.length + '.</strong> ' + s.text;
    if (window.siteMath) siteMath.typeset(read);
    dots.forEach(function (d, j) { d.classList.toggle('active', j === cur); d.setAttribute('aria-pressed', j === cur ? 'true' : 'false'); if (j === cur) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current'); });
    prev.disabled = cur === 0; next.disabled = cur === steps.length - 1;
    var prevLabel = prev.disabled ? 'Start, no previous step' : 'Previous step';
    var nextLabel = next.disabled ? 'End, no next step' : 'Next step';
    prev.setAttribute('aria-label', prevLabel); prev.title = prevLabel;
    next.setAttribute('aria-label', nextLabel); next.title = nextLabel;
    if (onStep) onStep(cur);
  }
  prev.addEventListener('click', function () { show(cur - 1); });
  next.addEventListener('click', function () { show(cur + 1); });
  show(0);
}
