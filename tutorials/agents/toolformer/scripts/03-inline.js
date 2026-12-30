
    /* Toolformer stepper (Figure 3): step one passage through propose, execute, compare, keep or drop. */
    (function () {
      var STEPS = [
        {out: 'The passage goes in plain. Nothing has been proposed yet.'},
        {out: 'The model proposes a call where the length belongs. No answer yet.'},
        {out: 'The tool runs. The answer, 6,853 km, joins the call.'},
        {out: 'The two losses are compared. With the answer, the next words are easier to predict, so its bar is shorter.'},
        {out: 'The drop reaches the threshold. The call is kept and written into the training text.'}
      ];
      var CALL_OPEN = '<span class="tf-call">&lt;API&gt; QA(How long is the Nile?) &lt;/API&gt;</span>';
      var CALL_FULL = '<span class="tf-call">&lt;API&gt; QA(How long is the Nile?) &rarr; 6,853 km &lt;/API&gt;</span>';
      var cur = 0;
      var prev = document.getElementById('tfPrev');
      var next = document.getElementById('tfNext');
      var count = document.getElementById('tfCount');
      var out = document.getElementById('tfOut');
      var slot = document.getElementById('tfCallSlot');
      var bars = document.getElementById('tfWalkBars');
      var verdict = document.getElementById('tfWalkVerdict');
      var stages = [0, 1, 2, 3, 4].map(function (n) { return document.getElementById('tfStage' + n); });
      function show(i) {
        cur = Math.max(0, Math.min(STEPS.length - 1, i));
        stages.forEach(function (s, k) {
          s.classList.toggle('tf-cur', k === cur);
          s.classList.toggle('eq-dim', k !== cur);
        });
        slot.innerHTML = cur === 0 ? '' : (cur === 1 ? CALL_OPEN : CALL_FULL);
        bars.classList.toggle('tf-hide', cur < 3);
        bars.classList.toggle('eq-hl', cur >= 3);
        if (cur < 4) {
          verdict.innerHTML = 'Step through propose, execute, compare, then keep or drop.';
        } else {
          verdict.innerHTML = '<b>Kept.</b> The call stays in the training text.';
        }
        verdict.classList.toggle('eq-dim', cur < 4);
        verdict.classList.toggle('eq-hl', cur === 4);
        out.textContent = STEPS[cur].out;
        count.textContent = 'Step ' + (cur + 1) + ' of ' + STEPS.length;
        prev.disabled = cur === 0;
        next.disabled = cur === STEPS.length - 1;
        if (prev.disabled && document.activeElement === prev) next.focus();
        else if (next.disabled && document.activeElement === next) prev.focus();
      }
      prev.addEventListener('click', function () { show(cur - 1); });
      next.addEventListener('click', function () { show(cur + 1); });
      show(0);
      document.getElementById('tfWalk').wtStep = function (n) { if (typeof n === 'number') show(n); };
      document.addEventListener('sitemath:ready', function () { show(cur); });
    })();
    