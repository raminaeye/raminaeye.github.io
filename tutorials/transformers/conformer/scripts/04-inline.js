
    (function () {
      var SEGNAMES = ['sil', 'k', 'ae', 't'];
      function segOf(t) {
        if (t <= 1) return 0;
        if (t <= 4) return 1;
        if (t <= 7) return 2;
        if (t <= 10) return 3;
        return 0;
      }
      function segName(t) { return SEGNAMES[segOf(t)]; }
      function content(i, j) {
        var a = segOf(i), b = segOf(j), d = Math.abs(a - b);
        if (d === 0) return 2.0;
        if (d === 1) return 0.5;
        return -1.0;
      }
      function relBias(d) {
        d = Math.abs(d);
        if (d === 0) return 1.0;
        if (d === 1) return 0.5;
        if (d === 2) return 0.25;
        if (d === 3) return 0.1;
        return 0;
      }
      function absWob(t) { return 0.5 * Math.sin(2 * Math.PI * t / 12); }
      var mode = 'rel', shift = 0, query = 5, playing = false, timer = null;
      var flashUntil = 0; /* on-canvas shift acknowledgment expiry timestamp */
      var strip = document.getElementById('attnStrip');
      var qEl = document.getElementById('attnQ');
      var relBtn = document.getElementById('attnRel'), absBtn = document.getElementById('attnAbs');
      var playBtn = document.getElementById('attnPlay');
      var canvas = document.getElementById('attnCanvas');
      var readEl = document.getElementById('attnRead'), noteEl = document.getElementById('attnShiftNote');
      var INK, MUTED, PANEL;
      function refreshTokens() {
        var cssVars = getComputedStyle(document.documentElement);
        INK = cssVars.getPropertyValue('--fig-ink').trim() || '#2c3e50';
        MUTED = cssVars.getPropertyValue('--fig-muted').trim() || '#777';
        PANEL = cssVars.getPropertyValue('--fig-panel').trim() || '#ffffff';
      }
      refreshTokens();
      function showHowto() {
        var demo = document.getElementById('attnDemo');
        if (demo && demo.scrollIntoView) { try { playScrollEnsure(demo); } catch (e) {} }
      }
      function terms(i, j) {
        var c = content(i, j), r;
        if (mode === 'rel') r = relBias(i - j);
        else r = absWob(i + shift) + absWob(j + shift);
        return { c: c, r: r, s: c + r };
      }
      function compute() {
        var ts = [], i, j;
        for (j = 0; j < 12; j++) ts.push(terms(query, j));
        var mx = -1e9;
        for (j = 0; j < 12; j++) if (ts[j].s > mx) mx = ts[j].s;
        var ws = [], wsum = 0;
        for (j = 0; j < 12; j++) { var w = Math.exp(ts[j].s - mx); ws.push(w); wsum += w; }
        for (j = 0; j < 12; j++) ws[j] /= wsum;
        return { ts: ts, ws: ws };
      }
      function contentLabel(i, j) {
        var d = Math.abs(segOf(i) - segOf(j));
        if (d === 0) return 'same ' + segName(i);
        if (d === 1) return 'neighboring sounds';
        return 'different sounds';
      }
      function draw(res) {
        var ctx = canvas.getContext('2d');
        var W = canvas.width, H = canvas.height;
        ctx.clearRect(0, 0, W, H);
        /* Keep canvas text near 12 CSS px at any display size: the canvas is
           drawn at fixed resolution but CSS-shrunk on small screens. */
        var cssW = canvas.clientWidth || W;
        var S = W / cssW;
        var small = cssW < 440;
        var FS = Math.round(12 * S);
        ctx.font = FS + 'px sans-serif';
        var maxW = 0, j;
        for (j = 0; j < 12; j++) if (res.ws[j] > maxW) maxW = res.ws[j];
        /* No y-axis value label: the bars show the shape, and the readout
           below names the top frame. */
        var padL = Math.round(12 * S);
        var padR = Math.round(12 * S);
        var padT = Math.round(36 * S), padB = Math.round(64 * S);
        var plotW = W - padL - padR, plotH = H - padT - padB;
        ctx.strokeStyle = MUTED; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(padL, padT); ctx.lineTo(padL, H - padB); ctx.lineTo(W - padR, H - padB); ctx.stroke();
        var gw = plotW / 12, bw = Math.min(34 * S, gw * 0.58);
        function hatchSeg(x, y, w, h, baseColor) {
          /* Solid base, then white diagonal stripes clipped to the segment:
             hatched means the underlying score term was negative. */
          if (w <= 0 || h <= 0) return;
          ctx.fillStyle = baseColor;
          ctx.fillRect(x, y, w, h);
          ctx.save();
          ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
          ctx.strokeStyle = 'rgba(255,255,255,0.7)';
          ctx.lineWidth = Math.max(1, Math.round(S));
          ctx.beginPath();
          var step = Math.round(6 * S), d;
          for (d = -h; d < w + h; d += step) {
            ctx.moveTo(x + d, y + h + 1);
            ctx.lineTo(x + d + h, y - 1);
          }
          ctx.stroke();
          ctx.restore();
        }
        for (j = 0; j < 12; j++) {
          var cx = padL + gw * j + gw / 2;
          var h = maxW > 0 ? (res.ws[j] / maxW) * plotH : 0;
          var bc = Math.abs(res.ts[j].c), br = Math.abs(res.ts[j].r), tot = bc + br;
          var blueH = tot > 0 ? h * bc / tot : 0, orgH = h - blueH;
          var base = H - padB;
          if (res.ts[j].c < 0) hatchSeg(cx - bw / 2, base - blueH, bw, blueH, '#2471a3');
          else { ctx.fillStyle = '#2471a3'; ctx.fillRect(cx - bw / 2, base - blueH, bw, blueH); }
          if (res.ts[j].r < 0) hatchSeg(cx - bw / 2, base - blueH - orgH, bw, orgH, '#a04000');
          else { ctx.fillStyle = '#a04000'; ctx.fillRect(cx - bw / 2, base - blueH - orgH, bw, orgH); }
          if (j === query) {
            ctx.save();
            ctx.beginPath(); ctx.rect(padL, padT, plotW, plotH); ctx.clip();
            ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, Math.round(2 * S));
            ctx.strokeRect(cx - bw / 2 - 3, base - h - 3, bw + 6, h + 6);
            ctx.restore();
          }
        }
        /* In-canvas key in its own band above the bars. */
        (function () {
          var kx = padL, ky = Math.round(16 * S), sw = Math.round(12 * S), gap = Math.round(5 * S);
          ctx.textAlign = 'left'; ctx.font = FS + 'px sans-serif';
          [['#2471a3', INK, 'content', false], ['#a04000', INK, 'position', false], [MUTED, INK, 'negative', true]].forEach(function (k) {
            if (k[3]) { hatchSeg(kx, ky - sw + Math.round(2 * S), sw, sw, k[0]); }
            else { ctx.fillStyle = k[0]; ctx.fillRect(kx, ky - sw + Math.round(2 * S), sw, sw); }
            kx += sw + gap;
            ctx.fillStyle = k[1]; ctx.fillText(k[2], kx, ky);
            kx += ctx.measureText(k[2]).width + Math.round(14 * S);
          });
          ctx.font = FS + 'px sans-serif';
        })();
        /* Labels drawn after the marks they annotate. */
        ctx.textAlign = 'center';
        for (j = 0; j < 12; j++) {
          var cx2 = padL + gw * j + gw / 2;
          var base2 = H - padB;
          if (!small || j % 2 === 0) {
            ctx.fillStyle = MUTED;
            var lab = j + ' ' + segName(j);
            if (ctx.measureText(lab).width > gw * 1.6) {
              /* Two-line fallback for wide labels. */
              ctx.fillText(String(j), cx2, base2 + Math.round(30 * S));
              ctx.fillText(segName(j), cx2, base2 + Math.round(48 * S));
            } else {
              ctx.fillText(lab, cx2, base2 + Math.round(38 * S));
            }
          }
        }
        /* Shift acknowledgment flash: in relative mode the bars cannot move
           (that is the lesson), so the button press gets a visible on-canvas
           confirmation for ~1.5s instead of a dead-feeling click. */
        if (Date.now() < flashUntil) {
          var fmsg = 'shift +2 frames: attention unchanged (relative encoding)';
          ctx.save();
          ctx.font = FS + 'px sans-serif';
          /* The pill grows with the text: wrap the message by words (a
             bracketed phrase stays whole) to the canvas width, then draw a rounded rectangle tall enough for
             every line (corner radius never more than half the height). */
          var fpad = Math.round(14 * S), flh = Math.round(20 * S);
          var fmax = W - 16 - 2 * fpad;
          var fwords = fmsg.match(/\([^)]*\)|\S+/g), flines = [], fcur = '';
          for (var fwi = 0; fwi < fwords.length; fwi++) {
            var ftry = fcur ? fcur + ' ' + fwords[fwi] : fwords[fwi];
            if (fcur && ctx.measureText(ftry).width > fmax) { flines.push(fcur); fcur = fwords[fwi]; }
            else fcur = ftry;
          }
          if (fcur) flines.push(fcur);
          var ftw = 0;
          for (var fli = 0; fli < flines.length; fli++) {
            var flw = ctx.measureText(flines[fli]).width;
            if (flw > ftw) ftw = flw;
          }
          var fph = flines.length * flh + Math.round(4 * S);
          /* The pill always spans the canvas and is opaque, so no legend text peeks out beside or through it. */
          var fpw = W - 4;
          var fpx = 2, fpy = Math.round(3 * S);
          var fr = Math.min(Math.round(12 * S), fph / 2);
          ctx.fillStyle = INK;
          ctx.beginPath();
          ctx.moveTo(fpx + fr, fpy);
          ctx.lineTo(fpx + fpw - fr, fpy);
          ctx.arc(fpx + fpw - fr, fpy + fr, fr, -Math.PI / 2, 0);
          ctx.lineTo(fpx + fpw, fpy + fph - fr);
          ctx.arc(fpx + fpw - fr, fpy + fph - fr, fr, 0, Math.PI / 2);
          ctx.lineTo(fpx + fr, fpy + fph);
          ctx.arc(fpx + fr, fpy + fph - fr, fr, Math.PI / 2, Math.PI);
          ctx.lineTo(fpx, fpy + fr);
          ctx.arc(fpx + fr, fpy + fr, fr, Math.PI, Math.PI * 1.5);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = PANEL;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          for (var flj = 0; flj < flines.length; flj++) {
            ctx.fillText(flines[flj], W / 2, fpy + Math.round(2 * S) + flh * (flj + 0.5) + Math.round(S / 2));
          }
          ctx.restore();
        }
      }
      function render() {
        var html = '', j;
        for (j = 0; j < 12; j++) {
          html += '<div class="frame-cell' + (j === query ? ' query' : '') + '" data-j="' + j + '">' + j + '<small>' + segName(j) + '</small></div>';
        }
        strip.innerHTML = html;
        qEl.value = query;
        var res = compute();
        draw(res);
        var top = 0;
        for (j = 1; j < 12; j++) if (res.ws[j] > res.ws[top]) top = j;
        var t = res.ts[top];
        var posWord;
        if (mode === 'rel') {
          posWord = t.r < -0.005 ? 'position pulls it down a little' : (t.r > 0.005 ? 'position adds a little for being close by' : 'position adds nothing here');
        } else {
          posWord = t.r < -0.005 ? 'position pulls it down a little' : (t.r > 0.005 ? 'position adds a little for where it sits on the clock' : 'position adds nothing here');
        }
        qEl.setAttribute('aria-valuetext', 'query frame ' + query);
        readEl.textContent = (mode === 'rel' ? 'Relative' : 'Absolute') + ' mode, query frame ' + query + ': frame ' + top + ' (' + segName(top) + ') gets the top weight, ' +
          contentLabel(query, top) + ' on content, and ' + posWord + '.';
        relBtn.classList.toggle('active', mode === 'rel'); relBtn.setAttribute('aria-pressed', mode === 'rel' ? 'true' : 'false');
        absBtn.classList.toggle('active', mode === 'abs'); absBtn.setAttribute('aria-pressed', mode === 'abs' ? 'true' : 'false');
      }
      function setQuery(q) { query = q; render(); }
      var playTimers = [];
      function later(fn, ms) { playTimers.push(setTimeout(fn, ms)); }
      function stopPlay(hideMs) {
        playing = false;
        playTimers.forEach(function (t) { clearTimeout(t); });
        playTimers = [];
        if (timer) { clearInterval(timer); timer = null; }
        playBtn.textContent = 'Play'; playBtn.setAttribute('aria-label', 'Play, the relative positions demo');
      }
      qEl.addEventListener('input', function () { stopPlay(600); setQuery(parseInt(qEl.value, 10)); });
      relBtn.addEventListener('click', function () { stopPlay(600); mode = 'rel'; noteEl.textContent = ''; render(); });
      absBtn.addEventListener('click', function () { stopPlay(600); mode = 'abs'; noteEl.textContent = ''; render(); });
      /* StopPlay-free shift math: only computes and renders. Never touches the Play timer.
         Play's beat sequencer calls this directly. */
      function applyShift() {
        shift += 2;
        render();
        if (mode === 'rel') {
          noteEl.innerHTML = 'Shifting the utterance leaves the bars where they are: same sounds, same distances, same answer.';
        } else {
          noteEl.innerHTML = 'Shifting the utterance moves the bars: same sounds, different answer, just because the clock moved.';
        }
        reserveAttnShiftNote();
      }
      /* Scroll-stability (2026-10-09): the shift note cycles '' -> 4-line
         explanation -> '' across Play beats; without a reserve the div
         breathed 0<->97px mid-Play, moving the page. Reserve the tallest
         variant's height. Follows the r3scroll reserve pattern. */
      function reserveAttnShiftNote() {
        var prev = noteEl.innerHTML, max = 0, i;
        var samples = [
          '',
          'Shifting the utterance leaves the bars where they are: same sounds, same distances, same answer.',
          'Shifting the utterance moves the bars: same sounds, different answer, just because the clock moved.'
        ];
        noteEl.style.minHeight = '';
        for (i = 0; i < samples.length; i++) {
          noteEl.innerHTML = samples[i];
          max = Math.max(max, noteEl.getBoundingClientRect().height);
        }
        noteEl.innerHTML = prev;
        noteEl.style.minHeight = Math.ceil(max) + 'px';
      }
      window.addEventListener('resize', reserveAttnShiftNote);
      /* Play runs the shift experiment itself, four 2600ms beats: relative shift
         (nothing moves), flip to absolute (redistribute), absolute shift (bars move).
         Text-bearing steps need 2000ms+ so the reader can read each note. */
      playBtn.addEventListener('click', function () {
        if (playing) { stopPlay(2000); return; }
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { query = 5; mode = 'abs'; shift = 0; applyShift(); return; }
        playing = true; playBtn.textContent = 'Stop'; playBtn.setAttribute('aria-label', 'Stop, the relative positions demo');
        showHowto();
        var savedQuery = query, savedMode = mode;
        query = 5; mode = 'rel'; shift = 0; noteEl.textContent = '';
        /* Pure pacing: cumulative offsets, one 2600ms beat per step. */
        var t1 = 2600;
        var t2 = t1 + 2600;
        var t3 = t2 + 2600;
        var tEnd = t3 + 2600;
        render();
        /* Beat 1 in relative mode is a deliberate no-op (the bars cannot
           move); give it the same on-canvas flash a manual shift
           shows, so the beat never feels dead. The flash expires before
           beat 2's render, so it cannot leak into absolute mode. */
        later(function () {
          if (!playing) return;
          flashUntil = Date.now() + 700;
          applyShift();
        }, t1);
        /* Standalone (not in playTimers, so stopPlay cannot kill it): redraws
           after the flash expires, clearing a stale pill if the user stopped
           mid-beat. Harmless extra render if Play is still running. */
        setTimeout(function () { render(); }, t1 + 900);
        later(function () { if (!playing) return; mode = 'abs'; noteEl.textContent = ''; render(); }, t2);
        later(function () { if (!playing) return; applyShift(); }, t3);
        later(function () {
          if (!playing) return;
          query = savedQuery; mode = savedMode; shift = 0; noteEl.textContent = '';
          render();
          stopPlay(2000);
        }, tEnd);
      });
      /* ---- Reset: stop the experiment, query back on frame 5, relative mode, zero shift ---- */
      var attnResetBtn = document.getElementById('attnReset');
      attnResetBtn.addEventListener('click', function () {
        stopPlay(600);
        query = 5; mode = 'rel'; shift = 0; flashUntil = 0;
        noteEl.textContent = '';
        render();
      });
      /* Walkthrough stages in narration order: relative mode with the query
         on a vowel frame after the utterance shifts, then absolute mode with
         the same query and the same shift. */
      document.getElementById('attnDemo').wtStep = function (ordinal) {
        var stages = [
          { mode: 'rel', query: 5, shift: 2 },
          { mode: 'abs', query: 5, shift: 2 }
        ];
        var s = stages[Math.max(0, Math.min(stages.length - 1, ordinal | 0))];
        stopPlay(600);
        mode = s.mode; query = s.query; shift = s.shift; flashUntil = 0;
        noteEl.innerHTML = mode === 'rel'
          ? 'Shifting the utterance leaves the bars where they are: same sounds, same distances, same answer.'
          : 'Shifting the utterance moves the bars: same sounds, different answer, just because the clock moved.';
        render();
        reserveAttnShiftNote();
      };
      /* Redraw with fresh token values when the page theme flips. */
      if (window.MutationObserver) {
        new MutationObserver(function () { refreshTokens(); render(); })
          .observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
      }
      render();
      reserveAttnShiftNote();
    })();
    