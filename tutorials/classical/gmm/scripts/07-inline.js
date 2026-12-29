(function () {
  var demo = document.getElementById('weightToy');
  if (!demo) return;
  var slider = document.getElementById('orangeWeight');
  var readout = document.getElementById('weightReadout');
  var blue = document.getElementById('blueCurve');
  var orange = document.getElementById('orangeCurve');
  var total = document.getElementById('totalCurve');
  var blueShare = document.getElementById('blueShare');
  var orangeShare = document.getElementById('orangeShare');
  if (!slider || !readout || !blue || !orange || !total || !blueShare || !orangeShare) return;
  var SD = 0.8, POINT = 0.4;
  function gauss(x, mu) {
    var z = (x - mu) / SD;
    return Math.exp(-z * z / 2) / (SD * Math.sqrt(2 * Math.PI));
  }
  function curve(w, mu) {
    var d = '';
    for (var i = 0; i <= 80; i++) {
      var x = -3.4 + 6.8 * i / 80;
      var px = 52 + (x + 3.4) / 6.8 * 296;
      var py = 196 - w * gauss(x, mu) * 300;
      d += (i === 0 ? 'M' : 'L') + px.toFixed(1) + ' ' + py.toFixed(1);
    }
    return d;
  }
  function draw() {
    var w = Number(slider.value) / 100;
    blue.setAttribute('d', curve(1 - w, -1.2));
    orange.setAttribute('d', curve(w, 1.2));
    var d = '';
    for (var i = 0; i <= 80; i++) {
      var x = -3.4 + 6.8 * i / 80;
      var px = 52 + (x + 3.4) / 6.8 * 296;
      var py = 196 - ((1 - w) * gauss(x, -1.2) + w * gauss(x, 1.2)) * 300;
      d += (i === 0 ? 'M' : 'L') + px.toFixed(1) + ' ' + py.toFixed(1);
    }
    total.setAttribute('d', d);
    var aBlue = (1 - w) * gauss(POINT, -1.2);
    var aOrange = w * gauss(POINT, 1.2);
    var rOrange = aOrange / (aBlue + aOrange);
    var bw = 296 * (1 - rOrange);
    blueShare.setAttribute('width', bw.toFixed(1));
    orangeShare.setAttribute('x', (52 + bw).toFixed(1));
    orangeShare.setAttribute('width', (296 - bw).toFixed(1));
    readout.textContent = 'Orange weight ' + slider.value + ' percent. The marked point is ' +
      Math.round(100 * rOrange) + ' percent orange and ' + Math.round(100 * (1 - rOrange)) +
      ' percent blue, even though the point itself never moved.';
  }
  slider.addEventListener('input', draw);
  demo.wtStep = function (ordinal) {
    slider.value = [10, 50, 90][Math.max(0, Math.min(2, ordinal | 0))];
    draw();
  };
  draw();
})();
