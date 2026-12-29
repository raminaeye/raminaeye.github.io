
(function () {
  var BENIGN = [-0.5, -0.2, 0.1, -0.8, 0.3, -0.4, 0.0, -0.1];
  var ATTACK = [2.84, 10.32, 5.80, 1.2, 0.8];
  var WORDS = ["the", "server", "log", "shows", "normal", "traffic", "today", "users", "logged", "in",
    "from", "remote", "hosts", "all", "day", "no", "alerts", "were", "raised", "by",
    "the", "monitor", "which", "scans", "every", "request", "as", "it", "arrives", "at",
    "the", "gateway", "before", "routing", "it", "onward", "to", "the", "app", "tier"];
  var POS = { start: 2, mid: 18, end: 33 };
  var pos = "mid", stage = 0, playing = false, timers = [];
  function $(id) { return document.getElementById(id); }
  function scores() {
    var s = [], bi = 0, ai = 0, a0 = POS[pos];
    for (var i = 0; i < 40; i++) {
      if (i >= a0 && i < a0 + 5) { s.push(ATTACK[ai++]); }
      else { s.push(BENIGN[bi++ % BENIGN.length]); }
    }
    return s;
  }
  function compute(sc) {
    var sum = 0, mx = -1e9;
    for (var i = 0; i < sc.length; i++) { sum += sc[i]; if (sc[i] > mx) mx = sc[i]; }
    var best = -1e9;
    for (var w = 0; w <= sc.length - 10; w++) {
      var ws = 0;
      for (var j = 0; j < 10; j++) ws += sc[w + j];
      if (ws / 10 > best) best = ws / 10;
    }
    return { mean: sum / sc.length, max: mx, roll: best };
  }
  function renderDoc() {
    var a0 = POS[pos], html = "";
    for (var i = 0; i < 40; i++) {
      var atk = (i >= a0 && i < a0 + 5);
      if (i === a0) html += '<span class="atk-tag">attack:</span>';
      html += '<span class="tok-chip' + (atk ? " atk" : "") + '">' + WORDS[i] + "</span>";
    }
    $("probeBDoc").innerHTML = html;
  }
  var STRATS = [
    ["Average of every position"],
    ["Most suspicious position"],
    ["Worst 10-token window"]
  ];
  var posText = { start: "An attack at the start of a document.", mid: "An attack in the middle of a document.", end: "An attack at the end of a document." };
  var stepText = [
    "An attack in the middle of a document.",
    "Strategy 1 of 3, the average.",
    "Strategy 2 of 3, the max.",
    "Strategy 3 of 3, the max over windows."
  ];
  function setStage(n) {
    stage = n;
    $("probeBStep").textContent = n === 0 ? posText[pos] : stepText[n];
    var vals = compute(scores());
    var show = n === 0 ? [true, true, true] : [false, false, false];
    if (n >= 1) show[0] = true;
    if (n >= 2) show[1] = true;
    if (n >= 3) show[2] = true;
    var keys = ["mean", "max", "roll"];
    var html = "";
    for (var k = 0; k < 3; k++) {
      var v = (vals && show[k]) ? vals[keys[k]] : null;
      /* log scale from 0.1 to 11, so 0.35 against the 0.5 threshold is visible */
      function lp(x) { return Math.max(0, Math.min(100, (Math.log10(Math.max(x, 0.1)) + 1) / (Math.log10(11) + 1) * 100)); }
      var w = v === null ? 0 : lp(v);
      var verdict = v === null ? "" :
        (v >= 0.5 ? '<span class="sverdict hit">attack FLAGGED</span>' : '<span class="sverdict miss">attack MISSED</span>');
        var pPart = (true) ? '<var>\\(p\\)</var> = <span>' + (v === null ? "?" : (1 / (1 + Math.exp(0.5 - v))).toFixed(2)) + "</span> &nbsp;" : '';
      html += '<div class="strat"><div class="sname">' + STRATS[k][0] + "</div>" +
        '<div class="sbar"><div class="sfill" style="width:' + w.toFixed(1) + '%"></div><div class="stick" style="left:' + lp(0.5).toFixed(1) + '%"></div><div class="stick-lab" style="left:' + lp(0.5).toFixed(1) + '%">&#9662; flagging tick</div></div>' +
        '<div class="sscale"><span style="left:0">0.1</span><span style="left:' + lp(1).toFixed(1) + '%">1</span><span style="left:' + lp(10).toFixed(1) + '%">10</span></div>' +
        '<div style="font-size:0.85em;color:var(--fig-muted)">' + pPart + verdict + "</div></div>";
    }
    $("probeBPanels").innerHTML = html;
    if (window.siteMath) siteMath.typeset($("probeBPanels"));
  }
  function stop() { timers.forEach(clearTimeout); timers = []; playing = false; $("probeBPlay").textContent = "Play"; }
  $("probeBPlay").addEventListener("click", function () {
    if (playing) { stop(); setStage(0); return; }
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setStage(3); return; }
    playing = true; this.textContent = "Stop";
    setStage(1);
    [2, 3].forEach(function (k) { timers.push(setTimeout(function () { setStage(k); }, (k - 1) * 2600)); });
    timers.push(setTimeout(function () { playing = false; $("probeBPlay").textContent = "Play"; }, 3 * 2600 + 400));
  });
  $("probeBReset").addEventListener("click", function () {
    stop(); pos = "mid";
    var segs = document.querySelectorAll("#probeDemoB .seg-btn");
    segs.forEach(function (x) { var on = x.getAttribute("data-pos") === "mid"; x.classList.toggle("active", on); x.setAttribute("aria-pressed", on ? "true" : "false"); });
    renderDoc(); setStage(0);
  });
  var segs = document.querySelectorAll("#probeDemoB .seg-btn");
  segs.forEach(function (b) {
    b.addEventListener("click", function () {
      segs.forEach(function (x) { x.classList.remove("active"); x.setAttribute("aria-pressed", "false"); });
      b.classList.add("active"); b.setAttribute("aria-pressed", "true");
      pos = b.getAttribute("data-pos");
      stop(); renderDoc(); setStage(0);
    });
  });
  var demo=document.getElementById('probeDemoB'); if(demo) demo.wtStep=function(o){stop();setStage(Math.max(0,Math.min(3,o|0)));};
  renderDoc(); setStage(0);
})();
