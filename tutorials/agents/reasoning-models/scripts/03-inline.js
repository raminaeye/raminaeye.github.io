
    /* Reasoning Models stepper (Figure 2): step through training rounds. */
    (function () {
      var STEPS = [
        {share: '20%', out: 'Early in training: a fast guess skips a step and lands on the wrong value x = 1.', on: 0},
        {share: '35%', out: 'Self-checking begins: plugging x = 1 back in reveals 2.33 \u2260 2.', on: 1},
        {share: '45%', out: 'The aha pause appears: the model stops mid-trace, catches its error, and isolates \u221a(5 + x).', on: 2},
        {share: '65%', out: 'Reevaluation becomes a habit: the model solves x = \u22124 and verifies it hits 2.', on: 3},
        {share: '85%', out: 'Verified boxed output: longer reasoning and self-checks raise the group\u2019s pass rate.', on: 4}
      ];
      var cur = 0;
      var prev = document.getElementById('rmPrev');
      var next = document.getElementById('rmNext');
      var count = document.getElementById('rmCount');
      var out = document.getElementById('rmOut');
      var fill = document.getElementById('rmShareFill');
      var stages = [0, 1, 2, 3, 4].map(function (n) { return document.getElementById('rmStage' + n); });
      var lines = [0, 1, 2, 3, 4].map(function (n) { return document.getElementById('rmLine' + n); });
      function show(i) {
        cur = Math.max(0, Math.min(STEPS.length - 1, i));
        var s = STEPS[cur];
        stages.forEach(function (el, k) {
          el.classList.toggle('rm-cur', k === cur);
          el.classList.toggle('eq-dim', k !== cur);
        });
        lines.forEach(function (el, k) {
          el.classList.toggle('rm-cur', k === s.on);
          el.classList.toggle('rm-future', k !== cur);
          el.classList.remove('eq-dim');
        });
        fill.style.width = s.share;
        out.textContent = s.out;
        count.textContent = 'Step ' + (cur + 1) + ' of ' + STEPS.length;
        prev.disabled = cur === 0;
        next.disabled = cur === STEPS.length - 1;
        if (prev.disabled && document.activeElement === prev) next.focus();
        else if (next.disabled && document.activeElement === next) prev.focus();
      }
      prev.addEventListener('click', function () { show(cur - 1); });
      next.addEventListener('click', function () { show(cur + 1); });
      show(0);
      document.getElementById('rmWalk').wtStep = function (n) { if (typeof n === 'number') show(n); };
    })();
    
    /* Group advantage plot: mean=k/8, correct advantage 1-mean, wrong -mean. */
    (function(){var s=document.getElementById('rmCorrect');if(!s)return;var v=document.getElementById('rmCorrectVal'),o=document.getElementById('rmPlotOut'),bg=document.getElementById('rmBarGood'),bb=document.getElementById('rmBarBad'),gv=document.getElementById('rmGoodVal'),bv=document.getElementById('rmBadVal');
    function render(){var k=+s.value,mean=k/8,good=1-mean,bad=-mean,scale=58;v.textContent=k;bg.setAttribute('y',85-good*scale);bg.setAttribute('height',Math.max(1,good*scale));bb.setAttribute('y',85);bb.setAttribute('height',Math.max(1,mean*scale));gv.setAttribute('y',Math.max(16,85-good*scale-8));gv.textContent='+'+good.toFixed(2);bv.setAttribute('y',Math.min(154,85+mean*scale+16));bv.textContent=bad.toFixed(2);o.textContent=k+' of 8 correct gives group mean '+mean.toFixed(2)+'. A correct answer is pushed up by '+good.toFixed(2)+', a wrong one down by '+mean.toFixed(2)+'.';s.setAttribute('aria-valuetext',k+' of 8 correct, mean '+mean.toFixed(2));}
    s.addEventListener('input',render);render();})();
