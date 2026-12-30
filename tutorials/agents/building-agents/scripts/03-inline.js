
    /* Pattern assembly stepper (Figure 7): future steps stay hidden until
       reached, so the pattern is named only at the last step. */
    (function () {
      var WORDS = ['one', 'two', 'three', 'four'];
      var STEPS = [
        {out: 'A document task. Before naming a pattern, ask whether its steps are known ahead of time.'},
        {out: 'The first call writes the outline. One call, one easy job, and nothing else is asked of it.'},
        {out: 'The gate checks the outline against the criteria before anything is drafted. A check that fails stops the chain here, while the fix is still cheap.'},
        {out: 'The second call writes the document from the checked outline. The steps and their order were fixed before the first call, so the pattern is prompt chaining.'}
      ];
      var cur = 0;
      var prev = document.getElementById('baPrev');
      var next = document.getElementById('baNext');
      var count = document.getElementById('baCount');
      var out = document.getElementById('baOut');
      var walkSvg = document.getElementById('baWalkSvg');
      var ARIA = ['Step one of four. A document task is shown, and no pattern step is revealed yet.', 'Step two of four. The first call writes the outline.', 'Step three of four. The gate checks the outline before anything is drafted.', 'Step four of four. The second call writes the document from the checked outline. The pattern is prompt chaining.'];
      var groups = [0, 1, 2, 3].map(function (i) { return document.getElementById('baW' + i); });
      var hls = [0, 1, 2, 3].map(function (i) { return document.getElementById('baHl' + i); });
      function show(i) {
        cur = Math.max(0, Math.min(STEPS.length - 1, i));
        groups.forEach(function (g, j) {
          g.classList.toggle('ba-dim', j < cur);
          g.classList.toggle('ba-future', j > cur);
        });
        document.getElementById('baArrows').style.visibility = cur >= 1 ? '' : 'hidden';
        document.getElementById('baWalkNote').style.visibility = cur === STEPS.length - 1 ? '' : 'hidden';
        hls.forEach(function (h, j) {
          h.style.display = j === cur ? '' : 'none';
        });
        out.textContent = STEPS[cur].out;
        walkSvg.setAttribute('aria-label', ARIA[cur]);
        count.textContent = 'Step ' + WORDS[cur] + ' of four';
        prev.disabled = cur === 0;
        next.disabled = cur === STEPS.length - 1;
        if (prev.disabled && document.activeElement === prev) next.focus();
        else if (next.disabled && document.activeElement === next) prev.focus();
      }
      prev.addEventListener('click', function () { show(cur - 1); });
      next.addEventListener('click', function () { show(cur + 1); });
      show(0);
      var WT = [0, 1, 2, 3, 3, 3, 3, 3];
      document.getElementById('baWalk').wtStep = function (n) {
        if (typeof n !== 'number') return;
        n = Math.max(0, Math.min(WT.length - 1, n));
        show(WT[n]);
      };
    })();
    