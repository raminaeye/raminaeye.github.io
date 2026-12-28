
  /* ============ Tool (train): one DDPG training update, walked through ============ */
  (function () {
    var NS = 'http://www.w3.org/2000/svg';
    var svg = document.getElementById('dtSvg');
    var out = document.getElementById('dtOutcome');
    var prev = document.getElementById('dtPrev');
    var next = document.getElementById('dtNext');
    var reset = document.getElementById('dtReset');
    var eqWhat = document.querySelector('#ddpgTrainEq .eq-what');
    var finalLine = document.getElementById('dtFinal');
    var dots = Array.prototype.slice.call(document.querySelectorAll('#ddpgTrain .dt-dot'));
    if (!svg || !out || !prev || !next) return;

    var INK = '#2c3e50', MUT = '#5d6d7e', GRAY = '#7f8c8d';
    var A_FILL = '#fdf0dc', A_STROKE = '#e67e22';
    var C_FILL = '#eafaf1', C_STROKE = '#27ae60';
    var T_FILL = '#eef2f7', T_STROKE = '#7f8c8d';
    var ORANGE = '#e67e22';

    var outcomes = [
      'A random batch of stored steps is drawn from the replay memory.',
      'Each step\'s target is its reward plus the discounted score the slow critic gives to the slow actor\'s next torques.',
      'The critic\'s scores for the stored torques move toward those targets.',
      'The actor\'s weights move so its torques shift the way the critic\'s score rises.',
      'The slow critic blends a small step toward the live critic.',
      'The slow actor blends a small step toward the live actor.'
    ];

    function el(t, a) {
      var e = document.createElementNS(NS, t);
      for (var k in a) e.setAttribute(k, a[k]);
      return e;
    }
    function tx(x, y, s, cls, anchor, sym) {
      var t = el('text', { x: x, y: y, 'class': cls, 'text-anchor': anchor || 'middle' });
      t.textContent = s;
      if (sym) { var m = el('tspan', { 'class': 'mvar' }); m.textContent = sym; t.appendChild(m); }
      return t;
    }
    /* Exactly one orange-marked element per step: pass active=true for it. */
    function box(cx, cy, w, h, fill, stroke, sw, dashed, active) {
      var r = el('rect', { x: cx - w / 2, y: cy - h / 2, width: w, height: h, rx: 8,
                           fill: fill, stroke: active ? ORANGE : stroke,
                           'stroke-width': active ? 4 : (sw || 2) });
      if (dashed) r.setAttribute('stroke-dasharray', '6 4');
      return r;
    }
    function arrow(x1, y1, x2, y2, thin, color) {
      var g = el('g', {});
      g.appendChild(el('line', { x1: x1, y1: y1, x2: x2, y2: y2,
                                 stroke: color || INK, 'stroke-width': thin ? 1.5 : 2 }));
      var pts;
      if (x2 > x1) pts = (x2 - 7) + ',' + (y2 - 4) + ' ' + (x2 - 7) + ',' + (y2 + 4) + ' ' + x2 + ',' + y2;
      else if (x2 < x1) pts = (x2 + 7) + ',' + (y2 - 4) + ' ' + (x2 + 7) + ',' + (y2 + 4) + ' ' + x2 + ',' + y2;
      else if (y2 > y1) pts = (x2 - 4) + ',' + (y2 - 7) + ' ' + (x2 + 4) + ',' + (y2 - 7) + ' ' + x2 + ',' + y2;
      else pts = (x2 - 4) + ',' + (y2 + 7) + ' ' + (x2 + 4) + ',' + (y2 + 7) + ' ' + x2 + ',' + y2;
      g.appendChild(el('polygon', { points: pts, fill: color || INK }));
      return g;
    }

    /* Elbow arrow as a <g>: axis-aligned segments, head at the last point. */
    function elbowD(pts, color) {
      var g = el('g', {}), pstr = '', i;
      for (i = 0; i < pts.length; i += 2) pstr += pts[i] + ',' + pts[i + 1] + ' ';
      g.appendChild(el('polyline', { points: pstr, fill: 'none',
        stroke: color || INK, 'stroke-width': 2 }));
      var n = pts.length, x2 = pts[n - 2], y2 = pts[n - 1],
          x1 = pts[n - 4], y1 = pts[n - 3], p;
      if (x2 > x1) p = (x2 - 7) + ',' + (y2 - 4) + ' ' + (x2 - 7) + ',' + (y2 + 4) + ' ' + x2 + ',' + y2;
      else if (x2 < x1) p = (x2 + 7) + ',' + (y2 - 4) + ' ' + (x2 + 7) + ',' + (y2 + 4) + ' ' + x2 + ',' + y2;
      else if (y2 > y1) p = (x2 - 4) + ',' + (y2 - 7) + ' ' + (x2 + 4) + ',' + (y2 - 7) + ' ' + x2 + ',' + y2;
      else p = (x2 - 4) + ',' + (y2 + 7) + ' ' + (x2 + 4) + ',' + (y2 + 7) + ' ' + x2 + ',' + y2;
      g.appendChild(el('polygon', { points: p, fill: color || INK }));
      return g;
    }

    /* Stepped eq-card: light the lines of this stage, their readings, and
       the named terms inside the lines. Both lines stay visible so the whole
       equation shows at every step; only the active line's reading shows.
       The walk card's terms are KaTeX spans, which site-math.js builds after
       this script runs, so the key is read from the inner [data-k] span. */
    function syncEq(cardId, lines, terms) {
      var card = document.getElementById(cardId);
      if (!card) return;
      card.querySelectorAll('.eq-line').forEach(function (el2) {
        el2.classList.toggle('eq-active', lines.indexOf(parseInt(el2.getAttribute('data-eqline'), 10)) !== -1);
      });
      card.querySelectorAll('.eq-why,.eq-why-part').forEach(function (el2) {
        el2.classList.toggle('eq-active', lines.indexOf(parseInt(el2.getAttribute('data-eqline'), 10)) !== -1);
      });
      card.querySelectorAll('.eqt').forEach(function (el2) {
        var inner = el2.querySelector('[data-k]');
        var k = inner ? inner.getAttribute('data-k') : el2.getAttribute('data-k');
        el2.classList.toggle('eqt-active', terms.indexOf(k) !== -1);
      });
    }

    /* ---- Persistent actor-critic diagram (walkthrough standard) ----
       Replay buffer, random batch, target actor/critic, live actor/critic,
       reward, target value, and the critic landscape are drawn on every
       step. Per-step, the active part glows (eq-hl), the rest dims. */
    var DDEQMAP = [
      { lines: [], terms: [], hl: ['buffer', 'batch', 'sampleArrow'] },
      { lines: [], terms: [],
        hl: ['tActor', 'tCritic', 'reward', 'price', 'nextStateArrow',
             'nextTorquesArrow', 'rewardArrow', 'scoreArrow', 'rewardToPriceArrow'] },
      { lines: [], terms: [], hl: ['liveCritic', 'price', 'nudgeArrow'] },
      { lines: [], terms: [], hl: ['liveActor', 'landscape', 'gradArrow'] },
      { lines: [0], terms: ['phiP', 'tau', 'phi'],
        hl: ['tCritic', 'liveCritic', 'creepCriticArrow'] },
      { lines: [1], terms: ['thetaP', 'tau', 'theta'],
        hl: ['tActor', 'liveActor', 'creepActorArrow'] }
    ];

    function grp(key, kids) {
      var m = DDEQMAP[cur];
      var g = el('g', { 'data-eqk': key,
        'class': (m.hl.indexOf(key) >= 0 ? 'eq-hl' : 'eq-dim') });
      for (var i = 0; i < kids.length; i++) g.appendChild(kids[i]);
      return g;
    }

    function ddpgScene() {
      var s = [];
      /* replay buffer -> random batch */
      s.push(grp('buffer', [
        box(108, 50, 184, 68, T_FILL, T_STROKE),
        tx(108, 44, 'replay buffer', 'dt-t'),
        tx(108, 62, 'state, torque, reward, next state', 'dt-s') ]));
      s.push(grp('batch', [
        box(108, 134, 184, 60, '#ffffff', T_STROKE),
        tx(108, 128, 'random batch', 'dt-t'),
        tx(108, 146, 'random old steps', 'dt-s') ]));
      s.push(grp('sampleArrow', [ arrow(108, 84, 108, 104) ]));
      /* slow target copies */
      s.push(grp('tActor', [
        box(108, 214, 184, 60, T_FILL, T_STROKE, 2, true),
        tx(108, 208, 'target actor ', 'dt-t', null, '\u03bc\u2032'),
        tx(108, 226, 'slow copy', 'dt-s') ]));
      s.push(grp('tCritic', [
        box(108, 294, 184, 60, T_FILL, T_STROKE, 2, true),
        tx(108, 288, 'target critic ', 'dt-t', null, 'Q\u2032'),
        tx(108, 306, 'slow copy', 'dt-s') ]));
      s.push(grp('nextStateArrow', [
        arrow(108, 164, 108, 184),
        tx(118, 178, 'next state', 'dt-l', 'start') ]));
      s.push(grp('nextTorquesArrow', [
        arrow(108, 244, 108, 264),
        tx(118, 258, 'next torques', 'dt-l', 'start') ]));
      /* reward + target value */
      s.push(grp('reward', [
        box(346, 214, 160, 60, '#fef9e7', '#bdc3c7'),
        tx(346, 208, 'reward', 'dt-t'),
        tx(346, 226, 'joins the target', 'dt-s') ]));
      s.push(grp('price', [
        box(346, 294, 160, 60, T_FILL, T_STROKE),
        tx(346, 288, 'target value ', 'dt-t', null, 'y'),
        tx(346, 306, 'live critic aims here', 'dt-s') ]));
      s.push(grp('rewardArrow', [ elbowD([200, 134, 346, 134, 346, 184]) ]));
      s.push(grp('scoreArrow', [
        arrow(200, 294, 266, 294),
        tx(233, 286, 'score', 'dt-l', 'middle') ]));
      s.push(grp('rewardToPriceArrow', [ arrow(346, 244, 346, 264) ]));
      /* live nets */
      s.push(grp('liveCritic', [
        box(545, 80, 158, 64, C_FILL, C_STROKE),
        tx(545, 74, 'live critic ', 'dt-t', null, 'Q'),
        tx(545, 92, 'score follows the target', 'dt-s') ]));
      s.push(grp('liveActor', [
        box(545, 176, 158, 64, A_FILL, A_STROKE),
        tx(545, 170, 'live actor ', 'dt-t', null, '\u03bc'),
        tx(545, 188, 'shifts torques', 'dt-s') ]));
      s.push(grp('nudgeArrow', [
        elbowD([426, 294, 446, 294, 446, 80, 466, 80]),
        tx(438, 130, 'nudged toward', 'dt-l', 'end') ]));
      /* critic landscape the actor climbs */
      var hill = el('path', { d: 'M 474 322 Q 545 252 616 316', fill: 'none',
                              stroke: GRAY, 'stroke-width': 2 });
      s.push(grp('landscape', [
        hill,
        el('circle', { cx: 545, cy: 283, r: 6, fill: INK }),
        arrow(551, 277, 580, 250),
        tx(584, 272, 'uphill', 'dt-l', 'start'),
        tx(545, 344, 'critic landscape', 'dt-s') ]));
      s.push(grp('gradArrow', [
        arrow(580, 250, 580, 210),
        tx(588, 234, 'gradient', 'dt-l', 'start') ]));
      /* slow soft update: live weights flow into the target copies */
      s.push(grp('creepActorArrow', [
        elbowD([466, 176, 458, 176, 458, 262, 108, 262, 108, 244], GRAY) ]));
      s.push(grp('creepCriticArrow', [
        elbowD([466, 80, 458, 80, 458, 340, 108, 340, 108, 324], GRAY),
        tx(283, 354, 'a small share per update', 'dt-s', 'middle') ]));
      return s;
    }
    /* Phone layout (b3a, 2026-11-01): the 640x360 landscape scene drops to
       about 6 px text at 390 px, so narrow screens get a portrait scene with
       the same parts, same keys and same arrows on a 360x588 grid. */
    function ddpgScenePhone() {
      var s = [], L = 95, R = 285;
      s.push(grp('buffer', [ box(L, 40, 150, 56, T_FILL, T_STROKE),
        tx(L, 36, 'replay buffer', 'dt-t'), tx(L, 55, 'every past step', 'dt-s') ]));
      s.push(grp('batch', [ box(L, 112, 150, 56, '#ffffff', T_STROKE),
        tx(L, 108, 'random batch', 'dt-t'), tx(L, 127, 'random old steps', 'dt-s') ]));
      s.push(grp('sampleArrow', [ arrow(L, 68, L, 84) ]));
      s.push(grp('tActor', [ box(L, 196, 150, 56, T_FILL, T_STROKE, 2, true),
        tx(L, 192, 'target actor ', 'dt-t', null, '\u03bc\u2032'), tx(L, 211, 'slow copy', 'dt-s') ]));
      s.push(grp('tCritic', [ box(L, 270, 150, 56, T_FILL, T_STROKE, 2, true),
        tx(L, 266, 'target critic ', 'dt-t', null, 'Q\u2032'), tx(L, 285, 'slow copy', 'dt-s') ]));
      s.push(grp('nextStateArrow', [ arrow(L, 140, L, 168), tx(L + 8, 160, 'next state', 'dt-l', 'start') ]));
      s.push(grp('nextTorquesArrow', [ arrow(L, 224, L, 242), tx(L + 8, 238, 'next torques', 'dt-l', 'start') ]));
      s.push(grp('reward', [ box(R, 196, 140, 56, '#fef9e7', '#bdc3c7'),
        tx(R, 192, 'reward', 'dt-t'), tx(R, 211, 'joins the target', 'dt-s') ]));
      s.push(grp('price', [ box(R, 270, 140, 56, T_FILL, T_STROKE),
        tx(R, 266, 'target value ', 'dt-t', null, 'y'), tx(R, 285, 'critic aims here', 'dt-s') ]));
      s.push(grp('rewardArrow', [ elbowD([170, 112, R, 112, R, 168]) ]));
      s.push(grp('scoreArrow', [ arrow(170, 276, 215, 276), tx(192, 266, 'score', 'dt-l', 'middle') ]));
      s.push(grp('rewardToPriceArrow', [ arrow(R, 224, R, 242) ]));
      s.push(grp('liveCritic', [ box(R, 372, 140, 56, C_FILL, C_STROKE),
        tx(R, 368, 'live critic ', 'dt-t', null, 'Q'), tx(R, 387, 'follows the target', 'dt-s') ]));
      s.push(grp('liveActor', [ box(R, 444, 140, 56, A_FILL, A_STROKE),
        tx(R, 440, 'live actor ', 'dt-t', null, '\u03bc'), tx(R, 459, 'shifts torques', 'dt-s') ]));
      s.push(grp('nudgeArrow', [ arrow(R, 298, R, 342),
        tx(R + 10, 317, 'nudged', 'dt-l', 'start'), tx(R + 10, 334, 'toward', 'dt-l', 'start') ]));
      var hill = el('path', { d: 'M 215 562 Q 285 492 355 559', fill: 'none', stroke: GRAY, 'stroke-width': 2 });
      s.push(grp('landscape', [ hill,
        el('circle', { cx: R, cy: 526, r: 6, fill: INK }),
        arrow(R + 6, 520, 318, 500),
        tx(R - 8, 517, 'uphill', 'dt-l', 'end'),
        tx(R, 578, 'critic landscape', 'dt-s') ]));
      s.push(grp('gradArrow', [ arrow(318, 500, 318, 474), tx(312, 490, 'gradient', 'dt-l', 'end') ]));
      s.push(grp('creepActorArrow', [ elbowD([215, 444, 8, 444, 8, 196, 20, 196], GRAY) ]));
      s.push(grp('creepCriticArrow', [ elbowD([215, 372, 195, 372, 195, 312, L, 312, L, 300], GRAY),
        tx(L, 330, 'a small share per update', 'dt-s', 'middle') ]));
      return s;
    }
    function isPhone() {
      var w = (svg.parentNode && svg.parentNode.getBoundingClientRect().width) || 640;
      return w < 480;
    }
    function render(k) {
      var phone = isPhone();
      svg.setAttribute('viewBox', phone ? '0 0 360 588' : '0 0 640 360');
      svg.classList.toggle('dt-phone', phone);
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var parts = phone ? ddpgScenePhone() : ddpgScene();
      for (var i = 0; i < parts.length; i++) svg.appendChild(parts[i]);
      out.textContent = outcomes[k];
      syncEq('ddpgTrainEq', DDEQMAP[k].lines, DDEQMAP[k].terms);
      dots.forEach(function (d, i) { d.classList.toggle('active', i === k); d.setAttribute('aria-pressed', i === k ? 'true' : 'false'); if (i === k) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current'); });
      prev.disabled = (k === 0);
      next.disabled = (k === 5);
      /* The soft-update card stays visible at every step so its dropdown
         can open and the walkthrough marker can land on the equation. */
      if (finalLine) finalLine.style.display = (k === 5) ? '' : 'none';
    }

    var cur = 0;
    function go(k) {
      cur = Math.max(0, Math.min(5, k));
      render(cur);
    }
    prev.addEventListener('click', function () { go(cur - 1); });
    next.addEventListener('click', function () { go(cur + 1); });
    if (reset) reset.addEventListener('click', function () { go(0); });
    dots.forEach(function (d) {
      d.addEventListener('click', function () { go(parseInt(d.getAttribute('data-s'), 10)); });
    });
    /* Walkthrough: the narration steps this tool. wtStep(k) shows
       step k (0-based), the stage the narration is naming; the
       player calls it on tool segments and their part anchors. */
    document.getElementById('ddpgTrain').wtStep = function (k) { go(k); };
    render(0);
    var dtLastPhone = isPhone();
    window.addEventListener('resize', function () {
      if (isPhone() !== dtLastPhone) { dtLastPhone = isPhone(); render(cur); }
    });
    /* The walk card's terms are KaTeX spans, which site-math.js builds after
       this script runs; re-apply the highlight once typesetting is done. */
    document.addEventListener('DOMContentLoaded', function () {
      syncEq('ddpgTrainEq', DDEQMAP[cur].lines, DDEQMAP[cur].terms);
    });
  })();
  