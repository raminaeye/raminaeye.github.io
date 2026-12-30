
  (function() {
    // Causal (lower-triangular) weights for the six tokens below. Row i = what token i
    // listened to when it was written. Rows sum to 1. Future cells are 0.
    var TOK = ["the\u2081", "cat", "sat", "on", "the\u2082", "mat"];
    var W = [
      [1.00, 0.00, 0.00, 0.00, 0.00, 0.00],
      [0.42, 0.58, 0.00, 0.00, 0.00, 0.00],
      [0.08, 0.52, 0.40, 0.00, 0.00, 0.00],
      [0.05, 0.12, 0.48, 0.35, 0.00, 0.00],
      [0.08, 0.10, 0.22, 0.28, 0.32, 0.00],
      [0.04, 0.14, 0.30, 0.26, 0.06, 0.20]
    ];
    var current = -1;
    // At rest every row is drawn (the full causal triangle); Play clears the
    // grid and writes the sentence again, one row per word.
    var ALL = [true, true, true, true, true, true];
    var seen = ALL.slice();

    var mini = document.getElementById("causalMini");
    var stats = document.getElementById("causalStats");


    function buildTable() {
      var html = "<tr><th scope=\"col\"></th>";
      TOK.forEach(function(t) { html += "<th scope=\"col\">" + t + "</th>"; });
      html += "</tr>";
      TOK.forEach(function(r, ri) {
        html += '<tr data-row="' + ri + '"><th class="rowhead" scope="row">' + r + "</th>";
        var rev = seen[ri];
        W[ri].forEach(function(v, ci) {
          if (!rev) {
            html += '<td class="pending"></td>';
          } else if (ci > ri) {
            html += '<td class="blocked">0</td>';
          } else {
            var a = Math.min(1, v * 1.6);
            if (a > 0.7) a = Math.max(a, 0.85);
            html += '<td class="' + (a >= 0.9 ? 'wcell-strong' : 'wcell') + '" style="background: rgba(31,97,141,' + a.toFixed(2) + ');color:' + (a >= 0.5 ? '#ffffff' : 'var(--fig-ink)') + ';">' + v.toFixed(2) + '</td>';
          }
        });
        html += "</tr>";
      });
      mini.innerHTML = html;
    }

    function renderStats() {
      reserveCausalStats();
      if (current < 0) {
        stats.textContent = "Each row is built once its word is known, and it reads that word and the words before it.";
        return;
      }
      var seenT = [], masked = [];
      for (var k = 0; k < TOK.length; k++) {
        (k <= current ? seenT : masked).push('"' + TOK[k] + '"');
      }
      stats.textContent = 'Row for "' + TOK[current] + '", built once that word is known, reads ' + seenT.join(", ") +
        (masked.length ? '; ' + masked.join(", ") + (masked.length === 1 ? ' is' : ' are') + ' masked.' : '; nothing is masked, the sentence is complete.');
    }

    /* Scroll-stability (2026-10-09): the stats line lengthens as the sentence
       completes; the final "nothing masked, the sentence is complete" step
       wraps 2->3 lines at 390px, moving the page mid-Play. Reserve the tallest
       variant's height. Follows the r3scroll reserve pattern. */
    function reserveCausalStats() {
      var prev = stats.textContent;
      var all = TOK.map(function (t) { return '"' + t + '"'; }).join(", ");
      stats.textContent = 'Row for "' + TOK[TOK.length - 1] + '", built once that word is known, reads ' + all +
        '; nothing is masked, the sentence is complete.';
      var h = stats.getBoundingClientRect().height;
      stats.textContent = prev;
      stats.style.minHeight = Math.ceil(h) + 'px';
    }

    function select(i) {
      current = i;
      if (i >= 0) { seen[i] = true; }
      buildTable();
      var rows = mini.querySelectorAll("tr[data-row]");
      for (var j = 0; j < rows.length; j++) {
        rows[j].classList.toggle("hl", +rows[j].getAttribute("data-row") === i);
      }
      renderStats();
      drawFlow();
    }

    // Arcs: query chips up top, key chips below. Future tokens greyed out.
    var NS = "http://www.w3.org/2000/svg";
    var flowSvg = document.getElementById("causalFlow");
    var QY = 22, KY = 90, CHW = 88, CHH = 30, PITCH = 102, X0 = 20;
    function chipX(i) { return X0 + i * PITCH + (PITCH - CHW) / 2; }
    function chipCx(i) { return chipX(i) + CHW / 2; }
    var qChips = [], kChipGs = [], arcPaths = [];
    function layoutFlow() {
      var wrapW = (flowSvg.parentNode && flowSvg.parentNode.clientWidth) || 640;
      var Wd = Math.max(300, Math.min(640, wrapW));
      PITCH = Wd / 6; X0 = 0; CHW = Math.max(40, PITCH - 10);
      flowSvg.setAttribute("viewBox", "0 0 " + Wd + " 148");
      for (var i = 0; i < TOK.length; i++) {
        var qr = qChips[i].childNodes[0], qt = qChips[i].childNodes[1];
        qr.setAttribute("x", chipX(i)); qr.setAttribute("width", CHW);
        qt.setAttribute("x", chipCx(i));
        var kr = kChipGs[i].childNodes[0], kt = kChipGs[i].childNodes[1];
        kr.setAttribute("x", chipX(i)); kr.setAttribute("width", CHW);
        kt.setAttribute("x", chipCx(i));
      }
      drawFlow();
    }
    [["known word row", QY - 7], ["words it can read", KY + CHH + 20]].forEach(function(L) {
      var lt = document.createElementNS(NS, "text");
      lt.setAttribute("x", 2); lt.setAttribute("y", L[1]);
      lt.setAttribute("class", "rowlbl");
      lt.textContent = L[0];
      flowSvg.appendChild(lt);
    });
    TOK.forEach(function(t, i) {
      var g = document.createElementNS(NS, "g");
      g.setAttribute("class", "qchip");
      var r = document.createElementNS(NS, "rect");
      r.setAttribute("x", chipX(i)); r.setAttribute("y", QY);
      r.setAttribute("width", CHW); r.setAttribute("height", CHH); r.setAttribute("rx", 6);
      var tx = document.createElementNS(NS, "text");
      tx.setAttribute("x", chipCx(i)); tx.setAttribute("y", QY + 20);
      tx.setAttribute("text-anchor", "middle");
      tx.textContent = t;
      g.appendChild(r); g.appendChild(tx);
      g.setAttribute("tabindex", "0");
      g.setAttribute("role", "button");
      g.setAttribute("aria-label", "Show row for " + t);
      g.addEventListener("click", function() { userSelect(i); });
      g.addEventListener("keydown", function(e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); userSelect(i); }
      });
      flowSvg.appendChild(g);
      qChips.push(g);
    });
    TOK.forEach(function(t, i) {
      var g = document.createElementNS(NS, "g");
      g.setAttribute("class", "kchip");
      var r = document.createElementNS(NS, "rect");
      r.setAttribute("x", chipX(i)); r.setAttribute("y", KY);
      r.setAttribute("width", CHW); r.setAttribute("height", CHH); r.setAttribute("rx", 6);
      r.style.fill = "var(--fig-panel)"; r.style.stroke = "var(--fig-border)";
      var tx = document.createElementNS(NS, "text");
      tx.setAttribute("x", chipCx(i)); tx.setAttribute("y", KY + 20);
      tx.setAttribute("text-anchor", "middle");
      tx.textContent = t;
      g.appendChild(r); g.appendChild(tx);
      flowSvg.appendChild(g);
      kChipGs.push(g);
    });
    for (var ai = 0; ai < TOK.length; ai++) {
      var ap = document.createElementNS(NS, "path");
      ap.setAttribute("class", "arc");
      flowSvg.insertBefore(ap, flowSvg.firstChild);
      arcPaths.push(ap);
    }
    function drawFlow() {
      if (current < 0) {
        for (var k = 0; k < TOK.length; k++) { arcPaths[k].style.display = "none"; }
        for (var q = 0; q < TOK.length; q++) {
          qChips[q].setAttribute("class", "qchip");
          qChips[q].setAttribute("aria-pressed", "false");
          kChipGs[q].setAttribute("class", "kchip");
          kChipGs[q].childNodes[0].style.fill = "var(--fig-panel)";
        }
        return;
      }
      var row = W[current];
      var y0 = QY + CHH, y1 = KY, mid = (y0 + y1) / 2;
      var qx = chipCx(current);
      for (var k = 0; k < TOK.length; k++) {
        var v = row[k], p = arcPaths[k], kx = chipCx(k);
        if (k > current) {
          p.style.display = "none";
        } else {
          p.style.display = "";
          p.setAttribute("d", "M " + qx + "," + y0 + " C " + qx + "," + mid +
            " " + kx + "," + mid + " " + kx + "," + y1);
          p.style.stroke = "var(--fig-violet)";
          p.style.strokeWidth = (0.5 + v * 9).toFixed(1) + "px";
          p.style.strokeOpacity = (0.06 + v * 0.94).toFixed(2);
        }
      }
      for (var q = 0; q < TOK.length; q++) {
        var qc = qChips[q];
        qc.setAttribute("class", "qchip" + (q === current ? " active" : "") + (q > current ? " masked" : ""));
        qc.setAttribute("aria-pressed", q === current ? "true" : "false");
        var kg = kChipGs[q];
        kg.setAttribute("class", "kchip" + (q > current ? " masked" : ""));
        if (q <= current) {
          var a = Math.min(1, row[q] * 1.6);
          kg.childNodes[0].style.fill = "rgba(142,68,173," + a.toFixed(2) + ")";
        } else {
          kg.childNodes[0].style.fill = "";
        }
      }
    }

    // Play: write the sentence left to right, 2200ms per word (stats line changes).
    var playBtn = document.getElementById("causalPlay");
    var playTimer = null;
    function stopPlay(hideMs) {
      if (playTimer) { clearTimeout(playTimer); playTimer = null; }
      playBtn.textContent = "Play"; playBtn.setAttribute('aria-label', 'Play, the causal mask demo');
      playBtn.classList.remove("stop");
    }
    function userSelect(i) { stopPlay(600); select(i); }
    // Reset: stop the walk and return to the opening state:
    // no position selected, full causal triangle drawn.
    document.getElementById("causalReset").addEventListener("click", function() {
      stopPlay(2000);
      seen = ALL.slice();
      select(-1);
    });
    playBtn.addEventListener("click", function() {
      if (playTimer) { stopPlay(2000); return; }
      playBtn.textContent = "Stop"; playBtn.setAttribute('aria-label', 'Stop, the causal mask demo');
      playBtn.classList.add("stop");
      playScrollEnsure(document.getElementById("causalDemo"));
      seen = [false, false, false, false, false, false];
      var i = 0;
      select(i);
      causalSchedule();
      function causalSchedule() {
        playTimer = setTimeout(function() {
          i++;
          if (i >= TOK.length) { stopPlay(2000); return; }
          select(i);
          causalSchedule();
        }, 2200);
      }
    });

    document.getElementById("causalDemo").wtStep = function (ordinal) {
      stopPlay(0);
      seen = ALL.slice();
      select(Math.max(0, Math.min(TOK.length - 1, ordinal | 0)));
    };
    buildTable();
    select(current);
    layoutFlow();
    window.addEventListener("resize", function() { layoutFlow(); });
  })();
  