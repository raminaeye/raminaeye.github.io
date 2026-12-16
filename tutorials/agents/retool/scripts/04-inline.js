
    /* Text against code toggle (Figure 4): the same problem, two ways. */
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
      function rest() {
        textBtn.classList.remove('rt-cur');
        codeBtn.classList.remove('rt-cur');
        textPanel.classList.remove('rt-cur');
        codePanel.classList.remove('rt-cur');
        textBtn.setAttribute('aria-pressed', 'false');
        codeBtn.setAttribute('aria-pressed', 'false');
        textPanel.hidden = true;
        codePanel.hidden = true;
        out.textContent = 'Pick a way to count.';
      }
      textBtn.addEventListener('click', function () { show(0); });
      codeBtn.addEventListener('click', function () { show(1); });
      document.getElementById('rtTool').wtStep = function (n) {
        if (typeof n !== 'number') { rest(); return; }
        show(Math.max(0, Math.min(n, 1)));
      };
    })();
    