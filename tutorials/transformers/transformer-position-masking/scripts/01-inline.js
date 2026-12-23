
  (function () {
    var root = document.getElementById('peWalk'); if (!root) return;
    var svg = document.getElementById('peSvg');
    var out = document.getElementById('peOutcome');
    var prev = document.getElementById('pePrev');
    var next = document.getElementById('peNext');
    var dots = Array.prototype.slice.call(root.querySelectorAll('.wt-stepdot'));
    var titles = ["Set the angle", "Take the sine and cosine pair", "Add the position vector"];
    var outcomes = ["The sine is not read yet.", "The pair is one point on a circle.", "The first layer receives one vector per token holding both what the token is and where it sits."];
    var DKEYS = [["angle"], ["pair"], ["sum"]];
    var cur = 0;
    function render(k) {
      out.innerHTML = '<span class="wt-mk">' + (k + 1) + '</span> Step ' + (k + 1) + ' of ' + dots.length + ', ' + titles[k] + ': ' + outcomes[k];
      if (window.siteMath) siteMath.typeset(out);
      dots.forEach(function (d, i) { d.classList.toggle('active', i === k); if (i === k) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current'); });
      prev.disabled = (k === 0);
      next.disabled = (k === dots.length - 1);
      var keyed = svg.querySelectorAll('[data-eqk]');
      for (var q = 0; q < keyed.length; q++) {
        keyed[q].classList.toggle('eq-dim', DKEYS[k].indexOf(keyed[q].getAttribute('data-eqk')) < 0);
      }
    }
    function go(k) { cur = Math.max(0, Math.min(dots.length - 1, k)); render(cur); }
    prev.addEventListener('click', function () { go(cur - 1); });
    next.addEventListener('click', function () { go(cur + 1); });
    dots.forEach(function (d) { d.addEventListener('click', function () { go(parseInt(d.getAttribute('data-s'), 10)); }); });
    /* walkthrough stages: set the angle, sine and cosine pair, add the position vector */
    root.wtStep = function (ordinal) { go(ordinal | 0); };
    render(0);
    document.addEventListener('sitemath:ready', function () { render(cur); });
  })();
  