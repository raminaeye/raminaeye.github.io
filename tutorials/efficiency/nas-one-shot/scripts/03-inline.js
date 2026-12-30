
/* Subnet sampler: tap one op per layer, Train moves only that path's weights. */
(function () {
  var OPS = ["3x3 conv", "5x5 conv", "skip"];
  var WORDS = ["3 by 3 conv", "5 by 5 conv", "skip"];
  var sel = [1, 2, 0];
  var trained = {};
  var btns = Array.prototype.slice.call(document.querySelectorAll("#subnetSampler .sam-op"));
  var read = document.getElementById("samRead");
  function render() {
    btns.forEach(function (b) {
      var l = +b.getAttribute("data-layer"), o = +b.getAttribute("data-op");
      b.classList.toggle("sel", sel[l] === o);
      b.setAttribute("aria-pressed", sel[l] === o ? "true" : "false");
      b.classList.toggle("trained", !!trained[l + "-" + o]);
    });
  }
  function noOrphan(t) { return t.replace(/ ([^ ]+)$/, "\u00a0$1"); }
  function describe(rest) {
    var convs = sel.filter(function (o) { return o !== 2; }).length;
    var skips = [];
    sel.forEach(function (o, l) { if (o === 2) skips.push(l + 1); });
    var s;
    if (rest) s = "The lit path is the trained example. Its conv ops are trained, and the other ops are not.";
    else if (convs) s = "One step trained the path you picked. Its conv ops moved, and the other ops did not.";
    else s = "One step trained the path you picked. No conv op was picked, so no op weights moved.";
    if (skips.length === 1) s += " The skip on layer " + skips[0] + " has no weights.";
    else if (skips.length > 1) s += " The skips have no weights.";
    return noOrphan(s);
  }
  btns.forEach(function (b) {
    b.addEventListener("click", function () {
      var l = +b.getAttribute("data-layer"), o = +b.getAttribute("data-op");
      sel[l] = o;
      render();
      var s = "Layer " + (l + 1) + " now picks " + WORDS[o];
      if (o === 2) s += ", which has no weights.";
      else s += trained[l + "-" + o] ? ", already trained." : ", not trained yet.";
      read.textContent = noOrphan(s);
    });
  });
  var trainSteps = 0;
  document.getElementById("samTrain").addEventListener("click", function () {
    trainSteps++;
    sel.forEach(function (o, l) { if (o !== 2) trained[l + "-" + o] = true; });
    render();
    read.textContent = noOrphan("Train step " + trainSteps + ". " + describe());
  });
  sel.forEach(function (o, l) { if (o !== 2) trained[l + "-" + o] = true; });
  render();
  read.textContent = describe(true);
  var wtDemo = document.getElementById('subnetSampler');
  if (wtDemo) wtDemo.wtStep = function (ordinal) {
    var n = Math.max(0, ordinal | 0);
    sel = [n % 3, Math.floor(n / 3) % 3, Math.floor(n / 9) % 3];
    render();
  };
})();
