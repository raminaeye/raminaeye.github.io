
  (function () {
    var PROMPTS = [{"stem": "The capital of", "steps": [{"words": ["France", "Germany", "Italy", "Spain", "Belgium"], "logits": [2.4, 1.1, 0.7, 0.2, -0.8], "rest": 0.2}, {"words": ["is", "was", "sits", "lies", "stands"], "logits": [1.8, 1.4, 0.6, 0.3, -0.6], "rest": -0.1}, {"words": ["Paris", "Lyon", "Marseille", "Nice", "Lille"], "logits": [2.8, 0.9, 0.5, -0.3, -1.5], "rest": 0.4}]}, {"stem": "Plants turn sunlight into", "steps": [{"words": ["glucose", "oxygen", "starch", "sugar", "energy"], "logits": [2.2, 1.3, 0.9, 0.3, -0.6], "rest": 0.0}, {"words": ["and", "plus", "with", "or", "then"], "logits": [1.6, 1.1, 0.8, 0.3, -0.3], "rest": -0.3}, {"words": ["oxygen", "nitrogen", "hydrogen", "carbon", "helium"], "logits": [2.6, 1.2, 0.4, -0.1, -1.4], "rest": 0.3}]}, {"stem": "The Sahara Desert", "steps": [{"words": ["spans", "covers", "crosses", "stretches", "fills"], "logits": [2.0, 1.5, 0.7, 0.1, -1.0], "rest": -0.2}, {"words": ["northern", "southern", "eastern", "western", "central"], "logits": [2.6, 1.45, 1.42, 0.95, 0.35], "rest": 0.5}, {"words": ["Africa", "Asia", "Europe", "Arabia", "Libya"], "logits": [3.0, 1.0, 0.6, -0.2, -1.1], "rest": 0.5}]}];
    var root = document.getElementById('generateStepper'); if (!root) return;
    var sent = document.getElementById('gsSentence');
    var bars = document.getElementById('gsBars');
    var nextBtn = document.getElementById('gsNext');
    var resetBtn = document.getElementById('gsReset');
    var doneEl = document.getElementById('gsDone');
    var noteEl = document.getElementById('gsNote');
    var captionEl = document.getElementById('gsCaption');
    var pickBtns = Array.prototype.slice.call(root.querySelectorAll('.demo-buttons button'));
    var fills = [];
    /* Build the five bar rows once, reusing the temperature bars pattern. */
    var probe = PROMPTS[0].steps[0].words.concat(['all other words']);
    probe.forEach(function (w, i) {
      var row = document.createElement('div'); row.className = 'gs-row' + (i === 5 ? ' rest' : '');
      var lab = document.createElement('span'); lab.className = 'gs-word';
      var tr = document.createElement('div'); tr.className = 'gs-track';
      var f = document.createElement('div'); f.className = 'gs-fill';
      var val = document.createElement('span'); val.className = 'gs-val';
      tr.appendChild(f); row.appendChild(lab); row.appendChild(tr); row.appendChild(val);
      bars.appendChild(row);
      fills.push({ lab: lab, fill: f, val: val, row: row });
    });
    var p = 0, shown = 0, appended = [];
    function render() {
      var pr = PROMPTS[p], step = pr.steps[shown];
      sent.textContent = pr.stem + (appended.length ? ' ' + appended.join(' ') : '');
      var all = step.logits.concat([step.rest]);
      var m = Math.max.apply(null, all);
      var e = all.map(function (z) { return Math.exp(z - m); });
      var s = e.reduce(function (a, b) { return a + b; }, 0);
      var shares = e.map(function (v) { return 100 * v / s; });
      step.words.concat(['all other words']).forEach(function (w, i) {
        fills[i].lab.textContent = w;
        fills[i].fill.style.width = shares[i].toFixed(2) + '%';
      });
      /* Largest-remainder rounding at one decimal so labels add to 100.0. */
      var base = shares.map(function (v) { return Math.floor(v * 10) / 10; });
      var left = Math.round((100 - base.reduce(function (a, b) { return a + b; }, 0)) * 10);
      shares.map(function (v, i) { return [v - base[i], i]; })
        .sort(function (a, b) { return b[0] - a[0]; })
        .slice(0, left).forEach(function (r) { base[r[1]] = Math.round((base[r[1]] + 0.1) * 10) / 10; });
      step.words.concat(['all other words']).forEach(function (w, i) {
        fills[i].val.textContent = base[i].toFixed(1) + '%';
        });
      var complete = appended.length === pr.steps.length;
bars.setAttribute('aria-label', (complete ? 'The sentence is complete. The bars show the last choice. ' : '') + 'The five likeliest next words by probability are ' + step.words.map(function (w, i) { return w + ' at ' + base[i].toFixed(1) + ' percent'; }).join(', ') + '. Every other word together holds ' + base[5].toFixed(1) + ' percent.');
      bars.classList.toggle('spent', complete);
      var hadFocus = document.activeElement === nextBtn || document.activeElement === resetBtn;
      nextBtn.disabled = complete;
      resetBtn.disabled = appended.length === 0;
      if (hadFocus && document.activeElement === document.body) {
        var home = complete ? resetBtn : nextBtn; setTimeout(function () { home.focus(); }, 0);
      }
      doneEl.hidden = !complete;
      var doneText = complete ? 'Sentence complete.' : '';
      if (doneEl.textContent !== doneText) doneEl.textContent = doneText;
      noteEl.textContent = complete
        ? 'The bars still show the last choice, including every other word together.'
        : 'Five likeliest words, scored by invented logits. The last bar is every other word together.';
      captionEl.innerHTML = complete
        ? '<span class="fignum">Figure 6.</span> The sentence is complete, and the bars show the last choice.'
        : '<span class="fignum">Figure 6.</span> Each press adds the longest bar&#8217;s word to the sentence.';
      pickBtns.forEach(function (bt) {
        var on = +bt.getAttribute('data-p') === p;
        bt.classList.toggle('active', on); bt.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }
    function resetTo(pi) {
      p = pi; shown = 0; appended = [];
      render();
    }
    nextBtn.addEventListener('click', function () {
      var pr = PROMPTS[p];
      if (appended.length >= pr.steps.length) return;
      appended.push(pr.steps[shown].words[0]);
      if (shown < pr.steps.length - 1) shown++;
      render();
      if (appended.length === pr.steps.length) setTimeout(function () { resetBtn.focus(); }, 0);
    });
    resetBtn.addEventListener('click', function () { resetTo(p); setTimeout(function () { nextBtn.focus(); }, 0); });
    pickBtns.forEach(function (bt) {
      bt.addEventListener('click', function () {
        var pi = +bt.getAttribute('data-p');
        if (pi !== p) resetTo(pi);
      });
    });
    root.wtStep = function (ordinal) {
      var n = Math.max(0, Math.min(3, ordinal | 0));
      resetTo(0);
      while (appended.length < n) {
        appended.push(PROMPTS[0].steps[shown].words[0]);
        if (shown < PROMPTS[0].steps.length - 1) shown++;
      }
      render();
    };
    render();
  })();

/* Figure 4 phone redraw: query token changes attention shares, residual
   norm before Add and Norm, and output probabilities. Shares are a
   softmax over illustrative scores, so they add to one. */
(function () {
  var slider = document.getElementById('tf3Token');
  if (!slider) return;
  var tokens = ['The', 'capital', 'of', 'France'];
  var scores = [[1.2, 0.4, -0.2, 0], [0.2, 1.6, -0.4, 1.1],
                [-0.1, 0.7, 1.0, 0.2], [0, 0.9, -0.3, 1.7]];
  function softmax(xs) {
    var e = xs.map(function (x) { return Math.exp(x); });
    var s = e.reduce(function (a, b) { return a + b; }, 0);
    return e.map(function (x) { return x / s; });
  }
  function draw() {
    var q = +slider.value, sh = softmax(scores[q]), i;
    var u = 0.45 + 0.75 * Math.max.apply(null, sh);
    var before = Math.sqrt(1 + u * u);
    var out = softmax([0.4 + 1.6 * sh[1] + 0.8 * sh[3],
                       0.1 + 0.5 * sh[0], -0.2 + 0.4 * sh[2]]);
    for (i = 0; i < 4; i++) {
      document.getElementById('tf3-chip-' + i).style.strokeWidth = i === q ? '3px' : '1.4px';
      document.getElementById('tf3-share-' + i).setAttribute('width', (180 * sh[i]).toFixed(1));
      document.getElementById('tf3-share-val-' + i).textContent = Math.round(sh[i] * 100) + '%';
    }
    document.getElementById('tf3-res-0').setAttribute('width', (150 * before).toFixed(1));
    document.getElementById('tf3-res-val-0').textContent = before.toFixed(2);
    document.getElementById('tf3-res-1').setAttribute('width', '150.0');
    document.getElementById('tf3-res-val-1').textContent = '1.00';
    for (i = 0; i < 3; i++) {
      document.getElementById('tf3-out-' + i).setAttribute('width', (180 * out[i]).toFixed(1));
      document.getElementById('tf3-out-val-' + i).textContent = Math.round(out[i] * 100) + '%';
    }
    document.getElementById('tf3TokenVal').textContent = tokens[q];
    slider.setAttribute('aria-valuetext', tokens[q]);
    var top = sh.indexOf(Math.max.apply(null, sh));
    document.getElementById('tf3Readout').textContent =
      tokens[q] + ' puts ' + Math.round(sh[top] * 100) + '% of its attention share on ' +
      tokens[top] + ', in illustrative units. Its residual norm is ' + before.toFixed(2) +
      ' before Add and Norm and 1.00 after, and Paris gets ' +
      Math.round(out[0] * 100) + '% of the output probability.';
  }
  slider.addEventListener('input', draw);
  draw();
})();
