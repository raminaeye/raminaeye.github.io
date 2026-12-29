(function () {
  var demo = document.getElementById('switchToy');
  if (!demo) return;
  var slider = document.getElementById('switchChance');
  var readout = document.getElementById('switchReadout');
  var path = document.getElementById('swPath');
  var dots = document.getElementById('swDots');
  if (!slider || !readout || !path || !dots) return;
  var rolls = [3, 1, 4, 2, 5, 3, 6, 6, 6];
  function emit(die, face) { return die === 0 ? 1 / 6 : (face === 6 ? 0.5 : 0.1); }
  function draw() {
    var sw = Number(slider.value) / 100;
    var A = [[1 - sw, sw], [sw, 1 - sw]];
    var alpha = [], delta = [], back = [];
    for (var t = 0; t < rolls.length; t++) {
      alpha.push([0, 0]); delta.push([0, 0]); back.push([0, 0]);
      for (var j = 0; j < 2; j++) {
        if (t === 0) {
          alpha[t][j] = 0.5 * emit(j, rolls[t]);
          delta[t][j] = alpha[t][j];
        } else {
          alpha[t][j] = emit(j, rolls[t]) * (alpha[t-1][0] * A[0][j] + alpha[t-1][1] * A[1][j]);
          var c0 = delta[t-1][0] * A[0][j], c1 = delta[t-1][1] * A[1][j];
          back[t][j] = c1 > c0 ? 1 : 0;
          delta[t][j] = emit(j, rolls[t]) * Math.max(c0, c1);
        }
      }
    }
    for (var t2 = 0; t2 < rolls.length; t2++) {
      var tot = alpha[t2][0] + alpha[t2][1];
      for (var j2 = 0; j2 < 2; j2++) {
        var cell = document.getElementById('swCell' + j2 + '-' + t2);
        if (cell) cell.style.fillOpacity = (0.08 + 0.82 * alpha[t2][j2] / tot).toFixed(3);
      }
    }
    var last = delta[8][1] > delta[8][0] ? 1 : 0;
    var seq = [last];
    for (var t3 = 8; t3 > 0; t3--) { last = back[t3][last]; seq.unshift(last); }
    var pts = seq.map(function (die, i) { return (73 + i * 37) + ',' + (die === 0 ? 87 : 155); });
    path.setAttribute('points', pts.join(' '));
    dots.innerHTML = seq.map(function (die, i) {
      return '<circle cx="' + (73 + i * 37) + '" cy="' + (die === 0 ? 87 : 155) + '" r="5" style="fill:var(--fig-rose)"/>';
    }).join('');
    var names = seq.map(function (die) { return die === 0 ? 'fair' : 'loaded'; });
    var runs = [], cur = names[0], n = 1;
    for (var i2 = 1; i2 < names.length; i2++) {
      if (names[i2] === cur) n++; else { runs.push(cur + ' for ' + n); cur = names[i2]; n = 1; }
    }
    runs.push(cur + ' for ' + n);
    var share = Math.round(100 * alpha[8][1] / (alpha[8][0] + alpha[8][1]));
    readout.textContent = 'Switch chance ' + slider.value + ' percent. Best path is ' + runs.join(', then ') +
      '. Forward shade at the last roll puts ' + share + ' percent on loaded.';
  }
  slider.addEventListener('input', draw);
  demo.wtStep = function (ordinal) {
    slider.value = [1, 12, 45][Math.max(0, Math.min(2, ordinal | 0))];
    draw();
  };
  draw();
})();
