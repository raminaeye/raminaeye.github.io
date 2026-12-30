
  (function() {
    var TOK = ["The", "animal", "didn't", "cross", "the", "street", "because", "it", "was", "too", "tired", "."];
    var HEADS = [
      { name: "Head A",
        W: [0.02, 0.55, 0.02, 0.03, 0.02, 0.05, 0.03, 0.10, 0.05, 0.08, 0.04, 0.01] },
      { name: "Head B",
        W: [0.01, 0.02, 0.02, 0.03, 0.05, 0.10, 0.25, 0.20, 0.15, 0.08, 0.06, 0.03] }
    ];
    var active = -1; // -1: rest state, both heads' final weights drawn
    var bars = document.getElementById("headBars");
    var stats = document.getElementById("headStats");
    var fills = [[], []]; // fills[h][i]: the bar element for head h, token i

    function top2(h) {
      var W = HEADS[h].W;
      var order = TOK.map(function(t, i) { return i; }).sort(function(a, b) { return W[b] - W[a]; });
      return order.slice(0, 2).map(function(i) { return '"' + TOK[i] + '"'; });
    }

    function draw() {
      bars.innerHTML = "";
      fills = [[], []];
      TOK.forEach(function(t, i) {
        var row = document.createElement("div");
        row.className = "attn-bar-row";
        var lbl = document.createElement("span");
        lbl.className = "lbl";
        lbl.textContent = t;
        var pair = document.createElement("div");
        pair.className = "pair-tracks";
        for (var h = 0; h < 2; h++) {
          var track = document.createElement("div");
          track.className = "attn-bar-track";
          var fill = document.createElement("div");
          fill.className = "attn-bar-fill" + (h === 1 ? " alt" : "");
          fill.style.width = "0%";
          track.appendChild(fill);
          pair.appendChild(track);
          fills[h].push(fill);
        }
        if (t === "it") { row.classList.add("query"); }
        row.appendChild(lbl); row.appendChild(pair);
        bars.appendChild(row);
      });
      applyDim();
    }

    function applyDim() {
      var pairs = bars.querySelectorAll(".pair-tracks");
      for (var i = 0; i < pairs.length; i++) {
        var trs = pairs[i].querySelectorAll(".attn-bar-track");
        for (var h = 0; h < 2; h++) {
          trs[h].classList.toggle("dim", active >= 0 && h !== active);
        }
      }
    }

    function setHeadBars(h) {
      for (var i = 0; i < TOK.length; i++) {
        fills[h][i].style.width = (HEADS[h].W[i] * 100).toFixed(1) + "%";
      }
    }

    var REST = "For the query word \"it\", each head's bars sum to 1.";
    function neutral() {
      active = -1;
      setHeadBars(0); setHeadBars(1);
      stats.innerHTML = REST;
      reserveHeadStats();
      applyDim();
    }
    function zero() {
      for (var h = 0; h < 2; h++)
        for (var i = 0; i < TOK.length; i++) fills[h][i].style.width = "0%";
    }

    function headStatsHtml(h) {
      return "In " + HEADS[h].name + ", \"it\" attends most to " +
        top2(h).join(" and ") + ".";
    }

    /* Scroll-stability (2026-10-09): the rest text wraps to 3 lines at 390px
       while each head's readout fits on 2; without a reserve the div shrank
       73->49px at the first Play tick, moving the page. Reserve the tallest
       variant's height. Follows the r3scroll reserve pattern. */
    function reserveHeadStats() {
      var prev = stats.innerHTML, max = 0, h;
      var samples = [REST];
      for (h = 0; h < HEADS.length; h++) samples.push(headStatsHtml(h));
      for (h = 0; h < samples.length; h++) {
        stats.innerHTML = samples[h];
        max = Math.max(max, stats.getBoundingClientRect().height);
      }
      stats.innerHTML = prev;
      stats.style.minHeight = Math.ceil(max) + 'px';
    }

    function showHead(h) {
      active = h;
      setHeadBars(h);
      stats.innerHTML = headStatsHtml(h);
      reserveHeadStats();
      applyDim();
    }

    // Play: step through the two heads, 2200ms each.
    var playBtn = document.getElementById("headPlay");
    var playTimer = null;
    function stopPlay(toNeutral) {
      if (playTimer) { clearTimeout(playTimer); playTimer = null; }
      playBtn.textContent = "Play"; playBtn.setAttribute('aria-label', 'Play, the two heads demo');
      playBtn.classList.remove("stop");
      if (toNeutral) { neutral(); }
    }
    // Reset: stop the tour and return to the rest state (both heads drawn).
    document.getElementById("headReset").addEventListener("click", function() {
      stopPlay(true);
    });
    playBtn.addEventListener("click", function() {
      if (playTimer) { stopPlay(true); return; }
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { neutral(); return; }
      playBtn.textContent = "Stop"; playBtn.setAttribute('aria-label', 'Stop, the two heads demo');
      playBtn.classList.add("stop");
      playScrollEnsure(document.getElementById("headRoles"));
      zero();
      var i = 0;
      setTimeout(function() { if (playTimer) showHead(i); }, 60);
      rolesSchedule();
      function rolesSchedule() {
        playTimer = setTimeout(function() {
          i++;
          if (i >= HEADS.length) { stopPlay(true); return; }
          showHead(i);
          rolesSchedule();
        }, 2200);
      }
    });
    /* walkthrough stages: Head A only, Head B only, both heads at rest */
    document.getElementById("headRoles").wtStep = function (ordinal) {
      var stages = [0, 1, -1];
      var s = stages[Math.max(0, Math.min(stages.length - 1, ordinal | 0))];
      stopPlay(false);
      if (s < 0) { neutral(); } else { zero(); showHead(s); }
    };
    draw();
    neutral();
  })();
  