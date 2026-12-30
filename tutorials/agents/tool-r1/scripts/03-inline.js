
    /* Tool-R1 stepper (Figure 2): step through one task. Future lines stay hidden. */
    (function () {
      var STEPS = [
        {out: 'The question needs two facts from outside the model, the tallest dam and then the country it stands in.', last: 0},
        {out: 'The model thinks first, because it must find the dam before asking where it stands.', last: 1},
        {out: 'The model writes code that searches, and stores the result in the variable links.', last: 2},
        {out: 'The search returns a list of pages. The variable links now holds them.', last: 3},
        {out: 'The model reads the first result from the variable and opens it, asking where the dam stands.', last: 5},
        {out: 'The stored page names the dam and its country, so the model submits the answer from the variable.', last: 7}
      ];
      var cur = 0;
      var prev = document.getElementById('trPrev');
      var next = document.getElementById('trNext');
      var count = document.getElementById('trCount');
      var out = document.getElementById('trOut');
      var lines = [0, 1, 2, 3, 4, 5, 6, 7].map(function (n) { return document.getElementById('trLine' + n); });
      function show(i) {
        cur = Math.max(0, Math.min(STEPS.length - 1, i));
        var s = STEPS[cur];
        lines.forEach(function (el, k) {
          el.classList.toggle('tr-cur', k === s.last);
          el.classList.toggle('tr-future', k > s.last);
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
      document.getElementById('trWalk').wtStep = function (n) {
        if (typeof n !== 'number') return;
        n = Math.max(0, Math.min(WT.length - 1, n));
        show(WT[n]);
      };
    })();
    