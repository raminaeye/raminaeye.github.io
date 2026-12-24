
  (function () {
    var root = document.getElementById('maskWalk'); if (!root) return;
    var svg = document.getElementById('maskSvg');
    var out = document.getElementById('maskOutcome');
    var prev = document.getElementById('maskPrev');
    var next = document.getElementById('maskNext');
    var dots = Array.prototype.slice.call(root.querySelectorAll('.wt-stepdot'));
    var titles = ["Build the causal mask M", "Add M to the scores S", "Softmax to weights A"];
    var outcomes = ["Negative infinity above the diagonal, zero on and below it.", "Blocked scores drop to negative infinity; open scores are untouched.", "Blocked keys get exactly zero weight, and the open keys share all of it."];
    var EQMAP = [{ lines: [0], terms: ["M"] }, { lines: [0], terms: ["S", "M"] }, { lines: [0], terms: ["A"] }];
    var DKEYS = [["build"], ["add"], ["softmax"]];
    var cur = 0;
        /* Shared walkthrough equation-card sync (verbatim, all pages). */
                function syncEq(cardId, lines, terms){
              var card = document.getElementById(cardId);
              if(!card) return;
              lines = lines || []; terms = terms || [];
              var stepped = lines.length > 0;
              card.classList.toggle('eq-stepped', stepped);
              var ls = card.querySelectorAll('.eq-line');
              for(var i = 0; i < ls.length; i++)
                ls[i].classList.toggle('eq-active', !stepped || lines.indexOf(i) >= 0);
              var ws = card.querySelectorAll('.eq-why, .eq-why-part');
              for(var i = 0; i < ws.length; i++){
                var ln = parseInt(ws[i].getAttribute('data-eqline'), 10);
                ws[i].classList.toggle('eq-active', stepped && lines.indexOf(ln) >= 0);
              }
              var items = card.querySelectorAll('.eq-item');
              for(var i = 0; i < items.length; i++){
                var show = !stepped;
                if(stepped){
                  var dt = items[i].getAttribute('data-terms');
                  var dl = items[i].getAttribute('data-lines');
                  if(dt){
                    var itemTerms = dt.split(',');
                    show = terms.some(function(t){ return itemTerms.indexOf(t) >= 0; });
                  } else if(dl){
                    var itemLines = dl.split(',').map(function(x){ return parseInt(x, 10); });
                    show = lines.some(function(l){ return itemLines.indexOf(l) >= 0; });
                  } else { show = true; }
                }
                items[i].classList.toggle('eq-active', show);
              }
              var ts = card.querySelectorAll('.eqt');
              for(var j = 0; j < ts.length; j++)
              {
                /* KaTeX puts htmlData on an inner span, so read the key there */
                var kEl = ts[j].hasAttribute('data-k') ? ts[j] : ts[j].querySelector('[data-k]');
                ts[j].classList.toggle('eqt-active',
                  !!kEl && terms.indexOf(kEl.getAttribute('data-k')) >= 0);
              }
            }

    function render(k) {
      out.innerHTML = '<span class="wt-mk">' + (k + 1) + '</span> ' + titles[k] + ': ' + outcomes[k];
      if (window.siteMath) siteMath.typeset(out);
      dots.forEach(function (d, i) { d.classList.toggle('active', i === k); if (i === k) { d.setAttribute('aria-current', 'step'); } else { d.removeAttribute('aria-current'); } });
      prev.disabled = (k === 0);
      next.disabled = (k === dots.length - 1);
      var keyed = svg.querySelectorAll('[data-eqk]');
      for (var q = 0; q < keyed.length; q++) {
        keyed[q].classList.toggle('eq-dim', DKEYS[k].indexOf(keyed[q].getAttribute('data-eqk')) < 0);
      }
      syncEq('maskWalkEq', EQMAP[k].lines, EQMAP[k].terms);
    }
    function go(k) { cur = Math.max(0, Math.min(dots.length - 1, k)); render(cur); }
    prev.addEventListener('click', function () { go(cur - 1); });
    next.addEventListener('click', function () { go(cur + 1); });
    dots.forEach(function (d) { d.addEventListener('click', function () { go(parseInt(d.getAttribute('data-s'), 10)); }); });
    root.wtStep = function (ordinal) { go(ordinal | 0); };
    render(0);
    /* KaTeX renders the eq-card terms after this script runs, so the term
       spans do not exist on first paint and the load path highlights
       nothing. Re-apply the step once the math is ready. */
    document.addEventListener('sitemath:ready', function () { render(cur); });
  })();
  