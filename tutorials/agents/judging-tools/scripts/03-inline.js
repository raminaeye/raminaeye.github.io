
    /* Judge training stepper (Figure 3): step one preference pair through
       scoring both calls, reading the gap, updating the judge, then using it
       to pick the best of several calls. Bars are fixed 18px high. */
    (function () {
      var WRONG_VALUE = '{"start_match": {"player_count": <span class="jt-bad">5</span>}}';
      var WRONG_MISSING = '{"start_match": {"mode": "ranked"}}';
      var STEPS = [
        {out: 'One request, two calls. The right call sets player_count to 6. The wrong call sets it to 5. Everything else matches.', bars: false, pick: false, wrong: WRONG_VALUE, rw: 0, ww: 0},
        {out: 'The judge scores both calls. The right call earns the longer bar.', bars: true, pick: false, wrong: WRONG_VALUE, rw: 80, ww: 40},
        {out: 'The striped stretch is the gap between the scores, and training reads that gap, where a wide gap means a sure judge.', bars: true, pick: false, wrong: WRONG_VALUE, rw: 80, ww: 40},
        {out: 'The update pushes the scores apart. The right bar grows and the wrong bar shrinks.', bars: true, pick: false, wrong: WRONG_VALUE, rw: 95, ww: 15},
        {out: 'A new pair with a new mistake. This call leaves out player_count entirely, and the trained judge still spots it.', bars: true, pick: false, wrong: WRONG_MISSING, rw: 90, ww: 20},
        {out: 'Use the judge to pick. It scores several calls for one request and the longest bar wins.', bars: false, pick: true, wrong: WRONG_MISSING, rw: 90, ww: 20}
      ];
      var cur = 0;
      var prev = document.getElementById('jtPrev');
      var next = document.getElementById('jtNext');
      var count = document.getElementById('jtCount');
      var out = document.getElementById('jtOut');
      var bars = document.getElementById('jtBars');
      var pick = document.getElementById('jtPick');
      var barR = document.getElementById('jtBarRight');
      var barW = document.getElementById('jtBarWrong');
      var wrongCall = document.getElementById('jtCallWrong');
      var gap = document.getElementById('jtGap');
      var gapFill = document.getElementById('jtGapFill');
      function show(i) {
        cur = Math.max(0, Math.min(STEPS.length - 1, i));
        var s = STEPS[cur];
        wrongCall.innerHTML = '<span class="jt-tag">wrong call</span>' + s.wrong;
        bars.hidden = !s.bars;
        pick.hidden = !s.pick;
        barR.style.width = s.rw + '%';
        barW.style.width = s.ww + '%';
        gap.hidden = !(s.bars && cur >= 2);
        gapFill.style.left = Math.min(s.rw, s.ww) + '%';
        gapFill.style.width = Math.abs(s.rw - s.ww) + '%';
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
      var WT = [0, 1, 2, 3, 4, 4, 4, 4, 4, 5];
      document.getElementById('jtWalk').wtStep = function (n) {
        if (typeof n !== 'number') return;
        n = Math.max(0, Math.min(WT.length - 1, n));
        show(WT[n]);
      };
    })();
    