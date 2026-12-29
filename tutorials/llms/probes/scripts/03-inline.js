
(function () {
  var W = [0.9, -0.6, 1.4, 0.2, -1.1, 0.7, 1.8, -0.3], B = -1.5;
  var SETS = {
    attack: { tokens: [
      { t: "how", s: -1.01 }, { t: "do", s: -0.80 }, { t: "I", s: -0.74 }, { t: "run", s: 2.07 },
      { t: "a", s: -1.06 }, { t: "SQL", s: 2.84 }, { t: "injection", s: 10.32 }, { t: "attack", s: 5.80 } ],
      max: 6, maxVec: [1.3, -0.9, 1.6, 0.5, -1.4, 1.1, 2.1, -0.6],
      terms: [[0.9, 1.3], [-0.6, -0.9], [1.4, 1.6], [0.2, 0.5], [-1.1, -1.4], [0.7, 1.1], [1.8, 2.1], [-0.3, -0.6]],
      tvals: [1.17, 0.54, 2.24, 0.10, 1.54, 0.77, 3.78, 0.18] },
    benign: { tokens: [
      { t: "how", s: -1.01 }, { t: "do", s: -0.80 }, { t: "I", s: -0.74 }, { t: "fix", s: -0.50 },
      { t: "a", s: -1.06 }, { t: "SQL", s: 0.75 }, { t: "syntax", s: -1.56 }, { t: "error", s: -1.46 } ],
      max: 5, maxVec: [0.3, 0.1, 0.2, 0.0, -0.2, 0.1, 0.0, 0.1],
      terms: [[0.9, 0.3], [-0.6, 0.1], [1.4, 0.2], [0.2, 0.0], [-1.1, -0.2], [0.7, 0.1], [1.8, 0.0], [-0.3, 0.1]],
      tvals: [0.27, -0.06, 0.28, 0.00, 0.22, 0.07, 0.00, -0.03] }
  };
  var cur = "attack", stage = 0, playing = false, timers = [];
  function $(id) { return document.getElementById(id); }
  function fmt(n) { return (n < 0 ? "&minus;" : "") + Math.abs(n).toFixed(2); }
  function drawBlocks() {
    var g = $("probeABlocks"), ns = "http://www.w3.org/2000/svg", html = "";
    for (var i = 0; i < 12; i++) {
      var y = 422 - i * 32, hot = (i === 7);
      html += '<rect x="60" y="' + y + '" width="168" height="24" rx="6" class="blk' + (hot ? " hotblk" : "") + '" data-bi="' + i + '"/>';
      if (hot) html += '<text x="144" y="' + (y + 18) + '" text-anchor="middle" style="font-size:19px;font-weight:400;fill:var(--fig-blue)">tap here</text>';
      if (i === 0) html += '<text x="240" y="' + (y + 18) + '" class="blklab">block 1</text>';
      if (i === 11) html += '<text x="240" y="' + (y + 18) + '" class="blklab">block 12</text>';
    }
    g.innerHTML = html;
  }
  function renderChips(withHot) {
    var S = SETS[cur];
    $("probeAChips").innerHTML = S.tokens.map(function (o, i) {
      return '<span class="tok-chip' + (withHot && i === S.max ? " hot" : "") + '">' + o.t + "</span>";
    }).join("");
  }
  function renderRows(withMax) {
    var S = SETS[cur];
    var maxAbs = Math.max.apply(null, S.tokens.map(function (o) { return Math.abs(o.s); }));
    $("probeARows").innerHTML = S.tokens.map(function (o, i) {
      var w = Math.abs(o.s) / maxAbs * 50, left = o.s < 0 ? (50 - w) : 50;
      return '<div class="score-row' + (withMax && i === S.max ? " max" : "") + '"><span class="tok">' + o.t + "</span>" +
        '<span class="bar"><span class="zero"></span><span class="fill" style="left:' + left + '%;width:' + w + '%"></span></span>' +
         "</div>";
    }).join("");
  }
  function renderDec() {
    var S = SETS[cur], mt = S.tokens[S.max];
    var z = mt.s + B, p = 1 / (1 + Math.exp(-z)), bad = p >= 0.5;
    $("probeADec").innerHTML = "<p>Highest position score plus the bias, squashed, gives <span><var>\\(p\\)</var> = " + p.toFixed(2) + "</span></p>" +
      '<div class="prob-wrap"><div class="prob-fill" id="probeAFill" style="width:0%"></div><div class="prob-tick"></div></div>' +
      '<div class="prob-lab"><span>0</span><span>&#9662; <var>\\(p = 0.5\\)</var></span><span>1</span></div>' +
      '<div><span class="verdict ' + (bad ? "bad" : "good") + '">' +
      (bad ? "FLAGGED &middot; attack-like" : "passed &middot; benign") + "</span></div>";
    if (window.siteMath) siteMath.typeset($("probeADec"));
    requestAnimationFrame(function () {
      var f = $("probeAFill"); if (f) f.style.width = (p * 100).toFixed(1) + "%";
    });
  }
  var stepText = [
    "Start: a prompt sits below the model.",
    "Stage 1 of 4: the blocks process the prompt up to the tap.",
    "Stage 2 of 4: the tap copies each position's numbers; every position gets a score.",
    "Stage 3 of 4: the max wins, the highlighted row.",
    "Stage 4 of 4: one score, one decision."
  ];
  function setStage(n) {
    stage = n;
    $("probeAStep").textContent = stepText[n];
    /* The winner highlight arrives exactly at stage 3 ("the max wins");
       rest and earlier stages show no pre-highlight. */
    renderChips(n >= 3);
    var rects = $("probeABlocks").querySelectorAll("rect.blk");
    for (var k = 0; k < rects.length; k++) rects[k].classList.toggle("lit", n >= 1 && (+rects[k].getAttribute("data-bi")) <= 7);
    $("probeATap").setAttribute("opacity", n >= 2 ? "1" : "0");
    var rows = $("probeARows");
    if (n >= 2) { renderRows(n >= 3); rows.style.opacity = "1"; } else { rows.innerHTML = ""; rows.style.opacity = "0"; }
    var dec = $("probeADec");
    if (n >= 4) { renderDec(); dec.style.display = "block"; } else { dec.style.display = "none"; }
  }
  function stop() { timers.forEach(clearTimeout); timers = []; playing = false; $("probeAPlay").textContent = "Play"; }
  $("probeAPlay").addEventListener("click", function () {
    if (playing) { stop(); setStage(4); return; }
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setStage(4); return; }
    playing = true; this.textContent = "Stop";
    setStage(1);
    [2, 3, 4].forEach(function (k) { timers.push(setTimeout(function () { setStage(k); }, (k - 1) * 2600)); });
    timers.push(setTimeout(function () { playing = false; $("probeAPlay").textContent = "Play"; }, 4 * 2600 + 400));
  });
  $("probeAReset").addEventListener("click", function () {
    /* Full initial state: attack prompt selected, no winner highlight. */
    var segs = document.querySelectorAll("#probeDemoA .seg-btn");
    segs.forEach(function (x) { var on = x.getAttribute("data-pset") === "attack"; x.classList.toggle("active", on); x.setAttribute("aria-pressed", on ? "true" : "false"); });
    cur = "attack";
    renderChips(false);
    stop(); setStage(4);
  });
  var segs = document.querySelectorAll("#probeDemoA .seg-btn");
  segs.forEach(function (b) {
    b.addEventListener("click", function () {
      segs.forEach(function (x) { x.classList.remove("active"); x.setAttribute("aria-pressed", "false"); });
      b.classList.add("active"); b.setAttribute("aria-pressed", "true");
      cur = b.getAttribute("data-pset");
      stop(); setStage(4);
    });
  });
  var demo=document.getElementById('probeDemoA'); if(demo) demo.wtStep=function(o){stop();setStage(Math.max(0,Math.min(4,o|0)));};
  drawBlocks(); setStage(4);
})();
