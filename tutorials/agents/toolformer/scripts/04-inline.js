
    /* Loss threshold slider (Figure 4): drag the threshold and watch calls appear or disappear. */
    (function () {
      var tau = document.getElementById('tfTau');
      var val = document.getElementById('tfTauVal');
      var out = document.getElementById('tfToolOut');
      var calls = document.getElementById('tfCalls');
      var threshLine = document.getElementById('tfThreshLine');
      var threshTag = document.getElementById('tfThreshTag');
      var rows = Array.prototype.slice.call(calls.querySelectorAll('.tf-call-row'));
      rows.forEach(function (r) {
        r.querySelector('.tf-fill').style.width = (parseFloat(r.getAttribute('data-drop')) / 3 * 100) + '%';
      });
      function render() {
        var t = parseFloat(tau.value);
        val.textContent = t.toFixed(1);
        var tPct = (t / 3 * 100);
        if (threshLine) threshLine.style.left = tPct + '%';
        if (threshTag) threshTag.textContent = '\u03c4=' + t.toFixed(1); if (threshTag) threshTag.style.transform = tPct > 88 ? 'translateX(-100%)' : '';
        var kept = 0;
        rows.forEach(function (r) {
          var factor = parseFloat(r.getAttribute('data-factor') || '1');
          var rt = t * factor;
          var mark = r.querySelector('.tf-mark');
          mark.style.left = (rt / 3 * 100) + '%';
          mark.title = 'Cutoff ' + rt.toFixed(2) + (factor < 1 ? ' (\u00bd\u03c4)' : ' (\u03c4)');
          var drop = parseFloat(r.getAttribute('data-drop'));
          var k = drop + 1e-9 >= rt;
          if (k) kept++;
          var st = r.querySelector('.tf-call-status');
          var fill = r.querySelector('.tf-fill');
          st.textContent = k ? 'Kept' : 'Dropped';
          st.classList.toggle('kept', k);
          st.classList.toggle('dropped', !k);
          fill.classList.toggle('tf-fill-on', k);
          fill.classList.toggle('tf-fill-off', !k);
        });
        out.textContent = kept + ' of ' + rows.length + ' calls kept.';
        tau.setAttribute('aria-valuetext', 'Threshold ' + t.toFixed(1) + ', ' + kept + ' of ' + rows.length + ' calls kept');
      }
      tau.addEventListener('input', render);
      render();
      document.getElementById('tfTool').wtStep = function (n) {
        if (typeof n !== 'number') { tau.value = '1'; render(); return; }
        tau.value = n <= 0 ? '1' : (n === 1 ? '3' : '0');
        render();
      };
    })();
    