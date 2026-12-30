
    /* Text against code toggle (Figure 5): the same problem, two ways. */
    (function () {
      var NOTES = [
        'The red tick is the double count. The total follows the slip.',
        'The interpreter runs the same check on every test, once each.'
      ];
      var cur = 0;
      var out = document.getElementById('rtToolOut');
      var textBtn = document.getElementById('rtTextBtn');
      var codeBtn = document.getElementById('rtCodeBtn');
      var textPanel = document.getElementById('rtTextPanel');
      var codePanel = document.getElementById('rtCodePanel');
      function show(i) {
        cur = i;
        var code = cur === 1;
        textBtn.classList.toggle('rt-cur', !code);
        codeBtn.classList.toggle('rt-cur', code);
        textBtn.setAttribute('aria-pressed', !code ? 'true' : 'false');
        codeBtn.setAttribute('aria-pressed', code ? 'true' : 'false');
        textPanel.classList.toggle('rt-cur', !code);
        codePanel.classList.toggle('rt-cur', code);
        textPanel.hidden = code;
        codePanel.hidden = !code;
        out.textContent = NOTES[cur];
      }
      textBtn.addEventListener('click', function () { show(0); });
      codeBtn.addEventListener('click', function () { show(1); });
      show(0);
      document.getElementById('rtTool').wtStep = function (n) {
        if (typeof n !== 'number') return;
        show(Math.max(0, Math.min(n, 1)));
      };
    })();
    