
    /* Optimal-count slider (Figure 4): move the optimal count n and watch the
       same three right answers reorder by reward. Bars follow the paper's GRPO
       tool reward (equation 6, section 3.3) with c = 4, the search maximum
       turns (section 4.1). No numbers are shown: position and bar length carry it. */
    (function () {
      var C = 4;
      function rTool(m, n) {
        if (n === 0) {
          if (m === 0) return 1;
          return Math.cos(m * Math.PI / (2 * m + C));
        }
        var f = (m === 0) ? 0 : (2 * n * m) / (m + n);
        return Math.sin(f * Math.PI / (2 * n));
      }
      var OUT = {
        0: 'With the optimal count at zero, the answer that used no calls earns the most, and each extra call earns less.',
        1: 'This question needs one search. The one-call answer earns the most, and the no-call attempt guesses wrong, so its bar is empty because correctness multiplies the tool reward.',
        2: 'This question needs two searches. The two-call answer earns the most, and the attempts with fewer calls guess wrong, so their bars are empty because correctness multiplies the tool reward.'
      };
      var slider = document.getElementById('fcN');
      var val = document.getElementById('fcNVal');
      var rowsEl = document.getElementById('fcRows');
      var out = document.getElementById('fcToolOut');
      var rows = Array.prototype.slice.call(rowsEl.querySelectorAll('.fc-row'));
      function show() {
        var n = parseInt(slider.value, 10);
        val.textContent = String(n);
        slider.setAttribute('aria-valuetext', n + (n === 1 ? ' call' : ' calls'));
        var scored = rows.map(function (row) {
          return {row: row, r: rTool(parseInt(row.getAttribute('data-m'), 10), n)};
        });
        scored.sort(function (a, b) { return b.r - a.r; });
        scored.forEach(function (s, k) {
          rowsEl.appendChild(s.row);
          s.row.querySelector('.fc-fill').style.width = ((parseInt(s.row.getAttribute('data-m'), 10) >= n ? s.r : 0) * 100).toFixed(1) + '%';
          s.row.classList.toggle('fc-best', k === 0);
          s.row.querySelector('.fc-best-tag').hidden = k !== 0;
        });
        rows.forEach(function (row) { row.querySelector('.fc-row-ans').textContent = parseInt(row.getAttribute('data-m'), 10) >= n ? 'It answers yes' : 'It guesses wrong'; });
        out.textContent = OUT[n];
      }
      slider.addEventListener('input', show);
      show();
      var WT = [0, 1, 2];
      document.getElementById('fcTool').wtStep = function (n) {
        if (typeof n !== 'number') return;
        n = Math.max(0, Math.min(WT.length - 1, n));
        slider.value = String(WT[n]);
        show();
      };
    })();
    