
    /* Tool call cap slider (Figure 2): drag C between 0 and 2. */
    (function () {
      var STATES = [
        {verdict: 'With no checking allowed, the model reasons in words only, and a slip goes uncaught.', bad: true, rows: [
          {cls: '', text: 'Hand reasoning works through the intersections and lands on -9.'},
          {cls: 'tl-off', text: 'No code call is allowed, so nothing checks the hand answer.'},
          {cls: '', text: 'The answer follows the hand reasoning and lands on -9.'}
        ]},
        {verdict: 'With one check allowed, the code prints 16, the hand answer is caught, and the model finishes in text with the checked answer.', bad: false, rows: [
          {cls: '', text: 'Hand reasoning works through the intersections and lands on -9.'},
          {cls: 'tl-code', text: '# add the two values at the intersections\nvalues = [7, 9]\nprint(sum(values))'},
          {cls: 'tl-out', text: 'The code prints 16 and disagrees, so the hand answer is wrong.'},
          {cls: '', text: 'The cap is spent, so the model finishes in pure text and gives the sum as 16.'}
        ]},
        {verdict: 'With a check and a recheck allowed, the second code run prints 7, 9 and 16, and the answer lands right.', bad: false, rows: [
          {cls: '', text: 'Hand reasoning works through the intersections and lands on -9.'},
          {cls: 'tl-code', text: '# add the two values at the intersections\nvalues = [7, 9]\nprint(sum(values))'},
          {cls: 'tl-out', text: 'The code prints 16 and disagrees with the hand answer.'},
          {cls: 'tl-code', text: '# add them one at a time\nfirst, second = 7, 9\nprint(first, second,\n      first + second)'},
          {cls: 'tl-out', text: 'The code prints 7, 9 and 16, and the recheck agrees with the first code run.'},
          {cls: '', text: 'The answer follows the checked code and gives the sum as 16.'}
        ]}
      ];
      var slider = document.getElementById('tlCap');
      var val = document.getElementById('tlCapVal');
      var trace = document.getElementById('tlTraceMini');
      var out = document.getElementById('tlToolOut');
      function show(i) {
        var s = STATES[i];
        val.textContent = 'C = ' + i;
        slider.setAttribute('aria-valuetext', 'C = ' + i + (i === 1 ? ', one tool call allowed' : ', ' + i + ' tool calls allowed'));
        trace.innerHTML = '';
        s.rows.forEach(function (r) {
          var d = document.createElement('div');
          d.className = 'tl-mini' + (r.cls ? ' ' + r.cls : '');
          d.textContent = r.text;
          trace.appendChild(d);
        });
        out.textContent = s.verdict;
        out.className = 'tl-verdict' + (s.bad ? ' tl-bad' : ' tl-good');
      }
      slider.addEventListener('input', function () { show(parseInt(slider.value, 10)); });
      slider.addEventListener('change', function () { show(parseInt(slider.value, 10)); });
      show(1);
      var WT = [0, 1, 1, 1, 2];
      document.getElementById('tlTool').wtStep = function (n) {
        if (typeof n !== 'number') return;
        n = Math.max(0, Math.min(WT.length - 1, n));
        slider.value = String(WT[n]);
        show(WT[n]);
      };
    })();
    