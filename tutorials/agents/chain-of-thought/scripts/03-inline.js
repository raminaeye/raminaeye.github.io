
    /* Chain stepper (Figure 3): step the chain one sentence at a time. */
    (function () {
      var STEPS = [
        {line: 0, key: 'x', lit: 0, ans: false, out: 'The question goes in. Nothing is written yet.'},
        {line: 1, key: 'c', lit: 1, ans: false, out: 'The first sentence lands. After the gift to her mom, Jane has 10.'},
        {line: 1, key: 'c', lit: 2, ans: false, out: 'The second sentence lands. After the gift to her dad, she has 7.'},
        {line: 2, key: 'y', lit: 3, ans: true, out: 'The last sentence lands, and the answer comes with it. Jane has 7.'}
      ];
      var cur = 0;
      var prev = document.getElementById('cotPrev');
      var next = document.getElementById('cotNext');
      var count = document.getElementById('cotCount');
      var out = document.getElementById('cotOut');
      var sents = [document.getElementById('cotS1'), document.getElementById('cotS2')];
        var arrows = document.querySelectorAll('#cotWalk .wt-arrow');
      var ans = document.getElementById('cotAns');
      var card = document.getElementById('cotWalkEq');
      function termKey(t) {
        var inner = t.querySelector('[data-k]');
        if (inner) return inner.getAttribute('data-k');
        return t.getAttribute('data-k');
      }
      function show(i) {
        cur = Math.max(0, Math.min(STEPS.length - 1, i));
        var st = STEPS[cur];
        sents.forEach(function (s, k) {
          var lit = k === st.lit - 1;
          s.classList.toggle('cot-hide', !lit);
          s.classList.toggle('eq-hl', lit);
        });
        arrows.forEach(function (a, k) {
          a.classList.toggle('cot-hide', !(st.lit > 0 && k === Math.min(st.lit - 1, 2)));
        });
        if (st.ans) {
          ans.innerHTML = 'So <b>the answer is 7.</b>';
          ans.classList.remove('cot-hide');
          ans.classList.add('eq-hl');
        } else {
          ans.innerHTML = '<span class="wt-empty">The answer waits for the chain.</span>';
          ans.classList.add('cot-hide');
          ans.classList.remove('eq-hl');
        }
        var lines = card.querySelectorAll('.eq-line');
        lines.forEach(function (ln) {
          ln.classList.toggle('eq-active', +ln.getAttribute('data-eqline') === st.line);
        });
        var whys = card.querySelectorAll('.eq-why, .eq-why-part');
        whys.forEach(function (w) {
          w.classList.toggle('eq-active', +w.getAttribute('data-eqline') === st.line);
        });
        var terms = card.querySelectorAll('.eqt');
        terms.forEach(function (t) {
          var active = termKey(t) === st.key && t.closest('.eq-line').classList.contains('eq-active');
          t.classList.toggle('eqt-active', active);
        });
        out.textContent = st.out;
        count.textContent = 'Step ' + (cur + 1) + ' of ' + STEPS.length;
        prev.disabled = cur === 0;
        next.disabled = cur === STEPS.length - 1;
      }
      prev.addEventListener('click', function () { show(cur - 1); });
      next.addEventListener('click', function () { show(cur + 1); });
      show(0);
      /* KaTeX renders the .eqt spans after this script runs; re-apply the
         term highlight once the math is in the page. */
      document.addEventListener('sitemath:ready', function () { show(cur); });
    })();
    