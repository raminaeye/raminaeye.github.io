
    /* Search-RL stepper (Figure 3): step through one multi-hop question. Future lines stay hidden. */
    (function () {
      var STEPS = [
        {out: 'The question needs two facts from outside the model, a director and then a birth year.', last: 0},
        {out: 'The model thinks first, because it needs the director before it can ask about a birth year.', last: 1},
        {out: 'The model writes a search query between search tags. The system runs it.', last: 2},
        {out: 'The passage comes back between information tags. The model reads it and thinks again about the birth year it still needs.', last: 4},
        {out: 'The model searches again with what the first passage taught it.', last: 5},
        {out: 'The second passage gives the birth year, and the model writes it as the answer.', last: 7}
      ];
      var cur = 0;
      var prev = document.getElementById('srPrev');
      var next = document.getElementById('srNext');
      var count = document.getElementById('srCount');
      var out = document.getElementById('srOut');
      var lines = [0, 1, 2, 3, 4, 5, 6, 7].map(function (n) { return document.getElementById('srLine' + n); });
      function show(i) {
        cur = Math.max(0, Math.min(STEPS.length - 1, i));
        var s = STEPS[cur];
        lines.forEach(function (el, k) {
          el.classList.toggle('sr-cur', k === s.last);
          el.classList.toggle('sr-future', k > s.last);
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
      var WT = [0, 2, 3, 3, 4, 5, 5, 5];
      document.getElementById('srWalk').wtStep = function (n) {
        if (typeof n !== 'number') return;
        n = Math.max(0, Math.min(WT.length - 1, n));
        show(WT[n]);
      };
    })();
    