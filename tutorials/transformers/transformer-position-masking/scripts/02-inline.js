
  (function () {
    var root = document.getElementById('peWalk'); if (!root) return;
    var svg = document.getElementById('peSvg');
    var out = document.getElementById('peOutcome');
    var prev = document.getElementById('pePrev');
    var next = document.getElementById('peNext');
    var dots = Array.prototype.slice.call(root.querySelectorAll('.wt-stepdot'));
    var titles = ["Set the angle", "Take the sine and cosine pair", "Add the position vector"];
    var outcomes = ["The sine is not read yet.", "The pair is one point on a circle.", "The first layer receives one vector per token holding both what the token is and where it sits."];
    var EQMAP = [{ lines: [0], terms: ["angle"] }, { lines: [0, 1], terms: ["sine", "cos"] }, { lines: [2, 3], terms: ["embed", "add"] }];
    var DKEYS = [["angle"], ["pair"], ["sum"]];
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
      dots.forEach(function (d, i) { d.classList.toggle('active', i === k); });
      prev.disabled = (k === 0);
      next.disabled = (k === dots.length - 1);
      var keyed = svg.querySelectorAll('[data-eqk]');
      for (var q = 0; q < keyed.length; q++) {
        keyed[q].classList.toggle('eq-dim', DKEYS[k].indexOf(keyed[q].getAttribute('data-eqk')) < 0);
      }
      syncEq('peWalkEq', EQMAP[k].lines, EQMAP[k].terms);
    }
    function go(k) { cur = Math.max(0, Math.min(dots.length - 1, k)); render(cur); }
    prev.addEventListener('click', function () { go(cur - 1); });
    next.addEventListener('click', function () { go(cur + 1); });
    dots.forEach(function (d) { d.addEventListener('click', function () { go(parseInt(d.getAttribute('data-s'), 10)); }); });
    /* walkthrough stages: set the angle, sine and cosine pair, add the position vector */
    root.wtStep = function (ordinal) { go(ordinal | 0); };
    render(0);
    /* KaTeX renders the eq-card terms after this script runs, so the term
       spans do not exist on first paint and the load path highlights
       nothing. Re-apply the step once the math is ready. */
    document.addEventListener('sitemath:ready', function () { render(cur); });
  })();
  