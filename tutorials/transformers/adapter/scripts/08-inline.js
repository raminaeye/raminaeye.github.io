(function () {
  var slider = document.getElementById('adpWidth');
  if (!slider) return;
  var neck = document.getElementById('adp-neck');
  var param = document.getElementById('adp-param-bar');
  var cost = document.getElementById('adp-cost-bar');
  var word = document.getElementById('adpWidthWord');
  var paramVal = document.getElementById('adpParamVal');
  var costVal = document.getElementById('adpCostVal');
  function update() {
    var v = Number(slider.value);
    var units = 1 + 0.08 * v;
    var barW = units * 3.56;
    var neckH = 8 + 0.26 * v;
    neck.setAttribute('height', neckH.toFixed(1));
    neck.setAttribute('y', (52 - neckH / 2).toFixed(1));
    param.setAttribute('width', barW.toFixed(1));
    cost.setAttribute('width', barW.toFixed(1));
    var label = v < 34 ? 'narrow' : (v > 66 ? 'wide' : 'middle');
    word.textContent = label;
    paramVal.textContent = units.toFixed(1);
    costVal.textContent = units.toFixed(1);
    slider.setAttribute('aria-valuetext', label + ' width, about ' + units.toFixed(1) + ' units');
  }
  slider.addEventListener('input', update);
  update();
})();
