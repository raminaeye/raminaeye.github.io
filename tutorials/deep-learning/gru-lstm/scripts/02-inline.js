
    (function() {
        function $(id) { return document.getElementById(id); }
        /* One identical input array feeds all three lanes (asserted below). */
        var XS = [1, 0, 0, 0, 0, 0, 0];
        var N = XS.length;
        var cv = $('tripleCanvas');
        if (!cv || !cv.getContext) return;
        var ctx = cv.getContext('2d');
        function tok(n){ return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); }
        /* Pinned recurrences from the plan, initial states h_0 = c_0 = 0. */
        function rnnTrace(xs) {
            var h = 0, out = [];
            for (var t = 0; t < xs.length; t++) { h = Math.tanh(0.5 * h + xs[t]); out.push(h); }
            return out;
        }
        function gruTrace(xs) {
            var h = 0, out = [], zs = [];
            for (var t = 0; t < xs.length; t++) {
                var z = t === 0 ? 1 : 0; /* let the spike in at t=1, then lock shut */
                h = (1 - z) * h + z * Math.tanh(2 * xs[t]);
                out.push(h); zs.push(z);
            }
            return { h: out, z: zs };
        }
        function lstmTrace(xs) {
            var c = 0, out = [];
            for (var t = 0; t < xs.length; t++) { c = c + Math.tanh(xs[t]); out.push(Math.tanh(c)); }
            return out;
        }
        var rnnH = rnnTrace(XS), gruR = gruTrace(XS), lstmH = lstmTrace(XS);
        if (typeof console !== 'undefined' && console.assert) {
            console.assert(rnnH.length === N && gruR.h.length === N && lstmH.length === N,
                'tripleToy: all three lanes must process the identical 7-step input array');
        }

        var W = 640, H = 520;
        var STEP_MS = 3000;
        /* Every step holds 3000 ms (class S bar): frames 1 and 2 carry
           new caption wording, and the rest carry the step state. */
        var TEXT_MS = 3000;
        /* at rest the three full traces are drawn (curT = N); Play replays them */
        var playing = false, curT = N, playT0 = 0, rafId = null, stepDelay = STEP_MS;
        var endHold = false;
    var markerPos = N; /* 0..6: frame; N: rest, parked past frame 7 */
    var TRIPLE_WORDS = ['The spike lands. All three lanes jump.',
      'The plain RNN echo already fades. The GRU and LSTM lanes hold.',
      'The plain RNN lane sits near flat. The GRU and LSTM lanes still hold the spike.'];
    function curPos() { return markerPos >= N ? N - 1 : markerPos; }
    function setCaption(pos) {
      var cap = $('three-memories'); if (!cap) return;
      var fignum = cap.querySelector('.fignum');
      var text = pos >= N ? 'After one spike, the RNN\'s echo fades and the gated lanes hold it.'
        : TRIPLE_WORDS[Math.min(pos, 2)];
      if (fignum) {
        var node = fignum.nextSibling;
        if (node) node.textContent = ' ' + text;
        else cap.appendChild(document.createTextNode(' ' + text));
      } else { cap.textContent = text; }
    }
    function updateButtons() {
      var prev = $('triplePrev'), next = $('tripleNext'), play = $('triplePlay');
      if (prev) { prev.disabled = playing || markerPos === 0; prev.style.opacity = prev.disabled ? '0.45' : ''; }
      if (next) { next.disabled = playing || markerPos >= N; next.style.opacity = next.disabled ? '0.45' : ''; }
      if (play) { play.disabled = playing; play.style.opacity = playing ? '0.45' : ''; }
    }
        var trReduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        /* Responsive canvas like the sibling toys: the design space stays
           640x520 but the drawing is scaled, and fonts are upsized in compact
           mode so text renders at 12px+ effective on narrow screens. */
        var geom = { cw: 640, dpr: 1 };
        function sizeCanvas() {
            var cw = cv.parentElement.clientWidth - 4;
            if (!(cw > 220)) cw = 300;
            if (cw > 640) cw = 640;
            var dpr = window.devicePixelRatio || 1;
            cv.width = Math.round(cw * dpr);
            /* compact gets taller lanes so each cost line sits inside its
               own lane, above a separator, not next to the lane below */
            var Hh = cw < 480 ? 620 : H;
            cv.height = Math.round(cw * Hh / W * dpr);
            cv.style.width = cw + 'px';
            cv.style.height = Math.round(cw * Hh / W) + 'px';
            geom = { cw: cw, dpr: dpr };
        }
        /* Layout: input strip on top, three lanes below. */
        var IN = { y0: 8, labelY: 22, baseY: 62, x0: 150, x1: 580 };
        var LANES = [
            { name: 'plain RNN', color: null, vals: rnnH, y0: 100,
              cost: 'one block · fewest ops per step', valves: null,
              verdict: function(v) { return v < 0.05 ? 'faded' : ''; } },
            { name: 'GRU', color: null, vals: gruR.h, y0: 230,
              cost: 'gated · more ops per step',
              valves: function(t) { var z = gruR.z[t]; return [['z (update)', z, 'update'], ['1\u2212z (keep)', 1 - z, 'keep']]; },
              verdict: function(v) { return v > 0.5 ? 'held' : ''; } },
            { name: 'LSTM', color: null, vals: lstmH, y0: 360,
              cost: 'gated, separate memory · most ops per step',
              valves: function() { return [['f', 1], ['i', 1], ['o', 1]]; },
              verdict: function(v) { return v > 0.5 ? 'held' : ''; } }
        ];
        var TRACE = { x0: 260, x1: 580, h: 64 };
        var VALVE = { x0: 150, w: 76, h: 10 };

        function xPos(i) { return TRACE.x0 + i * (TRACE.x1 - TRACE.x0) / (N - 1); }
        /* the input strip uses the trace's x scale, so bar k sits above dot k */
        function inX(i) { return xPos(i); }

        function draw() {
            for (var li = 0; li < LANES.length; li++) LANES[li].color = tok('--fig-violet');
            var sc = geom.cw / W, dpr = geom.dpr;
            var compact = geom.cw < 480;
            var FS = compact ? Math.ceil(12 * W / geom.cw) : 12;
            var FS13 = compact ? Math.ceil(13 * W / geom.cw) : 13;
            ctx.setTransform(dpr * sc, 0, 0, dpr * sc, 0, 0);
            ctx.fillStyle = tok('--fig-bg'); ctx.fillRect(0, 0, W, compact ? 620 : H);
            /* the trace ends short of the right edge so the end value and
               the verdict sit to the right of the last dot, never on it */
            TRACE.x1 = compact ? 530 : 570;
            ctx.textAlign = 'center';
            /* shared input strip */
            ctx.fillStyle = tok('--fig-ink'); ctx.font = FS13 + 'px sans-serif'; ctx.textAlign = 'left';
            ctx.fillText(compact ? 'one spike, then silence' : 'shared input: one spike, then silence', 10, IN.labelY);
            ctx.textAlign = 'center';
            for (var i = 0; i < N; i++) {
                var bx = inX(i), lit = markerPos >= N ? true : i <= markerPos;
                var bh = Math.abs(XS[i]) * 30;
                ctx.fillStyle = lit ? tok('--fig-ink') : tok('--fig-grid');
                ctx.fillRect(bx - 9, IN.baseY - bh, 18, bh);
                ctx.fillStyle = tok('--fig-muted'); ctx.font = FS + 'px sans-serif';
                /* full "t=k" when it fits the tick spacing, else "t=1" then digits */
                var tickGap = xPos(1) - xPos(0), wide = ctx.measureText('t=7').width + 8 <= tickGap;
                ctx.fillText(wide || i === 0 ? 't=' + (i + 1) : String(i + 1), bx, IN.baseY + (compact ? FS + 4 : 16));
            }
            /* lanes */
            for (var L = 0; L < LANES.length; L++) {
                var lane = LANES[L], ly = compact ? 100 + L * 175 : lane.y0;
                if (L > 0) {
                    ctx.strokeStyle = tok('--fig-grid'); ctx.lineWidth = 1;
                    ctx.beginPath(); ctx.moveTo(10, ly - (compact ? 12 : 10) + 0.5); ctx.lineTo(630, ly - (compact ? 12 : 10) + 0.5); ctx.stroke();
                }
                var ty1 = ly + 12, ty0 = ty1 + TRACE.h; /* trace top/bottom */
                /* lane label + cost */
                ctx.textAlign = 'left'; ctx.fillStyle = tok('--fig-ink');
                ctx.font = FS13 + 'px sans-serif';
                ctx.fillText(lane.name, 10, ly + 26);
                /* Narrow screens upsize the fonts, so the compact layout
                   gives labels more vertical room: valve rows are spaced
                   wider, 'no gates' drops to its own row under the lane
                   name, and the cost tag moves below the last valve bar
                   instead of over it. The full-width layout is unchanged. */
                var vStep = compact ? 42 : 29;
                var costY = compact ? ly + 150 : ly + 106;
                ctx.font = FS + 'px sans-serif'; ctx.fillStyle = tok('--fig-muted');
                ctx.fillText(lane.cost, 10, costY);
                /* valves */
                if (lane.valves) {
                    var vs = lane.valves(curPos());
                    for (var v = 0; v < vs.length; v++) {
                        var vy = ly + 8 + v * vStep;
                        ctx.textAlign = 'left'; ctx.fillStyle = tok('--fig-muted'); ctx.font = FS + 'px sans-serif';
                        /* the full label when it ends before the trace, else its short form */
                        var vLab = vs[v][0];
                        if (vs[v][2] && ctx.measureText(vLab).width + 6 > TRACE.x0 - VALVE.x0) vLab = vs[v][2];
                        ctx.fillText(vLab, VALVE.x0, vy + 9);
                        ctx.fillStyle = tok('--fig-grid');
                        ctx.fillRect(VALVE.x0, vy + 15, VALVE.w, VALVE.h);
                        ctx.fillStyle = tok('--fig-rose'); /* gate bars: gate crimson in every lane (H1) */
                        ctx.fillRect(VALVE.x0, vy + 15, VALVE.w * vs[v][1], VALVE.h);
                        ctx.strokeStyle = tok('--fig-border'); ctx.lineWidth = 1;
                        ctx.strokeRect(VALVE.x0 + 0.5, vy + 15.5, VALVE.w, VALVE.h);
                    }
                } else {
                    ctx.textAlign = 'left'; ctx.fillStyle = tok('--fig-muted'); ctx.font = FS + 'px sans-serif';
                    ctx.fillText('no gates', compact ? 10 : VALVE.x0, compact ? ly + 52 : ly + 30);
                }
                /* trace axes */
                ctx.strokeStyle = tok('--fig-grid'); ctx.lineWidth = 1;
                ctx.beginPath(); ctx.moveTo(TRACE.x0, ty0 + 0.5); ctx.lineTo(TRACE.x1, ty0 + 0.5); ctx.stroke();
                /* trace line up to curT */
                if (curT > 0) {
                    ctx.strokeStyle = lane.color; ctx.lineWidth = 2.5;
                    ctx.beginPath();
                    for (var k = 0; k < N; k++) {
                        var px = xPos(k), py = ty0 - lane.vals[k] * TRACE.h;
                        if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
                    }
                    ctx.stroke();
                    for (var d = 0; d < N; d++) {
                        var dx = xPos(d), dy = ty0 - lane.vals[d] * TRACE.h;
                        ctx.fillStyle = d === curPos() ? lane.color : tok('--fig-bg');
                        ctx.beginPath(); ctx.arc(dx, dy, d === curPos() ? 5 : 3.5, 0, Math.PI * 2); ctx.fill();
                        ctx.strokeStyle = lane.color; ctx.lineWidth = 2; ctx.stroke();
                    }
                    /* no numbers on the trace (gate-tool ruling): the end
                       word below is the only label */
                    var cvv = lane.vals[curPos()];
                    var vyv = ty0 - cvv * TRACE.h + 4;
                }
                /* verdict badge at the final step */
                if (markerPos >= N) {
                    var fv = lane.vals[N - 1], vd = lane.verdict(fv);
                    if (vd) {
                        ctx.fillStyle = tok('--fig-ink');
                        ctx.font = FS13 + 'px sans-serif'; ctx.textAlign = 'left';
                        /* anchored to its own trace: directly under the end value */
                        ctx.fillText(vd, xPos(N - 1) + 10, vyv);
                    }
                }
                ctx.textAlign = 'center';
            }
        /* Step marker: a numbered label the reader reads, not a position to judge.
           The pill is pinned to the top-right corner, clear of the header line
           at every frame; the dashed line still marks the frame's position. */
        var mx = markerPos >= N ? xPos(N - 1) + 38 : xPos(markerPos);
        var mlabel = markerPos >= N ? 'Rest' : 'Step ' + (markerPos + 1);
        ctx.strokeStyle = tok('--fig-ink'); ctx.lineWidth = 2; ctx.setLineDash([6, 4]);
        ctx.beginPath(); ctx.moveTo(mx, 26); ctx.lineTo(mx, compact ? 610 : 510); ctx.stroke();
        ctx.setLineDash([]);
        ctx.font = FS13 + 'px sans-serif'; ctx.textAlign = 'center';
        var mw = ctx.measureText(mlabel).width + 16;
        var px = W - mw / 2 - 64;
        ctx.fillStyle = tok('--fig-ink'); ctx.fillRect(px - mw / 2, 2, mw, 20);
        ctx.fillStyle = tok('--fig-bg'); ctx.fillText(mlabel, px, 17);
        }

        function stopPlay() {
            playing = false;
            endHold = false;
            updateButtons();
            var b = $('triplePlay'); if (b) b.textContent = 'Play';
            if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
        }
        function tick(now) {
            if (!playing) return;
            if (now - playT0 >= stepDelay) {
                playT0 = now;
                if (markerPos < N - 1) markerPos++;
                else markerPos = N;
                stepDelay = markerPos === 1 ? TEXT_MS : STEP_MS;
                setCaption(markerPos); updateButtons(); draw();
                if (markerPos >= N) {
                    /* Hold the Rest state one full step before stopping,
                       so the last step holds its dwell like every other. */
                    if (endHold) { stopPlay(2000); return; }
                    endHold = true;
                }
            }
            rafId = requestAnimationFrame(tick);
        }
        $('triplePlay').addEventListener('click', function() {
            if (playing) return;
            var demo = $('tripleToy');
            if (demo) playScrollEnsure(demo);
            if (trReduce) { markerPos = N; setCaption(N); updateButtons(); draw(); return; }
            markerPos = 0;
            endHold = false;
            playing = true; this.textContent = 'Pause';
            updateButtons();
            stepDelay = TEXT_MS;
            playT0 = performance.now();
            setCaption(0); draw();
            rafId = requestAnimationFrame(tick);
        });
        $('triplePrev').addEventListener('click', function() {
            if (playing) return;
            if (markerPos >= N) markerPos = N - 1;
            else if (markerPos > 0) markerPos--;
            setCaption(markerPos); updateButtons(); draw();
        });
        $('tripleNext').addEventListener('click', function() {
            if (playing) return;
            if (markerPos < N - 1) markerPos++;
            else if (markerPos === N - 1) markerPos = N;
            setCaption(markerPos); updateButtons(); draw();
        });
        $('tripleReset').addEventListener('click', function() {
            stopPlay(600); markerPos = N; setCaption(N); updateButtons(); draw();
        });
        window.addEventListener('resize', function() { sizeCanvas(); draw(); });
        window.addEventListener('site-theme-change', function() { draw(); });
        sizeCanvas();
        setCaption(N); updateButtons(); draw();
    })();
    