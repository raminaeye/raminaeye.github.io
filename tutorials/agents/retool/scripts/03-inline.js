
    /* ReTool stepper (Figure 4): step through the self-correction trace. */
    (function () {
      var STEPS = [
        {out: 'The model writes code that calls a helper it never defined. The code cannot run as written.', on: 0},
        {out: 'The interpreter sends the error back: the name is not defined. The model now knows what broke.', on: 1},
        {out: 'The model reads the error and reflects: the helper needs defining in the same scope, among the names visible where the code runs.', on: 2},
        {out: 'The rewritten code defines the helper first. It runs, and the answer follows.', on: 3}
      ];
      var cur = 0;
      var prev = document.getElementById('rtPrev');
      var next = document.getElementById('rtNext');
      var count = document.getElementById('rtCount');
      var out = document.getElementById('rtOut');
      var lines = [0, 1, 2, 3].map(function (n) { return document.getElementById('rtLine' + n); });
      function show(i) {
        cur = Math.max(0, Math.min(STEPS.length - 1, i));
        var s = STEPS[cur];
        lines.forEach(function (el, k) {
          el.classList.toggle('rt-cur', k === s.on);
          el.classList.toggle('rt-future', k !== cur);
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
      document.getElementById('rtWalk').wtStep = function (n) { if (typeof n === 'number') show(n); };
    })();
    