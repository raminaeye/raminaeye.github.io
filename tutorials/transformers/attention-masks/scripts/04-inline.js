
  (function () {
    var grid = document.getElementById('maskGrid');
    var stats = document.getElementById('maskStats');
    var btns = document.querySelectorAll('#maskDemo .demo-buttons button');
    var padSlider = document.getElementById('padCount');
    var playBtn = document.getElementById('maskPlay');
    var playTimer = null;
    var MODES = ['none', 'causal', 'padding'];
    function stopPlay(hideMs) {
      if (playTimer) { clearTimeout(playTimer); playTimer = null; }
      playBtn.textContent = "Play"; playBtn.setAttribute('aria-label', 'Play, the mask step by step demo');
      playBtn.classList.remove("stop");
    }
    var ORD = ['first', 'second', 'third', 'fourth', 'fifth'];
    function ordJoin(n) { return n.length < 2 ? n.join('') : n.slice(0, -1).join(', ') + ' and ' + n[n.length - 1]; }
    function render(mode) {
      var P = +padSlider.value;
      var rows = grid.querySelectorAll('tbody tr');
      for (var i = 0; i < rows.length; i++) {
        var cells = rows[i].querySelectorAll('td');
        for (var j = 0; j < cells.length; j++) {
          var isBlocked = (mode === 'causal' && j > i) || (mode === 'padding' && j >= 5 - P);
          cells[j].classList.toggle('mask-blocked', isBlocked);
          cells[j].classList.toggle('mask-allowed', !isBlocked);
          cells[j].textContent = isBlocked ? '-\u221e' : '0';
        }
      }
      for (var k = 0; k < btns.length; k++) {
        btns[k].classList.toggle('active', btns[k].getAttribute('data-mode') === mode);
        btns[k].setAttribute('aria-pressed', btns[k].getAttribute('data-mode') === mode ? 'true' : 'false');
      }
      var padNames = [];
      for (var c = 5 - P; c < 5; c++) { padNames.push(ORD[c]); }
      function padNote(n) {
        return (n.length === 1 ? 'The ' + n[0] + ' key is padding' : 'The ' + ordJoin(n) + ' keys are padding') +
          ' added so every sequence in the batch has the same length, ignored by every query. Padding query outputs still need leaving out of the loss and any pooling.';
      }
      var notes = {
        none: P === 0 ? 'With no mask, every query sees every key, the whole sentence at once.' : 'With no mask, every query sees every key, including the ' + P + ' padding ' + (P === 1 ? 'key' : 'keys') + ' at the end.',
        causal: (P <= 2
          ? 'With the causal mask, the third query cannot read the fourth or fifth key, because in generation those tokens do not exist yet when the third is being built.'
          : 'With the causal mask, every query is blocked from the keys after it.') + (P === 0 ? '' : ' This view has no padding mask, so later queries can still read the padding keys.'),
        padding: P === 0
          ? 'With 0 padding tokens, the padding mask blocks nothing.'
          : padNote(padNames)
      };
      stats.textContent = notes[mode];
      document.getElementById('padCountOut').textContent = P;
      padSlider.setAttribute('aria-valuetext', P + (P === 1 ? ' padding token' : ' padding tokens'));
      reserveMaskStats();
    }

    /* Scroll-stability (2026-10-09): the three mask notes wrap to different
       heights at 390px (73<->97px); without a reserve the div breathed as Play
       cycled the modes, moving the page. Reserve the tallest variant's height.
       Follows the r3scroll reserve pattern. */
    function reserveMaskStats() {
      var prev = stats.textContent, max = 0, i, P;
      var samples = [
        'With no mask, every query sees every key, including the 4 padding keys at the end.',
        'With the causal mask, the third query cannot read the fourth or fifth key, because in generation those tokens do not exist yet when the third is being built. This view has no padding mask, so later queries can still read the padding keys.'
      ];
      for (P = 0; P <= 4; P++) {
        if (P === 0) {
          samples.push('With 0 padding tokens, the padding mask blocks nothing.');
        } else {
          var names = [];
          for (i = 5 - P; i < 5; i++) names.push(ORD[i]);
          samples.push((names.length === 1 ? 'The ' + names[0] + ' key is padding' : 'The ' + ordJoin(names) + ' keys are padding') + ' added so every sequence in the batch has the same length, ignored by every query. Padding query outputs still need leaving out of the loss and any pooling.');
        }
      }
      for (i = 0; i < samples.length; i++) {
        stats.textContent = samples[i];
        max = Math.max(max, stats.getBoundingClientRect().height);
      }
      stats.textContent = prev;
      stats.style.minHeight = Math.ceil(max) + 'px';
    }
    for (var b = 0; b < btns.length; b++) {
      (function (btn) {
        btn.addEventListener('click', function () { stopPlay(600); render(btn.getAttribute('data-mode')); });
      })(btns[b]);
    }
    padSlider.addEventListener('input', function () { stopPlay(600); render('padding'); });
    // Reset: stop the cycle and restore the opening mask (causal, 2 padding tokens).
    document.getElementById('maskReset').addEventListener('click', function () {
      stopPlay(2000);
      padSlider.value = "2";
      render('causal');
    });
    playBtn.addEventListener('click', function () {
      if (playTimer) { stopPlay(2000); return; }
      playBtn.textContent = "Stop"; playBtn.setAttribute('aria-label', 'Stop, the mask step by step demo');
      playBtn.classList.add("stop");
      playScrollEnsure(document.getElementById("maskDemo"));
      padSlider.value = "2"; // canonical tour: last two tokens are dummies
      var mi = 0;
      render(MODES[mi]);
      maskSchedule();
      function maskSchedule() {
        playTimer = setTimeout(function () {
          mi++;
          if (mi >= MODES.length) { stopPlay(2000); return; }
          render(MODES[mi]);
          maskSchedule();
        }, 2200);
      }
    });
    document.getElementById('maskDemo').wtStep = function (ordinal) {
      stopPlay(0);
      padSlider.value = "2";
      render(MODES[Math.max(0, Math.min(MODES.length - 1, ordinal | 0))]);
    };
    render('causal');
  })();
  