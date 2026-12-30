
/* rmDyna (P86, tool-depth-2026-11-05/plans/rl-model-based/PLAN.md rev 2): Dyna-Q on the 6 by 9 maze (Example 8.1; walls as in ShangtongZhang chapter08/maze.py), alpha 0.1,
   gamma 0.95, epsilon 0.1, seeds act 67 and plan 530586. CORE and GEOM are copied verbatim from
   dyna_tool_sim.js; DRAW only reads them. Slider 1 picks n imagined steps per real step, slider 2
   the real step after the goal is first reached. */
(function () {
// ---- CORE (paste verbatim) ----
var DY_R = 6, DY_C = 9, DY_START = 18, DY_GOAL = 8, DY_K = 300;
var DY_NS = [0, 1, 2, 5, 10, 20, 50];
var DY_NWORDS = ['none', 'a little', 'a few', 'several', 'many', 'a lot', 'the most'];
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
function dyRun(n, seedAct, seedPlan) {
    var act = dyRng(seedAct || 67), plan = dyRng(seedPlan || 530586), Q = [], keys = [], model = {}, i;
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
        if (!(key in model)) keys.push(key);
        model[key] = o;
        for (var j = 0; j < n; j++) { var kk = keys[Math.floor(plan() * keys.length)]; upd(kk >> 2, kk & 3, model[kk][0], model[kk][1]); }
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
// readout, one line, the route fact only (no square count, nothing that compares settings of n); follow-up 1: no label-and-colon
function dyReadout(run, k) {
    if (run.first < 0 || run.first > k) return 'At step ' + k + ', no route yet.';
    return run.first === k ? 'At step ' + k + ', the route forms.' : 'At step ' + k + ', route formed at step ' + run.first + '.';
}
// ---- END CORE ----

// ---- GEOM (paste verbatim) ----
var DG = { W: 310, H: 404, X0: 22, Y0: 22, S: 30, KEY_Y: 222,
           TL_Y0: 264, TL_DY: 18, TL_X0: 64, TL_X1: 292, TL_TITLE_Y: 246, TL_AX_Y: 396, BAR_H: 10,
           AG_R: 8, BAND_EDGE: 14, BAND_CORE: 10, ARR: { tail: 7, tip: 9, head: 7, half: 4.5 } };
function dgCell(s) { var r = Math.floor(s / DY_C), c = s % DY_C; return { x: DG.X0 + DG.S * c, y: DG.Y0 + DG.S * r, cx: DG.X0 + DG.S * c + DG.S / 2, cy: DG.Y0 + DG.S * r + DG.S / 2 }; }
function dgKx(k) { return DG.TL_X0 + (DG.TL_X1 - DG.TL_X0) * k / DY_K; }
function dgRowY(i) { return DG.TL_Y0 + DG.TL_DY * i; }
// ---- END GEOM ----

// ---- DRAW (builder, PLAN.md section 11; reads only CORE and GEOM) ----
var root = typeof document !== 'undefined' && document.getElementById('rmDyna');
if (root) {
    var svg = document.getElementById('rmySvg'), out = document.getElementById('rmyOut');
    var inN = document.getElementById('rmyN'), inK = document.getElementById('rmyK');
    var nv = document.getElementById('rmyNv'), kv = document.getElementById('rmyKv');
    var NS = 'http://www.w3.org/2000/svg';
    var runs = dyAll();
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
            if (DY_WALL[s]) { el('rect', { 'class': 'rmy-wall', x: c.x, y: c.y, width: DG.S, height: DG.S }); continue; }
            if (s === DY_GOAL) { el('rect', { 'class': 'rmy-goal', x: c.x, y: c.y, width: DG.S, height: DG.S }); continue; }
            sh = dyShade(sn.V[s]);
            el('rect', { 'class': sh > 0 ? 'rmy-cell rmy-v' + sh : 'rmy-cell', x: c.x, y: c.y, width: DG.S, height: DG.S });
        }
        if (sn.route.length) {
            // the band stops at the G square's edge (its round cap ends there), clear of the G letter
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
        el('text', { 'class': 'rmy-gt', x: g.cx, y: g.cy + 6, 'text-anchor': 'middle', style: 'font-size:16px' }, 'G');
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
        el('text', { 'class': 'rmy-mk', x: 6, y: DG.TL_TITLE_Y, style: 'font-size:14px' }, '\u2462 route from \u2461 to G');
        for (i = 0; i < DY_NS.length; i++) {
            var y = dgRowY(i);
            el('text', { 'class': i === ni ? 'rmy-lbl rmy-on' : 'rmy-lbl', x: DG.TL_X0 - 6, y: y + 5, 'text-anchor': 'end', style: 'font-size:14px' }, DY_NWORDS[i]);
            el('line', { 'class': 'rmy-track', x1: DG.TL_X0, y1: y, x2: DG.TL_X1, y2: y });
            if (runs[i].first >= 0) {
                var x0 = dgKx(runs[i].first);
                el('rect', { 'class': 'rmy-bar', x: x0, y: y - DG.BAR_H / 2, width: DG.TL_X1 - x0, height: DG.BAR_H });
            }
        }
        var kx = dgKx(k);
        el('line', { 'class': 'rmy-cur', x1: kx, y1: dgRowY(0) - 10, x2: kx, y2: dgRowY(DY_NS.length - 1) + 8 });
        el('text', { 'class': 'rmy-lbl', x: DG.TL_X0, y: DG.TL_AX_Y, style: 'font-size:14px' }, '0');
        el('text', { 'class': 'rmy-lbl', x: (DG.TL_X0 + DG.TL_X1) / 2, y: DG.TL_AX_Y, 'text-anchor': 'middle', style: 'font-size:14px' }, 'real steps after finding G');
        el('text', { 'class': 'rmy-lbl', x: DG.TL_X1, y: DG.TL_AX_Y, 'text-anchor': 'end', style: 'font-size:14px' }, String(DY_K));
        out.textContent = dyReadout(run, k);
        nv.textContent = DY_NWORDS[ni] + ' (' + DY_NS[ni] + ')';
        kv.textContent = String(k);
        inN.setAttribute('aria-valuetext', DY_NWORDS[ni] + ', ' + DY_NS[ni] + ' imagined steps');
        inK.setAttribute('aria-valuetext', 'real step ' + k);
    };
    var update = function () { draw(+inN.value, +inK.value); };
    inN.addEventListener('input', update);
    inK.addEventListener('input', update);
    root._runs = runs;
    update();
    root.wtStep = function (ordinal) {
        var lo = +inN.min || 0, hi = +inN.max || lo, stepN = +inN.step || 1;
        inN.value = String(Math.min(hi, lo + Math.max(0, ordinal | 0) * stepN));
        update();
    };
}
// ---- END DRAW ----
})();
    