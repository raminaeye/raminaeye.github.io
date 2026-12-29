
(function () {
  var EG = Math.exp(5);
  function $(id) { return document.getElementById(id); }
  function fmtT(t) { return t >= 1000 ? Math.round(t / 1000) + "k" : "" + t; }
  function fmtP(p) { return (p * 100).toFixed(1) + "%"; }
  function render() {
    var t = Math.round(Math.pow(10, parseFloat($("dilSlider").value)));
    var p = EG / (EG + (t - 1));
    $("dilReadout").innerHTML = "At " + t.toLocaleString() + " tokens, the attack token share of the attention weight is <span>" + fmtP(p) + "</span>.";
    $("dilBar").style.width = (p * 100).toFixed(2) + "%";
    $("dilSlider").setAttribute("aria-valuetext", t.toLocaleString() + " tokens");
    return { t: t, p: p };
  }
  var playing = false, stepTimer = 0, stepIdx = 0;
  var SWEEP = [1, 2, 3, 4, 5];
  function stop() { playing = false; if (stepTimer) { clearTimeout(stepTimer); stepTimer = 0; } $("dilPlay").textContent = "Play"; }
  /* Stepped sweep: one tick length per stage, held 2.3s, so each stage's
     verdict sentence stays on screen long enough to read. The slider
     itself still sweeps continuously when dragged by hand. */
  function sweepStep() {
    if (!playing) return;
    if (stepIdx >= SWEEP.length) {
      stop();
      $("dilStep").textContent = "End: the attack token's share has nearly vanished.";
      return;
    }
    $("dilSlider").value = SWEEP[stepIdx];
    var r = render();
    $("dilStep").textContent = "Sweeping: the attack token's share shrinks as the context grows.";
    stepIdx++;
    stepTimer = setTimeout(sweepStep, 2300);
  }
  $("dilPlay").addEventListener("click", function () {
    if (playing) { stop(); $("dilSlider").value = 1; render(); $("dilStep").textContent = "Start: a short prompt."; return; }
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      var sl = $("dilSlider"); sl.value = sl.max; render(); $("dilStep").textContent = "End, the attack token share has nearly vanished."; return;
    }
    playing = true; this.textContent = "Stop"; stepIdx = 0;
    sweepStep();
  });
  $("dilReset").addEventListener("click", function () {
    stop(); $("dilSlider").value = 1; render();
    $("dilStep").textContent = "Start: a short prompt.";
  });
  $("dilSlider").addEventListener("input", function () { if (playing) stop(); var r = render(); $("dilStep").textContent = "Context length " + r.t.toLocaleString() + " tokens."; });
  var demo=document.getElementById('dilDemo'); if(demo) demo.wtStep=function(o){stop();var i=Math.max(0,Math.min(SWEEP.length-1,o|0));$("dilSlider").value=SWEEP[i];render();};
  render();
})();
