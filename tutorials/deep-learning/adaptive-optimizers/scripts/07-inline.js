(function () {
  var sl = document.getElementById('adaptS'), dot = document.getElementById('adaptDot');
  var dx = document.getElementById('adaptDropX'), dy = document.getElementById('adaptDropY');
  var rd = document.getElementById('adaptRead'), val = document.getElementById('adaptSVal');
  if (!sl || !dot) return;
  function fmt(x) { return x >= 10 ? x.toFixed(0) : (x >= 1 ? x.toFixed(1) : x.toFixed(2)); }
  function draw() {
    var logS = parseFloat(sl.value), s = Math.pow(10, logS), step = 1 / s;
    var x = 54 + (logS + 1) / 2 * 286, y = 208 - (Math.log10(step) + 1) / 2 * 190;
    dot.setAttribute('cx', x); dot.setAttribute('cy', y);
    dx.setAttribute('x1', x); dx.setAttribute('x2', x); dx.setAttribute('y1', y);
    dy.setAttribute('x2', x); dy.setAttribute('y1', y); dy.setAttribute('y2', y);
    var kind = s < 0.7 ? 'small, rare weight' : (s > 1.6 ? 'large, frequent weight' : 'near one');
    val.textContent = fmt(s) + ', ' + kind;
    rd.textContent = 'Size estimate ' + fmt(s) + ', so the effective step is ' + fmt(step) +
      ' times the step at size one. The frequent weight at size 4 steps 0.25 times, so this weight steps ' +
      fmt(step / 0.25) + ' times as far at the same learning rate.';
  }
  var root = document.getElementById('adaptStep');
  if (root) root.wtStep = function (o) { sl.value = [-0.6, 0, 0.6][Math.max(0, Math.min(2, o | 0))]; draw(); };
  sl.addEventListener('input', draw); draw();
})();
