
    /* Chain stepper (Figure 2): step the chain one sentence at a time. */
    (function () {
      var STEPS = [
        {line: 0, key: 'x', lit: 0, ans: false, out: 'The question goes in. Nothing is written yet.'},
        {line: 0, key: 'c', lit: 1, ans: false, out: 'The first sentence lands.'},
        {line: 0, key: 'c', lit: 2, ans: false, out: 'The second sentence lands.'},
        {line: 0, key: 'y', lit: 3, ans: true, out: 'The answer comes last.'}
      ];
      var cur = 0;
      var prev = document.getElementById('cotPrev');
      var next = document.getElementById('cotNext');
      var count = document.getElementById('cotCount');
      var out = document.getElementById('cotOut');
      var sents = [document.getElementById('cotS1'), document.getElementById('cotS2')];
        var arrows = document.querySelectorAll('#cotWalk .wt-arrow');
      var ans = document.getElementById('cotAns');
      function show(i) {
        cur = Math.max(0, Math.min(STEPS.length - 1, i));
        var st = STEPS[cur];
        sents.forEach(function (s, k) {
          s.classList.toggle('cot-hide', k >= st.lit);
          s.classList.toggle('eq-hl', k === st.lit - 1);
        });
        arrows.forEach(function (a, k) {
          a.classList.toggle('cot-hide', k >= st.lit);
        });
        if (st.ans) {
          ans.innerHTML = 'So <b>the answer is 5 rolls.</b>';
          ans.classList.remove('cot-hide');
          ans.classList.add('eq-hl');
        } else {
          ans.innerHTML = '<span class="wt-empty">The answer waits for the chain.</span>';
          ans.classList.add('cot-hide');
          ans.classList.remove('eq-hl');
        }
        out.textContent = st.out;
        count.textContent = 'Step ' + (cur + 1) + ' of ' + STEPS.length;
        prev.disabled = cur === 0;
        next.disabled = cur === STEPS.length - 1;
        if (prev.disabled && document.activeElement === prev) next.focus();
        else if (next.disabled && document.activeElement === next) prev.focus();
      }
      prev.addEventListener('click', function () { show(cur - 1); });
      next.addEventListener('click', function () { show(cur + 1); });
      show(0);
      document.getElementById('cotWalk').wtStep = function (n) { if (typeof n === 'number') show(n); };
    })();
    