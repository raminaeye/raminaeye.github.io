
    /* ToRL stepper (Figure 3): step through one rollout. Future lines stay hidden. */
    (function () {
      var STEPS = [
        {out: 'The rollout starts from this question, with no code run yet.', last: 0},
        {out: 'Reasoning alone gives one answer, with nothing yet to check it against.', last: 1},
        {out: 'The model writes code to solve for the intersections, and the sandbox runs it.', last: 3},
        {out: 'The two answers disagree. The model treats the disagreement as a signal to recheck.', last: 4},
        {out: 'The second code run adds the values one at a time and prints 7, 9 and 16. It still says 16.', last: 6},
        {out: 'The checked answer stands, and the rollout ends in text.', last: 7}
      ];
      var cur = 0;
      var prev = document.getElementById('tlPrev');
      var next = document.getElementById('tlNext');
      var count = document.getElementById('tlCount');
      var out = document.getElementById('tlOut');
      var lines = [0, 1, 2, 3, 4, 5, 6, 7].map(function (n) { return document.getElementById('tlLine' + n); });
      function show(i) {
        cur = Math.max(0, Math.min(STEPS.length - 1, i));
        var s = STEPS[cur];
        lines.forEach(function (el, k) {
          el.classList.toggle('tl-cur', k === s.last);
          el.classList.toggle('tl-future', k > s.last);
        });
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
      var WT = [0, 1, 2, 3, 3, 3, 4, 5];
      document.getElementById('tlWalk').wtStep = function (n) {
        if (typeof n !== 'number') return;
        n = Math.max(0, Math.min(WT.length - 1, n));
        show(WT[n]);
      };
    })();
    