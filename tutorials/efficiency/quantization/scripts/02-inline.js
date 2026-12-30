
     (function () {
       var slider = document.getElementById('bwSlider');
       var bitsEl = document.getElementById('bwBits');
       var snrEl = document.getElementById('bwSnr');
       var canvas = document.getElementById('bwCanvas');

       function draw(n) {
         var bins = Math.pow(2, n);
         var segs = bins - 1; // 2^N levels, 2^N - 1 gaps
         var dpr = window.devicePixelRatio || 1;
         var w = canvas.clientWidth;
         var h = 134;
         if (w <= 0) return;
         canvas.width = Math.round(w * dpr);
         canvas.height = Math.round(h * dpr);
         var ctx = canvas.getContext('2d');
         ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
         ctx.clearRect(0, 0, w, h);
         var FS = 12;
         ctx.font = FS + 'px sans-serif';
         var x0 = 8, x1 = w - 8, bw = x1 - x0;
         var stripY = 52, stripH = 24;
         function V(v) { return x0 + (v + 1.2) / 2.4 * bw; }

         // sample value and its snap to the nearest level
         var sample = 0.37; /* a sample value, shown as 'a value' */
         var lsb = 2.4 / (bins - 1);
         var bi = Math.round((sample + 1.2) / lsb);
         if (bi < 0) bi = 0;
         if (bi > bins - 1) bi = bins - 1;
         var center = -1.2 + bi * lsb;
         var xs = V(sample), xq = V(center);

         // strip background and bin ticks (marks)
         ctx.fillStyle = '#ecf0f1';
         ctx.fillRect(x0, stripY, bw, stripH);
         // highlight the bin the sample falls into, clipped to the strip
         ctx.save();
         ctx.beginPath(); ctx.rect(x0, stripY, bw, stripH); ctx.clip();
         ctx.fillStyle = 'rgba(192, 57, 43, 0.14)';
         ctx.fillRect(V(center - lsb / 2), stripY, bw * lsb / 2.4, stripH);
         ctx.restore();
         ctx.strokeStyle = '#2471a3';
         ctx.lineWidth = 1;
         for (var i = 0; i <= segs; i++) {
           var x = x0 + bw * i / segs;
           ctx.beginPath();
           ctx.moveTo(x, stripY);
           ctx.lineTo(x, stripY + stripH);
           ctx.stroke();
         }
         // bold tick at the nearest bin center, extends below the strip
         ctx.save();
         ctx.beginPath(); ctx.rect(x0, stripY, bw, stripH + 12); ctx.clip();
         ctx.strokeStyle = '#c0392b';
         ctx.lineWidth = 3;
         ctx.beginPath(); ctx.moveTo(xq, stripY); ctx.lineTo(xq, stripY + stripH + 10); ctx.stroke();
         ctx.restore();
         // dashed sample line from its label down through the strip
         ctx.save();
         ctx.beginPath(); ctx.rect(0, 18, w, stripY + stripH - 18); ctx.clip();
         ctx.strokeStyle = '#c0392b';
         ctx.lineWidth = 1.5;
         ctx.setLineDash([5, 4]);
         ctx.beginPath(); ctx.moveTo(xs, 20); ctx.lineTo(xs, stripY + stripH); ctx.stroke();
         ctx.setLineDash([]);
         ctx.restore();

         // error arrow below the strip: true position to snapped center
         var ax0 = xs, ax1 = xq;
         var ay = stripY + stripH + 22;
         var dir = ax1 >= ax0 ? 1 : -1;
         if (Math.abs(ax1 - ax0) < 8) ax1 = ax0 + dir * 8; // minimum visible length
         ctx.strokeStyle = '#c0392b';
         ctx.fillStyle = '#c0392b';
         ctx.lineWidth = 2;
         ctx.beginPath(); ctx.moveTo(ax0, ay); ctx.lineTo(ax1, ay); ctx.stroke();
         function head(px, s) {
           ctx.beginPath();
           ctx.moveTo(px, ay);
           ctx.lineTo(px - s * 5, ay - 3.5);
           ctx.lineTo(px - s * 5, ay + 3.5);
           ctx.closePath(); ctx.fill();
         }
         head(ax0, -dir);
         head(ax1, dir);

         // labels, drawn after all marks
         ctx.textAlign = 'center';
         ctx.textBaseline = 'top';
         var labX = xs;
         var half = ctx.measureText('a value').width / 2;
         if (labX - half < x0) labX = x0 + half;
         if (labX + half > x1) labX = x1 - half;
         ctx.fillText('a value', labX, 4);
         ctx.fillText('rounding error', (ax0 + ax1) / 2, ay + FS * 0.65);
         ctx.fillStyle = '#555';
         ctx.textAlign = 'left';
         ctx.fillText('-1.2', x0, stripY + stripH + FS * 3.5);
         ctx.textAlign = 'center';
         ctx.fillText('0', x0 + bw / 2, stripY + stripH + FS * 3.5);
         ctx.textAlign = 'right';
         ctx.fillText('+1.2', x1, stripY + stripH + FS * 3.5);
       }

       var bwLive = document.getElementById('bwLive');
      var bwLiveTimer = null, bwFirst = true;
       function update() {
        var n = parseInt(slider.value, 10);
         if (isNaN(n)) n = 8;
         n = Math.max(2, Math.min(8, n));
         var snr = 6.02 * n + 1.76;
         bitsEl.textContent = n;
         snrEl.textContent = snr.toFixed(2) + ' dB';
         var snrBar = document.getElementById('bwSnrBar');
         var snrFrac = snr / (6.02 * 8 + 1.76);
         snrBar.style.width = (100 * snrFrac).toFixed(1) + '%';
        snrBar.style.backgroundColor = 'hsl(' + Math.round(125 * snrFrac) + ', 60%, 42%)';
        var levels = Math.pow(2, n);
        var stateTxt = n + ' bits, ' + levels + ' levels';
        slider.setAttribute('aria-valuetext', stateTxt);
        canvas.setAttribute('aria-label',
          'Quantization levels across an example range at ' + stateTxt);
        draw(n);
        if (typeof playing !== 'undefined' && !playing) {
          var pb2 = document.getElementById('bwPlay');
          if (pb2) pb2.textContent = n <= 2 ? 'Play: back to 8' : 'Play: ' + n + ' \u2192 2';
        }
        if (bwFirst) { bwFirst = false; return; }
        if (bwLiveTimer) clearTimeout(bwLiveTimer);
        bwLiveTimer = setTimeout(function () {
          bwLiveTimer = null;
          if (bwLive && bwLive.textContent !== stateTxt + '.')
            bwLive.textContent = stateTxt + '.';
        }, 700);
      }

      slider.addEventListener('input', update);
      var playBtn = document.getElementById('bwPlay');
      var playTimer = null, playing = false;
      function bwPlayLabel() {
        var n = parseInt(slider.value, 10);
        return n <= 2 ? 'Play: back to 8' : 'Play: ' + n + ' \u2192 2';
      }
      function bwStopPlay() {
        playing = false;
        if (playTimer) { clearTimeout(playTimer); playTimer = null; }
        playBtn.textContent = bwPlayLabel();
      }
      (function reserveBwPlayWidth() {
        var prev = playBtn.textContent, max = 0;
        ['Play: 8 \u2192 2', 'Play: back to 8', 'Pause'].forEach(function (t) {
          playBtn.textContent = t;
          max = Math.max(max, playBtn.getBoundingClientRect().width);
        });
        playBtn.textContent = prev;
        playBtn.style.minWidth = Math.ceil(max) + 'px';
      })();
      function bwReduced() {
        return window.matchMedia &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      }
      function bwAdvance() {
        var n = parseInt(slider.value, 10) - 1;
        if (n < 2) { bwStopPlay(); return; }
        slider.value = n;
        update();
        if (n <= 2) { playTimer = setTimeout(bwStopPlay, 3000); return; }
        playTimer = setTimeout(bwAdvance, 3000);
      }
      playBtn.addEventListener('click', function () {
        if (playing) { bwStopPlay(); return; } /* Pause holds the state */
        if (bwReduced()) {
          var n = parseInt(slider.value, 10) - 1;
          if (n < 2) n = 8; /* wrap back to the opening state */
          slider.value = n;
          update();
          return;
        }
        playing = true;
        playBtn.textContent = 'Pause';
        if (parseInt(slider.value, 10) <= 2) {
          slider.value = 8; /* wrap, visible at once */
          update();
          playTimer = setTimeout(bwAdvance, 3000);
          return;
        }
        bwAdvance(); /* first press advances at once */
      });
      slider.addEventListener('input', function () { bwStopPlay(); });
      document.getElementById('bwReset').addEventListener('click', function () {
        bwStopPlay();
        slider.value = 8;
        update();
      });
       window.addEventListener('resize', function () {
         draw(parseInt(slider.value, 10) || 8);
       });
       update();
       var wtDemo = document.getElementById('fig-2');
       if (wtDemo && slider) wtDemo.wtStep = function (ordinal) {
         if (typeof bwStopPlay === 'function') bwStopPlay();
         var lo = +slider.min || 2, hi = +slider.max || lo, stepN = +slider.step || 1;
         slider.value = String(Math.min(hi, lo + Math.max(0, ordinal | 0) * stepN));
         update();
       };
     })();
     