
  /* azTool: PUCT search on the KRK position finds the winning move the
     network's first guess missed. Seeded and deterministic: the same
     position, the same prior and the same value give the same shares. */
  (function () {
/* AZCORE-BEGIN */
var AZ_FILES = 'abcdefgh';
function azSq(f, r) { return r * 8 + f; }
function azFr(s) { return [s % 8, (s / 8) | 0]; }
function azName(s) { var fr = azFr(s); return AZ_FILES[fr[0]] + (fr[1] + 1); }
function azKadj(a, b) {
  var fa = azFr(a), fb = azFr(b);
  return Math.max(Math.abs(fa[0] - fb[0]), Math.abs(fa[1] - fb[1])) === 1;
}
function azKingMoves(s) {
  var fr = azFr(s), out = [];
  for (var df = -1; df <= 1; df++) for (var dr = -1; dr <= 1; dr++) {
    if (!df && !dr) continue;
    var nf = fr[0] + df, nr = fr[1] + dr;
    if (nf >= 0 && nf < 8 && nr >= 0 && nr < 8) out.push(nr * 8 + nf);
  }
  return out;
}
function azRookTargets(rs, blockers) {
  var fr = azFr(rs), out = [];
  var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (var d = 0; d < 4; d++) {
    var nf = fr[0] + dirs[d][0], nr = fr[1] + dirs[d][1];
    while (nf >= 0 && nf < 8 && nr >= 0 && nr < 8) {
      var s = nr * 8 + nf;
      out.push(s);
      if (blockers.indexOf(s) !== -1) break;
      nf += dirs[d][0]; nr += dirs[d][1];
    }
  }
  return out;
}
function azBlackAttacked(wk, wr, sq) {
  if (azKadj(wk, sq)) return true;
  if (wr !== null && wr !== sq) {
    var tg = azRookTargets(wr, [wk]);
    if (tg.indexOf(sq) !== -1) return true;
  }
  return false;
}
function azInCheck(wk, wr, bk) {
  if (wr === null) return false;
  return azRookTargets(wr, [wk]).indexOf(bk) !== -1;
}
function azBlackMoves(wk, wr, bk) {
  var res = [];
  azKingMoves(bk).forEach(function (s) {
    if (s === wk) return;
    if (s === wr) {
      if (!azKadj(wk, s)) res.push([s, null]);
      return;
    }
    if (!azBlackAttacked(wk, wr, s)) res.push([s, wr]);
  });
  return res;
}
function azWhiteMoves(wk, wr, bk) {
  var res = [];
  azKingMoves(wk).forEach(function (s) {
    if (s === wr || azKadj(s, bk) || s === bk) return;
    res.push(['K', s, wr]);
  });
  azRookTargets(wr, [wk, bk]).forEach(function (s) {
    if (s === wk || s === bk) return;
    res.push(['R', wk, s]);
  });
  return res;
}
function azIsMate(wk, wr, bk) {
  return azInCheck(wk, wr, bk) && azBlackMoves(wk, wr, bk).length === 0;
}
function azChildren(pos, w) {
  var wk = pos[0], wr = pos[1], bk = pos[2];
  if (w) {
    return azWhiteMoves(wk, wr, bk).map(function (m) {
      return [[m[1], m[2], bk], m];
    });
  }
  if (wr === null) return [];
  return azBlackMoves(wk, wr, bk).map(function (br) {
    return [[wk, br[1], br[0]], ['k', br[0]]];
  });
}
function azTerminalValue(pos, w) {
  var wk = pos[0], wr = pos[1], bk = pos[2];
  if (wr === null) return 0.0;
  if (!w) {
    var bm = azBlackMoves(wk, wr, bk);
    if (bm.length === 0) return azInCheck(wk, wr, bk) ? -1.0 : 0.0;
  }
  return null;
}
function azHeuristic(pos, w) {
  var wk = pos[0], wr = pos[1], bk = pos[2];
  var free = wr !== null ? azBlackMoves(wk, wr, bk).length : 8;
  var vw = 0.7 * (1 - free / 8.0);
  return w ? vw : -vw;
}
function azPrior(pos, w, moves, checkBonus) {
  var wk = pos[0], wr = pos[1], bk = pos[2];
  if (!w) {
    var u = [];
    for (var i = 0; i < moves.length; i++) u.push(1 / moves.length);
    return u;
  }
  var logits = moves.map(function (mv) {
    var np = mv[0], m = mv[1];
    if (m[0] === 'R') {
      return 0.5 + (azInCheck(np[0], np[1], bk) ? checkBonus : 0.0);
    }
    return 0.0;
  });
  var e = logits.map(function (l) { return Math.exp(l); });
  var tot = e.reduce(function (a, b) { return a + b; }, 0);
  return e.map(function (v) { return v / tot; });
}
function AzNode(pos, w) {
  this.pos = pos; this.w = w;
  this.moves = null; this.terminal = null;
  this.P = null; this.N = null; this.Q = null; this.kids = null;
}
function azExpand(node) {
  var tv = azTerminalValue(node.pos, node.w);
  if (tv !== null) { node.terminal = tv; return tv; }
  node.moves = azChildren(node.pos, node.w);
  if (node.moves.length === 0) { node.terminal = 0.0; return 0.0; }
  node.P = azPrior(node.pos, node.w, node.moves, 2.0);
  node.N = node.moves.map(function () { return 0; });
  node.Q = node.moves.map(function () { return 0; });
  node.kids = node.moves.map(function () { return null; });
  return azHeuristic(node.pos, node.w);
}
function azSearch(nsims, cPuct, checkBonus, flipFirst) {
  if (checkBonus === undefined) checkBonus = 2.0;
  if (flipFirst === undefined) flipFirst = true;
  var root = new AzNode([azSq(2, 0), azSq(4, 0), azSq(0, 1)], true);
  azExpand(root);
  for (var n = 0; n < nsims; n++) {
    var node = root, path = [], v;
    for (;;) {
      if (node.terminal !== null) { v = node.terminal; break; }
      var sumN = node.N.reduce(function (a, b) { return a + b; }, 0);
      var best = -Infinity, a = 0;
      for (var i = 0; i < node.moves.length; i++) {
        var U = cPuct * node.P[i] * Math.sqrt(sumN + 1) / (1 + node.N[i]);
        var s = node.Q[i] + U;
        if (s > best) { best = s; a = i; }
      }
      path.push([node, a]);
      if (node.kids[a] === null) {
        var child = new AzNode(node.moves[a][0], !node.w);
        node.kids[a] = child;
        v = azExpand(child);
        break;
      }
      node = node.kids[a];
    }
    for (var p = path.length - 1; p >= 0; p--) {
      var nd = path[p][0], ai = path[p][1];
      if (flipFirst) {
        v = -v;
        nd.N[ai] += 1;
        nd.Q[ai] += (v - nd.Q[ai]) / nd.N[ai];
      } else {
        nd.N[ai] += 1;
        nd.Q[ai] += (v - nd.Q[ai]) / nd.N[ai];
        v = -v;
      }
    }
  }
  return root;
}
function azGroups(root) {
  var g = { check: 0, winning: 0, kings: 0, other: 0 };
  var pg = { check: 0, winning: 0, kings: 0, other: 0 };
  var singles = {};
  var tot = root.N.reduce(function (a, b) { return a + b; }, 0);
  root.moves.forEach(function (mv, i) {
    var m = mv[1], k;
    if (m[0] === 'R' && azName(m[2]) === 'e2') k = 'check';
    else if (m[0] === 'R' && azName(m[2]) === 'e3') k = 'winning';
    else if (m[0] === 'K') k = 'kings';
    else k = 'other';
    g[k] += root.N[i]; pg[k] += root.P[i];
    singles[m[0] + azName(m[0] === 'R' ? m[2] : m[1])] = root.N[i] / tot;
  });
  var visits = {}, prior = {};
  Object.keys(g).forEach(function (k) { visits[k] = g[k] / tot; prior[k] = pg[k]; });
  var lead = null, leadShare = -1;
  Object.keys(singles).forEach(function (k) {
    if (singles[k] > leadShare) { leadShare = singles[k]; lead = k; }
  });
  return { visits: visits, prior: prior, singles: singles, leader: lead, leaderShare: leadShare, total: tot };
}
if (typeof module !== 'undefined') {
  module.exports = {
    azSearch: azSearch, azGroups: azGroups, azWhiteMoves: azWhiteMoves,
    azBlackMoves: azBlackMoves, azIsMate: azIsMate, azInCheck: azInCheck,
    azName: azName, azSq: azSq
  };
}
/* AZCORE-END */

    var STOPS = [8, 150, 200, 300, 800];
    var CS = [0.5, 1.5, 4.0];
    var KNOB1_WORDS = ['few', 'some', 'more', 'most', 'many'];
    var KNOB2_WORDS = ['trust the search so far', 'balanced', 'explore more'];
    var GROUPS = [
      { key: 'check', label: 'tempting check' },
      { key: 'winning', label: 'winning move' },
      { key: 'kings', label: 'king moves' },
      { key: 'other', label: 'other rook moves' }
    ];
    var READOUTS = {
      a: 'The search keeps returning to the tempting check it tried first, so the check has the most visits.',
      b: 'The tempting check is still the most visited single move, though the other rook moves together now draw more visits.',
      c: 'The search now prefers the winning rook move.'
    };
    /* Precompute the 5 by 3 grid at load. */
    var GRID = [];
    CS.forEach(function (c) {
      var row = [];
      STOPS.forEach(function (n) { row.push(azGroups(azSearch(n, c))); });
      GRID.push(row);
    });
    var simsInput = document.getElementById('azSims');
    var exploreInput = document.getElementById('azExplore');
    var boardEl = document.getElementById('azToolBoard');
    var barsEl = document.getElementById('azToolBars');
    var outcomeEl = document.getElementById('azToolOutcome');
    var playBtn = document.getElementById('azToolPlay');
    var resetBtn = document.getElementById('azToolReset');
    var REST_SIMS = 3, REST_EXPLORE = 1;

    function readoutCase(state) {
      var s = state.singles, v = state.visits;
      if (state.leader === 'Re3' && v.winning > v.check && v.winning > v.kings && v.winning > v.other) return 'c';
      if (state.leader === 'Re2' && v.check > v.other) return 'a';
      return 'b';
    }
    /* The group of the leading single move; its arrow is the coloured one. */
    function leadGroup(state) {
      if (state.leader === 'Re3') return 'winning';
      if (state.leader === 'Re2') return 'check';
      if (state.leader && state.leader.charAt(0) === 'K') return 'kings';
      return 'other';
    }
    /* The representative post-move position for the leading group: the
       rook's square and the white king's square after that group's move. */
    function leadPosition(group) {
      if (group === 'winning') return { wk: [2, 0], wr: [4, 2] };
      if (group === 'check') return { wk: [2, 0], wr: [4, 1] };
      if (group === 'kings') return { wk: [2, 1], wr: [4, 0] };
      return { wk: [2, 0], wr: [5, 0] };
    }
    /* Board: start position, arrows per group, tint and dots from the
       position after the leading move, dashed follow-up when the winning
       move leads. */
    function boardSVG(state) {
      var S = 32, padL = 16, padB = 16, W = 8 * S;
      var lead = leadGroup(state);
      var after = leadPosition(lead);
      var tints = {};
      azRookTargets(azSq(after.wr[0], after.wr[1]), [azSq(after.wk[0], after.wk[1])]).forEach(function (s) { tints[s] = 1; });
      azKingMoves(azSq(after.wk[0], after.wk[1])).forEach(function (s) { tints[s] = 1; });
      var dots = azBlackMoves(azSq(after.wk[0], after.wk[1]), azSq(after.wr[0], after.wr[1]), azSq(0, 1))
        .map(function (br) { return br[0]; });
      var arrows = [
        { from: [4, 0], to: [4, 1], key: 'check' },
        { from: [4, 0], to: [4, 2], key: 'winning' },
        { from: [2, 0], to: [2, 1], key: 'kings' },
        { from: [4, 0], to: [5, 0], key: 'other' }
      ];
      var out = [];
      out.push('<svg data-theme-svg="adaptive" viewBox="0 0 ' + (W + padL + 4) + ' ' + (W + padB + 4) + '" role="img" aria-label="The chess position with arrows for the candidate moves.">');
      out.push('<defs><marker id="azToolArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="6.5" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" style="fill:#5d6d7e;stroke:none"/></marker><marker id="azToolArrO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="6.5" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" style="fill:#e67e22;stroke:none"/></marker></defs>');
      for (var r0 = 0; r0 < 8; r0++) for (var f = 0; f < 8; f++) {
        var x = f * S, y = (7 - r0) * S;
        var light = (f + r0) % 2 === 1;
        out.push('<rect x="' + (x + padL) + '" y="' + y + '" width="' + S + '" height="' + S + '" style="fill:' + (light ? '#f5f0e6' : '#b8a88a') + ';stroke:none"/>');
      }
      Object.keys(tints).forEach(function (s) {
        var fr = azFr(+s);
        out.push('<rect x="' + (fr[0] * S + padL) + '" y="' + ((7 - fr[1]) * S) + '" width="' + S + '" height="' + S + '" style="fill:#f5c99b;fill-opacity:.55;stroke:none"/>');
      });
      out.push('<rect x="' + padL + '" y="0" width="' + W + '" height="' + W + '" style="fill:none;stroke:#2c3e50;stroke-width:1.5"/>');
      dots.forEach(function (s) {
        var fr = azFr(s);
        out.push('<circle cx="' + (fr[0] * S + padL + S / 2) + '" cy="' + ((7 - fr[1]) * S + S / 2) + '" r="5" style="fill:#148f77;stroke:none"/>');
      });
      arrows.forEach(function (ar) {
        var share = state.visits[ar.key];
        var w = 1.6 + 3.4 * share;
        var col = (ar.key === lead) ? '#e67e22' : '#5d6d7e';
        var mk = (ar.key === lead) ? 'azToolArrO' : 'azToolArr';
        var x0 = ar.from[0] * S + padL + S / 2, y0 = (7 - ar.from[1]) * S + S / 2;
        var x1 = ar.to[0] * S + padL + S / 2, y1 = (7 - ar.to[1]) * S + S / 2;
        out.push('<line x1="' + x0 + '" y1="' + y0 + '" x2="' + x1 + '" y2="' + y1 + '" style="stroke:' + col + ';stroke-width:' + w.toFixed(1) + ';stroke-linecap:round" marker-end="url(#' + mk + ')"/>');
      });
      if (lead === 'winning') {
        var d1 = [[0, 1], [0, 0]], d2 = [[4, 2], [0, 2]];
        [d1, d2].forEach(function (d) {
          var x0 = d[0][0] * S + padL + S / 2, y0 = (7 - d[0][1]) * S + S / 2;
          var x1 = d[1][0] * S + padL + S / 2, y1 = (7 - d[1][1]) * S + S / 2;
          out.push('<line x1="' + x0 + '" y1="' + y0 + '" x2="' + x1 + '" y2="' + y1 + '" style="stroke:#7d6608;stroke-width:2;stroke-dasharray:5 4;stroke-linecap:round"/>');
        });
      }
      function piece(f, r0, letter, white) {
        var cx = f * S + padL + S / 2, cy = (7 - r0) * S + S / 2;
        var st = white ? 'fill:#ffffff;stroke:#2c3e50;stroke-width:1.6;paint-order:stroke'
          : 'fill:#2c3e50;stroke:none';
        out.push('<text x="' + cx + '" y="' + (cy + 1) + '" text-anchor="middle" dominant-baseline="central" style="font-size:19px;font-weight:400;font-family:sans-serif;' + st + '">' + letter + '</text>');
      }
      piece(2, 0, 'K', true);
      piece(4, 0, 'R', true);
      piece(0, 1, 'k', false);
      for (var fi = 0; fi < 8; fi++) {
        out.push('<text x="' + (fi * S + padL + S / 2) + '" y="' + (W + 12) + '" text-anchor="middle" style="font-size:14px;fill:#2c3e50;font-family:sans-serif">' + AZ_FILES[fi] + '</text>');
      }
      for (var ri = 0; ri < 8; ri++) {
        out.push('<text x="7" y="' + ((7 - ri) * S + S / 2) + '" text-anchor="middle" dominant-baseline="central" style="font-size:14px;fill:#2c3e50;font-family:sans-serif">' + (ri + 1) + '</text>');
      }
      out.push('</svg>');
      return out.join('');
    }
    function barsHTML(state) {
      var out = [];
      GROUPS.forEach(function (g) {
        var pv = Math.round(state.prior[g.key] * 1000) / 10;
        var vv = Math.round(state.visits[g.key] * 1000) / 10;
        out.push('<div class="az-bar-row"><div class="az-bar-label">' + g.label + '</div>' +
          '<div class="az-bar-track"><div class="az-bar az-bar-grey" style="width:' + pv + '%"></div></div>' +
          '<div class="az-bar-track"><div class="az-bar az-bar-orange" style="width:' + vv + '%"></div></div></div>');
      });
      return out.join('');
    }
    function render(state) {
      boardEl.innerHTML = boardSVG(state);
      barsEl.innerHTML = barsHTML(state);
      outcomeEl.textContent = READOUTS[readoutCase(state)];
    }
    function currentState() {
      return GRID[+exploreInput.value][+simsInput.value];
    }
    function setAria() {
      var si = +simsInput.value;
      simsInput.setAttribute('aria-valuetext', KNOB1_WORDS[si]);
      exploreInput.setAttribute('aria-valuetext', KNOB2_WORDS[+exploreInput.value]);
    }
    function interpState(ci, t) {
      /* t in [0, 4]: log-interpolate group shares and singles between stops. */
      var i = Math.min(3, Math.floor(t)), f = t - i;
      var a = GRID[ci][i], b = GRID[ci][i + 1];
      var eps = 1e-6;
      function mix(x, y) { return Math.exp((1 - f) * Math.log(x + eps) + f * Math.log(y + eps)) - eps; }
      var visits = {}, prior = {}, singles = {};
      ['check', 'winning', 'kings', 'other'].forEach(function (k) {
        visits[k] = mix(a.visits[k], b.visits[k]);
        prior[k] = a.prior[k];
      });
      var vs = visits.check + visits.winning + visits.kings + visits.other;
      ['check', 'winning', 'kings', 'other'].forEach(function (k) { visits[k] /= vs; });
      Object.keys(a.singles).forEach(function (k) { singles[k] = mix(a.singles[k], b.singles[k]); });
      var ss = 0;
      Object.keys(singles).forEach(function (k) { ss += singles[k]; });
      Object.keys(singles).forEach(function (k) { singles[k] /= ss; });
      var lead = null, leadShare = -1;
      Object.keys(singles).forEach(function (k) {
        if (singles[k] > leadShare) { leadShare = singles[k]; lead = k; }
      });
      return { visits: visits, prior: prior, singles: singles, leader: lead, leaderShare: leadShare };
    }
    var animId = null, holdId = null, animating = false;
    function stopAnim() {
      if (animId !== null) cancelAnimationFrame(animId);
      if (holdId !== null) clearTimeout(holdId);
      animId = null; holdId = null; animating = false;
      playBtn.textContent = 'Play'; playBtn.classList.remove('playing');
    }
    /* Play is off at Simulations few: the search runs no simulations
       there, so a sweep would show nothing move. */
    function syncPlay() {
      var few = (+simsInput.value === 0);
      playBtn.disabled = few;
      if (few) outcomeEl.textContent = 'Play is off here: with Simulations at few the search runs no simulations, so there is nothing to sweep. Move Simulations up a stop to watch the search move.';
    }
    playBtn.addEventListener('click', function () {
      if (animating) { stopAnim(); render(currentState()); return; }
      animating = true;
      playBtn.textContent = 'Stop'; playBtn.classList.add('playing');
      try { playScrollEnsure(document.getElementById('azTool')); } catch (e) {}
      var ci = +exploreInput.value, target = +simsInput.value;
      /* One dwell per stop, plus one dwell held on the final stop, so
         each readout sentence holds at least three seconds and the run
         lasts at least ten seconds at the rest setting and the longest. */
      var start = null, DWELL = 3000, DUR = DWELL * (target + 1), held = false;
      function frame(ts) {
        if (!animating) return;
        if (start === null) start = ts;
        var p = Math.min(1, (ts - start) / DUR);
        var tt = p * target;
        render(interpState(ci, tt));
        /* The readout follows the simulation stop just passed, not the
           passing state, so each sentence stays up a full dwell
           instead of flashing past mid-sweep. */
        outcomeEl.textContent = READOUTS[readoutCase(GRID[ci][Math.min(target, Math.floor(tt))])];
        if (p < 1) { animId = requestAnimationFrame(frame); }
        else if (!held) {
          /* Hold the final stop on screen for one full dwell, so its
             readout sentence is read before the run stops. */
          held = true;
          holdId = setTimeout(function () { if (animating) { stopAnim(); render(currentState()); } }, DWELL);
        }
      }
      animId = requestAnimationFrame(frame);
    });
    resetBtn.addEventListener('click', function () {
      stopAnim();
      simsInput.value = REST_SIMS;
      exploreInput.value = REST_EXPLORE;
      setAria();
      render(currentState());
      syncPlay();
    });
    simsInput.addEventListener('input', function () { stopAnim(); setAria(); render(currentState()); syncPlay(); });
    exploreInput.addEventListener('input', function () { stopAnim(); setAria(); render(currentState()); syncPlay(); });
    /* Walkthrough stage hook. Ordinal 0 to 4 sets the Simulations stop, exploration stays balanced. */
    document.getElementById('azToolDemo').wtStep = function (ordinal) { var n = Math.round(Number(ordinal)); if (!isFinite(n)) n = 0; stopAnim(); simsInput.value = Math.max(0, Math.min(4, n)); exploreInput.value = REST_EXPLORE; setAria(); render(currentState()); syncPlay(); };
    setAria();
    render(currentState());
    syncPlay();
  })();

  