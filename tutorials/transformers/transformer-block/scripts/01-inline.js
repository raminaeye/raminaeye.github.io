
  (function () {
    var root = document.getElementById('blockWalk'); if (!root) return;
    var outcomes = [
      "The token now carries what attention found in the other tokens.",
      "The token now carries what the FFN computed from it alone.",
      "After the last block, the stack final LayerNorm puts the output back at a standard scale."
    ];
    var groups = [document.getElementById('fig1Attn'),
      document.getElementById('fig1Ffn'),
      document.getElementById('fig1FinalLn')];
    var dots = Array.prototype.slice.call(root.querySelectorAll('#bwDots .step-dot'));
    var prev = document.getElementById('bwPrev'), next = document.getElementById('bwNext');
    var outcomeEl = document.getElementById('bwOutcome');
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

    function render() {
      for (var i = 0; i < groups.length; i++) {
        groups[i].classList.toggle('eq-dim', i !== cur);
        groups[i].classList.toggle('eq-hl', i === cur);
      }
      for (var d = 0; d < dots.length; d++) {
        dots[d].classList.toggle('active', d === cur);
        if (d === cur) dots[d].setAttribute('aria-current', 'step'); else dots[d].removeAttribute('aria-current');
      }
      outcomeEl.textContent = 'Step ' + (cur + 1) + ' of ' + groups.length + ': ' + outcomes[cur].charAt(0).toLowerCase() + outcomes[cur].slice(1);
      prev.disabled = cur === 0;
      next.disabled = cur === groups.length - 1;
      syncEq('tbPreLnEq', [cur], []);
    }
    dots.forEach(function (bt, i) {
      bt.addEventListener('click', function () { cur = i; render(); });
    });
    prev.addEventListener('click', function () { if (cur > 0) { cur--; render(); } });
    next.addEventListener('click', function () { if (cur < groups.length - 1) { cur++; render(); } });
    /* Walkthrough try units: ordinal 0 is the attention step, 1 the FFN step
       the narration returns to with Prev, 2 the stack final LayerNorm after the last block. */
    root.wtStep = function (ordinal) {
      cur = Math.max(0, Math.min(groups.length - 1, ordinal | 0)); render();
    };
    render();
  })();
  