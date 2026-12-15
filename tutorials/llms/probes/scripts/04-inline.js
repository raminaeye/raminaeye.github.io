
(function () {
  var SC = [0.05,0.08,0.03,0.10,0.06,0.04,0.09,0.02,0.07,0.05,0.06,0.03,0.08,0.04,0.07,
            0.75,0.88,0.92,0.95,0.86,0.78,
            0.06,0.04,0.09,0.05,0.03,0.07,0.04,0.06,0.05,0.08,0.03,0.06,0.04,0.07,0.05,0.04,0.06,0.03,0.05];
  var ema = [], run = 0, peak = 0, pi = 0, i;
  for (i = 0; i < SC.length; i++) {
    run = 0.5 * SC[i] + 0.5 * run;
    ema.push(run);
    if (run > peak) { peak = run; pi = i; }
  }
  var el = document.getElementById("emaBars");
  if (el) {
    el.innerHTML = ema.map(function (v, j) {
      return '<div class="ebar' + (j === pi ? " peak" : "") + '" style="height:' + Math.max(2, v / peak * 100).toFixed(1) + '%"></div>';
    }).join("") + '<div class="ema-peak-lab" style="left:' + ((pi + 0.5) / ema.length * 100).toFixed(1) + '%">peak = the probe\'s score &#9662;</div>';
  }
})();
