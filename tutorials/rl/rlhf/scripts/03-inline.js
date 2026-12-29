
  /* KL tool: the best policy reweights the reference by the reward, and beta
     sets how strongly. Bars are pi_ref * exp(r / beta), normalized, over the
     five replies; rewards simple story 0.8, list of dates 0.5, story with a
     joke 0.6, refusal 0.1, padded flattering story 0.55, plus 0.7 added to
     the padded story with the toggle on (illustrative, code only). Reference
     shares 0.30, 0.25, 0.20, 0.15, 0.10. The slider maps to beta by
     beta = 0.03 * 10^(v / 50), so the middle stop is 0.3. Nothing plays on
     its own; each slider or toggle change starts one glide of about a
     second that stops at the new shape. */
  (function () {
    var slider = document.getElementById('rhKlBeta');
    var toggle = document.getElementById('rhKlToggle');
    var cardsEl = document.getElementById('rhKlCards');
    var gauge = document.getElementById('rhKlGauge');
    var outcome = document.getElementById('rhKlOutcome');
    if (!slider || !toggle || !cardsEl || !gauge || !outcome) return;
    var NAMES = ['simple story', 'list of dates', 'story with a joke', 'refusal', 'padded flattering story'];
    var REF = [0.30, 0.25, 0.20, 0.15, 0.10];
    var REW = [0.8, 0.5, 0.6, 0.1, 0.55];
    var REW_PAD_BONUS = 0.7;
    function betaOf(v) { return 0.03 * Math.pow(10, v / 50); }
    function shares(beta, padded) {
      var r = REW.slice();
      if (padded) r[4] += REW_PAD_BONUS;
      var w = REF.map(function (p, i) { return p * Math.exp(r[i] / beta); });
      var s = w.reduce(function (a, b) { return a + b; }, 0);
      return w.map(function (x) { return x / s; });
    }
    function build() {
      var html = '';
      NAMES.forEach(function (n, i) {
        html += '<div class="rh-kl-card" id="rhKlCard' + i + '"><span class="rh-kl-name">' + n + '</span><span class="rh-kl-bars"><span class="rh-kl-bar"><span class="rh-kl-fill ref" id="rhKlRef' + i + '"></span></span><span class="rh-kl-bar"><span class="rh-kl-fill pol" id="rhKlPol' + i + '"></span></span></span></div>';
      });
      cardsEl.innerHTML = html;
      REF.forEach(function (p, i) {
        document.getElementById('rhKlRef' + i).style.width = (p * 100).toFixed(1) + '%';
      });
    }
    function render() {
      var beta = betaOf(parseInt(slider.value, 10));
      var sh = shares(beta, toggle.checked);
      var lead = 0;
      sh.forEach(function (x, i) { if (x > sh[lead]) lead = i; });
      sh.forEach(function (x, i) {
        document.getElementById('rhKlPol' + i).style.width = (x * 100).toFixed(1) + '%';
        document.getElementById('rhKlCard' + i).classList.toggle('rh-lead', i === lead);
      });
      var tv = 0;
      sh.forEach(function (x, i) { tv += Math.abs(x - REF[i]); });
      gauge.style.width = (tv / 2 * 100).toFixed(1) + '%';
      outcome.textContent = NAMES[lead].charAt(0).toUpperCase() + NAMES[lead].slice(1) + ' is now the most likely reply.';
    }
    slider.addEventListener('input', render);
    toggle.addEventListener('change', render);
    build();
    render();
    /* KL Play: walk the penalty strengths in five stops at 3000 ms per stop,
       from chase-the-reward (beta 0, no penalty) to stay-close (beta 100,
       strong penalty). The padded story leads only when the penalty is weak
       and the reward model over-scores, at stops 2 and 3. Play walks the
       stops in order, stops at the last stop without looping, and never
       scrolls the page. */
    var klPlayBtn = document.getElementById('rhKlPlay');
    var klTimers = [], klPlaying = false, KL_STEP = 3000;
    var KL_STOPS = [
      { v: 0, padded: false },
      { v: 0, padded: true },
      { v: 50, padded: true },
      { v: 50, padded: false },
      { v: 100, padded: true }
    ];
    function klStop() {
      klTimers.forEach(function (t) { clearTimeout(t); });
      klTimers = []; klPlaying = false;
      if (klPlayBtn) { klPlayBtn.textContent = 'Play'; klPlayBtn.classList.remove('playing'); }
    }
    function klApplyStop(s) {
      slider.value = s.v;
      toggle.checked = s.padded;
      render();
    }
    if (klPlayBtn) {
      klPlayBtn.addEventListener('click', function () {
        if (klPlaying) { klStop(); return; }
        klPlaying = true;
        klPlayBtn.textContent = 'Stop'; klPlayBtn.classList.add('playing');
        try { playScrollEnsure(document.getElementById('rhKl')); } catch (e) {}
        klApplyStop(KL_STOPS[0]);
        for (var j = 1; j < KL_STOPS.length; j++) {
          (function (kk, tt) {
            klTimers.push(setTimeout(function () { if (klPlaying) klApplyStop(KL_STOPS[kk]); }, tt));
          })(j, j * KL_STEP);
        }
        klTimers.push(setTimeout(klStop, KL_STOPS.length * KL_STEP));
      });
    }
    slider.addEventListener('input', klStop);
    toggle.addEventListener('change', klStop);
    /* Walkthrough stages, from the spoken tool segment: chase the
       reward with the toggle off, stay close to the reference with the
       toggle off, then chase the reward with the toggle on so the
       padded story becomes the most likely reply. No timer is started. */
    document.getElementById('rhKl').wtStep = function (ordinal) {
      var presets = [{ v: 0, padded: false }, { v: 100, padded: false }, { v: 0, padded: true }];
      var n = Math.round(Number(ordinal));
      if (!isFinite(n)) n = 0;
      n = Math.max(0, Math.min(presets.length - 1, n));
      klStop();
      klApplyStop(presets[n]);
    };
    /* Test hook for the sim gate: the tool's bars must reproduce the recorded
       sim outcomes (toggle off, simple story wins at every beta; toggle on,
       padded wins below beta about 0.41). */
    window.__rhKl = { betaOf: betaOf, shares: shares, REF: REF, REW: REW, REW_PAD_BONUS: REW_PAD_BONUS,
      getState: function () { return { v: parseInt(slider.value, 10), beta: betaOf(parseInt(slider.value, 10)), padded: toggle.checked }; } };
  })();
  