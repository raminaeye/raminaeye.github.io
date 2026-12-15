
    /* Phrasing picker (Figure 4): change the wording, watch the arrows move. */
    (function () {
      var NOTES = [
        'Digits map straight across because the symbols are already numbers.',
        'The word nine has to become the number 9 before the calculator can use it.',
        'Lost means subtract, and nine balls is the starting count. The story needs that knowledge to become a sum.'
      ];
      var cur = 0;
      var out = document.getElementById('mkToolOut');
      var picks = [0, 1, 2].map(function (n) { return document.getElementById('mkPick' + n); });
      var groups = [0, 1, 2].map(function (n) { return document.getElementById('mkPhrase' + n); });
      function show(i) {
        cur = i;
        picks.forEach(function (b, k) {
          b.classList.toggle('mk-pick-cur', k === cur);
          b.setAttribute('aria-pressed', k === cur ? 'true' : 'false');
        });
        groups.forEach(function (g, k) { g.style.display = k === cur ? '' : 'none'; });
        document.getElementById('mkRestLab').style.display = 'none';
        out.textContent = NOTES[cur];
        document.getElementById('mkVal0').textContent = '9';
        document.getElementById('mkVal1').textContent = 'minus';
        document.getElementById('mkVal2').textContent = '4';
        document.getElementById('mkSameLab').textContent = 'The calculator gets the same three inputs every time.';
      }
      picks.forEach(function (b, k) { b.addEventListener('click', function () { show(k); }); });
      function rest() {
        cur = -1;
        picks.forEach(function (b) {
          b.classList.remove('mk-pick-cur');
          b.setAttribute('aria-pressed', 'false');
        });
        groups.forEach(function (g) { g.style.display = 'none'; });
        document.getElementById('mkRestLab').style.display = '';
        out.textContent = 'The inputs wait for a phrasing.';
        document.getElementById('mkVal0').textContent = '?';
        document.getElementById('mkVal1').textContent = '?';
        document.getElementById('mkVal2').textContent = '?';
        document.getElementById('mkSameLab').textContent =
          'Pick a phrasing to see its inputs.';
      }
      document.getElementById('mkTool').wtStep = function (n) {
        if (typeof n !== 'number' || n <= 0) { rest(); return; }
        show(Math.min(n - 1, 2));
      };
    })();
    