
  (function () {
    var demo = document.getElementById('lloydDemo');
    if (!demo) return;
    var canvas = document.getElementById('kmCanvas');
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    var W = canvas.width, H = canvas.height;

    var NAMES = ['blue', 'amber', 'teal', 'violet'];
    /* Cluster colors come from the shared --fig tokens, in the same order
       as the static figures, so a theme flip recolors points, centers and
       legend together. Fallbacks are the light token values. */
    function tok(name, fallback) {
      var v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
      return v || fallback;
    }
    function palette() {
      return [tok('--fig-blue', 'var(--fig-blue)'), tok('--fig-amber', 'var(--fig-amber)'),
              tok('--fig-teal', 'var(--fig-teal)'), tok('--fig-violet', 'var(--fig-violet)')];
    }
    var THR = 0.01, PLAY_MS = 2100;   /* text beats hold 2.1 s, above the 2 s floor */
    var DATASETS = {
      zones:  { label: 'compact clusters', k: 3, make: makeZones },
      routes: { label: 'elongated clusters', k: 2, make: makeRoutes }
    };
    var dataset = 'zones';

    function mulberry32(a) {
      return function () {
        a |= 0; a = a + 0x6D2B79F5 | 0;
        var t = Math.imul(a ^ a >>> 15, 1 | a);
        t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
      };
    }
    var rng = mulberry32(42);
    function gauss() {
      var u = 0, v = 0;
      while (u === 0) u = rng();
      while (v === 0) v = rng();
      return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    }
    /* Three compact clusters: well-separated Gaussian clumps, spread 0.5.
       This is k-means' home turf. */
    function makeZones() {
      var defs = [[-2.4, -1.2], [0, 2.2], [2.6, -0.8]], pts = [], c, i;
      for (c = 0; c < 3; c++)
        for (i = 0; i < 200; i++)
          pts.push([defs[c][0] + gauss() * 0.5, defs[c][1] + gauss() * 0.5]);
      return pts;
    }
    /* Two elongated clusters: stretched Gaussians, sigma 2.0 along x and
       0.22 across. The nearest-center rule cuts each one in half. */
    function makeRoutes() {
      var defs = [1.3, -1.3], pts = [], c, i;
      for (c = 0; c < 2; c++)
        for (i = 0; i < 300; i++)
          pts.push([gauss() * 2.0, defs[c] + gauss() * 0.22]);
      return pts;
    }
    function dist2(a, b) {
      var dx = a[0] - b[0], dy = a[1] - b[1];
      return dx * dx + dy * dy;
    }
    function nearest(p, centers) {
      var best = 0, bd = dist2(p, centers[0]);
      for (var c = 1; c < centers.length; c++) {
        var d = dist2(p, centers[c]);
        if (d < bd) { bd = d; best = c; }
      }
      return best;
    }
    function mean(pts) {
      var sx = 0, sy = 0, i;
      for (i = 0; i < pts.length; i++) { sx += pts[i][0]; sy += pts[i][1]; }
      return [sx / pts.length, sy / pts.length];
    }

    var pts = [], k = 2, centers = [], assign = [];
    var iter = 0, phase = 'assign', converged = false;
    var history = [], wref = 0;
    /* Deep-copied snapshot of one beat's state, for Prev. */
    function snapshot() {
      var c = [], i;
      for (i = 0; i < centers.length; i++) c.push([centers[i][0], centers[i][1]]);
      return { centers: c, assign: assign.slice(), iter: iter, phase: phase, converged: converged };
    }

    function syncK() { var v = document.getElementById('kmKVal'); if (v) v.textContent = String(k); var sl = document.getElementById('kmK'); if (sl) { sl.value = String(k); sl.setAttribute('aria-valuetext', k + ' centers'); } }
    function reset(nk) {
      rng = mulberry32(42);
      pts = DATASETS[dataset].make();
      k = nk;
      centers = [];
      var used = {}, idx;
      while (centers.length < k) {
        idx = Math.floor(rng() * pts.length);
        if (!used[idx]) { used[idx] = 1; centers.push([pts[idx][0], pts[idx][1]]); }
      }
      assign = [];
      for (var i = 0; i < pts.length; i++) assign.push(-1);
      iter = 0; phase = 'assign'; converged = false;
      history = [];
      /* Rest state is round 1 after its assign beat: every point already
         wears its nearest center's color; Prev steps back to the gray start. */
      history.push(snapshot());
      assignStep();
      wref = wcss();
      syncK();
      renderLegend();
      render();
    }
    function assignStep() {
      for (var i = 0; i < pts.length; i++) assign[i] = nearest(pts[i], centers);
      phase = 'move';
    }
    function moveStep() {
      var maxMove = 0, c, i;
      for (c = 0; c < k; c++) {
        var members = [];
        for (i = 0; i < pts.length; i++) if (assign[i] === c) members.push(pts[i]);
        if (members.length > 0) {
          var nm = mean(members);
          var mv = Math.sqrt(dist2(nm, centers[c]));
          if (mv > maxMove) maxMove = mv;
          centers[c] = nm;
        }
      }
      iter++;
      if (maxMove <= THR) converged = true;
      phase = 'assign';
    }
    function stepOnce() {
      if (converged) return;
      history.push(snapshot());
      if (phase === 'assign') assignStep(); else moveStep();
      render();
    }
    function stepBack() {
      var s = history.pop();
      if (!s) return;
      centers = s.centers; assign = s.assign;
      iter = s.iter; phase = s.phase; converged = s.converged;
      render();
    }
    function narrate() {
      var el = document.getElementById('kmNarr');
      if (!el) return;
      var txt;
      if (converged) txt = 'Nobody moves anymore. Finished after ' + iter + ' rounds.';
      else if (iter === 0 && phase === 'assign' && assign.length && assign[0] < 0)
        txt = 'The ' + k + ' centers sit at random starts and no point has a cluster yet.';
      else if (phase === 'move') txt = 'In round ' + (iter + 1) + ' every point joined its nearest center.';
      else txt = 'In round ' + iter + ' every center jumped to the middle of its members.';
      el.textContent = txt;
    }
    function syncButtons() {
      var pb = document.getElementById('kmPrev');
      var nb = document.getElementById('kmNext');
      if (pb) pb.disabled = history.length === 0;
      if (nb) nb.disabled = converged;
    }
    function render() {
      draw(); updateStats(); narrate(); syncButtons();
      var beat = lastBeat();
      var idx = (beat === 'assign') ? 0 : (beat === 'move') ? 1 : -1;
      var m = idx >= 0 ? KMEQMAP[idx] : KMEQMAP[0];   /* at rest: the assign line, the next beat */
      syncEq('kmEqStatic', m.lines, m.terms);
    }
    /* Which beat the diagram currently shows: 'assign', 'move', or null at rest. */
    function lastBeat() {
      if (history.length === 0) return null;
      return (phase === 'move') ? 'assign' : 'move';
    }
        function syncEq(cardId, lines, terms){
          var card = document.getElementById(cardId);
          if(!card) return;
          lines = lines || []; terms = terms || [];
          var stepped = true;
          card.classList.toggle('eq-stepped', stepped);
          var ls = card.querySelectorAll('.eq-line');
          for(var i = 0; i < ls.length; i++)
            ls[i].classList.toggle('eq-active', !stepped || lines.indexOf(i) >= 0);
          var ws = card.querySelectorAll('.eq-why');
          for(var i = 0; i < ws.length; i++){
            var ln = parseInt(ws[i].getAttribute('data-eqline'), 10);
            ws[i].classList.toggle('eq-active', stepped && lines.indexOf(ln) >= 0);
          }
          var items = card.querySelectorAll('.eq-item');
          for(var i = 0; i < items.length; i++){
            var show = !stepped;
            if(stepped){
              var dt = items[i].getAttribute('data-terms');
              var dl = items[i].getAttribute('data-lines');
              if(dt){
                var itemTerms = dt.split(',');
                show = terms.some(function(t){ return itemTerms.indexOf(t) >= 0; });
              } else if(dl){
                var itemLines = dl.split(',').map(function(x){ return parseInt(x, 10); });
                show = lines.some(function(l){ return itemLines.indexOf(l) >= 0; });
              } else { show = true; }
            }
            items[i].classList.toggle('eq-active', show);
          }
          var ts = card.querySelectorAll('.eqt');
          for(var j = 0; j < ts.length; j++)
          {
            /* KaTeX puts htmlData on an inner span, so read the key there */
            var kEl = ts[j].hasAttribute('data-k') ? ts[j] : ts[j].querySelector('[data-k]');
            ts[j].classList.toggle('eqt-active',
              !!kEl && terms.indexOf(kEl.getAttribute('data-k')) >= 0);
          }
        }
    var KMEQMAP = [
      { lines: [0], terms: ['ci', 'xi', 'muj'] },
      { lines: [1], terms: ['muj', 'xi', 'ci'] }
    ];
    function wcss() {
      var s = 0;
      for (var i = 0; i < pts.length; i++) {
        if (assign[i] >= 0) s += dist2(pts[i], centers[assign[i]]);
      }
      return s;
    }

    var X0 = -5.4, X1 = 5.4, Y0 = -3.4, Y1 = 3.4;
    var SC = 1, FS = 12, padL = 44, padR = 14, padT = 14, padB = 40;
    function measure() {
      var cssW = canvas.clientWidth || W;
      SC = W / cssW;
      FS = Math.ceil(12 * SC);
      ctx.font = FS + 'px sans-serif';
      padL = Math.round(44 * SC);
      padR = Math.round(14 * SC);
      padT = Math.round(14 * SC);
      padB = Math.round(40 * SC);
    }
    function X(x) { return padL + (x - X0) / (X1 - X0) * (W - padL - padR); }
    function Y(y) { return H - padB - (y - Y0) / (Y1 - Y0) * (H - padT - padB); }
    function draw() {
      measure();
      var PALETTE = palette();
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = tok('--fig-bg', getComputedStyle(document.documentElement).getPropertyValue('--fig-blue-fill').trim());
      ctx.fillRect(0, 0, W, H);
      var lw = Math.max(1, Math.round(SC));
      ctx.strokeStyle = tok('--fig-grid', getComputedStyle(document.documentElement).getPropertyValue('--fig-blue-fill').trim()); ctx.lineWidth = lw;
      var gx, gy;
      for (gx = -4; gx <= 4; gx += 2) {
        ctx.beginPath(); ctx.moveTo(X(gx), padT); ctx.lineTo(X(gx), H - padB); ctx.stroke();
      }
      for (gy = -3; gy <= 3; gy += 1) {
        ctx.beginPath(); ctx.moveTo(padL, Y(gy)); ctx.lineTo(W - padR, Y(gy)); ctx.stroke();
      }
      var pr = Math.max(2.2, 3.2 * SC), i;
      var beat = lastBeat();
      ctx.save();
      ctx.globalAlpha = (beat === 'move') ? 0.32 : 1;
      for (i = 0; i < pts.length; i++) {
        ctx.fillStyle = assign[i] < 0 ? tok('--fig-muted', getComputedStyle(document.documentElement).getPropertyValue('--fig-muted').trim()) : PALETTE[assign[i] % PALETTE.length];
        ctx.beginPath(); ctx.arc(X(pts[i][0]), Y(pts[i][1]), pr, 0, 2 * Math.PI); ctx.fill();
      }
      ctx.restore();
      /* Centers stay fully dark-ringed and on top in every state, rest and
         assign included, so the main actors are always findable. The dark
         outer ring matches the legend swatch; the inner ring keeps the
         cluster color. */
      for (var c = 0; c < k; c++) {
        var cx = X(centers[c][0]), cy = Y(centers[c][1]);
        ctx.beginPath(); ctx.arc(cx, cy, Math.round(10 * SC), 0, 2 * Math.PI);
        ctx.fillStyle = tok('--fig-panel', getComputedStyle(document.documentElement).getPropertyValue('--fig-panel').trim()); ctx.fill();
        ctx.lineWidth = Math.max(2.5, Math.round(3.5 * SC));
        ctx.strokeStyle = tok('--fig-ink', getComputedStyle(document.documentElement).getPropertyValue('--fig-blue').trim()); ctx.stroke();
        ctx.beginPath(); ctx.arc(cx, cy, Math.max(3, Math.round(5.5 * SC)), 0, 2 * Math.PI);
        ctx.lineWidth = Math.max(2, Math.round(3 * SC));
        ctx.strokeStyle = PALETTE[c % PALETTE.length]; ctx.stroke();
        ctx.beginPath(); ctx.arc(cx, cy, Math.max(1.5, 2.5 * SC), 0, 2 * Math.PI);
        ctx.fillStyle = tok('--fig-ink', getComputedStyle(document.documentElement).getPropertyValue('--fig-blue').trim()); ctx.fill();
      }
      ctx.font = FS + 'px sans-serif'; ctx.fillStyle = tok('--fig-muted', getComputedStyle(document.documentElement).getPropertyValue('--fig-muted').trim());
      ctx.textAlign = 'center';
      for (gx = -4; gx <= 4; gx += 2) ctx.fillText(String(gx).replace('-', '\u2212'), X(gx), H - padB + Math.round(18 * SC));
      ctx.textAlign = 'right';
      for (gy = -3; gy <= 3; gy += 1) {
        ctx.fillText(String(gy).replace('-', '\u2212'), padL - Math.round(8 * SC), Y(gy) + Math.round(4 * SC));
      }
    }

    function renderLegend() {
      var lg = document.getElementById('kmLegend');
      if (!lg) return;
      var PALETTE = palette();
      var html = '';
      for (var c = 0; c < k; c++) {
        html += '<span><span class="sw" style="background:' + PALETTE[c % PALETTE.length] + '"></span>' + NAMES[c % NAMES.length] + ' cluster</span>';
      }
      html += '<span><span class="ctr"></span>center</span>';
      lg.innerHTML = html;
    }
    function updateStats() {
      var el = document.getElementById('kmStats');
      if (!el) return;
      var shown = (phase === 'move') ? iter + 1 : iter;
      var html = converged ? '<strong>converged</strong> after ' + iter + ' rounds (tolerance ' + THR + ')' :
        'round <strong>' + shown + '</strong> &nbsp;&middot;&nbsp; next the <strong>' + (phase === 'assign' ? 'points pick centers' : 'centers move') + '</strong>';
      /* fix wave 2: WCSS as a bar against round 1 instead of a raw number; the row
         keeps its space before the first assignment so nothing below moves */
      var scored = assign.length && assign[0] >= 0;
      var pct = (scored && wref > 0) ? Math.max(2, Math.min(100, 100 * wcss() / wref)) : 0;
      html += '<span class="km-wrow" style="visibility:' + (scored ? 'visible' : 'hidden') + '">WCSS <strong>' + Math.round(wcss()) + '</strong>, bar scaled to round one <strong>' + Math.round(wref) + '</strong> <span class="km-wbar" role="img" aria-label="WCSS bar scaled to round one"><i style="width:' + pct.toFixed(1) + '%"></i></span></span>';
      el.innerHTML = html;
    }

    var playBtn = document.getElementById('kmPlay');
    var prevBtn = document.getElementById('kmPrev');
    var nextBtn = document.getElementById('kmNext');
    var resetBtn = document.getElementById('kmReset');
    var zonesBtn = document.getElementById('kmDataZones');
    var routesBtn = document.getElementById('kmDataRoutes');
    var kSlider = document.getElementById('kmK');

    function setDataset(name) {
      stopPlay();
      dataset = name;
      var nk = kSlider ? parseInt(kSlider.value, 10) : DATASETS[name].k;
      if (!isFinite(nk)) nk = DATASETS[name].k;
      if (zonesBtn) zonesBtn.setAttribute('aria-pressed', String(name === 'zones'));
      if (routesBtn) routesBtn.setAttribute('aria-pressed', String(name === 'routes'));
      reset(nk);
    }
    if (zonesBtn) zonesBtn.addEventListener('click', function () { setDataset('zones'); });
    if (routesBtn) routesBtn.addEventListener('click', function () { setDataset('routes'); });
    var playTimer = null;
    function stopPlay() {
      if (playTimer) { clearTimeout(playTimer); playTimer = null; }
      if (playBtn) playBtn.textContent = 'Play';
    }
    function playTick() {
      if (converged) { stopPlay(); return; }
      stepOnce();
      playTimer = setTimeout(playTick, PLAY_MS);
    }
    if (playBtn) {
      playBtn.addEventListener('click', function () {
        if (playTimer) { stopPlay(); return; }
        playScrollEnsure(demo);
        /* First change lands at once on every Play press, fresh, resumed,
           or replaying after convergence from the round zero start. */
        if (converged) { reset(k); stepBack(); }
        playBtn.textContent = 'Pause';
        playTick();
      });
    }
    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        stopPlay();
        stepBack();
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        stopPlay();
        stepOnce();
      });
    }
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        dataset = 'zones'; if (zonesBtn) zonesBtn.setAttribute('aria-pressed', 'true'); if (routesBtn) routesBtn.setAttribute('aria-pressed', 'false'); if (kSlider) kSlider.value = '3'; stopPlay(); reset(3); stepBack();   /* true start: compact, k = 3, gray round zero, no point assigned yet */
      });
    }
    if (kSlider) {
      kSlider.addEventListener('input', function () {
        stopPlay();
        var nk = parseInt(kSlider.value, 10);
        if (!isFinite(nk)) nk = 2;
        nk = Math.max(2, Math.min(4, nk));

        reset(nk);
      });
    }
    canvas.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { stopPlay(); stepOnce(); e.preventDefault(); } else if (e.key === 'ArrowLeft') { stopPlay(); stepBack(); e.preventDefault(); } });
    reset(3);
    /* Redraw with fresh token values when the page theme flips. */
    if (window.MutationObserver) {
      new MutationObserver(function () { renderLegend(); render(); })
        .observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    }
    /* keep the side column the same height in every beat: reserve the
       taller of the two equation states */
    function reserveEq() {
      var card = document.getElementById('kmEqStatic');
      /* fix wave 2: the old side eq card is gone, so the reserve below must not sit behind its early return */
      /* fix wave 2: the narration, legend and stats keep the height of their
         longest state, so stepping never moves what sits below */
      function reserveH(el, htmls) {
        if (!el) return; var keep = el.innerHTML, m = 0; el.style.minHeight = '';
        htmls.forEach(function (h) { el.innerHTML = h; m = Math.max(m, el.getBoundingClientRect().height); });
        el.innerHTML = keep; el.style.minHeight = Math.ceil(m) + 'px';
      }
      reserveH(document.getElementById('kmNarr'), ['The 4 centers sit at random starts and no point has a cluster yet.',
        'In round 10 every point joined its nearest center.', 'In round 10 every center jumped to the middle of its members.', 'Nobody moves anymore. Finished after 10 rounds.']);
      var row = '<span class="km-wrow">WCSS <strong>3806</strong>, bar scaled to round one <strong>3806</strong> <span class="km-wbar"><i style="width:100%"></i></span></span>';
      reserveH(document.getElementById('kmStats'), ['round <strong>10</strong> &nbsp;&middot;&nbsp; next the <strong>points pick centers</strong>' + row,
        '<strong>converged</strong> after 10 rounds (tolerance 0.01)' + row]);
      var lg4 = ''; for (var c4 = 0; c4 < 4; c4++) lg4 += '<span><span class="sw"></span>' + NAMES[c4 % NAMES.length] + ' cluster</span>';
      reserveH(document.getElementById('kmLegend'), [lg4 + '<span><span class="ctr"></span>center</span>']);
      render();
    }
    reserveEq();
    var kmRW = window.innerWidth;
    window.addEventListener('resize', function () { if (window.innerWidth !== kmRW) { kmRW = window.innerWidth; reserveEq(); } });
    /* P88: KaTeX changes the card's height, so reserve again once math has typeset */
    document.addEventListener('sitemath:ready', reserveEq);
    /* Idempotent ordinal for narration: 0 is the resting round one assign
       state, each higher ordinal adds one existing assign or move beat.
       Replaying from the seeded reset makes repeats land identically and
       leaves the resting state on load unchanged. */
    demo.wtStep = function (ordinal) {
      var n = Math.round(Number(ordinal));
      if (!isFinite(n)) n = 0;
      n = Math.max(0, Math.min(24, n));
      stopPlay();
      reset(k);
      for (var s = 0; s < n && !converged; s++) stepOnce();
    };
    window.__km = {
      makeZones: makeZones, makeRoutes: makeRoutes, dist2: dist2, nearest: nearest, mean: mean,
      step: stepOnce, back: stepBack,
      narrate: narrate,
      state: function () { return { k: k, iter: iter, converged: converged, phase: phase, centers: centers, assign: assign, history: history.length }; }
    };
  })();
  
