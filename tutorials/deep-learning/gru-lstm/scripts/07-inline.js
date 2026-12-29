(function () {
  var demo = document.getElementById('retentionToy');
  if (!demo) return;
  var slider = document.getElementById('forgetStrength');
  var readout = document.getElementById('retentionReadout');
  var gruPath = document.getElementById('gruCurve');
  var lstmPath = document.getElementById('lstmCurve');
  var gruLabel = document.getElementById('gruCurveLabel');
  var lstmLabel = document.getElementById('lstmCurveLabel');
  var gruLeader = document.getElementById('gruCurveLeader');
  var lstmLeader = document.getElementById('lstmCurveLeader');
  if (!slider || !readout || !gruPath || !lstmPath) return;

  var X0 = 52, X1 = 300, YTOP = 36, YBOT = 208, STEPS = 24;

  function curve(keep) {
    var d = '';
    for (var t = 0; t <= STEPS; t++) {
      var x = X0 + (X1 - X0) * t / STEPS;
      var y = YBOT - (YBOT - YTOP) * Math.pow(keep, t);
      d += (t === 0 ? 'M' : 'L') + x.toFixed(1) + ' ' + y.toFixed(1);
    }
    return d;
  }

  function endY(keep) {
    return YBOT - (YBOT - YTOP) * Math.pow(keep, STEPS);
  }

  function draw() {
    var s = Number(slider.value) / 100;
    var gruKeep = 0.995 - 0.175 * s;
    var lstmKeep = 0.998 - 0.098 * s;
    gruPath.setAttribute('d', curve(gruKeep));
    lstmPath.setAttribute('d', curve(lstmKeep));

    var gy = endY(gruKeep), ly = endY(lstmKeep);
    var gLabelY = Math.max(48, Math.min(200, gy + 5));
    var lLabelY = Math.max(48, Math.min(200, ly + 5));
    if (gLabelY - lLabelY < 22) {
      var mid = (gLabelY + lLabelY) / 2;
      lLabelY = Math.max(48, mid - 11);
      gLabelY = lLabelY + 22;
      if (gLabelY > 202) { gLabelY = 202; lLabelY = 180; }
    }
    gruLabel.setAttribute('y', gLabelY.toFixed(1));
    lstmLabel.setAttribute('y', lLabelY.toFixed(1));
    gruLeader.setAttribute('x1', X1); gruLeader.setAttribute('y1', gy.toFixed(1));
    gruLeader.setAttribute('x2', 306); gruLeader.setAttribute('y2', (gLabelY - 5).toFixed(1));
    lstmLeader.setAttribute('x1', X1); lstmLeader.setAttribute('y1', ly.toFixed(1));
    lstmLeader.setAttribute('x2', 306); lstmLeader.setAttribute('y2', (lLabelY - 5).toFixed(1));

    var gruEnd = Math.pow(gruKeep, STEPS);
    var lstmEnd = Math.pow(lstmKeep, STEPS);
    if (gruEnd > 0.5 && lstmEnd > 0.5) {
      readout.textContent = 'Gentle forgetting, so both cells still hold the event at the right edge.';
    } else if (lstmEnd > 0.15 && lstmEnd > 2 * gruEnd) {
      readout.textContent = 'The LSTM curve is still up while the GRU curve has faded, so the LSTM holds this event longer.';
    } else {
      readout.textContent = 'Strong forgetting, so both curves have faded by the right edge.';
    }
  }

  slider.addEventListener('input', draw);
  demo.wtStep = function (ordinal) {
    slider.value = [0, 50, 100][Math.max(0, Math.min(2, ordinal | 0))];
    draw();
  };
  draw();
})();
