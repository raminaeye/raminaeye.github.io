
    (function() {
      var outcomes = [
        "The backbone's frozen features come in.",
        "The 768 numbers squeeze into 64.",
        "ReLU sets negative values to 0 inside the 64-number bottleneck.",
        "The 64 numbers lift back to 768.",
        "The up-projected update is added to the frozen input."
      ];
      var tally = [
        'The adapters, layer norms, and head are the trainable parts',
        'This stage uses the trainable down projection',
        'ReLU adds no parameters',
        'This stage uses the trainable up projection',
        'Both projections trainable; the layer norms and the head train too'
      ];
      var cur = 0;
      var stages = document.querySelectorAll('#stepFlow .sf-stage');
      var dots = document.querySelectorAll('#stepDots .step-dot');
      var outcomeEl = document.getElementById('stepOutcome');
      var tallyEl = document.getElementById('stepTally');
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
      /* Step map: x -> frozen features, W_down -> down-project, sigma -> ReLU,
         W_up -> up-project, add-back -> y = x + h (both lines). */
      var EQMAP = [
        { lines: [0], terms: ['x'] },
        { lines: [0], terms: ['Wdown'] },
        { lines: [0], terms: ['sigma'] },
        { lines: [0], terms: ['Wup'] },
        { lines: [0, 1], terms: ['x', 'h', 'y'] }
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
        document.getElementById('stepPrev').disabled = (cur === 0);
        document.getElementById('stepNext').disabled = (cur === outcomes.length - 1);
        syncEq('stepDemoEq', m.lines, m.terms);
      }
      document.getElementById('stepPrev').addEventListener('click', function() {
        if (cur > 0) { cur--; render(); }
      });
      document.getElementById('stepNext').addEventListener('click', function() {
        if (cur < outcomes.length - 1) { cur++; render(); }
      });
      for (var k = 0; k < dots.length; k++) {
        (function(idx) {
          dots[idx].addEventListener('click', function() { cur = idx; render(); });
        })(k);
      }
      /* walkthrough stages: the five adapter stages in narration order */
      document.getElementById('stepDemo').wtStep = function (ordinal) {
        cur = Math.max(0, Math.min(outcomes.length - 1, ordinal | 0)); render();
      };
      render();
      document.addEventListener('sitemath:ready', function(){ render(); });
    })();
    