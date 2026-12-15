
   (function () {
     var demo = document.getElementById('pipeDemo');
     if (!demo) return;
     var cards = Array.prototype.slice.call(demo.querySelectorAll('.pipe-card'));
     var stepEl = document.getElementById('pipeStep');
     var prevBtn = document.getElementById('pipePrev');
     var nextBtn = document.getElementById('pipeNext');
     var resetBtn = document.getElementById('pipeReset');
     var step = 0;
     var NAMES = ['Logit', 'Squash', 'Probability', 'Target', 'Loss'];
     var NOTES = [
       'The reward model scores the first answer above the second, a raw score with no limits.',
       'The sigmoid squeezes the gap into the 0 to 1 range, giving a probability near 1.',
       'That probability reads as the chance that people preferred the first answer.',
       'With label 1, people did prefer it, and the gap from the probability to 1 is the mistake.',
       'Minus the log of the probability is a small loss. Label 0 would charge one minus the probability, a much larger loss.'
     ];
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
           var ws = card.querySelectorAll('.eq-why');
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
             var kEl = ts[j].hasAttribute('data-k') ? ts[j] : ts[j].querySelector('[data-k]');
             ts[j].classList.toggle('eqt-active',
               !!kEl && terms.indexOf(kEl.getAttribute('data-k')) >= 0);
           }
         }
     /* Step map: the overview (step 0) shows all three lines; stages 1 to 3
         (logit, squash, probability) show the sigmoid line, stage 4
         (compare to target) shows -log p, the line for target yes, and stage 5
         (loss) shows both loss lines, label 1 and label 0. */
      var EQMAP = [
        { lines: [], terms: [] },
        { lines: [0], terms: ['z'] },
        { lines: [0], terms: ['z', 'pi'] },
        { lines: [0], terms: ['pi'] },
        { lines: [1], terms: ['pi'] },
        { lines: [1, 2], terms: ['l'] }
      ];
     function render() {
       var m = EQMAP[step];
       /* the current stage is highlighted; stages already passed dim but
          keep their values; stages not reached yet (and every stage at
          rest) stay at full strength, still empty */
       cards.forEach(function (c, i) {
         var isStep = (i === step - 1);
         c.classList.toggle('active', isStep);
         c.classList.toggle('done', !isStep);
       });
       demo.classList.toggle('at-rest', step === 0);
       stepEl.textContent = step === 0
         ? "The reward pair's gap squashes to a probability near 1, short of the target 1, so it pays a small loss, the red bar."
         : ('Step ' + step + ' of 5, ' + NAMES[step - 1] + '. ' + NOTES[step - 1]);
       prevBtn.disabled = (step === 0);
     nextBtn.disabled = (step === 5);
       syncEq('pipeDemoEq', m.lines, m.terms);
     }
     prevBtn.addEventListener('click', function () { if (step > 0) step--; render(); });
     nextBtn.addEventListener('click', function () { if (step < 5) { step++; render(); } });
     resetBtn.addEventListener('click', function () { step = 0; render(); });
     render();
   })();
   