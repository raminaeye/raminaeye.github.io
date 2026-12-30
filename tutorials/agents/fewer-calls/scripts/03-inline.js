
    /* Fewer-calls stepper (Figure 3): step through the baseline Verdi trajectory.
       The reward bar follows the PPO cosine form with c = 4, the paper's search
       maximum turns (section 4.1): r = cos(m*pi / (2m + 4)). Future lines stay hidden. */
    (function () {
      function rTool(m) { return Math.cos(m * Math.PI / (2 * m + 4)); }
      var STEPS = [
        {out: 'The question needs two facts, whether Verdi and whether Thomas are opera composers.', last: 0, m: 0},
        {out: 'The model thinks first and decides to check both names against a search engine.', last: 1, m: 0},
        {out: 'The first search asks about Giuseppe Verdi. One call is spent, and the bar dips.', last: 3, m: 1},
        {out: 'The second search asks about Ambroise Thomas. Two calls are spent, and the bar dips again.', last: 5, m: 2},
        {out: 'The third search asks the whole question once more. Three calls are spent, and the bar is at its lowest.', last: 7, m: 3},
        {out: 'The same answer the trained model gives with no calls at all cost this trajectory three searches.', last: 8, m: 3}
      ];
      var cur = 0;
      var prev = document.getElementById('fcPrev');
      var next = document.getElementById('fcNext');
      var count = document.getElementById('fcCount');
      var out = document.getElementById('fcOut');
      var bar = document.getElementById('fcBarFill');
      var lines = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (n) { return document.getElementById('fcLine' + n); });
      function show(i) {
        cur = Math.max(0, Math.min(STEPS.length - 1, i));
        var s = STEPS[cur];
        lines.forEach(function (el, k) {
          el.classList.toggle('fc-cur', k === s.last);
          el.classList.toggle('fc-future', k > s.last);
        });
        bar.style.width = (rTool(s.m) * 100).toFixed(1) + '%';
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
      var WT = [0, 1, 2, 3, 4, 4, 4, 5];
      document.getElementById('fcWalk').wtStep = function (n) {
        if (typeof n !== 'number') return;
        n = Math.max(0, Math.min(WT.length - 1, n));
        show(WT[n]);
      };
    })();
    