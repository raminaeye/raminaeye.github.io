
  (function() {
    var HS = [1, 2, 4, 8, 16];
    var D = 512;
    var slider = document.getElementById("headCount");
        var sliceBar = document.getElementById("hpSlices");
    var segs = [];
    for (var si = 0; si < 16; si++) {
      var sg = document.createElement("div");
      sg.className = "slice-seg";
      sliceBar.appendChild(sg);
      segs.push(sg);
    }
    function fmt(n) { return n.toLocaleString("en-US"); }
    /* neutral slate ramp, head 1 darkest var(--fig-ink) to the last head var(--fig-muted) (3:1 on white); label white or black, 4.5:1 or more */
    function slate(t) {
      var lo = [23, 32, 42], hi = [133, 146, 158], c = [0, 1, 2].map(function (k) { return Math.round(lo[k] + (hi[k] - lo[k]) * t); });
      var L = c.map(function (v) { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
      var Y = 0.2126 * L[0] + 0.7152 * L[1] + 0.0722 * L[2];
      return { bg: "rgb(" + c.join(",") + ")", fg: (1.05 / (Y + 0.05) >= 4.5) ? "var(--fig-panel)" : "var(--fig-ink)" };
    }
    function render() {
      var h = HS[+slider.value];
      slider.setAttribute('aria-valuetext', h + (h === 1 ? ' head' : ' heads'));
      var qkvn = 3 * D * D;
      var outn = D * D;
      var hpReadout = document.getElementById("hpReadout");
      if (hpReadout) hpReadout.textContent = "At model width " + D + ", " + h + (h === 1 ? " head" : " heads") + ", each slice " + (D / h) + " wide, " + fmt(qkvn + outn) + " attention parameters in all.";
      for (var i = 0; i < 16; i++) {
        segs[i].style.display = "flex";
        var sh = slate(h === 1 ? 0 : Math.min(1, i / (h - 1)));
        segs[i].style.backgroundColor = sh.bg;
        segs[i].style.color = sh.fg;
        segs[i].style.width = (i < h ? 100 / h : 0) + "%";
        segs[i].style.borderRightWidth = (i < h - 1) ? "" : "0";
        segs[i].innerHTML = i >= h ? "" : (h <= 4 ? "<span>head " + (i + 1) + "</span>" : String(i + 1));
      }
    }
    slider.addEventListener("input", render);
    render();

    // Play: sweep heads 1 -> 16 at 2200ms per step, watching the total stay pinned.
    var playBtn = document.getElementById("hpPlay");
    var playTimer = null;
    function stopPlay(hideMs) {
      if (playTimer) { clearTimeout(playTimer); playTimer = null; }
      playBtn.textContent = "Play"; playBtn.setAttribute('aria-label', 'Play, the head count demo');
      playBtn.classList.remove("stop");
    }
    slider.addEventListener("input", function () { stopPlay(600); });
    playBtn.addEventListener("click", function() {
      if (playTimer) { stopPlay(2000); return; }
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { slider.value = HS.length - 1; render(); return; }
      playBtn.textContent = "Stop"; playBtn.setAttribute('aria-label', 'Stop, the head count demo');
      playBtn.classList.add("stop");
      playScrollEnsure(document.getElementById("headParams"));
      var idx = 0;
      function step() {
        slider.value = idx;
        render();
        var bill = document.getElementById("hpBill");
        bill.classList.remove("bill-pulse");
        void bill.offsetWidth;
        bill.classList.add("bill-pulse");
        idx++;
        if (idx >= HS.length) { stopPlay(2000); }
      }
      function hpSchedule() {
        playTimer = setTimeout(function () {
          step();
          if (playTimer) hpSchedule();
        }, 2200);
      }
      step();
      hpSchedule();
    });
    // Reset: stop the sweep and put the slider back on 8 heads.
    document.getElementById("hpReset").addEventListener("click", function() {
      stopPlay(2000);
      slider.value = 3;
      render();
    });
    /* walkthrough stages: sixteen heads, one head, default eight heads */
    document.getElementById("headParams").wtStep = function (ordinal) {
      var stages = [4, 0, 3];
      stopPlay();
      slider.value = stages[Math.max(0, Math.min(stages.length - 1, ordinal | 0))];
      render();
    };
  })();
  