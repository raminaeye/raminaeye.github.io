if (typeof hljs !== 'undefined') hljs.highlightAll();

document.addEventListener('DOMContentLoaded', function () {
  var ctl = document.getElementById('fig-1-kept');
  if (!ctl) return;
  var val = document.getElementById('fig-1-kept-val');
  var out = document.getElementById('fig-1-readout');
  var bar = document.getElementById('fig-1-energy');
  var blocks = Array.prototype.slice.call(document.querySelectorAll('.svd-block'));
  var sig = blocks.map(function (b) { return parseFloat(b.getAttribute('data-sigma')); });
  var total = sig.reduce(function (a, s) { return a + s * s; }, 0);
  function update() {
    var k = parseInt(ctl.value, 10);
    var kept = 0;
    blocks.forEach(function (b, i) {
      b.setAttribute('opacity', i < k ? '1' : '0.18');
      if (i < k) kept += sig[i] * sig[i];
    });
    var share = kept / total;
    if (bar) bar.setAttribute('width', (568 * share).toFixed(1));
    if (val) val.textContent = String(k);
    if (out) out.textContent = k + ' of ' + blocks.length + ' blocks kept, ' + Math.round(100 * share) + '% of the energy';
  }
  ctl.addEventListener('input', update);
  update();
});
