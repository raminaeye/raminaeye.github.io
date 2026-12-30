
(function () {
  var svg = document.getElementById('lwSvg'), loss = document.getElementById('lwLoss'), rd = document.getElementById('lwRead');
  var codeBox = document.getElementById('lwCode'), seg = document.getElementById('lwBug'), lbl = document.getElementById('lwLbl');
  var rate = document.getElementById('lwRate'), rateWord = document.getElementById('lwRateWord');
  if (!svg) return; var K = window.OPK, bug = 'none', cur = 0;
  var CODE = { zero: 'opt.zero_grad()', fwd: 'loss = F.cross_entropy(net(x), y)', bwd: 'loss.backward()', clip: 'clip_grad_norm_(net.parameters(), 1.0)', opt: 'opt.step()', sched: 'sched.step()' };
  var NAME = { zero: 'zero_grad', fwd: 'forward', bwd: 'backward', clip: 'clip', opt: 'opt.step', sched: 'sched.step' };
  var ORDER = { none: ['zero', 'fwd', 'bwd', 'clip', 'opt', 'sched'], sched: ['zero', 'fwd', 'bwd', 'clip', 'sched', 'opt'],
                clip: ['zero', 'fwd', 'bwd', 'opt', 'clip', 'sched'], zero: ['zero', 'fwd', 'bwd', 'clip', 'opt', 'sched'] };
  var SAY = {
    zero: 'Empties <code>.grad</code>, so this batch starts from a zero gradient.',
    fwd: 'Runs the batch through the network and measures the loss.',
    bwd: 'Fills <code>.grad</code> with this batch&#8217;s gradient, sometimes a very long one.',
    clip: 'Shortens a too-long gradient to the limit, keeping its direction.',
    opt: 'Adam updates its averages and moves the weights at the current rate.',
    sched: 'Writes the learning rate for the next batch.'
  };
  var BUG = {
    zero: { zero: 'Missing, so <code>.grad</code> still holds the last batch&#8217;s gradient.',
            bwd: 'Adds onto the old gradient instead of replacing it, so it piles up.',
            opt: 'The step uses the piled-up gradient, so the loss jumps.' },
    clip: { opt: 'Runs before the clip, so it uses the full, too-long gradient.',
            clip: 'Shortens a gradient nobody uses, so it does nothing.' },
    sched: { sched: 'Ticks before the first rate is used, so that rate is skipped.',
             opt: 'The step uses the schedule&#8217;s second rate, not its first.' }
  };
  var C1 = 'var(--fig-blue)', CB = 'var(--fig-rose)', CG = 'var(--fig-teal)', CP = 'var(--fig-violet)', CA = 'var(--fig-amber)', GR = 'var(--fig-muted)';
  function state(order, k) {
    var s = { gradOld: false, grad: 0, capped: false, moved: 0, mv: 0, tick: 0, lossOn: false, used: null };
    for (var i = 0; i <= k; i++) {
      var c = order[i];
      if (c === 'zero') { if (bug !== 'zero') { s.gradOld = false; s.grad = 0; } else { s.gradOld = true; s.grad = 0; } }
      else if (c === 'fwd') s.lossOn = true;
      else if (c === 'bwd') { s.grad = 1; }
      else if (c === 'clip') { s.capped = true; }
      else if (c === 'opt') { s.moved = (s.capped && !s.gradOld) ? 1 : 2; s.mv = 1; s.used = s.tick; }
      else if (c === 'sched') s.tick += 1;
    }
    return s;
  }
  function draw() {
    K.seg(seg, bug);
    var order = ORDER[bug], h = '', c0 = order[cur];
    for (var i = 0; i < 6; i++) {
      var c = order[i], col = i % 3, row = Math.floor(i / 3), x = 6 + col * 112, y = 4 + row * 46, on = i === cur, miss = bug === 'zero' && c === 'zero';
      var moved = (bug === 'sched' && (c === 'sched' || c === 'opt')) || (bug === 'clip' && (c === 'opt' || c === 'clip'));
      h += '<rect x="' + x + '" y="' + y + '" width="104" height="38" rx="6" style="fill:' + (on ? 'var(--fig-amber-fill)' : 'var(--fig-panel)') + ';stroke:' + (moved ? CB : (on ? CA : 'var(--fig-border)')) + ';stroke-width:' + (on || moved ? 2.5 : 1.2) + 'px' + (miss ? ';stroke-dasharray:5 4' : '') + '"/>';
      h += K.tx(x + 52, y + 25, NAME[c], 15.5, 'middle', miss ? GR : (on ? CA : 'var(--fig-ink)'), on);
      if (miss) h += K.ln(x + 8, y + 19, x + 96, y + 19, CB, 2);
      if (i % 3 !== 2) h += K.ln(x + 104, y + 19, x + 112, y + 19, 'var(--fig-muted)', 1.5);
    }
    var s = state(order, cur), Y = 112;
    /* gradient bar against the clip limit */
    h += K.tx(6, Y, '.grad', 15.5, 'start', 'var(--fig-ink)', 1);
    var GX = 70, CAP = 110, full = 200, glen = 0;
    if (s.gradOld) glen += 70;
    if (s.grad) glen += (s.capped && order.indexOf('clip') < order.indexOf('opt') && bug !== 'zero') ? CAP : full;
    if (s.capped && bug === 'zero') glen = CAP;
    glen = Math.min(glen, 262);
    h += K.rc(GX, Y - 13, 262, 16, 'var(--fig-grid)');
    if (s.gradOld) h += K.rc(GX, Y - 13, Math.min(70, glen), 16, GR);
    if (glen > (s.gradOld ? 70 : 0)) h += K.rc(GX + (s.gradOld ? 70 : 0), Y - 13, glen - (s.gradOld ? 70 : 0), 16, glen > CAP ? CB : C1);
    if (s.gradOld && s.capped) h = h; 
    h += K.ln(GX + CAP, Y - 18, GX + CAP, Y + 7, CG, 2, '4 3');
    h += K.tx(GX + CAP + 4, Y + 22, 'clip limit', 15.5, 'start', CG);
    /* weights moved */
    var Y2 = 158;
    h += K.tx(6, Y2, 'weights', 15.5, 'start', 'var(--fig-ink)', 1);
    h += K.ci(90, Y2 - 5, 6, 'var(--fig-ink)');
    if (s.moved) { var d = s.moved === 2 ? 70 : 34; h += K.ln(96, Y2 - 5, 90 + d - 6, Y2 - 5, s.moved === 2 ? CB : CP, 3) + K.ci(90 + d, Y2 - 5, 6, s.moved === 2 ? CB : CP); }
    /* Adam's averages */
    h += K.tx(178, Y2, 'm, v', 15.5, 'start', 'var(--fig-ink)', 1);
    h += K.rc(222, Y2 - 18, 10, 20, 'var(--fig-grid)') + K.rc(236, Y2 - 18, 10, 20, 'var(--fig-grid)');
    if (s.mv) h += K.rc(222, Y2 - 14, 10, 16, CP) + K.rc(236, Y2 - 8, 10, 10, C1);
    /* schedule counter */
    h += K.tx(262, Y2, 'rate', 15.5, 'start', 'var(--fig-ink)', 1);
    for (var j = 0; j < 3; j++) h += K.ci(304 + j * 12, Y2 - 5, 4.5, j < s.tick + 1 ? (j === 0 && bug === 'sched' && s.tick > 0 && s.used === null ? CB : CA) : 'var(--fig-grid)');
    h += K.tx(170, 190, bug === 'sched' && c0 === 'opt' ? 'the step uses the second rate' : (s.used === 0 ? 'the step used the first rate' : ''), 15.5, 'middle', bug === 'sched' ? CB : 'var(--fig-muted)');
    svg.innerHTML = h;
    /* Loss curves. The one learning rate slider redraws both curves.
       The middle of the slider is the rest state. A higher rate makes
       the correct curve fall sooner and makes a bug separate sooner,
       and a late clip or a missing zero_grad can turn upward. */
    var rv = rate ? Number(rate.value) : 50;
    var r = Math.exp((rv - 50) / 50 * Math.log(2.6));
    var rWord = rv < 34 ? 'low' : (rv < 67 ? 'middle' : 'high');
    if (rateWord) rateWord.textContent = rWord;
    if (rate) rate.setAttribute('aria-valuetext', rWord + ' learning rate');
    var L0 = function (t) {
      var bad = t >= 70 ? 0.02 * r * Math.exp(-(t - 70) / 9) : 0;
      return 0.12 + 0.82 * Math.exp(-t * r / 30) + 0.012 * r * Math.sin(t * 1.7) * Math.exp(-t / 90) + bad;
    };
    var LB = {
      none: L0,
      clip: function (t) {
        if (t < 70) return L0(t);
        var spike = (0.18 + 0.30 * r) * Math.exp(-(t - 70) / (10 + 4 * r));
        return L0(t) + spike + 0.04 * r * (1 - Math.exp(-(t - 70) / 18));
      },
      zero: function (t) {
        if (t < 12) return L0(t);
        var slope = 0.0035 + 0.007 * Math.max(0, r - 0.35);
        return Math.min(0.98, L0(12) + slope * (t - 12) + 0.04 * Math.abs(Math.sin(t * 0.9)));
      },
      sched: function (t) {
        var lag = 3 + 7 * Math.max(0, r - 0.38) / 2.22;
        return L0(Math.max(0, t - lag)) + 0.015 * r;
      }
    };
    var x0 = 40, x1 = 230, y0 = 14, y1 = 94, T = 120;
    function LY(v) { return y1 - Math.max(0, Math.min(1, v)) * (y1 - y0); }
    function pts(f) { var o = []; for (var t = 0; t <= T; t++) o.push([x0 + t / T * (x1 - x0), LY(f(t))]); return o; }
    var g = K.ln(x0, y1, x1, y1, GR, 1.5) + K.ln(x0, y1, x0, y0, GR, 1.5);
    /* Straight axis arrows, each head touching its axis end. */
    g += '<polygon points="' + x1 + ',' + y1 + ' ' + (x1 - 9) + ',' + (y1 - 4.5) + ' ' + (x1 - 9) + ',' + (y1 + 4.5) + '" style="fill:' + GR + '"/>';
    g += '<polygon points="' + x0 + ',' + y0 + ' ' + (x0 - 4.5) + ',' + (y0 + 9) + ' ' + (x0 + 4.5) + ',' + (y0 + 9) + '" style="fill:' + GR + '"/>';
    g += K.tx(2, 20, 'loss', 15.5, 'start', GR) + K.tx(x1, 116, 'batch', 15.5, 'end', GR);
    g += K.pl(pts(L0), CG, 3, '6 4');
    g += K.pl(pts(LB[bug]), CB, 3);
    var endGood = LY(L0(T)), endChosen = LY(LB[bug](T));
    var labGood = Math.max(20, Math.min(112, endGood + 5));
    var labChosen = Math.max(20, Math.min(112, endChosen + 5));
    if (Math.abs(labGood - labChosen) < 20) {
      labChosen = Math.max(20, labChosen - 20);
      if (Math.abs(labGood - labChosen) < 20) labGood = Math.min(112, labGood + 20);
    }
    g += K.ci(x1, endGood, 3.5, CG) + K.ci(x1, endChosen, 3.5, CB);
    g += K.tx(x1 + 7, labGood, 'correct order', 15.5, 'start', CG);
    g += K.tx(x1 + 7, labChosen, 'chosen order', 15.5, 'start', CB);
    loss.innerHTML = g;
    var say = (BUG[bug] && BUG[bug][c0]) || SAY[c0];
    var eff = { none: 'Loss falls; the clip absorbs the bad batch.', clip: 'A bad batch&#8217;s spike gets through.', zero: 'Piled-up gradients make the loss jump.', sched: 'Almost the same curve, one rate late.' }[bug];
    var gap = LB[bug](T) - L0(T), lowSeen = Infinity, rise = 0;
    for (var ti = 12; ti <= T; ti++) {
      var lv = LB[bug](ti);
      if (lv < lowSeen) lowSeen = lv;
      if (lv - lowSeen > rise) rise = lv - lowSeen;
    }
    var ends = Math.abs(gap) <= 0.015 ? 'ends in about the same place as' :
      (gap > 0 ? 'ends higher than' : 'ends lower than');
    var chosenName = bug === 'none' ? 'chosen order' : 'bug order';
    var verdict = 'At a <span style="color:' + CA + '">' + rWord + ' learning rate</span>, the ' +
      '<span style="color:' + CB + '">' + chosenName + '</span> ' + ends + ' the ' +
      '<span style="color:' + CG + '">correct order</span>, and its curve ' +
      (rise > 0.09 ? 'rises.' : 'does not rise.');
    rd.innerHTML = '<strong>' + NAME[c0] + ':</strong> ' + say + '<br>' + eff + '<br>' + verdict;
    lbl.textContent = 'Line ' + (cur + 1) + ' of 6';
    var lines = [];
    order.forEach(function (c, i) {
      var txt = (bug === 'zero' && c === 'zero') ? '# opt.zero_grad()  (missing)' : CODE[c];
      lines.push('<span class="lw-line' + (i === cur ? ' on' : '') + '">' + txt + '</span>');
    });
    codeBox.innerHTML = '<code>for x, y in loader:\n' + lines.map(function (l) { return '    ' + l; }).join('\n') + '</code>';
    document.getElementById('lwPrev').disabled = cur === 0; document.getElementById('lwNext').disabled = cur === 5;
  }
  document.getElementById('lwPrev').addEventListener('click', function () { if (cur > 0) { cur--; draw(); } });
  document.getElementById('lwNext').addEventListener('click', function () { if (cur < 5) { cur++; draw(); } });
  document.getElementById('lwReset').addEventListener('click', function () { cur = 0; draw(); });
  Array.prototype.forEach.call(seg.querySelectorAll('button'), function (b) { b.addEventListener('click', function () { bug = b.getAttribute('data-v'); draw(); }); });
  if (rate) rate.addEventListener('input', draw);
  var demo = document.getElementById('optLoopWalk');
  if (demo) demo.wtStep = function (ordinal) { cur = Math.max(0, Math.min(5, ordinal | 0)); draw(); };
  draw();
})();
