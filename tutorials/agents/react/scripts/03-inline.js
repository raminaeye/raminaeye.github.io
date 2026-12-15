
    /* ReAct stepper (Figure 3): step the fixed trace one round at a time. */
    (function () {
      var STEPS = [
        {round: 0, out: 'The question goes in. Nothing is known yet.'},
        {round: 1, out: 'First search lands. The orogeny is mountain building in Colorado, but the eastern sector is not named.'},
        {round: 2, out: 'The lookup finds it. The eastern sector extends into the High Plains.'},
        {round: 3, out: 'The search comes back vague. High Plains names two regions, not one.'},
        {round: 4, out: 'The exact search lands. The High Plains rise from around 1,800 to 7,000 feet.'},
        {round: 5, out: 'The answer comes from the last observation. It is 1,800 to 7,000 feet.'}
      ];
      var cur = 0;
      var prev = document.getElementById('raPrev');
      var next = document.getElementById('raNext');
      var count = document.getElementById('raCount');
      var out = document.getElementById('raOut');
      var rounds = [1, 2, 3, 4, 5].map(function (n) { return document.getElementById('raR' + n); });
      var card = document.getElementById('raWalkEq');
      function show(i) {
        cur = Math.max(0, Math.min(STEPS.length - 1, i));
        var st = STEPS[cur];
        rounds.forEach(function (r, k) {
          var lit = (k + 1) <= st.round;
          r.classList.toggle('eq-dim', false);
          r.classList.toggle('eq-hl', lit);
          r.classList.toggle('ra-hide', (k + 1) !== st.round);
          r.classList.toggle('ra-cur', (k + 1) === st.round);
        });
        var whys = card.querySelectorAll('.eq-why, .eq-why-part');
        whys.forEach(function (w) {
          w.classList.toggle('eq-active', +w.getAttribute('data-eqline') === cur);
        });
        out.textContent = st.out;
        count.textContent = 'Step ' + (cur + 1) + ' of ' + STEPS.length;
        prev.disabled = cur === 0;
        next.disabled = cur === STEPS.length - 1;
      }
      prev.addEventListener('click', function () { show(cur - 1); });
      next.addEventListener('click', function () { show(cur + 1); });
      show(0);
      document.addEventListener('sitemath:ready', function () { show(cur); });
    })();
    