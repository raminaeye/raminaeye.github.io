
    (function() {
      var D = 768, L = 12, MODEL = 125000000;
      var ranks = [1, 2, 4, 8, 16, 32, 64];
      var easy = [88.0, 90.5, 92.0, 92.1, 92.1, 92.1, 92.1];
      var hard = [70.0, 74.0, 79.0, 84.0, 87.5, 89.5, 90.5];
            /* Drawn accuracy values are in the easy and hard arrays above and no accuracy number is printed. */
      var easyFT = 92.5, hardFT = 91.5;
      var yMin = 68, yMax = 94;

      var svg = document.getElementById('rankChart');
      var hw = document.getElementById('hwChart');
      var NS = 'http://www.w3.org/2000/svg';
      function el(name, attrs) {
        var e = document.createElementNS(NS, name);
        for (var k in attrs) e.setAttribute(k, attrs[k]);
        return e;
      }
      function label(x, y, s, cls, anchor) {
        var t = el('text', {x: x, y: y, 'class': cls, 'text-anchor': anchor || 'middle'});
        t.textContent = s;
        return t;
      }
      function fmt(n) { return n.toLocaleString('en-US'); }

      /* Sweep (b): measure the widest tick label instead of guessing padL. */
      var measureCtx = null;
      function textW(s, px) {
        try {
          if (!measureCtx) measureCtx = document.createElement('canvas').getContext('2d');
          measureCtx.font = px + 'px sans-serif';
          var w = measureCtx.measureText(s).width;
          if (isFinite(w) && w > 0) return w;
        } catch (e) {}
        return s.length * px * 0.62;
      }
      /* Center desiredCx, clamped so a w-wide item stays inside [m, VBW-m].
         Sweep (b): two-line fallback for wide labels is handled by the
         callers; this keeps one-line labels on the plot. */
      function clampCx(desiredCx, w, VBW, m) {
        var lo = m + w / 2, hi = VBW - m - w / 2;
        if (lo > hi) return VBW / 2;
        return Math.min(hi, Math.max(lo, desiredCx));
      }

      /* ---------------- accuracy-vs-rank chart ---------------- */
      var geom = null, dyn = {};
      function pathFor(data, X, Y) {
        return data.map(function(a, i) {
          return (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(a).toFixed(1);
        }).join(' ');
      }
      function renderChart() {
        while (svg.firstChild) svg.removeChild(svg.firstChild);
        var cw = svg.clientWidth || 640;
        var mobile = cw < 520;
        /* Sweep (d): the viewBox tracks the measured CSS width, so one unit
           is one CSS pixel and 13px type is exactly 13px effective at 390px. */
        var VBW = Math.max(280, Math.round(cw));
        var VBH = mobile ? Math.round(VBW * 0.74) : Math.round(VBW * 0.5); /* phone: shorter plot (tall-tools 2026-11-01) */
        svg.setAttribute('viewBox', '0 0 ' + VBW + ' ' + VBH);
        var yTicks = mobile ? [70, 80, 90] : [70, 75, 80, 85, 90];
        var maxTickW = 0, i;
                var tickTxt = function (k) { return k === 0 ? 'lower accuracy' : (k === yTicks.length - 1 ? 'higher accuracy' : ''); };
        maxTickW = textW('higher accuracy', 13);
        var ML = Math.ceil(maxTickW) + 14;
        ML += 22; /* lane for the rotated y-axis title */
                var ftETxt = 'FT';
        var ftHTxt = 'FT';
        var MR = Math.ceil(Math.max(textW(ftETxt, 12), textW(ftHTxt, 12))) + 22;
        var MT = mobile ? 14 : 16, MB = mobile ? 56 : 46;
        var PW = VBW - ML - MR, PH = VBH - MT - MB;
        function X(ii) { return ML + ii * PW / 6; }
        function Y(a) { return MT + PH - (a - yMin) * PH / (yMax - yMin); }
        geom = {ML: ML, MR: MR, MT: MT, MB: MB, PW: PW, PH: PH,
                VBW: VBW, VBH: VBH, mobile: mobile, X: X, Y: Y};

        var a, t;
        for (i = 0; i < yTicks.length; i++) {
          a = yTicks[i];
          svg.appendChild(el('line', {x1: ML, y1: Y(a), x2: VBW - MR, y2: Y(a), 'class': 'grid'}));
                    t = label(ML - 8, Y(a) + 4.5, tickTxt(i), 'tick-label', 'end');
          svg.appendChild(t);
        }
        svg.appendChild(label(ML + PW / 2, VBH - 8, 'LoRA rank (log scale)', 'axis-label'));
        var titleX = Math.max(14, ML - maxTickW - 18);
        var yl = label(titleX, MT + PH / 2, 'task accuracy', 'axis-label');
        yl.setAttribute('transform', 'rotate(-90 ' + titleX + ' ' + (MT + PH / 2) + ')');
        svg.appendChild(yl);
        /* Dashed full-fine-tune lines, then their direct right-edge labels.
           Sweep (a): labels are drawn after the marks they annotate. */
        svg.appendChild(el('line', {x1: ML, y1: Y(easyFT), x2: VBW - MR, y2: Y(easyFT),
                                   'class': 'ft-line', stroke: 'var(--fig-blue)'}));
        svg.appendChild(el('line', {x1: ML, y1: Y(hardFT), x2: VBW - MR, y2: Y(hardFT),
                                   'class': 'ft-line', stroke: 'var(--fig-amber)'}));
        var le = label(VBW - MR + 14, Y(easyFT) - 4, ftETxt, 'ft-label', 'start');
        le.setAttribute('fill', 'var(--fig-blue)');
        le.setAttribute('dominant-baseline', 'central');
        var lh = label(VBW - MR + 14, Y(hardFT) + 5, ftHTxt, 'ft-label', 'start');
        lh.setAttribute('fill', 'var(--fig-amber)');
        lh.setAttribute('dominant-baseline', 'central');
        svg.appendChild(le);
        svg.appendChild(lh);
        /* Curves (empty until revealed), then the selection line, then dots, then rings on top.
           Sweep (c): the accuracy curves are the reveal, so they stay off the
           chart until Play or the slider calls for them. */
        dyn.curveE = el('path', {d: '', 'class': 'curve-easy'});
        dyn.curveH = el('path', {d: '', 'class': 'curve-hard'});
        svg.appendChild(dyn.curveE);
        svg.appendChild(dyn.curveH);
        dyn.selLine = el('line', {'class': 'sel-line'});
        svg.appendChild(dyn.selLine);
        dyn.dotsE = [];
        dyn.dotsH = [];
        for (i = 0; i < ranks.length; i++) {
          (function(idx) {
            var dot1 = el('circle', {cx: X(idx), cy: Y(easy[idx]), r: 4.5, fill: 'var(--fig-blue)'});
            var dot2 = el('circle', {cx: X(idx), cy: Y(hard[idx]), r: 4.5, fill: 'var(--fig-amber)'});
            dot1.style.display = 'none';
            dot2.style.display = 'none';
            dyn.dotsE.push(dot1);
            dyn.dotsH.push(dot2);
            svg.appendChild(dot1);
            svg.appendChild(dot2);
          })(i);
        }
        /* Legend in place: the curve names sit beside their curves, the
           dashed-line name sits above the dashed lines. On phones the
           legend sat on the FT labels baseline, so it moves to the
           bottom margin below the plot, clear of the FT labels. */
        var halo = 'paint-order:stroke;stroke:var(--fig-panel);stroke-width:4px;stroke-linejoin:round';
        var ftKey = label(ML + 4, mobile ? VBH - 28 : Y(easyFT) - 8, 'dashed = full fine-tune' + (mobile ? ' (FT)' : ''), 'legend-text', 'start');
        ftKey.setAttribute('style', halo);
        svg.appendChild(ftKey);
        dyn.labE = label(X(0) + 4, Y(easy[0]) + (mobile ? 17 : 24), 'easy task', 'curve-name', 'start');
        if (mobile) {
          /* Phone: the shorter plot leaves no room for one line before the
             hard curve's ring at the middle rank, so the name wraps onto two lines. */
          dyn.labE.textContent = '';
          var te1 = el('tspan', {x: X(0) + 4}); te1.textContent = 'easy';
          var te2 = el('tspan', {x: X(0) + 4, dy: 15}); te2.textContent = 'task';
          dyn.labE.appendChild(te1); dyn.labE.appendChild(te2);
        }
        dyn.labE.setAttribute('style', 'fill:var(--fig-blue);' + halo);
        dyn.labH = label(X(3) + 8, Y(hard[3]) + 28, 'hard task', 'curve-name', 'start');
        dyn.labH.setAttribute('style', 'fill:var(--fig-amber);' + halo);
        dyn.labE.style.display = 'none';
        dyn.labH.style.display = 'none';
        svg.appendChild(dyn.labE);
        svg.appendChild(dyn.labH);
        dyn.ringE = el('circle', {'class': 'sel-ring', r: 7});
        dyn.ringH = el('circle', {'class': 'sel-ring', r: 7});
        dyn.ringE.style.display = 'none';
        dyn.ringH.style.display = 'none';
        svg.appendChild(dyn.ringE);
        svg.appendChild(dyn.ringH);
      }

      /* Reveal ranks 0..i on the chart; i < 0 clears the curves back to empty. */
      function drawRankReveal(i) {
        var g = geom;
        if (!g || !dyn.curveE) { return; }
        dyn.curveE.setAttribute('d', i < 0 ? '' : pathFor(easy.slice(0, i + 1), g.X, g.Y));
        dyn.curveH.setAttribute('d', i < 0 ? '' : pathFor(hard.slice(0, i + 1), g.X, g.Y));
        var k;
        for (k = 0; k < ranks.length; k++) {
          var vis = k <= i ? '' : 'none';
          dyn.dotsE[k].style.display = vis;
          dyn.dotsH[k].style.display = vis;
        }
        var rv = i < 0 ? 'none' : '';
        dyn.labE.style.display = rv;
        dyn.labH.style.display = rv;
        dyn.ringE.style.display = rv;
        dyn.ringH.style.display = rv;
      }

      /* ---------------- squeeze-flow hallway diagram ---------------- */
      var hwGeom = null, hwDyn = {};
      var dispH = 40, targetH = 40, targetR = 8;
      var dots = [];
      /* Dot positions are generated inside the corridor in placeDots
         below, so no spread helper is needed: a dot outside the orange
         hallway would teach the wrong containment. */
      function renderHallway() {
        while (hw.firstChild) hw.removeChild(hw.firstChild);
        dots = [];
        var cw = hw.clientWidth || 640;
        var mobile = cw < 520;
        var VBW = Math.max(280, Math.round(cw));
        var VBH = mobile ? 178 : 250; /* phone: tall enough to hold the two-line largest-rank tag above the corridor (tall-tools 2026-11-01) */
        hw.setAttribute('viewBox', '0 0 ' + VBW + ' ' + VBH);
        var S = mobile ? 72 : 130;
        var colW = mobile ? 22 : 38;
        var m = mobile ? 12 : 24, gap = mobile ? 8 : 14;
        var centerY = mobile ? 96 : 120;
        var wX = m;
        var plusX = wX + S + gap + 10;
        var inX = wX + S + gap + 20 + gap;
        var cX = inX + colW + gap;
        var oX = VBW - m - colW;
        var cLen = oX - gap - cX;
        var top = centerY - S / 2;
        var g = {S: S, colW: colW, m: m, centerY: centerY, wX: wX, plusX: plusX,
                 inX: inX, cX: cX, oX: oX, cLen: cLen, top: top,
                 VBW: VBW, VBH: VBH, mobile: mobile};
        hwGeom = g;

        /* Sweep (c): clip the animated dots to the flow region. */
        var defs = el('defs', {});
        var clip = el('clipPath', {id: 'hwFlowClip'});
        clip.appendChild(el('rect', {x: inX - 4, y: top - 6,
                                     width: (oX + colW + 4) - (inX - 4), height: S + 12}));
        defs.appendChild(clip);
        hw.appendChild(defs);

        /* Guide lines at the input's full width: at the largest rank the corridor
           visibly meets them, which is the punchline. */
        hw.appendChild(el('line', {x1: inX, y1: top, x2: oX + colW, y2: top, 'class': 'hw-guide'}));
        hw.appendChild(el('line', {x1: inX, y1: top + S, x2: oX + colW, y2: top + S, 'class': 'hw-guide'}));

        hw.appendChild(el('rect', {x: wX, y: top, width: S, height: S, rx: 6, 'class': 'hw-frozen'}));
        var plus = label(plusX, centerY, '+', 'hw-op');
        plus.setAttribute('dominant-baseline', 'central');
        plus.setAttribute('font-size', mobile ? 20 : 26);
        hw.appendChild(plus);
        hw.appendChild(el('rect', {x: inX, y: top, width: colW, height: S, rx: 4, 'class': 'hw-col'}));
        hwDyn.corridor = el('rect', {x: cX, y: centerY - dispH / 2, width: cLen,
                                     height: dispH, rx: 4, 'class': 'hw-corridor'});
        hw.appendChild(hwDyn.corridor);
        hw.appendChild(el('rect', {x: oX, y: top, width: colW, height: S, rx: 4, 'class': 'hw-col'}));

        var dg = el('g', {'clip-path': 'url(#hwFlowClip)'});
        var nDots = mobile ? 10 : 14, k;
        for (k = 0; k < nDots; k++) {
          var dc = el('circle', {r: mobile ? 3 : 3.4, 'class': 'hw-dot'});
          dg.appendChild(dc);
          dots.push({el: dc, p: k / nDots, v: 0.20 + (k % 3) * 0.035,
                     j: (((k * 0.6180339887) % 1) * 2 - 1)});
        }
        hw.appendChild(dg);

        /* Sweep (a): every label is drawn after the marks it annotates. */
        var lx = wX + S / 2;
        hw.appendChild(label(lx, top + S + 20, 'W frozen', 'hw-label'));
        /* In/out labels sit below their columns on every screen: the rotated
           in-column labels used to sit on top of the corridor and its dots. */
        hw.appendChild(label(inX + colW / 2, top + S + 20, '768 in', 'hw-label'));
        hw.appendChild(label(oX + colW / 2, top + S + 20, '768 out', 'hw-label'));
        var corrLab = label(cX + cLen / 2, top + S + 38, (mobile ? 'corridor width grows with r' : 'trainable corridor, width grows with r (log scale)'), 'hw-tag');
        hw.appendChild(corrLab);

        /* largest-rank punchline tag above the corridor; two lines on mobile. */
        hwDyn.tag = el('g', {});
        if (mobile) {
          var t1 = label(VBW / 2, top - 44, 'largest rank:', 'hw-tag');
          var t2 = label(VBW / 2, top - 28, 'still a fraction of the dense matrix', 'hw-tag');
          t1.setAttribute('font-size', 12);
          t2.setAttribute('font-size', 12);
          hwDyn.tag.appendChild(t1);
          hwDyn.tag.appendChild(t2);
        } else {
          var tagTxt = 'largest rank: still a fraction of the dense matrix';
          var tagW = textW(tagTxt, 13);
          var t0 = label(clampCx(cX + cLen / 2, tagW, VBW, m), top - 14, tagTxt, 'hw-tag');
          hwDyn.tag.appendChild(t0);
        }
        hwDyn.tag.style.display = 'none';
        hw.appendChild(hwDyn.tag);
      }

      var lastT = 0, hwRunning = false;
      /* Sweep (c): the dots hold fixed positions (no ambient motion at rest);
         only the corridor height eases toward its target, then the loop stops. */
      function placeDots() {
        var g = hwGeom, k;
        if (!g) { return; }
        /* Every dot belongs to the update, so every dot is generated
           inside the orange corridor itself: x stays within the corridor
           length and y stays within the rank-scaled corridor height
           (dispH), with the dot radius and a small pad kept inside the
           stroke. At the lowest rank the corridor is thinner than the dot spread
           used before, so the usable half height floors at 0 and the dots
           sit on the center line instead of escaping above or below. */
        for (k = 0; k < dots.length; k++) {
          var d = dots[k];
          var rDot = parseFloat(d.el.getAttribute('r')) || 3.4;
          var pad = rDot + 1;
          var usableW = Math.max(0, g.cLen - 2 * pad);
          var usableHalfH = Math.max(0, dispH / 2 - pad);
          var x = g.cX + pad + d.p * usableW;
          var y = g.centerY + d.j * usableHalfH;
          d.el.setAttribute('cx', x.toFixed(1));
          d.el.setAttribute('cy', y.toFixed(1));
          d.el.setAttribute('opacity', Math.min(1, d.p * 10, (1 - d.p) * 10).toFixed(2));
        }
      }
      function hwKick() {
        if (!hwRunning) { hwRunning = true; lastT = 0; requestAnimationFrame(hwTick); }
      }
      function hwTick(t) {
        var dt = Math.min(0.05, ((t - lastT) / 1000) || 0.016);
        lastT = t;
        dispH += (targetH - dispH) * Math.min(1, dt * 9);
        if (Math.abs(targetH - dispH) < 0.3) dispH = targetH;
        var g = hwGeom;
        if (g) {
          hwDyn.corridor.setAttribute('y', (g.centerY - dispH / 2).toFixed(1));
          hwDyn.corridor.setAttribute('height', Math.max(0.5, dispH).toFixed(1));
          hwDyn.tag.style.display = (targetR === 64 && dispH > targetH - 1.5) ? '' : 'none';
          placeDots();
        }
        if (dispH !== targetH) {
          requestAnimationFrame(hwTick);
        } else {
          hwRunning = false;
        }
      }

      /* (sizeBadge removed: the param badge is now HTML below the diagram.) */

      /* ---------------- wiring ---------------- */
      var slider = document.getElementById('rankSlider');
      var rankValueEl = document.getElementById('rankValue');
      var statsEl = document.getElementById('rankStats');
      var playBtn = document.getElementById('rankPlay');
      var playTimer = null;
      // The curves show at rest (r = 8) and follow the slider.
      var revealed = true;

      function stopPlay() {
        statsEl.setAttribute('aria-live', 'polite');
        if (playTimer) { clearTimeout(playTimer); playTimer = null; }
        playBtn.textContent = 'Play';
        playBtn.classList.remove('playing');
      }

      playBtn.addEventListener('click', function() {
                if (playTimer) { stopPlay(); return; }
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          revealed = true; slider.value = 6; update(); return;
        }
        /* Always start the sweep from the lowest rank. */
        statsEl.setAttribute('aria-live', 'off');
        revealed = true;
        slider.value = 0;
        update();
        playBtn.textContent = 'Stop';
        playBtn.classList.add('playing');
        /* Standing widget-layout rule: the How-to caption sits below the
           tool, so bring it into view when Play starts. */
        playScrollEnsure(document.getElementById('rankDemo'));
        /* Chained timeout: one rank tick every 2600ms, slow enough to read
           the hallway, chart, and verdict at each stop. */
        function rankSchedule(){
          playTimer = setTimeout(function(){
            var i = parseInt(slider.value, 10);
            if (isNaN(i)) i = 0;
            if (i >= 6) { stopPlay(); return; }
            slider.value = i + 1;
            update();
            rankSchedule();
          }, 2600);
        }
        rankSchedule();
      });

      function verdict(r) {
        if (r <= 2) return 'Here the lowest ranks leave even the easy task short; in the paper GPT-3 setting, LoRA found the lowest ranks enough.';
                if (r === 4) return 'The easy task has levelled off. The hard task is still well short of full fine-tuning.';
        if (r === 8) return 'The easy task sits next to full fine-tuning. The hard task still wants more rank.';
        if (r === 64) return 'Per square 768 matrix, as many trained weights as one bottleneck adapter of width 64, still only a fraction of the dense matrix.';
        var n = Math.round(Math.log(r / 4) / Math.LN2);
        return 'The easy task stopped improving ' + (n === 2 ? 'two' : 'three') + ' settings ago; the hard task still gains accuracy.';
      }

      function update() {
        var i = parseInt(slider.value, 10);
        if (isNaN(i) || i < 0) i = 0;
        if (i > 6) i = 6;
        var r = ranks[i];
        if (rankValueEl) rankValueEl.textContent = String(r);
        slider.setAttribute('aria-valuetext', 'rank ' + r);
        var X = geom.X, Y = geom.Y;
        dyn.selLine.setAttribute('x1', X(i));
        dyn.selLine.setAttribute('x2', X(i));
        dyn.selLine.setAttribute('y1', geom.MT);
        dyn.selLine.setAttribute('y2', geom.MT + geom.PH);
        dyn.ringE.setAttribute('cx', X(i));
        dyn.ringE.setAttribute('cy', Y(easy[i]));
        dyn.ringH.setAttribute('cx', X(i));
        dyn.ringH.setAttribute('cy', Y(hard[i]));
        targetR = r;
        targetH = hwGeom.S * (Math.log(r) / Math.LN2 + 1) / 7;
        hwKick();
        drawRankReveal(revealed ? i : -1);
        if (!revealed) {
          statsEl.innerHTML =
            'At this rank the easy task sits next to full fine-tuning while the hard task still wants more rank.';
          if (window.siteMath) siteMath.typeset(statsEl);
          reserveRankStats();
          return;
        }
        statsEl.innerHTML = rankStatsHtml(i);
        reserveRankStats();
      }
      function rankStatsHtml(i) {
        return 'Rank r = ' + ranks[i] + '. ' + verdict(ranks[i]);
      }
      /* Scroll-stability (2026-10-09): the revealed stats grow as r sweeps
         and the div grows with them, moving the page mid-Play. Reserve
         the tallest variant's height. Follows the r3scroll reserve pattern. */
      function reserveRankStats() {
        var prev = statsEl.innerHTML, max = 0, i;
        var rest = 'At this rank the easy task sits next to full fine-tuning while the hard task still wants more rank.';
        statsEl.innerHTML = rest;
        max = Math.max(max, statsEl.getBoundingClientRect().height);
        for (i = 0; i < ranks.length; i++) {
          statsEl.innerHTML = rankStatsHtml(i);
          max = Math.max(max, statsEl.getBoundingClientRect().height);
        }
        statsEl.innerHTML = prev;
        statsEl.style.minHeight = Math.ceil(max) + 'px';
      }
      slider.addEventListener('input', function() { stopPlay(); revealed = true; update(); });
      /* walkthrough stages: lowest rank, highest rank, default rank 8 */
      document.getElementById('rankDemo').wtStep = function (ordinal) {
        var stages = [0, 6, 3];
        stopPlay(); revealed = true;
        slider.value = String(stages[Math.max(0, Math.min(stages.length - 1, ordinal | 0))]);
        update();
      };
      /* Reset: stop the sweep and put the slider back on r = 8, chart cleared. */
      document.getElementById('rankReset').addEventListener('click', function() {
        stopPlay();
        slider.value = 3;
        update();
      });

      var lastCW = 0, lastMode = '', rzT = null;
      function checkResize() {
        var cw = svg.clientWidth || 640;
        var mode = cw < 520 ? 'm' : 'd';
        if (mode !== lastMode || Math.abs(cw - lastCW) > 40) {
          lastMode = mode;
          lastCW = cw;
          renderChart();
          renderHallway();
          update();
          placeDots();
        }
      }
      if (typeof window !== 'undefined' && window.addEventListener) {
        window.addEventListener('resize', function() {
          if (rzT) clearTimeout(rzT);
          rzT = setTimeout(checkResize, 200);
        });
      }
      lastCW = svg.clientWidth || 640;
      lastMode = lastCW < 520 ? 'm' : 'd';
      renderChart();
      renderHallway();
      update();
      placeDots();
      hwKick();
    })();

    