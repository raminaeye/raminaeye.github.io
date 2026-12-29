(function () {
  var slider = document.getElementById('decRepTheta');
  if (!slider) return;
  var val = document.getElementById('decRepThetaV');
  var read = document.getElementById('decRepRead');
  var cat = document.getElementById('decRepCat');
  var mat = document.getElementById('decRepMat');
  var the = document.getElementById('decRepThe');
  var ghost = document.getElementById('decRepGhost');
  var svg = cat && cat.ownerSVGElement;
  function bar(el, logit) {
    var w = Math.abs(logit) * 32;
    el.setAttribute('width', w.toFixed(1));
    el.setAttribute('x', (logit >= 0 ? 272 : 272 - w).toFixed(1));
  }
  function upd() {
    var th = +slider.value;
    var c = 2.0 / th, m = 1.4 / th, t = -0.8 * th, g = -0.8 / th, a = 0.9;
    bar(cat, c); bar(mat, m); bar(the, t); bar(ghost, g);
    val.textContent = th.toFixed(1);
    slider.setAttribute('aria-valuetext', th.toFixed(1));
    var top = [['cat', c], ['mat', m], ['a', a]].sort(function (x, y) { return y[1] - x[1]; })[0];
    read.textContent = th === 1
      ? 'Penalty 1.0 changes nothing, so cat still leads at 2.0 and the loop can repeat it.'
      : 'Penalty ' + th.toFixed(1) + ' pulls cat from 2.0 to ' + c.toFixed(2) + ' and mat from 1.4 to ' + m.toFixed(2) + ', while a stays at 0.90, so ' + top[0] + ' now leads. The token the is pushed to ' + t.toFixed(2) + '.';
    if (svg) svg.setAttribute('aria-label',
      'Logits before and after a repetition penalty of ' + th.toFixed(1) +
      '. Cat falls from 2.0 to ' + c.toFixed(2) + ', mat from 1.4 to ' + m.toFixed(2) +
      ', the token the falls from minus 0.8 to ' + t.toFixed(2) +
      ' because a negative logit is multiplied, and the dashed outline at ' + g.toFixed(2) +
      ' shows dividing it would wrongly raise it. The token a is not written yet and stays at 0.9.');
  }
  slider.addEventListener('input', upd);
  upd();
})();
