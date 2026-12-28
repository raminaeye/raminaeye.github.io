
(function () {
  var svg = document.getElementById('lwSvg'), loss = document.getElementById('lwLoss'), rd = document.getElementById('lwRead');
  var codeBox = document.getElementById('lwCode'), seg = document.getElementById('lwBug'), lbl = document.getElementById('lwLbl');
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
    /* loss curves */
    var L0 = function (t) { return 0.12 + 0.82 * Math.exp(-t / 28) + 0.025 * Math.sin(t * 1.7) * Math.exp(-t / 90) + (t >= 70 && t < 74 ? 0.04 : 0); };
    var LB = {
      none: L0,
      clip: function (t) { return L0(t) + (t >= 70 ? 0.7 * Math.exp(-(t - 70) / 12) : 0); },
      zero: function (t) { return t < 12 ? L0(t) : Math.min(0.97, L0(12) + 0.012 * (t - 12) + 0.06 * Math.abs(Math.sin(t * 0.9))); },
      sched: function (t) { return L0(Math.max(0, t - 2)); }
    };
    var x0 = 34, x1 = 330, y0 = 10, y1 = 96, T = 120;
    function pts(f) { var o = []; for (var t = 0; t <= T; t++) o.push([x0 + t / T * (x1 - x0), y1 - Math.min(1, f(t)) * (y1 - y0)]); return o; }
    var g = K.ln(x0, y1, x1, y1, 'var(--fig-muted)', 1.5) + K.ln(x0, y0, x0, y1, 'var(--fig-muted)', 1.5);
    g += K.tx(4, 18, 'loss', 15.5, 'start', 'var(--fig-muted)') + K.tx(330, 118, 'batches', 15.5, 'end', 'var(--fig-muted)');
    if (bug !== 'none') g += K.pl(pts(L0), GR, 2, '5 4', 0.9);
    g += K.pl(pts(LB[bug]), bug === 'none' ? CG : CB, 3);
    g += K.tx(64, 118, bug === 'none' ? 'correct order' : 'grey: correct order', 15.5, 'start', bug === 'none' ? CG : GR);
    loss.innerHTML = g;
    var say = (BUG[bug] && BUG[bug][c0]) || SAY[c0];
    var eff = { none: 'Loss falls; the clip absorbs the bad batch.', clip: 'A bad batch&#8217;s spike gets through.', zero: 'Piled-up gradients make the loss jump.', sched: 'Almost the same curve, one rate late.' }[bug];
    rd.innerHTML = '<strong>' + NAME[c0] + ':</strong> ' + say + '<br>' + eff;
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
  draw();
})();
