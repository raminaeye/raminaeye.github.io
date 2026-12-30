
  /* One ranking gives many pairs. The slider redraws the ranking and
     every pair arc it produces; Play walks the ranking first, then the pairs. */
  (function () {
    var slider = document.getElementById('rmRankK');
    var list = document.getElementById('rmRankList');
    var svg = document.getElementById('rmRankPairs');
    if (!slider || !list || !svg) return;
    var REPLIES = ['simple story', 'joke', 'one-line answer', 'list of dates', 'limerick', 'poem', 'timeline', 'facts list', 'bedtime tale'];
    var WORDS = ['4', '5', '6', '7', '8', '9'];
    var piece = 0, timer = null, curK = 4;
    var piece0 = document.getElementById('rmRankPiece0');
    var piece1 = document.getElementById('rmRankPiece1');
    var out = document.getElementById('rmRankOut');
    var prevBtn = document.getElementById('rmRankPrev');
    var playBtn = document.getElementById('rmRankPlay');
    var nextBtn = document.getElementById('rmRankNext');
    function stageText(k) {
      if (piece === 0) return 'The ranking, best to worst: the ' + REPLIES[0] + ' first, the ' + REPLIES[k - 1] + ' last.';
      return 'Every line joins 1 pair of replies: ' + k + ' replies make ' + (k * (k - 1) / 2) + ' pairs.';
    }
    function sync() {
      if (piece0) piece0.classList.toggle('on', piece === 0);
      if (piece1) piece1.classList.toggle('on', piece === 1);
      if (out) out.textContent = stageText(curK);
      if (prevBtn) prevBtn.disabled = (piece === 0);
      if (nextBtn) nextBtn.disabled = (piece === 1);
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } if (playBtn) playBtn.textContent = 'Play'; }
    if (playBtn) playBtn.addEventListener('click', function () {
      if (timer) { stop(); return; }
      if (piece >= 1) { piece = 0; sync(); }
      playBtn.textContent = 'Pause';
      timer = setInterval(function () { if (piece < 1) { piece++; sync(); } else stop(); }, 3000);
    });
    if (prevBtn) prevBtn.addEventListener('click', function () { stop(); if (piece > 0) { piece--; sync(); } });
    if (nextBtn) nextBtn.addEventListener('click', function () { stop(); if (piece < 1) { piece++; sync(); } });
    function render(k) {
      var i, j, html = '';
      var pairs = k * (k - 1) / 2;
      var pairCount = document.getElementById('rmPairCount');
      for (i = 0; i < k; i++) {
        var cls = 'rm-rank-card' + (i === 0 ? ' rm-best' : '') + (i === k - 1 ? ' rm-worst' : '');
        var pct = Math.round(96 - (i * 72 / Math.max(1, k - 1)));
        var barColor = i === 0 ? 'var(--fig-teal, #148f77)' : (i === k - 1 ? 'var(--fig-amber, #ca6f1e)' : 'var(--fig-blue, #3b82f6)');
        html += '<div class="' + cls + '">'
          + '<span class="rm-rank-idx">#' + (i + 1) + '</span>'
          + '<span class="rm-rank-name">' + REPLIES[i] + '</span>'
          + '<span class="rm-rank-track" aria-hidden="true"><span class="rm-rank-bar" style="width:' + pct + '%;background:' + barColor + '"></span></span>'
          + '</div>';
      }
      list.innerHTML = html;
      if (pairCount) pairCount.textContent = k + ' replies \u2192 ' + pairs + ' training pairs';
      /* Pair arcs: k dots on a line, best left and worst right, one arc
         joining every pair. Arc height grows with the rank distance. */
      var x0 = 40, x1 = 380, y = 100, s = '';
      s += '<line x1="' + x0 + '" y1="' + y + '" x2="' + x1 + '" y2="' + y + '" style="stroke:var(--fig-border, #bdc3c7);stroke-width:1.5"/>';
      for (i = 0; i < k; i++) {
        for (j = i + 1; j < k; j++) {
          var xi = x0 + i * (x1 - x0) / (k - 1);
          var xj = x0 + j * (x1 - x0) / (k - 1);
          var depth = 14 + 8 * (j - i);
          s += '<path d="M' + xi.toFixed(1) + ',' + y + ' Q' + ((xi + xj) / 2).toFixed(1) + ',' + (y - depth) + ' ' + xj.toFixed(1) + ',' + y + '" style="fill:none;stroke:var(--fig-muted, #5d6d7e);stroke-width:1.5;opacity:0.75"/>';
        }
      }
      for (i = 0; i < k; i++) {
        var xc = x0 + i * (x1 - x0) / (k - 1);
        var fill = i === 0 ? 'var(--fig-teal, #148f77)' : (i === k - 1 ? 'var(--fig-amber, #ca6f1e)' : 'var(--fig-blue, #5d6d7e)');
        s += '<circle cx="' + xc.toFixed(1) + '" cy="' + y + '" r="4.5" style="fill:' + fill + '"/>';
      }
      svg.innerHTML = s;
      slider.setAttribute('aria-valuetext', WORDS[k - 4] + ' replies');
      curK = k;
      sync();
    }
    slider.addEventListener('input', function () { render(parseInt(slider.value, 10)); });
    render(parseInt(slider.value, 10));
    var wtDemo = document.getElementById('rmRank');
    if (wtDemo && slider) wtDemo.wtStep = function (ordinal) {
      stop();
      var lo = +slider.min || 4, hi = +slider.max || lo, stepN = +slider.step || 1;
      slider.value = String(Math.min(hi, lo + Math.max(0, ordinal | 0) * stepN));
      render(parseInt(slider.value, 10));
    };
  })();
  