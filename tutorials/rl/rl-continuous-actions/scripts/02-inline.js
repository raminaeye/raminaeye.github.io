
    (function () {
      var T = 2000, TOL = 0.06;
      function best(t) { return [0.8 * Math.sin(t / 97), 0.8 * Math.cos(t / 61)]; }
      function snap(u, k) { var b = 0, d = 9; for (var i = 0; i < k; i++) { var v = -1 + 2 * i / (k - 1); if (Math.abs(v - u) < d) { d = Math.abs(v - u); b = v; } } return b; }
      function band(f) { return f >= 0.6 ? "often" : f >= 0.25 ? "sometimes" : "rarely"; }
      function onGoalShare(k) { var on = 0; for (var t = 0; t < T; t++) { var b = best(t); var p = k ? [snap(b[0], k), snap(b[1], k)] : b; var g = Math.max(Math.abs(p[0] - b[0]), Math.abs(p[1] - b[1])); if (g < TOL) on++; } return on / T; }
      var BASE_X = 150, BASE_Y = 240, L1 = 80, L2 = 70;
      function handPos(tq) {
        var a1 = 0.9 + tq[0] * 0.8;
        var a2 = a1 + tq[1] * 0.8;
        var ex = BASE_X + L1 * Math.cos(a1), ey = BASE_Y - L1 * Math.sin(a1);
        var hx = ex + L2 * Math.cos(a2), hy = ey - L2 * Math.sin(a2);
        return { e: [ex, ey], h: [hx, hy] };
      }
      var levels = 3, mode = "list", t = 0, trail = [];
      var canvas = document.getElementById("rcaArm");
      var ctx = canvas.getContext("2d");
      function tokF(n){var v=getComputedStyle(document.documentElement).getPropertyValue(n).trim();return v||'rgb(128,128,128)';}
      function tokF(n){var v=getComputedStyle(document.documentElement).getPropertyValue(n).trim();return v||'rgb(128,128,128)';}
      function tokF(n){var v=getComputedStyle(document.documentElement).getPropertyValue(n).trim();return v||'rgb(128,128,128)';}
      var out = document.getElementById("rcaOut");
      var gridWrap = document.getElementById("rcaGridWrap");
      var actorWrap = document.getElementById("rcaActorWrap");
      function commanded(tt) { var b = best(tt); return mode === "actor" ? b : [snap(b[0], levels), snap(b[1], levels)]; }
      function rebuildTrail() {
        trail = [];
        for (var tt = T - 480; tt < T; tt += 2) trail.push(handPos(commanded(tt)).h);
      }
      function drawArm() {
        var b = best(t), g = handPos(b).h, pos = handPos(commanded(t));
        /* Backing store at device pixels, drawing stays in 480 by 300
           logical units, so the arm stays sharp on a high density
           phone screen instead of upscaling 480 pixels. */
        var cssW = canvas.getBoundingClientRect().width;
        if (cssW > 0) {
          var bw = Math.round(cssW * (window.devicePixelRatio || 1));
          var bh = Math.round(bw * 300 / 480);
          if (canvas.width !== bw || canvas.height !== bh) { canvas.width = bw; canvas.height = bh; }
          ctx.setTransform(canvas.width / 480, 0, 0, canvas.height / 300, 0, 0);
        }
        ctx.clearRect(0, 0, 480, 300);
        ctx.strokeStyle = tokF("--sym-blue"); ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (var i = 1; i < trail.length; i++) {
          var dx = trail[i][0] - trail[i - 1][0], dy = trail[i][1] - trail[i - 1][1];
          if (dx * dx + dy * dy < 144) { ctx.moveTo(trail[i - 1][0], trail[i - 1][1]); ctx.lineTo(trail[i][0], trail[i][1]); }
        }
        ctx.stroke();
        ctx.fillStyle = tokF("--sym-blue");
        for (var i = 0; i < trail.length; i++) { ctx.beginPath(); ctx.arc(trail[i][0], trail[i][1], 3, 0, Math.PI * 2); ctx.fill(); }
        ctx.beginPath(); ctx.arc(g[0], g[1], 14, 0, Math.PI * 2); ctx.setLineDash([5, 4]); ctx.strokeStyle = tokF("--sym-teal"); ctx.lineWidth = 2; ctx.stroke(); ctx.setLineDash([]);
        ctx.beginPath(); ctx.arc(g[0], g[1], 2.5, 0, Math.PI * 2); ctx.fillStyle = tokF("--sym-teal"); ctx.fill();
        ctx.fillStyle = tokF("--fig-panel"); ctx.strokeStyle = tokF("--fig-muted"); ctx.lineWidth = 1;
        ctx.beginPath(); ctx.rect(BASE_X - 28, BASE_Y + 4, 56, 8); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(BASE_X, BASE_Y); ctx.lineTo(pos.e[0], pos.e[1]); ctx.lineTo(pos.h[0], pos.h[1]);
        ctx.strokeStyle = tokF("--fig-ink"); ctx.lineWidth = 9; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.stroke();
        ctx.beginPath(); ctx.arc(BASE_X, BASE_Y, 9, 0, Math.PI * 2); ctx.fillStyle = tokF("--fig-panel"); ctx.fill(); ctx.lineWidth = 2; ctx.stroke();
        ctx.beginPath(); ctx.arc(pos.e[0], pos.e[1], 7, 0, Math.PI * 2); ctx.fillStyle = tokF("--fig-panel"); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(pos.h[0], pos.h[1], 6, 0, Math.PI * 2); ctx.fillStyle = tokF("--sym-blue"); ctx.fill(); ctx.strokeStyle = tokF("--fig-bg"); ctx.lineWidth = 1.5; ctx.stroke();
      }
      function drawGrid() {
        var g = document.getElementById("rcaDots");
        while (g.firstChild) g.removeChild(g.firstChild);
        var ns = "http://www.w3.org/2000/svg";
        var r = levels <= 4 ? 5 : levels <= 9 ? 3.5 : 2.5;
        for (var i = 0; i < levels; i++) for (var j = 0; j < levels; j++) {
          var c = document.createElementNS(ns, "circle");
          c.setAttribute("cx", 30 + 280 * i / (levels - 1));
          c.setAttribute("cy", 140 - 130 * j / (levels - 1));
          c.setAttribute("r", r);
          c.setAttribute("fill", "#1f618d");
          g.appendChild(c);
        }
      }
      function drawBar() {
        var bar = document.getElementById("rcaBar");
        var wrap = document.getElementById("rcaBarWrap");
        var count = Math.pow(levels, 4);
        // log scale: the list grows from 16 combinations at 2 levels to 65536 at 16,
        // so the bar's width grows with the log of the list size and stays inside the wrap
        var wrapW = wrap.clientWidth || 300;
        var w = Math.max(8, Math.round(wrapW * Math.log(count) / Math.log(65536)));
        var dpr = window.devicePixelRatio || 1;
        bar.width = Math.round(w * dpr); bar.height = Math.round(26 * dpr);
        bar.style.width = w + "px"; bar.style.height = "26px";
        bar.setAttribute("aria-label", count + " combinations in the list over all four torques");
        var bctx = bar.getContext("2d");
        bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        bctx.fillStyle = tokF("--sym-violet");
        var n = Math.floor(w / 7);
        for (var i = 0; i < n; i++) bctx.fillRect(i * 7, 3, 5, 20);
        var tooLong = document.getElementById("rcaTooLong");
        // the list is too long to search once it passes 43 combinations, from 3 levels up;
        // the badge sits on its own line below the bar, so it never covers the bar
        tooLong.hidden = count <= 43;
      }
      function updateArrows(cmd) {
        document.getElementById("rcaArr1").setAttribute("x2", 190 + 110 * cmd[0]);
        document.getElementById("rcaArr2").setAttribute("x2", 190 + 110 * cmd[1]);
      }
      function updateReadout() {
        var f = onGoalShare(mode === "actor" ? 0 : levels);
        out.innerHTML = "the hand stays on the goal <strong>" + band(f) + "</strong>.";
      }
      function setMode(m) {
        mode = m;
        document.getElementById("rcaListBtn").setAttribute("aria-pressed", m === "list" ? "true" : "false");
        document.getElementById("rcaActorBtn").setAttribute("aria-pressed", m === "actor" ? "true" : "false");
        gridWrap.hidden = m === "actor";
        actorWrap.hidden = m === "list";
        document.getElementById("rcaLevels").disabled = m === "actor";
        document.getElementById("rcaSliderNote").hidden = m !== "actor";
        rebuildTrail();
        updateReadout();
      }
      document.getElementById("rcaLevels").addEventListener("input", function (e) {
        levels = +e.target.value;
        drawGrid(); drawBar(); rebuildTrail(); updateReadout();
      });
      document.getElementById("rcaListBtn").addEventListener("click", function () { setMode("list"); });
      document.getElementById("rcaActorBtn").addEventListener("click", function () { setMode("actor"); });
      // Walkthrough stages, one per tool segment: list at 3 levels for the
      // first three segments, list at 16 levels, then actor mode.
      document.getElementById("rcaFig5").wtStep = function (ordinal) {
        var n = Math.round(Number(ordinal));
        if (!isFinite(n)) n = 0;
        n = Math.max(0, Math.min(4, n));
        if (n === 4) { setMode("actor"); return; }
        levels = n === 3 ? 16 : 3;
        document.getElementById("rcaLevels").value = String(levels);
        drawGrid(); drawBar(); setMode("list");
      };
      window.addEventListener("resize", drawBar);
      var motionQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
      var reduceMotion = !!(motionQuery && motionQuery.matches);
      var frameQueued = false;
      function queueFrame() {
        if (!frameQueued && !reduceMotion) { frameQueued = true; requestAnimationFrame(frame); }
      }
      function frame() {
        frameQueued = false;
        var prev = t;
        t = (t + 2) % T;
        if (t < prev) trail = [];
        var cmd = commanded(t);
        trail.push(handPos(cmd).h);
        if (trail.length > 240) trail.shift();
        drawArm();
        if (mode === "actor") updateArrows(cmd);
        queueFrame();
      }
      if (motionQuery && motionQuery.addEventListener) {
        motionQuery.addEventListener("change", function (e) {
          reduceMotion = e.matches;
          if (!reduceMotion) queueFrame();
        });
      }
      if ("MutationObserver" in window) new MutationObserver(function () { drawBar(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
      if ("MutationObserver" in window) new MutationObserver(function () { drawBar(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
      if ("MutationObserver" in window) new MutationObserver(function () { drawBar(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
      drawGrid(); drawBar(); rebuildTrail(); updateReadout(); frame();
    })();
    