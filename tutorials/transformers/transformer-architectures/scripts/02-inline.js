
  (function () {
    var root = document.getElementById('trainWalk'); if (!root) return;
    var outcomes = [
      "In the top row, the predictor has read only The and the orange target is capital. The bracket in each lower row spans every word that predictor has read.",
      "In every row the gray dashed words come after the target, so the causal mask hides them and no predictor can read its answer.",
      "The orange word in each row is the target. The targets are capital in the top row, of in the middle row, and France in the bottom row.",
      "Four words give three target rows, one for each target token after the first word, all scored in one pass."
    ];
    var rows = Array.prototype.slice.call(root.querySelectorAll('.fig8-row'));
    var dots = Array.prototype.slice.call(root.querySelectorAll('#twDots .step-dot'));
    var prev = document.getElementById('twPrev'), next = document.getElementById('twNext');
    var outcomeEl = document.getElementById('twOutcome');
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
            for(var j = 0; j < ts.length; j++){
              var kk = ts[j].getAttribute('data-k');
              if(kk == null){ var inner = ts[j].querySelector('[data-k]'); if(inner) kk = inner.getAttribute('data-k'); }
              ts[j].classList.toggle('eqt-active', terms.indexOf(kk) >= 0);
            }
          }

    function dimAll(sel, on) {
      var els = root.querySelectorAll(sel);
      for (var i = 0; i < els.length; i++) els[i].classList.toggle('eq-dim', on);
    }
    function render() {
      root.setAttribute('data-step', String(cur));
      // Clear every dim first; each step then dims only its own pattern.
      dimAll('.fig8-row', false);
      dimAll('.fig8-seen', false); dimAll('.fig8-graded', false);
      dimAll('.fig8-masked', false); dimAll('.fig8-arrow', false);
      rows.forEach(function (r) { r.classList.remove('eq-hl'); });
      if (cur === 0) {
        // Row 1 fully lit; rows 2 and 3 dimmed.
        rows[1].classList.add('eq-dim'); rows[2].classList.add('eq-dim');
        rows[0].classList.add('eq-hl');
      } else if (cur === 1) {
        // Masked boxes lit on all rows; seen, graded and arrows dimmed.
        dimAll('.fig8-seen', true); dimAll('.fig8-graded', true);
        dimAll('.fig8-arrow', true);
      } else if (cur === 2) {
        // Graded words lit on all rows; seen, masked and arrows dimmed.
        dimAll('.fig8-seen', true); dimAll('.fig8-masked', true);
        dimAll('.fig8-arrow', true);
      }
      for (var d = 0; d < dots.length; d++) {
        dots[d].classList.toggle('active', d === cur);
        if (d === cur) dots[d].setAttribute('aria-current', 'step'); else dots[d].removeAttribute('aria-current');
      }
      outcomeEl.innerHTML = outcomes[cur]; if (window.siteMath) siteMath.typeset(outcomeEl);
      var hadFocus = document.activeElement === prev || document.activeElement === next;
      prev.disabled = cur === 0;
      next.disabled = cur === 3;
      if (hadFocus && document.activeElement === document.body) {
        var home = cur === 3 ? prev : next; setTimeout(function () { home.focus(); }, 0);
      }
      /* The loss card sits above the walk and stays visible at every step. */
    }
    dots.forEach(function (bt, i) {
      bt.addEventListener('click', function () { cur = i; render(); });
    });
    prev.addEventListener('click', function () { if (cur > 0) { cur--; render(); if (cur === 0) setTimeout(function () { next.focus(); }, 0); } });
    next.addEventListener('click', function () { if (cur < 3) { cur++; render(); if (cur === 3) setTimeout(function () { prev.focus(); }, 0); } });
    root.wtStep = function (ordinal) { cur = Math.max(0, Math.min(3, ordinal | 0)); render(); };
    render();
  })();
  