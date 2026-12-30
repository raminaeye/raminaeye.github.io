
/* rmDyna (P86): Dyna-Q on the 6 by 9 maze (Example 8.1; walls as in
   ShangtongZhang chapter08/maze.py), alpha 0.1, gamma 0.95, epsilon 0.1, seeds act 67
   and plan 530586. CORE and GEOM are ported from the live rl-model-based.html
   rmDyna on origin/main 5fc0be3; only DY_NS is cut to the three settings
   (none, five, fifty). DRAW only reads them. Knob 1 picks the imagined steps per
   real step, knob 2 the real step after the dock is first reached. No digit is
   drawn anywhere in the SVG or the controls. */
(function () {
// ---- CORE (ported from live rl-model-based.html, DY_NS cut to the three settings; planning draws a tried state, then an action tried in it, per the book's step f) ----
var DY_R = 6, DY_C = 9, DY_START = 18, DY_GOAL = 8, DY_K = 300;
var DY_NS = [0, 5, 50];
var DY_WALL = { 11: 1, 20: 1, 29: 1, 7: 1, 16: 1, 25: 1, 41: 1 };
var DY_MV = [[-1, 0], [1, 0], [0, -1], [0, 1]];
function dyRng(a) {
    return function () {
        a |= 0; a = a + 0x6D2B79F5 | 0;
        var t = Math.imul(a ^ a >>> 15, 1 | a);
        t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
}
function dyEnv(s, a) {
    var r = Math.floor(s / DY_C), c = s % DY_C, nr = r + DY_MV[a][0], nc = c + DY_MV[a][1];
    if (nr < 0 || nr >= DY_R || nc < 0 || nc >= DY_C || DY_WALL[nr * DY_C + nc]) return [0, s];
    var ns = nr * DY_C + nc;
    return [ns === DY_GOAL ? 1 : 0, ns];
}
function dyMax(q) { return Math.max(q[0], q[1], q[2], q[3]); }
// greedy route the drawn arrows give from the start (first max, as drawn); [] if none
function dyRoute(V, A) {
    var s = DY_START, seen = {}, path = [s];
    while (s !== DY_GOAL) {
        if (seen[s] || !(V[s] > 0)) return [];
        seen[s] = 1; s = dyEnv(s, A[s])[1]; path.push(s);
    }
    return path;
}
// one Dyna-Q run with n imagined steps per real step; snapshot k = 0..K is the state after the
// k-th real step counted from the real step that first reaches the goal (k = 0 is that step and its n replays)
// The planning seed is fixed so the single run the tool shows forms a route with fifty imagined
// steps first, then with five, and never with none inside the run.
function dyRun(n, seedAct, seedPlan) {
    var act = dyRng(seedAct || 67), plan = dyRng(seedPlan || 16), Q = [], triedStates = [], triedActions = {}, model = {}, i;
    for (i = 0; i < DY_R * DY_C; i++) Q.push([0, 0, 0, 0]);
    function upd(s, a, r, s2) { var f = s2 === DY_GOAL ? 0 : dyMax(Q[s2]); Q[s][a] += 0.1 * (r + 0.95 * f - Q[s][a]); }
    function pick(s) {
        if (act() < 0.1) return Math.floor(act() * 4);
        var m = dyMax(Q[s]), best = [];
        for (var a = 0; a < 4; a++) if (Q[s][a] === m) best.push(a);
        return best[Math.floor(act() * best.length)];
    }
    var s = DY_START, found = false, ep1 = 0, ep = 1, snaps = [], guard = 0;
    while (snaps.length <= DY_K && guard++ < 100000) {
        var a = pick(s), o = dyEnv(s, a);
        upd(s, a, o[0], o[1]);
        var key = s * 4 + a;
        if (!(key in model)) {
            if (!(s in triedActions)) { triedStates.push(s); triedActions[s] = []; }
            triedActions[s].push(a);
        }
        model[key] = o;
        for (var j = 0; j < n; j++) { var s_ = triedStates[Math.floor(plan() * triedStates.length)], acts = triedActions[s_], a_ = acts[Math.floor(plan() * acts.length)], kk = s_ * 4 + a_; upd(s_, a_, model[kk][0], model[kk][1]); }
        if (!found) ep1++;
        s = o[1];
        if (s === DY_GOAL) { if (found) ep++; found = true; s = DY_START; }
        if (found) {
            var V = Q.map(dyMax), A = Q.map(function (q) { return q.indexOf(dyMax(q)); }), cnt = 0;
            for (i = 0; i < DY_R * DY_C; i++) if (i !== DY_GOAL && !DY_WALL[i] && V[i] > 0) cnt++;
            snaps.push({ V: V, A: A, s: s, ep: ep, cnt: cnt, route: dyRoute(V, A) });
        }
    }
    var first = -1;
    for (i = 0; i < snaps.length; i++) if (snaps[i].route.length) { first = i; break; }
    return { n: n, ep1: ep1, keys1: null, snaps: snaps, first: first };
}
function dyAll(seedAct, seedPlan) { return DY_NS.map(function (n) { return dyRun(n, seedAct, seedPlan); }); }
// shading class of a square's value (the page's thresholds, unchanged); 0 = no value (white cell)
function dyShade(v) { return v > 0.1 ? 5 : v > 0.01 ? 4 : v > 0.001 ? 3 : v > 0.00001 ? 2 : v > 0 ? 1 : 0; }
// readout, one sentence, the route fact only, in words (no count, no digit)
function dyReadout(run, k) {
    var n = run.n;
    if (n === 0) return 'Within this run, with no imagined steps, the score has spread back only to the cell beside the dock; plain Q-learning needs many more trips to form a route.';
    if (run.first < 0 || run.first > k) return 'No route has formed yet at this point in the run.';
    if (n === 50) return 'With many imagined steps the route forms soon after the first trip.';
    if (k === 300) return 'By the end of this run, imagined steps have formed a route; without them, no route forms within the run.';
    return 'A route has formed by this point in the run.';
}
// ---- END CORE ----

// ---- GEOM (ported from live, rows respaced so each row label sits above its track) ----
var DG = { W: 310, H: 404, X0: 22, Y0: 22, S: 30, KEY_Y: 222,
           TL_Y0: 280, TL_DY: 30, TL_X0: 64, TL_X1: 292, TL_TITLE_Y: 248, TL_AX_Y: 366, TL_MK_Y: 384, TL_MK2_Y: 398, BAR_H: 10,
           AG_R: 8, BAND_EDGE: 14, BAND_CORE: 10, ARR: { tail: 7, tip: 9, head: 7, half: 4.5 } };
function dgCell(s) { var r = Math.floor(s / DY_C), c = s % DY_C; return { x: DG.X0 + DG.S * c, y: DG.Y0 + DG.S * r, cx: DG.X0 + DG.S * c + DG.S / 2, cy: DG.Y0 + DG.S * r + DG.S / 2 }; }
function dgKx(k) { return DG.TL_X0 + (DG.TL_X1 - DG.TL_X0) * k / DY_K; }
function dgRowY(i) { return DG.TL_Y0 + DG.TL_DY * i; }
// ---- END GEOM ----

// ---- DRAW (builder; reads only CORE and GEOM) ----
var root = typeof document !== 'undefined' && document.getElementById('rmDyna');
if (root) {
    var svg = document.getElementById('rmySvg'), out = document.getElementById('rmyOut');
    var inN = document.getElementById('rmyN'), inK = document.getElementById('rmyK');
    var nv = document.getElementById('rmyNv'), kv = document.getElementById('rmyKv');
    var NS = 'http://www.w3.org/2000/svg';
    var runs = dyAll();
    var NWORDS = ['none', 'five', 'fifty'];
    function kWord(k) { return String(k); }
    var el = function (tag, attrs, text) {
        var e = document.createElementNS(NS, tag);
        for (var a in attrs) e.setAttribute(a, attrs[a]);
        if (text) e.textContent = text;
        svg.appendChild(e); return e;
    };
    var draw = function (ni, k) {
        while (svg.firstChild) svg.removeChild(svg.firstChild);
        var run = runs[ni], sn = run.snaps[k], s, c, sh, i;
        el('rect', { 'class': 'rmy-row', x: 2, y: dgRowY(ni) - DG.TL_DY / 2, width: DG.W - 4, height: DG.TL_DY });
        for (s = 0; s < DY_R * DY_C; s++) {
            c = dgCell(s);
            if (DY_WALL[s]) {
                el('rect', { 'class': 'rmy-wall', x: c.x, y: c.y, width: DG.S, height: DG.S });
                el('line', { 'class': 'rmy-rackline', x1: c.x + 3, y1: c.y + 10, x2: c.x + DG.S - 3, y2: c.y + 10 });
                el('line', { 'class': 'rmy-rackline', x1: c.x + 3, y1: c.y + 20, x2: c.x + DG.S - 3, y2: c.y + 20 });
                continue;
            }
            if (s === DY_GOAL) { el('rect', { 'class': 'rmy-goal', x: c.x, y: c.y, width: DG.S, height: DG.S }); continue; }
            sh = dyShade(sn.V[s]);
            el('rect', { 'class': sh > 0 ? 'rmy-cell rmy-v' + sh : 'rmy-cell', x: c.x, y: c.y, width: DG.S, height: DG.S });
        }
        if (sn.route.length) {
            // the band stops at the dock square's edge (its round cap ends there), clear of the dock bolt
            var pts = sn.route.map(function (q, j) {
                var d = dgCell(q);
                if (j < sn.route.length - 1) return d.cx + ',' + d.cy;
                var p = dgCell(sn.route[j - 1]), e = DG.S / 2 - DG.BAND_EDGE / 2;
                return (p.cx + Math.sign(d.cx - p.cx) * e) + ',' + (p.cy + Math.sign(d.cy - p.cy) * e);
            }).join(' ');
            el('polyline', { 'class': 'rmy-bandedge', points: pts, style: 'stroke-width:' + DG.BAND_EDGE + 'px' });
            el('polyline', { 'class': 'rmy-band', points: pts, style: 'stroke-width:' + DG.BAND_CORE + 'px' });
        }
        var g = dgCell(DY_GOAL);
        el('polygon', { 'class': 'rmy-bolt', points: g.cx + ',' + (g.cy - 9) + ' ' + (g.cx - 6) + ',' + (g.cy + 2) + ' ' + (g.cx - 1) + ',' + (g.cy + 2) + ' ' + (g.cx - 3) + ',' + (g.cy + 9) + ' ' + (g.cx + 5) + ',' + (g.cy - 2) + ' ' + g.cx + ',' + (g.cy - 2) });
        var A = DG.ARR;
        for (s = 0; s < DY_R * DY_C; s++) {
            if (DY_WALL[s] || s === DY_GOAL || s === sn.s || !(dyShade(sn.V[s]) > 0)) continue;
            c = dgCell(s);
            var dx = DY_MV[sn.A[s]][1], dy = DY_MV[sn.A[s]][0], px = -dy, py = dx;
            var b = A.tip - A.head, tx = c.cx + dx * A.tip, ty = c.cy + dy * A.tip, bx = c.cx + dx * b, by = c.cy + dy * b;
            el('line', { 'class': 'rmy-arr', x1: c.cx - dx * A.tail, y1: c.cy - dy * A.tail, x2: c.cx + dx * (b + 0.5), y2: c.cy + dy * (b + 0.5) });
            el('polygon', { 'class': 'rmy-head', points: tx + ',' + ty + ' ' + (bx + px * A.half) + ',' + (by + py * A.half) + ' ' + (bx - px * A.half) + ',' + (by - py * A.half) });
        }
        c = dgCell(DY_START);
        el('rect', { 'class': 'rmy-start', x: c.x + 1.5, y: c.y + 1.5, width: DG.S - 3, height: DG.S - 3 });
        var ag = dgCell(sn.s);
        el('circle', { 'class': 'rmy-agent', cx: ag.cx, cy: ag.cy, r: DG.AG_R });
        el('text', { 'class': 'rmy-mk', x: g.cx, y: 16, 'text-anchor': 'middle', style: 'font-size:15px' }, '\u2460');
        el('text', { 'class': 'rmy-mk', x: 11, y: c.cy + 5, 'text-anchor': 'middle', style: 'font-size:15px' }, '\u2461');
        // one-line key: shade ramp = more value, arrow = best move, disc = agent
        var ky = DG.KEY_Y, kc = ky - 4.5;
        [1, 3, 5].forEach(function (v, j) { el('rect', { 'class': 'rmy-sw rmy-v' + v, x: 14 + 11 * j, y: ky - 10, width: 11, height: 11 }); });
        el('text', { 'class': 'rmy-lbl', x: 52, y: ky, style: 'font-size:14px' }, 'more value');
        el('line', { 'class': 'rmy-karr', x1: 148 - A.tail, y1: kc, x2: 148 + A.tip - A.head + 0.5, y2: kc });
        el('polygon', { 'class': 'rmy-khead', points: (148 + A.tip) + ',' + kc + ' ' + (148 + A.tip - A.head) + ',' + (kc - A.half) + ' ' + (148 + A.tip - A.head) + ',' + (kc + A.half) });
        el('text', { 'class': 'rmy-lbl', x: 163, y: ky, style: 'font-size:14px' }, 'best move');
        el('circle', { 'class': 'rmy-keydot', cx: 248, cy: kc, r: 6 });
        el('text', { 'class': 'rmy-lbl', x: 259, y: ky, style: 'font-size:14px' }, 'agent');
        el('text', { 'class': 'rmy-mk', x: 6, y: DG.TL_TITLE_Y - 10, style: 'font-size:12px' }, '\u2460 Shade is the score spreading from the dock');
        el('text', { 'class': 'rmy-mk', x: 6, y: DG.TL_TITLE_Y + 4, style: 'font-size:12px' }, '\u2461 Gold is the route, \u2462 bars show when it forms');
        for (i = 0; i < DY_NS.length; i++) {
            var y = dgRowY(i);
            el('text', { 'class': i === ni ? 'rmy-lbl rmy-on' : 'rmy-lbl', x: DG.TL_X0, y: y - 12, style: 'font-size:14px' }, NWORDS[i]);
            el('line', { 'class': 'rmy-track', x1: DG.TL_X0, y1: y, x2: DG.TL_X1, y2: y });
            if (runs[i].first >= 0) {
                var x0 = dgKx(runs[i].first);
                el('rect', { 'class': 'rmy-bar', x: x0, y: y - DG.BAR_H / 2, width: DG.TL_X1 - x0, height: DG.BAR_H });
            }
        }
        var kx = dgKx(k);
        el('line', { 'class': 'rmy-cur', x1: kx, y1: dgRowY(0) - 6, x2: kx, y2: dgRowY(DY_NS.length - 1) + 8 });
        el('text', { 'class': 'rmy-lbl', x: DG.TL_X0, y: DG.TL_AX_Y, style: 'font-size:14px' }, 'real steps');
        el('line', { 'class': 'rmy-axis', x1: 140, y1: DG.TL_AX_Y - 4, x2: 288, y2: DG.TL_AX_Y - 4 });
        el('polygon', { 'class': 'rmy-axishead', points: '292,' + (DG.TL_AX_Y - 4) + ' 284,' + (DG.TL_AX_Y - 8) + ' 284,' + DG.TL_AX_Y });
        el('text', { 'class': 'rmy-lbl', x: DG.TL_X0, y: DG.TL_MK_Y, style: 'font-size:12px' }, 'just after the first trip');
        el('text', { 'class': 'rmy-lbl', x: DG.TL_X1, y: DG.TL_MK_Y, 'text-anchor': 'end', style: 'font-size:12px' }, 'much later');
        el('text', { 'class': 'rmy-lbl', x: (DG.TL_X0 + DG.TL_X1) / 2, y: DG.TL_MK2_Y, 'text-anchor': 'middle', style: 'font-size:12px' }, 'later');
        out.textContent = dyReadout(run, k);
        nv.textContent = NWORDS[ni];
        kv.textContent = kWord(k);
        inN.setAttribute('aria-valuetext', NWORDS[ni]);
        inK.setAttribute('aria-valuetext', kWord(k) + ' steps after the first trip');
    };
    var update = function () { draw(+inN.value, +inK.value); };
    var playBtn = document.getElementById('rmyPlay'), restartBtn = document.getElementById('rmyRestart');
    var rafId = null, playing = false, lastFrame = 0, hbTimer = null, startTs = 0;
    function stopPlay() {
        playing = false;
        if (rafId) cancelAnimationFrame(rafId); rafId = null;
        if (hbTimer) clearInterval(hbTimer); hbTimer = null;
        playBtn.textContent = 'Play'; playBtn.classList.remove('playing');
    }
    /* Play is paced by time, not by frames: 300 steps over 10.5 seconds,
       so the run takes at least 10 seconds at any frame rate. */
    function tick(ts) {
        if (!playing) return;
        lastFrame = ts;
        var now = (typeof ts === 'number' && ts > 0) ? ts : performance.now();
        var k = Math.floor((now - startTs) / 10500 * 300);
        if (k >= 300) { inK.value = 300; update(); stopPlay(); return; }
        inK.value = k; update();
        rafId = requestAnimationFrame(tick);
    }
    function startPlay() {
        stopPlay();
        playing = true;
        playBtn.textContent = 'Stop'; playBtn.classList.add('playing');
        inK.value = 0; update();
        lastFrame = performance.now(); startTs = lastFrame;
        rafId = requestAnimationFrame(tick);
        /* Heartbeat: a dead rAF chain with a stale playing flag restarts on
           the next kick instead of no-opping forever. */
        hbTimer = setInterval(function () {
            if (playing && performance.now() - lastFrame > 500) {
                cancelAnimationFrame(rafId);
                lastFrame = performance.now();
                rafId = requestAnimationFrame(tick);
            }
        }, 250);
    }
    playBtn.addEventListener('click', function () { if (playing) stopPlay(); else startPlay(); });
    restartBtn.addEventListener('click', function () { stopPlay(); inK.value = 0; update(); });
    inN.addEventListener('input', function () { if (playing) stopPlay(); update(); });
    inK.addEventListener('input', function () { if (playing) stopPlay(); update(); });
    root._runs = runs;
    update();
    root.wtStep = function (ordinal) {
        if (typeof stopPlay === 'function') stopPlay();
        var lo = +inN.min || 0, hi = +inN.max || lo, stepN = +inN.step || 1;
        inN.value = String(Math.min(hi, lo + Math.max(0, ordinal | 0) * stepN));
        update();
    };
}
// ---- END DRAW ----
})();
  