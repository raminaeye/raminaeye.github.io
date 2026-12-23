
    (function() {
      var outcomes = [
        "The frozen weight W carries the input, unchanged.",
        "A projects the input down to rank r.",
        "B projects it back up to the output size.",
        "The side path is scaled, then added to the frozen path.",
        "Before serving, the update is folded into W once and the plain layer serves. The folding listing is in section 4."
      ];
      var tally = [
        'A, B, and the task head are the trainable parts',
        'This stage uses trainable A',
        'This stage uses trainable B',
        'The scaled side path joins the frozen path',
        'One plain layer serves; nothing extra to train'
      ];
      var cur = 0;
      var stages = document.querySelectorAll('#loraFlow .sf-stage');
      var dots = document.querySelectorAll('#loraDots .step-dot');
      var outcomeEl = document.getElementById('loraOutcome');
      var tallyEl = document.getElementById('loraTally');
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
      
      var EQMAP = [
        { lines: [0], terms: ['W'] },
        { lines: [0], terms: ['BA'] },
        { lines: [0], terms: ['BA'] },
        { lines: [0], terms: ['BA'] },
        { lines: [0], terms: ['W', 'BA'] }
      ];
      function render() {
        var i;
        var m = EQMAP[cur];
        for (i = 0; i < stages.length; i++) {
          var isStep = parseInt(stages[i].getAttribute('data-step'), 10) === cur + 1;
          stages[i].classList.toggle('active', isStep);
          var k = stages[i].getAttribute('data-eqk') || '';
          stages[i].classList.toggle('eq-dim',
            m.terms.length > 0 && m.terms.indexOf(k) < 0 && !isStep);
        }
        for (i = 0; i < dots.length; i++) {
          dots[i].classList.toggle('active', i === cur);
          if (i === cur) { dots[i].setAttribute('aria-current', 'step'); } else { dots[i].removeAttribute('aria-current'); }
        }
        outcomeEl.textContent = 'Step ' + (cur + 1) + ' of ' + outcomes.length + '. ' + outcomes[cur] + ' ' + tally[cur] + '.';
        tallyEl.innerHTML = tally[cur];
        document.getElementById('loraPrev').disabled = (cur === 0);
        document.getElementById('loraNext').disabled = (cur === outcomes.length - 1);
        syncEq('loraEqStatic', m.lines, m.terms);
      }
      document.getElementById('loraPrev').addEventListener('click', function() {
        if (cur > 0) { cur--; render(); }
      });
      document.getElementById('loraNext').addEventListener('click', function() {
        if (cur < outcomes.length - 1) { cur++; render(); }
      });
      for (var k = 0; k < dots.length; k++) {
        (function(idx) {
          dots[idx].addEventListener('click', function() { cur = idx; render(); });
        })(k);
      }
      /* walkthrough stages: the five LoRA stages in narration order */
      document.getElementById('loraWalk').wtStep = function (ordinal) {
        cur = Math.max(0, Math.min(outcomes.length - 1, ordinal | 0)); render();
      };
      render();
      document.addEventListener('sitemath:ready', function(){ render(); });
    })();
    