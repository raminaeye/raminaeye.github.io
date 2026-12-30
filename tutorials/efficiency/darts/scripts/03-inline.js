
/* Bilevel walkthrough: controls, diagram, readout, eq-card last. */
(function () {
  var STAGES = [
    { text: "Every op runs, and the blend mixes them by the architecture weights.",
      lines: [0], edge: true, outer: false, inner: false, bars: [43, 43, 43], harden: false },
    { text: "Alpha moves one step downhill on validation loss; the op weights do not move.",
      lines: [1], edge: false, outer: true, inner: false, bars: [39, 30, 61], harden: false },
    { text: "The op weights move one step downhill on training loss; alpha does not move.",
      lines: [2], edge: false, outer: false, inner: true, bars: [39, 30, 61], harden: false },
    { text: "Each round moves alpha and w once; the strongest op's share grows.",
      lines: [1, 2], edge: true, outer: true, inner: true, bars: [52, 20, 58], harden: false },
    { text: "The blend is gone; each edge keeps one op, and that network is retrained from scratch.",
      lines: [3], edge: true, outer: false, inner: false, bars: [130, 0, 0], harden: true }
  ];
  function el(id) { return document.getElementById(id); }
  var playBtn = el("dwPlay"), prevBtn = el("dwPrev"), nextBtn = el("dwNext"),
      resetBtn = el("dwReset"), stats = el("dwOutcome"),
      dots = Array.prototype.slice.call(document.querySelectorAll("#dwDots .dt-dot"));
  var card = el("dartsWalkEq");
  var cur = 0, timers = [], playing = false, STEP = 3000;
  function setG(id, on) { var g = el(id); if (g) { g.style.opacity = "1"; g.classList.toggle("dw-off", !on); } }
  function show(i) {
    cur = i; var st = STAGES[i];
    setG("dwEdge", st.edge || i === 4); setG("dwOuter", st.outer); setG("dwInner", st.inner);
    ["dwOp0", "dwOp1", "dwOp2"].forEach(function (id, k) {
      var g = el(id); if (g) { g.style.opacity = "1"; g.classList.toggle("dw-off", i === 4 && k !== 0); }
    });
    st.bars.forEach(function (w, k) { el("dwBar" + k).setAttribute("width", String(w)); });
    el("dwHarden").style.opacity = st.harden ? "1" : "0";
    dots.forEach(function (d, j) {
      d.classList.toggle("active", j === i);
      d.setAttribute("aria-pressed", j === i ? "true" : "false");
      if (j === i) d.setAttribute("aria-current", "step"); else d.removeAttribute("aria-current");
    });
    var active = document.activeElement;
    prevBtn.disabled = (i === 0); nextBtn.disabled = (i === STAGES.length - 1);
    if ((active === prevBtn && prevBtn.disabled) || (active === nextBtn && nextBtn.disabled)) dots[i].focus();
    stats.textContent = st.text.replace(/ ([^ ]+)$/, "\u00a0$1");
    card.querySelectorAll(".eq-line").forEach(function (e2) {
      e2.classList.toggle("eq-active", st.lines.indexOf(+e2.getAttribute("data-eqline")) !== -1);
    });
    card.querySelectorAll(".eq-why").forEach(function (e2) {
      e2.classList.toggle("eq-active", st.lines.indexOf(+e2.getAttribute("data-eqline")) !== -1);
    });
  }
  function stop() { timers.forEach(function (t) { clearTimeout(t); }); timers = []; playing = false; playBtn.textContent = "Play"; }
  function play() {
    if (playing) { stop(); return; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      show(cur >= STAGES.length - 1 ? 0 : cur + 1);
      return;
    }
    if (cur >= STAGES.length - 1) show(0);
    playing = true; playBtn.textContent = "Pause";
    function adv() {
      if (!playing) return;
      if (cur >= STAGES.length - 1) { stop(); return; }
      show(cur + 1);
      if (cur >= STAGES.length - 1) { stop(); return; }
      timers.push(setTimeout(adv, STEP));
    }
    timers.push(setTimeout(adv, STEP));
  }
  playBtn.addEventListener("click", play);
  prevBtn.addEventListener("click", function () { stop(); if (cur > 0) show(cur - 1); });
  nextBtn.addEventListener("click", function () { stop(); if (cur < STAGES.length - 1) show(cur + 1); });
  resetBtn.addEventListener("click", function () { stop(); show(0); });
  dots.forEach(function (d, j) { d.addEventListener("click", function () { stop(); show(j); }); });
  show(0);
  var wtDemo = document.getElementById('dartsWalk');
  if (wtDemo) wtDemo.wtStep = function (ordinal) { stop(); show(Math.max(0, Math.min(STAGES.length - 1, ordinal | 0))); };
})();
