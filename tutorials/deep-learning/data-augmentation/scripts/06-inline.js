(function () {
  var demo = document.getElementById('maskTradeoffToy');
  if (!demo) return;
  var slider = document.getElementById('maskStrength');
  var readout = document.getElementById('maskTradeoffReadout');
  var varietyPath = document.getElementById('varietyCurve');
  var wordPath = document.getElementById('wordCurve');
  var marker = document.getElementById('maskMarker');
  var varietyDot = document.getElementById('varietyDot');
  var wordDot = document.getElementById('wordDot');
  if (!slider || !readout || !varietyPath || !wordPath) return;

  var X0 = 52, X1 = 300, YTOP = 36, YBOT = 208, STEPS = 40;

  function variety(s) { return 1 - Math.exp(-3.2 * s); }
  function word(s) { return 1 / (1 + Math.exp((s - 0.72) * 9)); }
  function px(s) { return X0 + (X1 - X0) * s; }
  function py(v) { return YBOT - (YBOT - YTOP) * v; }

  function curve(fn) {
    var d = '';
    for (var i = 0; i <= STEPS; i++) {
      var s = i / STEPS;
      d += (i === 0 ? 'M' : 'L') + px(s).toFixed(1) + ' ' + py(fn(s)).toFixed(1);
    }
    return d;
  }

  function draw() {
    var s = Number(slider.value) / 100;
    varietyPath.setAttribute('d', curve(variety));
    wordPath.setAttribute('d', curve(word));
    marker.setAttribute('x1', px(s).toFixed(1)); marker.setAttribute('x2', px(s).toFixed(1));
    marker.setAttribute('y1', YTOP); marker.setAttribute('y2', YBOT);
    varietyDot.setAttribute('cx', px(s).toFixed(1));
    varietyDot.setAttribute('cy', py(variety(s)).toFixed(1));
    wordDot.setAttribute('cx', px(s).toFixed(1));
    wordDot.setAttribute('cy', py(word(s)).toFixed(1));
    var vl = document.getElementById('varietyLeader');
    var wl = document.getElementById('wordLeader');
    vl.setAttribute('x1', X1); vl.setAttribute('y1', py(variety(1)).toFixed(1));
    vl.setAttribute('x2', 306); vl.setAttribute('y2', py(variety(1)).toFixed(1));
    wl.setAttribute('x1', X1); wl.setAttribute('y1', py(word(1)).toFixed(1));
    wl.setAttribute('x2', 306); wl.setAttribute('y2', py(word(1)).toFixed(1));
    if (s < 0.35) {
      readout.textContent = 'Too little variety, so every copy looks almost like the original and the model can lean on one patch.';
    } else if (s <= 0.65) {
      readout.textContent = 'Useful variety, so each copy loses a different piece while the word still survives.';
    } else {
      readout.textContent = 'Word erased, so copies train the model on a label the input no longer supports.';
    }
  }

  slider.addEventListener('input', draw);
  demo.wtStep = function (ordinal) {
    slider.value = [0, 50, 100][Math.max(0, Math.min(2, ordinal | 0))];
    draw();
  };
  draw();
})();
