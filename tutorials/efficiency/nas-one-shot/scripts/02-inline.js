
/* SPOS walkthrough: controls, diagram, readout. No eq-card on this page. */
(function () {
  var STAGES = [
    { text: "One path is sampled through the supernet, one op on each layer.",
      path: "A", checks: [], cls: false, winner: false },
    { text: "One batch runs through that path only, and its loss is computed.",
      path: "A", checks: [], cls: false, winner: false },
    { text: "Only the weights that path used move, and the shared classifier moves on every step.",
      path: "A", checks: ["A"], cls: true, winner: false },
    { text: "A fresh path is sampled each step, so every op is trained over many steps.",
      path: "B", checks: ["A"], cls: false, winner: false },
    { text: "The subnets are scored with the shared weights, the winner is picked, and it is retrained from scratch.",
      path: "C", checks: ["A", "B"], cls: true, winner: true }
  ];
  var PATHS = { A: ["spos-L1-5", "spos-L2-s", "spos-L3-3"],
                B: ["spos-L1-3", "spos-L2-5", "spos-L3-s"],
                C: ["spos-L1-5", "spos-L2-3", "spos-L3-3"] };
  var ALL = ["spos-L1-3", "spos-L1-5", "spos-L1-s", "spos-L2-3", "spos-L2-5",
             "spos-L2-s", "spos-L3-3", "spos-L3-5", "spos-L3-s"];
  function el(id) { return document.getElementById(id); }
  var playBtn = el("sposPlay"), prevBtn = el("sposPrev"), nextBtn = el("sposNext"),
      resetBtn = el("sposReset"), stats = el("sposOutcome"),
      dots = Array.prototype.slice.call(document.querySelectorAll("#sposDots .dt-dot"));
  var cur = 0, timers = [], playing = false, STEP = 3000;
  function lit(id, on) {
    var r = el(id); if (!r) return;
    r.setAttribute("style", on ? "fill:#e8f6f3;stroke:#0e6b59;stroke-width:2.5px"
                               : "fill:#fbfcfd;stroke:#bdc3c7;stroke-width:1.4px");
  }
  function show(i) {
    cur = i; var st = STAGES[i];
    ALL.forEach(function (id) { lit(id, PATHS[st.path].indexOf(id) !== -1); });
    ["A", "B", "C"].forEach(function (p) {
      var g = el("sposPath" + p); if (g) g.style.opacity = (p === st.path) ? "1" : ".25";
    });
    ["A", "B"].forEach(function (p) {
      var g = el("sposChecks" + p); if (g) g.style.opacity = (st.checks.indexOf(p) !== -1) ? "1" : "0";
    });
    el("sposClass").style.opacity = "1";
    el("sposWinner").style.opacity = st.winner ? "1" : "0";
    dots.forEach(function (d, j) {
      d.classList.toggle("active", j === i);
      d.setAttribute("aria-pressed", j === i ? "true" : "false");
      if (j === i) d.setAttribute("aria-current", "step"); else d.removeAttribute("aria-current");
    });
    var active = document.activeElement;
    prevBtn.disabled = (i === 0); nextBtn.disabled = (i === STAGES.length - 1);
    if ((active === prevBtn && prevBtn.disabled) || (active === nextBtn && nextBtn.disabled)) dots[i].focus();
    stats.textContent = st.text.replace(/ ([^ ]+)$/, "\u00a0$1");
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
  var wtDemo = document.getElementById('sposWalk');
  if (wtDemo) wtDemo.wtStep = function (ordinal) { stop(); show(Math.max(0, Math.min(STAGES.length - 1, ordinal | 0))); };
})();
