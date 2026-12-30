
    (function () {
      var NFR = 40;
      var SEGS = [
        [0, 7, 'sil', '#95a5a6'], [8, 15, 'k', '#2471a3'], [16, 29, 'ae', '#27ae60'],
        [30, 31, 't', '#a04000'], [32, 39, 'sil', '#95a5a6']
      ];
      function segOf(t) {
        for (var k = 0; k < SEGS.length; k++) {
          if (t >= SEGS[k][0] && t <= SEGS[k][1]) return SEGS[k];
        }
        return SEGS[0];
      }
      var stride = 2, playing = false, timers = [];
      var inEl = document.getElementById('subIn');
      var outEl = document.getElementById('subOut');
      var statsEl = document.getElementById('subStats');
      var playBtn = document.getElementById('subPlay');
      function showHowto() {
        var demo = document.getElementById('subDemo');
        if (demo && demo.scrollIntoView) { try { playScrollEnsure(demo); } catch (e) {} }
      }
      function buildStrip(el, n, colorFn, titleFn) {
        var html = '';
        for (var t = 0; t < n; t++) {
          html += '<div class="frame-cell" style="background:' + colorFn(t) + ';" title="' + titleFn(t) + '"></div>';
        }
        el.innerHTML = html;
      }
      function render() {
        inEl.setAttribute('role','img'); inEl.setAttribute('aria-label','Input frames: silence, k, ae, t, silence');
        outEl.setAttribute('role','img'); outEl.setAttribute('aria-label','Output frames after folding by stride ' + stride);
        buildStrip(inEl, NFR,
          function (t) { return segOf(t)[3]; },
          function (t) { return 'input frame ' + t + ' (' + segOf(t)[2] + ')'; });
        var m = NFR / stride;
        buildStrip(outEl, m,
          function (t) { return segOf(t * stride)[3]; },
          function (t) { return 'output frame ' + t + ' (merges input ' + (t * stride) + '-' + (t * stride + stride - 1) + ')'; });
        var shift = 10 * stride;
        var phon = 20 / shift;
        var warn = phon < 1
          ? 'the short t burst falls inside one merged frame and can be hidden there.'
          : 'the short t burst still spans its own frame.';
        statsEl.textContent = 'Stride ' + stride + ': ' + NFR + ' frames in, ' + m + ' frames out, and ' + warn;
      }
      function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
      function stopPlay(hideMs) {
        timers.forEach(function (x) { clearTimeout(x); });
        timers = []; playing = false;
        playBtn.textContent = 'Play'; playBtn.setAttribute('aria-label', 'Play, the folding frames demo');
      }
      playBtn.addEventListener('click', function () {
        if (playing) { stopPlay(2000); render(); return; }
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { render(); return; }
        playing = true; playBtn.textContent = 'Stop'; playBtn.setAttribute('aria-label', 'Stop, the folding frames demo');
        showHowto();
        render();
        var m = NFR / stride, wave = 800;
        /* Pure pacing: 800ms per group; cumulative offsets keep the wave moving left to right. */
        var at = [0];
        for (var g = 0; g < m; g++) {
          at.push(at[g] + wave);
        }
        var inCells = inEl.children, outCells = outEl.children;
        for (var g = 0; g < m; g++) {
          (function (gg) {
            later(function () {
              if (!playing) return;
              for (var k = 0; k < stride; k++) inCells[gg * stride + k].classList.add('merging');
              outCells[gg].classList.add('born');
            }, at[gg]);
            later(function () {
              if (!playing) return;
              for (var k = 0; k < stride; k++) inCells[gg * stride + k].classList.remove('merging');
            }, at[gg] + 480);
          })(g);
        }
        later(function () { stopPlay(2000); render(); }, at[m] + 500);
      });
      var btns = document.querySelectorAll('#subDemo .seg-btn[data-s]');
      btns.forEach(function (b) {
        b.addEventListener('click', function () {
          stopPlay(600); render();
          btns.forEach(function (x) { x.classList.remove('active'); x.setAttribute('aria-pressed', 'false'); });
          b.classList.add('active'); b.setAttribute('aria-pressed', 'true');
          stride = parseInt(b.getAttribute('data-s'), 10);
          render();
        });
      });
      /* ---- Reset: stop the wave, stride back to 2 ---- */
      var subResetBtn = document.getElementById('subReset');
      subResetBtn.addEventListener('click', function () {
        stopPlay(600);
        stride = 2;
        btns.forEach(function (x) { var on = x.getAttribute('data-s') === '2'; x.classList.toggle('active', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
        render();
      });
      /* Walkthrough stages in narration order: fours, where the short t
         burst vanishes inside one merged frame, then reset to pairs. */
      document.getElementById('subDemo').wtStep = function (ordinal) {
        var stages = [4, 2];
        stopPlay(600);
        stride = stages[Math.max(0, Math.min(stages.length - 1, ordinal | 0))];
        btns.forEach(function (x) {
          var on = parseInt(x.getAttribute('data-s'), 10) === stride;
          x.classList.toggle('active', on); x.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        render();
      };
      render();
    })();
    