
/* rmSearch: search visits. Each new visit goes to the move with the highest
   network chance divided by one plus its visits so far; pi is the visit
   shares. rmDream: window length. Rewards 0, 0, 1, then 0; critic guess 2;
   discount 0.95. Return with the critic against without it. */
(function () {
    var NS = 'http://www.w3.org/2000/svg';
    function el(svg, tag, attrs, text) {
        var e = document.createElementNS(NS, tag);
        for (var a in attrs) e.setAttribute(a, attrs[a]);
        if (text) e.textContent = text;
        svg.appendChild(e); return e;
    }
    function clear(svg) { while (svg.firstChild) svg.removeChild(svg.firstChild); }
    var sRoot = document.getElementById('rmSearch');
    if (sRoot) {
        var P = [0.5, 0.3, 0.2];
        var sSvg = document.getElementById('rmySearchSvg'), sOut = document.getElementById('rmySearchOut');
        var sIn = document.getElementById('rmyT'), sTv = document.getElementById('rmyTv');
        var sDraw = function () {
            var T = +sIn.value, N = [0, 0, 0], t, a;
            for (t = 0; t < T; t++) {
                var best = 0, bs = -1;
                for (a = 0; a < 3; a++) { var sc = P[a] / (1 + N[a]); if (sc > bs) { bs = sc; best = a; } }
                N[best]++;
            }
            var pi = N.map(function (n) { return n / T; });
            clear(sSvg);
            el(sSvg, 'rect', { x: 10, y: 6, width: 14, height: 12, style: 'fill:var(--fig-amber-fill);stroke:var(--fig-amber);stroke-width:1.2px' });
            el(sSvg, 'text', { x: 30, y: 17, style: 'font-size:13.9px;font-weight:700' }, 'network p');
            el(sSvg, 'rect', { x: 130, y: 6, width: 14, height: 12, style: 'fill:var(--fig-teal-fill);stroke:var(--fig-teal);stroke-width:1.2px' });
            el(sSvg, 'text', { x: 150, y: 17, style: 'font-size:13.9px;font-weight:700' }, 'search pi');
            var base = 135, cx = [55, 155, 255], i;
            for (i = 0; i < 3; i++) {
                var ph = P[i] * 95, qh = pi[i] * 95;
                el(sSvg, 'rect', { x: cx[i] - 30, y: base - ph, width: 26, height: ph, style: 'fill:var(--fig-amber-fill);stroke:var(--fig-amber);stroke-width:1.2px' });
                el(sSvg, 'rect', { x: cx[i] + 4, y: base - qh, width: 26, height: qh, style: 'fill:var(--fig-teal-fill);stroke:var(--fig-teal);stroke-width:1.2px' });
                el(sSvg, 'text', { x: cx[i] - 17, y: base - ph - 5, 'text-anchor': 'middle', style: 'font-size:13px' }, P[i].toFixed(2));
                el(sSvg, 'text', { x: cx[i] + 17, y: base - qh - 5, 'text-anchor': 'middle', style: 'font-size:13px;font-weight:700' }, pi[i].toFixed(2));
                el(sSvg, 'text', { x: cx[i], y: 152, 'text-anchor': 'middle', style: 'font-size:13.9px' }, 'move ' + (i + 1));
                el(sSvg, 'text', { x: cx[i], y: 166, 'text-anchor': 'middle', 'class': 'rmy-lbl', style: 'font-size:13px' }, N[i] + ' visits');
            }
            el(sSvg, 'line', { x1: 12, y1: base, x2: 298, y2: base, style: 'stroke:var(--fig-ink);stroke-width:1.5px' });
            var cnt = function (n) { return n === 0 ? 'not tried' : n === 1 ? 'tried once' : 'tried ' + n + ' times'; };
            sOut.textContent = 'After ' + T + ' visits move 1 was ' + cnt(N[0]) + ', move 2 was ' + cnt(N[1]) + ' and move 3 was ' + cnt(N[2]) + '. The search gives the moves ' + pi[0].toFixed(2) + ', ' + pi[1].toFixed(2) + ' and ' + pi[2].toFixed(2) + ' of the chance.';
            sTv.textContent = String(T);
            sIn.setAttribute('aria-valuetext', T + ' visits');
        };
        sIn.addEventListener('input', sDraw);
        sDraw();
        sRoot.wtStep = function (ordinal) {
            var lo = +sIn.min || 1, hi = +sIn.max || lo, stepN = +sIn.step || 1;
            sIn.value = String(Math.min(hi, lo + Math.max(0, ordinal | 0) * stepN));
            sDraw();
        };
    }
    var dRoot = document.getElementById('rmDream');
    if (dRoot) {
        var GAMMA = 0.95, R = [0, 0, 1, 0, 0, 0, 0, 0], VCRIT = 2;
        var dSvg = document.getElementById('rmyDreamSvg'), dOut = document.getElementById('rmyDreamOut');
        var dIn = document.getElementById('rmyH'), dHv = document.getElementById('rmyHv');
        var dDraw = function () {
            var H = +dIn.value, k, without = 0;
            for (k = 0; k < H; k++) without += Math.pow(GAMMA, k) * R[k];
            var crit = Math.pow(GAMMA, H) * VCRIT, withC = without + crit;
            clear(dSvg);
            var base = 135, i, d;
            for (i = 0; i < 8; i++) {
                var x = 12 + i * 30, active = i < H;
                if (active) {
                    d = Math.pow(GAMMA, i) * R[i];
                    if (d > 0) {
                        el(dSvg, 'rect', { x: x, y: base - d * 40, width: 22, height: d * 40, style: 'fill:var(--fig-teal);fill-opacity:.62;stroke:var(--fig-teal);stroke-width:1.2px' });
                        el(dSvg, 'text', { x: x + 11, y: base - d * 40 - 5, 'text-anchor': 'middle', style: 'font-size:13px' }, d.toFixed(2));
                    }
                }
                el(dSvg, 'text', { x: x + 11, y: 152, 'text-anchor': 'middle', 'class': 'rmy-lbl', style: 'font-size:13px' }, String(i + 1));
            }
            var cx = 262;
            el(dSvg, 'rect', { x: cx, y: base - crit * 40, width: 30, height: crit * 40, style: 'fill:var(--fig-rose-fill);stroke:var(--fig-rose);stroke-width:1.5px' });
            el(dSvg, 'text', { x: cx + 15, y: base - crit * 40 - 5, 'text-anchor': 'middle', style: 'font-size:13px;font-weight:700' }, crit.toFixed(2));
            el(dSvg, 'text', { x: cx + 15, y: 152, 'text-anchor': 'middle', 'class': 'rmy-lbl', style: 'font-size:13px' }, 'critic');
            el(dSvg, 'line', { x1: 12, y1: base, x2: 298, y2: base, style: 'stroke:var(--fig-ink);stroke-width:1.5px' });
            dOut.textContent = 'With a window of ' + H + (H === 1 ? ' step' : ' steps') + ' the return is ' + withC.toFixed(2) + ' with the critic and ' + without.toFixed(2) + ' without it.';
            dHv.textContent = String(H);
            dIn.setAttribute('aria-valuetext', H + ' steps');
        };
        dIn.addEventListener('input', dDraw);
        dDraw();
        dRoot.wtStep = function (ordinal) {
            var lo = +dIn.min || 1, hi = +dIn.max || lo, stepN = +dIn.step || 1;
            dIn.value = String(Math.min(hi, lo + Math.max(0, ordinal | 0) * stepN));
            dDraw();
        };
    }
})();
