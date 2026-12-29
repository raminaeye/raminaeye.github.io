if (window.hljs) hljs.highlightAll();
/* Figure 1 leaf price slider: the dashed price line cuts the candidate
   leaf gain bars, the teal net part above the line shrinks, and the
   readout recomputes from the same gains. Illustrative units. */
document.addEventListener('DOMContentLoaded', function () {
  var ctl = document.getElementById('xgb-map-price');
  var val = document.getElementById('xgb-map-price-val');
  var out = document.getElementById('xgb-map-readout');
  var line = document.getElementById('xgb-map-price-line');
  var nets = document.querySelectorAll('.xgb-net');
  if (!ctl || !val || !out || !line || !nets.length) return;
  var BASE = 392, SCALE = 17;
  function update() {
    var price = parseFloat(ctl.value), survive = 0, net = 0;
    for (var i = 0; i < nets.length; i++) {
      var gain = parseFloat(nets[i].getAttribute('data-gain'));
      var keep = Math.max(gain - price, 0);
      if (keep > 0) survive++;
      net += keep;
      nets[i].setAttribute('height', (keep * SCALE).toFixed(1));
    }
    var y = (BASE - price * SCALE).toFixed(1);
    line.setAttribute('y1', y);
    line.setAttribute('y2', y);
    val.textContent = price.toFixed(1);
    out.textContent = survive + ' of ' + nets.length +
      ' survive, net gain ' + net.toFixed(1) + ' illustrative units';
  }
  ctl.addEventListener('input', update);
  update();
});
