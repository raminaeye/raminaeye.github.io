
    (function () {
      var NF = 24, NB = 8;
      var TRI = [0.25, 0.5, 0.75, 1.0, 0.75, 0.5, 0.25];
      function segOf(t) {
        if (t <= 4) return 0;
        if (t === 5) return 1;
        if (t <= 10) return 2;
        if (t <= 13) return 1;
        if (t <= 19) return 3;
        return 0;
      }
      var SEGINFO = [
        { name: 'silence', color: '#95a5a6' },
        { name: 'burst', color: '#e74c3c' },
        { name: 'vowel', color: '#27ae60' },
        { name: 'fricative', color: '#2471a3' }
      ];
      function content(i, j) {
        var d = Math.abs(segOf(i) - segOf(j));
        if (d === 0) return 2.0;
        if (d === 1) return 0.5;
        return -1.0;
      }
      function weights(p) {
        var ss = [], j, mx = -1e9;
        for (j = 0; j < NF; j++) { ss.push(content(p, j)); if (ss[j] > mx) mx = ss[j]; }
        var ws = [], s = 0;
        for (j = 0; j < NF; j++) { var w = Math.exp(ss[j] - mx); ws.push(w); s += w; }
        for (j = 0; j < NF; j++) ws[j] /= s;
        return ws;
      }
      function specVal(t, f) {
        var formant = 1.5 + t * 0.22;
        var v = 0.12 + 0.75 * Math.exp(-Math.pow(f - formant, 2) / 1.4);
        if (t >= 12) v += 0.55 * Math.exp(-Math.pow(f - 5.6, 2) / 1.1);
        else v += 0.30 * Math.exp(-Math.pow(f - 2.4, 2) / 1.1);
        return Math.min(1, v);
      }
      var probe = 12, playing = false, timer = null;
      var pEl = document.getElementById('locP');
      var playBtn = document.getElementById('locPlay');
      function showHowto() {
        var demo = document.getElementById('locDemo');
        if (demo && demo.scrollIntoView) { try { playScrollEnsure(demo); } catch (e) {} }
      }
      var specC = document.getElementById('locSpec'), attnC = document.getElementById('locAttn');
      var noteEl = document.getElementById('locConvNote');
      var INK, PANEL, HEAT_LO, HEAT_HI;
      function hexRgb(hex, fallback) {
        var m = /^#([0-9a-f]{6})$/i.exec(hex || '');
        if (!m) return fallback;
        var n = parseInt(m[1], 16);
        return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
      function refreshTokens() {
        var cssVars = getComputedStyle(document.documentElement);
        INK = cssVars.getPropertyValue('--fig-ink').trim() || '#2c3e50';
        PANEL = cssVars.getPropertyValue('--fig-panel').trim() || '#ffffff';
        HEAT_LO = hexRgb(cssVars.getPropertyValue('--fig-grid').trim(), [238, 242, 248]);
        HEAT_HI = hexRgb(cssVars.getPropertyValue('--fig-blue').trim(), [41, 128, 185]);
      }
      refreshTokens();
      function lerp(a, b, t) { return Math.round(a + (b - a) * t); }
      function heatColor(v) {
        var r = lerp(HEAT_LO[0], HEAT_HI[0], v);
        var g = lerp(HEAT_LO[1], HEAT_HI[1], v);
        var b = lerp(HEAT_LO[2], HEAT_HI[2], v);
        return 'rgb(' + r + ',' + g + ',' + b + ')';
      }
      function drawSpec() {
        var ctx = specC.getContext('2d');
        var W = specC.width, H = specC.height;
        ctx.clearRect(0, 0, W, H);
        /* Keep canvas text near 12 CSS px at any display size. */
        var cssW = specC.clientWidth || W;
        var S = W / cssW;
        var FS = Math.round(12 * S);
        var cw = W / NF, ch = H / NB, t, f;
        for (t = 0; t < NF; t++) {
          for (f = 0; f < NB; f++) {
            ctx.fillStyle = heatColor(specVal(t, f));
            ctx.fillRect(t * cw, H - (f + 1) * ch, cw + 0.5, ch + 0.5);
          }
        }
        var x0 = Math.max(0, probe - 3) * cw, x1 = (Math.min(NF - 1, probe + 3) + 1) * cw;
        /* Conv window as an outline box with the triangular weight curve on
           top of the heat grid, so the spectrogram stays readable. The dashed
           line is the shared probe marker, clipped to the plot rect. */
        ctx.save();
        ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
        ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, Math.round(2 * S));
        ctx.strokeRect(x0, 1, x1 - x0, H - 2);
        var triTop = Math.round(30 * S), triH = Math.round(40 * S), k;
        ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, Math.round(3 * S));
        ctx.beginPath();
        var first = true;
        for (k = -3; k <= 3; k++) {
          var tt = probe + k;
          if (tt < 0 || tt >= NF) continue;
          var px = tt * cw + cw / 2;
          var py = triTop + triH * (1 - TRI[k + 3]);
          if (first) { ctx.moveTo(px, py); first = false; }
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.fillStyle = INK;
        for (k = -3; k <= 3; k++) {
          var tt2 = probe + k;
          if (tt2 < 0 || tt2 >= NF) continue;
          var px2 = tt2 * cw + cw / 2;
          var py2 = triTop + triH * (1 - TRI[k + 3]);
          ctx.beginPath(); ctx.arc(px2, py2, Math.max(2, Math.round(2.5 * S)), 0, 2 * Math.PI); ctx.fill();
        }
        var mx = probe * cw + cw / 2;
        ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1, Math.round(1.5 * S));
        ctx.setLineDash([Math.round(5 * S), Math.round(4 * S)]);
        ctx.beginPath(); ctx.moveTo(mx, 0); ctx.lineTo(mx, H); ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
        /* Probe tag drawn after the marks it annotates. */
        ctx.fillStyle = INK;
        ctx.font = FS + 'px sans-serif'; ctx.textAlign = 'center';
        var ptw = ctx.measureText('probe').width;
        /* the tag sits on top of the dashed probe line it names */
        var ptx = Math.min(W - ptw / 2 - 3, Math.max(ptw / 2 + 3, mx));
        ctx.fillStyle = PANEL;
        ctx.fillRect(ptx - ptw / 2 - 2, Math.round(2 * S), ptw + 4, FS + Math.round(3 * S));
        ctx.fillStyle = INK;
        ctx.fillText('probe', ptx, Math.round(14 * S));
        /* name the triangle: it is the conv's weight per frame */
        var wl = 'weights', wlw = ctx.measureText(wl).width;
        var wlx = Math.min(W - wlw / 2 - 3, Math.max(wlw / 2 + 3, (x0 + x1) / 2));
        var wly = triTop + triH + Math.round(18 * S);
        ctx.fillStyle = PANEL;
        ctx.fillRect(wlx - wlw / 2 - 2, wly - FS, wlw + 4, FS + Math.round(4 * S));
        ctx.fillStyle = INK;
        ctx.fillText(wl, wlx, wly);
      }
      function drawAttn(ws) {
        var ctx = attnC.getContext('2d');
        var W = attnC.width, H = attnC.height;
        ctx.clearRect(0, 0, W, H);
        /* Keep canvas text near 12 CSS px at any display size. */
        var cssW = attnC.clientWidth || W;
        var S = W / cssW;
        var small = cssW < 440;
        var FS = Math.round(12 * S);
        var padB = Math.round((small ? 52 : 44) * S), padT = Math.round(22 * S), plotH = H - padB - padT;
        var padL = Math.round(6 * S), padR = Math.round(6 * S);
        var maxW = 0, j;
        for (j = 0; j < NF; j++) if (ws[j] > maxW) maxW = ws[j];
        var bw = (W - padL - padR) / NF;
        /* Bars colored by phoneme segment. */
        for (j = 0; j < NF; j++) {
          var h = maxW > 0 ? (ws[j] / maxW) * plotH : 0;
          ctx.fillStyle = SEGINFO[segOf(j)].color;
          ctx.fillRect(padL + j * bw + bw * 0.2, H - padB - h, bw * 0.6, h);
        }
        /* Shared probe marker, clipped to the plot rect, then the probe bar
           outline. Both drawn after the bars they annotate. */
        ctx.save();
        ctx.beginPath(); ctx.rect(padL, padT, W - padL - padR, plotH); ctx.clip();
        var mx = padL + probe * bw + bw / 2;
        ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1, Math.round(1.5 * S));
        ctx.setLineDash([Math.round(5 * S), Math.round(4 * S)]);
        ctx.beginPath(); ctx.moveTo(mx, padT); ctx.lineTo(mx, H - padB); ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
        ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, Math.round(2 * S));
        var ph = maxW > 0 ? (ws[probe] / maxW) * plotH : 0;
        ctx.strokeRect(padL + probe * bw + bw * 0.2 - 2, H - padB - ph - 2, bw * 0.6 + 4, ph + 4);
        /* Labels drawn after the marks they annotate. */
        ctx.fillStyle = INK; ctx.font = FS + 'px sans-serif'; ctx.textAlign = 'center';
        var step = small ? 8 : 4;
        for (j = 0; j < NF; j += step) ctx.fillText(j, padL + j * bw + bw / 2, H - Math.round(8 * S));
        /* Segment names under each run of bars, in the run's colour (runs too narrow for the name stay unlabeled). */
        ctx.font = FS + 'px sans-serif';
        var runStart = 0;
        for (j = 1; j <= NF; j++) {
          if (j === NF || segOf(j) !== segOf(runStart)) {
            var nm = SEGINFO[segOf(runStart)].name, rw = (j - runStart) * bw;
            if (ctx.measureText(nm).width <= rw - 2) {
              var col = SEGINFO[segOf(runStart)].color;
              ctx.fillStyle = col === '#95a5a6' ? '#6c7a7d' : (col === '#27ae60' ? '#1e8449' : (col === '#2471a3' ? '#2471a3' : '#c0392b'));
              ctx.fillText(nm, padL + runStart * bw + rw / 2, H - padB + Math.round(16 * S));
            }
            runStart = j;
          }
        }
        ctx.font = FS + 'px sans-serif';
      }
      function render() {
        pEl.value = probe;
        var ws = weights(probe);
        drawSpec(); drawAttn(ws);
        pEl.setAttribute('aria-valuetext', 'probe frame ' + probe);
        noteEl.textContent = 'Probe frame ' + probe + ': the convolution window covers the probe and its close neighbors, with its weight highest at the probe and falling off to each side, while the attention bars give the same top weight to frames of the same sound.';
      }
      function stopPlay(hideMs) {
        playing = false;
        if (timer) { clearTimeout(timer); timer = null; }
        playBtn.textContent = 'Play'; playBtn.setAttribute('aria-label', 'Play, the convolution window demo');
      }
      pEl.addEventListener('input', function () { stopPlay(600); probe = parseInt(pEl.value, 10); render(); });
      playBtn.addEventListener('click', function () {
        if (playing) { stopPlay(2000); return; }
        playing = true; playBtn.textContent = 'Stop'; playBtn.setAttribute('aria-label', 'Stop, the convolution window demo');
        showHowto();
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { stopPlay(); probe = 23; render(); return; }
        probe = 0; render();
        locSchedule();
      });
      /* ---- Reset: stop the sweep, probe back on frame 12 ---- */
      var locResetBtn = document.getElementById('locReset');
      locResetBtn.addEventListener('click', function () {
        stopPlay(600);
        probe = 12;
        render();
      });
      /* Walkthrough stages in narration order: probe inside the vowel, then
         probe on the silence frame at the edge. */
      document.getElementById('locDemo').wtStep = function (ordinal) {
        var stages = [8, 0];
        stopPlay(600);
        probe = stages[Math.max(0, Math.min(stages.length - 1, ordinal | 0))];
        render();
      };
      function locSchedule() {
        timer = setTimeout(function () {
          probe++;
          if (probe > 23) { stopPlay(2000); probe = 23; render(); return; }
          render();
          locSchedule();
        }, 2200);
      }
      /* Redraw with fresh token values when the page theme flips. */
      if (window.MutationObserver) {
        new MutationObserver(function () { refreshTokens(); render(); })
          .observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
      }
      render();
    })();
    