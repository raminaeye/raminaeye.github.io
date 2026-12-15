
    /* Reasoning Models stepper (Figure 2): step through training rounds. */
    (function () {
      var STEPS = [
        {share: '20%', out: 'Step through the rounds and watch the trace change.', on: 0},
        {share: '35%', out: 'The trace grows a little longer. The model checks its step, and more of the group answers correctly.', on: 1},
        {share: '45%', out: 'The pause appears. The model stops mid-trace, flags its own step, and rechecks that step.', on: 2},
        {share: '65%', out: 'The recheck becomes a habit. The model reevaluates step by step after every pause.', on: 3},
        {share: '85%', out: 'Long thinking is now the norm. The trace pauses, rechecks, and more of the group answers right.', on: 4}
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
      }
      prev.addEventListener('click', function () { show(cur - 1); });
      next.addEventListener('click', function () { show(cur + 1); });
      show(0);
      document.getElementById('rmWalk').wtStep = function (n) { if (typeof n === 'number') show(n); };
    })();
    