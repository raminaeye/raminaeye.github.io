
  function playScrollEnsure(el) {
    /* Disabled 2026-10-06: user hates scroll-on-Play. No scrolling. */
    return;
  }

  /* Label count slider: illustrative per-label noise is 0.32 for a person
     and 0.48 for the AI labeler. With N labels, soft label estimate is
     0.72 - 0.30*noise/sqrt(N/100), reward error is
     2.4*noise/sqrt(N/100), and score gap is 2.2 minus reward error.
     More labels shrink both errors toward the true 0.72 label. */
  (function () {
    var slider = document.getElementById('rlaifCountSlider');
    if (!slider) return;
    function set(id, attr, v) { var n = document.getElementById(id); if (n) n.setAttribute(attr, v); }
    function txt(id, v) { var n = document.getElementById(id); if (n) n.textContent = v; }
    function col(key, x, noise, n) {
      var s = Math.sqrt(n / 100);
      var p = 0.72 - 0.30 * noise / s;
      var err = 2.4 * noise / s;
      var gap = 2.2 - err;
      set('rlaifCount' + key + 'SoftBar', 'width', (p * 118).toFixed(1));
      set('rlaifCount' + key + 'SoftRest', 'x', (x + p * 118).toFixed(1));
      set('rlaifCount' + key + 'SoftRest', 'width', ((1 - p) * 118).toFixed(1));
      set('rlaifCount' + key + 'RewardBar', 'width', (err / 1.2 * 118).toFixed(1));
      set('rlaifCount' + key + 'ScoreBar', 'width', (gap / 2.2 * 118).toFixed(1));
      txt('rlaifCount' + key + 'SoftVal', p.toFixed(2));
      txt('rlaifCount' + key + 'RewardVal', err.toFixed(2));
      txt('rlaifCount' + key + 'ScoreVal', gap.toFixed(2));
      return [p, err, gap];
    }
    function render() {
      var n = Math.round(100 * Math.pow(10, Number(slider.value) / 50));
      var h = col('H', 20, 0.32, n);
      var ai = col('AI', 200, 0.48, n);
      txt('rlaifCountOut', n.toLocaleString('en-US') + ' labels: human soft label ' + h[0].toFixed(2) + ', reward error ' + h[1].toFixed(2) + ', score gap ' + h[2].toFixed(2) + '. AI soft label ' + ai[0].toFixed(2) + ', reward error ' + ai[1].toFixed(2) + ', score gap ' + ai[2].toFixed(2) + '.');
    }
    slider.addEventListener('input', render);
    render();
  })();
