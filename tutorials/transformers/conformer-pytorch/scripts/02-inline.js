
    (function () {
      var NFR = 12;
      var C = 4, L = 2, t = 6, playing = false, timer = null;
      var grid = document.getElementById('streamGrid');
      var lEl = document.getElementById('streamL');
      var playBtn = document.getElementById('streamPlay');
      function showHowto() {
        var demo = document.getElementById('streamDemo');
        if (demo && demo.scrollIntoView) { try { playScrollEnsure(demo); } catch (e) {} }
      }
      var statsEl = document.getElementById('streamStats');
      var audioBar = document.getElementById('streamAudio');
      var emitBar = document.getElementById('streamEmit'), emitVal = document.getElementById('streamEmitVal');
      var cells = [];
      (function build() {
        var html = '<div class="mask-corner" title="rows: query frame i, columns: key frame j">i\\j</div>';
        for (var j = 0; j < NFR; j++) html += '<div class="mask-lab">' + j + '</div>';
        for (var i = 0; i < NFR; i++) {
          html += '<div class="mask-lab" data-row="' + i + '">' + i + '</div>';
          for (var j2 = 0; j2 < NFR; j2++) {
            html += '<div class="mask-cell" data-i="' + i + '" data-j="' + j2 + '"></div>';
          }
        }
        grid.innerHTML = html;
        var dom = grid.querySelectorAll('.mask-cell');
        for (var k = 0; k < dom.length; k++) {
          var ci = Math.floor(k / NFR), cj = k % NFR;
          if (!cells[ci]) cells[ci] = [];
          cells[ci][cj] = dom[k];
        }
      })();
      function chunkEnd(i) { return (Math.floor(i / C) + 1) * C - 1 + L; }
      function needed(i) { return Math.min(NFR - 1, chunkEnd(i)); }
      function visible(i, j) { return j <= needed(i); }
      function isEmitted(i) { return t >= needed(i); }
      function emittedCount() {
        var n = 0;
        for (var i = 0; i < NFR; i++) if (isEmitted(i)) n++;
        return n;
      }
      function render() {
        for (var i = 0; i < NFR; i++) {
          for (var j = 0; j < NFR; j++) {
            var c = cells[i][j];
            c.classList.toggle('lit', visible(i, j));
            c.classList.toggle('emitted', isEmitted(i));
            c.classList.toggle('audio', i === t && !isEmitted(i));
          }
          var rl = grid.querySelector('.mask-lab[data-row="' + i + '"]');
          if (rl) {
            rl.classList.toggle('row-emitted', isEmitted(i));
            rl.classList.toggle('row-audio', i === t && !isEmitted(i));
          }
        }
        var lastStart = Math.floor((NFR - 1) / C) * C;
        var endNote = (C < NFR && lastStart + C - 1 + L > NFR - 1) ? ', except near the clip\'s end, where the look-ahead frames past the clip do not exist, so the last frames wait less.' : '';
        var full = C - 1 + L, msg;
        if (full === 0) {
          msg = 'Chunk 1, look-ahead 0: the true causal triangle. Each frame becomes ready the moment it arrives, with 0 ms mask wait.';
        } else if (C === NFR) {
          msg = 'Chunk 12 is the whole clip: every frame waits for the last frame, so the first frame waits longest and the last waits nothing. Look-ahead has nothing left to wait for.';
        } else if (C === 1) {
          msg = 'Chunk 1: each frame waits only for its look-ahead frames.';
        } else {
          msg = 'In a full chunk the first frame waits longest, for the rest of its chunk plus the look-ahead, and the last frame waits only for the look-ahead.';
        }
        if (endNote) msg = msg.replace(/\.$/, '') + endNote;
        lEl.disabled = (C === NFR);
        var heard = t < 0 ? 0 : Math.min(NFR, t + 1);
        var em = emittedCount();
        var firstWait = Math.max(0, C - 1 + L) * 40, lastWait = L * 40;
        var waitText = C === NFR ? 'first frame waits ' + ((NFR - 1) * 40) + ' ms and last frame waits 0 ms in this clip' : 'first frame waits ' + firstWait + ' ms, last frame waits ' + lastWait + ' ms in a full chunk';
        statsEl.textContent = 'Chunk ' + C + ', look-ahead ' + L + ': ' + waitText + '. Heard ' + heard + ' of 12 frames, frames ready ' + em + ' of 12. ' + msg;
        lEl.setAttribute('aria-valuetext', L + ' look-ahead frames');
        grid.setAttribute('aria-label', 'Streaming attention mask grid: rows are query frames 0 to 11, columns are key frames 0 to 11. Chunk ' + C + ', look-ahead ' + L + ', heard ' + heard + ' of 12 frames, frames ready ' + em + ' of 12' + (t >= 0 ? ', frame ' + t + ' arriving now' : ', no frame arriving yet') + '.');
        audioBar.style.width = (100 * heard / NFR).toFixed(1) + '%';
        emitBar.style.width = (100 * em / NFR).toFixed(1) + '%';
        emitVal.textContent = em + ' / 12';
        document.getElementById('streamAudioVal').textContent = heard + ' / 12';
        document.getElementById('streamStep').disabled = (t >= NFR - 1);
      }
      function stopPlay(hideMs) {
        statsEl.setAttribute('aria-live', 'polite');
        playing = false;
        if (timer) { clearTimeout(timer); timer = null; }
        playBtn.textContent = 'Play';
      }
      function step() {
        t++;
        if (t >= NFR - 1) { stopPlay(2000); t = NFR - 1; }
        render();
      }
      function streamSchedule() {
        timer = setTimeout(function () {
          step();
                    if (timer) streamSchedule();
        }, 2200);
      }
      playBtn.addEventListener('click', function () {
        if (playing) { stopPlay(2000); return; }
        playing = true; playBtn.textContent = 'Stop';
        statsEl.setAttribute('aria-live', 'off');
        showHowto();
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { stopPlay(); t = NFR - 1; render(); return; }
        t = -1; render();
        streamSchedule();
      });
      document.getElementById('streamStep').addEventListener('click', function () { stopPlay(600); step(); });
      /* ---- Reset: stop everything, chunk back at 4, look-ahead back at 2, cursors cleared ---- */
      document.getElementById('streamReset').addEventListener('click', function () {
        stopPlay(600);
        C = 4; L = 2; t = 6;
        cbtns.forEach(function (x) { var on = x.getAttribute('data-c') === '4'; x.classList.toggle('active', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
        lEl.value = '2';
        render();
      });
      lEl.addEventListener('input', function () { stopPlay(600); L = parseInt(lEl.value, 10); t = -1; render(); });
      var cbtns = document.querySelectorAll('#streamDemo .seg-btn[data-c]');
      cbtns.forEach(function (b) {
        b.addEventListener('click', function () {
          stopPlay(600);
          cbtns.forEach(function (x) { x.classList.remove('active'); x.setAttribute('aria-pressed', 'false'); });
          b.classList.add('active'); b.setAttribute('aria-pressed', 'true');
          C = parseInt(b.getAttribute('data-c'), 10);
          t = -1; render();
        });
      });
      /* walkthrough stages: small chunk, large chunk, more look-ahead, default state */
      document.getElementById('streamDemo').wtStep = function (ordinal) {
        var stages = [[2, 2, 6], [12, 2, 6], [4, 4, 6], [4, 2, 6]];
        var s = stages[Math.max(0, Math.min(stages.length - 1, ordinal | 0))];
        stopPlay(600); C = s[0]; L = s[1]; t = s[2];
        cbtns.forEach(function (x) { var on = x.getAttribute('data-c') === String(C); x.classList.toggle('active', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
        lEl.value = String(L); render();
      };
      render();
    })();
    