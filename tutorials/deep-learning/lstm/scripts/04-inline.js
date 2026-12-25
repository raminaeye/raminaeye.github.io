
    (function() {
        function $(id) { return document.getElementById(id); }
        var XS = [7, 0.1, -0.2, 9.9, 0.1, 0.0];
        var N = XS.length;
        var SF_MAXX = Math.max.apply(null, XS.map(function (x) { return Math.abs(x); }));
        var W = 640, H = 440;
        var TANK_LO = -1, TANK_HI = 17.5;
        var cv = $('sfCanvas');
        if (!cv || !cv.getContext) return;
        var ctx = cv.getContext('2d');
        function tok(n, fb) { var v = getComputedStyle(document.documentElement).getPropertyValue(n).trim(); return v || fb; }
        var geom = { cw: 640, dpr: 1 };
        var visible = true, running = false;
        var vals = [1, 1, 1, 1, 1, 1];
        var tankShown = 0, tankTarget = 0;
        var playing = false, playK = -1, playBase = 0, sfStepDur = 800, sfStepStart = 0;
        var contribs = [], total = 0, domColor = tok('--fig-muted', '#95a5a6'), domName = 'nothing';
        // live: whether the tank, the bar, and the verdict show the computed
        // result. Fresh load and Reset leave the tank empty and the verdict
        // pending; a pour (Play) or a preset is what fills them.
        var live = true;
        var poured = true;
        var sfReduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        // Gated RAF loop: it runs only while pouring, while the tank level is
        // still easing toward its target, or right after an interaction that
        // changed the canvas. At rest the tool sits dead still: no ambient
        // marching dashes on the pipes, no motion until the reader acts.
        function sfKick() {
            if (visible && !running) { running = true; requestAnimationFrame(frame); }
        }

        function fmt(x) {
            if (!isFinite(x)) return String(x);
            var r = Math.round(x * 1000) / 1000;
            return String(r === 0 ? 0 : r);
        }
        function colColor(k) {
            if (k === 0) return tok('--fig-blue', '#2980b9');
            if (k === 3) return tok('--fig-rose', '#e74c3c');
            return tok('--fig-muted', '#95a5a6');
        }
        function sizeCanvas() {
            var cw = cv.parentElement.clientWidth - 4;
            if (!(cw > 220)) cw = 300;
            if (cw > 640) cw = 640;
            var Hh = (cw < 480) ? 508 : 500;
            var dpr = window.devicePixelRatio || 1;
            cv.width = Math.round(cw * dpr);
            cv.height = Math.round(cw * Hh / W * dpr);
            cv.style.width = cw + 'px';
            cv.style.height = Math.round(cw * Hh / W) + 'px';
            geom = { cw: cw, dpr: dpr };
        }
        function compute() {
            contribs = []; total = 0;
            var m = -1, arg = -1;
            for (var k = 0; k < N; k++) {
                var ik = vals[k];
                var co = ik * XS[k];
                contribs.push(co); total += co;
                if (Math.abs(co) > m) { m = Math.abs(co); arg = k; }
            }
            if (m < 0.5) { domColor = tok('--fig-muted', '#95a5a6'); domName = 'nothing'; }
            else if (arg === 0) { domColor = tok('--fig-blue', '#2980b9'); domName = 'the wake word'; }
            else if (arg === 3) { domColor = tok('--fig-rose', '#e74c3c'); domName = 'the door slam'; }
            else { domColor = tok('--fig-muted', '#95a5a6'); domName = 'a quiet step'; }
            return { m: m, arg: arg };
        }
        function draw() {
            var info = compute();
            if (!playing) tankTarget = live ? total : 0;
            if (!live) {
                $('sfReadout').innerHTML = 'the tank has <var class="term">not poured yet</var>';
                $('sfTake').innerHTML = '';
                return;
            }
            /* While the pour runs the last readout stays visible, so the
               words never go blank mid-Play; the new outcome is written
               only once the pour ends. */
            $('sfReadout').style.visibility = 'visible';
            $('sfTake').style.visibility = 'visible';
            if (!poured) return;
            var allShut = vals.every(function (g) { return g < 0.05; });
            $('sfReadout').innerHTML = allShut ? 'every gate shut: <var class="term">nothing poured in</var>' :
                (info.m < 0.5 ? 'the tank holds <var class="term">almost nothing</var>' : 'the tank holds mostly <var class="term">' + domName + '</var>');
            var take;
            if (info.m < 0.5) take = 'The cell remembers <var class="term">nothing</var>: every write was blocked.';
            else if (info.arg === 0) take = 'The cell remembers <var class="term">the wake word</var>: the slam never got in.';
            else if (info.arg === 3) take = 'The cell remembers <var class="term">the door slam</var>: the loudest input wins.';
            else take = 'The cell remembers <var class="term">a quiet step</var>.';
            $('sfTake').innerHTML = take;
        }
        function frame(now) {
            if (!visible) { running = false; return; }
            if (playing) {
                if (now - sfStepStart >= sfStepDur) {
                    var nk = playK + 1;
                    if (nk >= N) { playing = false; playK = -1; tankShown = total; tankTarget = total; poured = true; draw(); }
                    else { playK = nk; sfStepStart = now; sfStepDur = 800; }
                }
                if (playK >= 0) {
                    var k = playK;
                    var stepEnd = playBase;
                    for (var q = 0; q <= k; q++) stepEnd += contribs[q];
                    var prev = stepEnd - contribs[k];
                    var pourWin = Math.min(550, sfStepDur);
                    var p = Math.min(1, (now - sfStepStart) / pourWin);
                    tankShown = prev + (stepEnd - prev) * p;
                }
            } else {
                tankShown += (tankTarget - tankShown) * 0.15;
                if (Math.abs(tankTarget - tankShown) < 0.002) tankShown = tankTarget;
            }
            var sc = geom.cw / W, dpr = geom.dpr;
            var compact = geom.cw < 480;
            var FS = compact ? Math.round(12 * W / geom.cw) : 12;
            var FS13 = compact ? Math.round(13 * W / geom.cw) : 13;
            var HN = compact ? 508 : 500;
            ctx.setTransform(dpr * sc, 0, 0, dpr * sc, 0, 0);
            ctx.fillStyle = tok('--fig-panel', '#ffffff'); ctx.fillRect(0, 0, W, HN);
            var colX = function(k) { return 60 + k * 96; };
            // pipes (marks drawn first, labels after them)
            for (var k = 0; k < N; k++) {
                var g = vals[k];
                var cx = colX(k), pw = g >= 0.05 ? (4 + 20 * g) * (0.2 + 0.8 * Math.pow(Math.abs(XS[k]) / SF_MAXX, 2)) : 3;
                var cc = colColor(k);
                var hot = playing && k === playK;
                // pipe body
                ctx.fillStyle = g < 0.05 ? tok('--fig-grid', '#eef1f4') : cc;
                ctx.globalAlpha = g < 0.05 ? 1 : 0.28 + 0.72 * g;
                ctx.fillRect(cx - pw / 2, 66, pw, 190);
                ctx.globalAlpha = 1;
                ctx.strokeStyle = hot ? tok('--fig-ink', '#2c3e50') : tok('--fig-border', '#bdc3c7'); ctx.lineWidth = hot ? 2.5 : 1.5;
                ctx.strokeRect(cx - pw / 2, 66, pw, 190);
                // flow dashes (static: no ambient marching)
                if (g >= 0.05) {
                    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
                    ctx.lineWidth = Math.max(2, pw * 0.3);
                    ctx.setLineDash([8, 12]); ctx.lineDashOffset = 0;
                    ctx.beginPath(); ctx.moveTo(cx, 72); ctx.lineTo(cx, 250); ctx.stroke();
                    ctx.setLineDash([]);
                } else {
                    // shut valve: X over the pipe mouth
                    ctx.strokeStyle = tok('--fig-muted', '#7f8c8d'); ctx.lineWidth = 3;
                    ctx.beginPath();
                    ctx.moveTo(cx - 9, 66); ctx.lineTo(cx + 9, 84);
                    ctx.moveTo(cx + 9, 66); ctx.lineTo(cx - 9, 84);
                    ctx.stroke();
                }
                ctx.textAlign = 'center';
                ctx.fillStyle = hot ? tok('--fig-ink', '#2c3e50') : tok('--fig-muted', '#555');
                ctx.font = FS13 + 'px sans-serif';
                var stepWords = ['one', 'two', 'three', 'four', 'five', 'six'];
                ctx.fillText(stepWords[k], cx, 30);
                if (k === 0 || k === 3) {
                    ctx.fillStyle = k === 0 ? tok('--fig-blue', '#1f6fa5') : tok('--fig-rose', '#c0392b');
                    ctx.font = FS + 'px sans-serif';
                    /* phones keep one short word per pipe so labels never touch */
                    ctx.fillText(k === 0 ? (compact ? 'wake' : 'wake word') : (compact ? 'slam' : 'door slam'), cx, 56);
                } else {
                    /* the grey pipes are the quiet steps: all four named in place.
                       Pipes three and five sit beside the "door slam" label
                       label; on a phone their label slides outward just
                       enough to keep a 6 px gap. */
                    var qx = cx;
                    if (k === 2 || k === 4) {
                        ctx.font = FS + 'px sans-serif';
                        var wd = ctx.measureText(compact ? 'slam' : 'door slam').width;
                        ctx.font = FS + 'px sans-serif';
                        var wq = ctx.measureText('quiet').width;
                        var minGap = 6 * W / geom.cw;
                        var gap = Math.abs(cx - colX(3)) - wd / 2 - wq / 2;
                        if (gap < minGap) qx = cx + (k === 2 ? -1 : 1) * (minGap - gap);
                    }
                    ctx.fillStyle = tok('--fig-muted', '#7f8c8d');
                    ctx.font = FS + 'px sans-serif';
                    ctx.fillText('quiet', qx, 56);
                }
                if (g < 0.05) {
                    /* the X on a pipe mouth is a shut gate: named under the pipe */
                    ctx.fillStyle = tok('--fig-muted', '#7f8c8d');
                    ctx.font = FS + 'px sans-serif';
                    ctx.fillText('shut', cx, 278);
                }
                ctx.fillStyle = tok('--fig-muted', '#555'); ctx.font = FS + 'px sans-serif';
                if (hot && !compact) {
                    ctx.fillStyle = tok('--fig-ink', '#2c3e50'); ctx.font = FS + 'px sans-serif';
                    ctx.fillText('pouring in', cx, 292);
                }
            }
            // tank
            var tx = 40, ty = 306, tw = 560, th = 92;
            var y0 = ty + (TANK_HI - 0) / (TANK_HI - TANK_LO) * th;
            ctx.fillStyle = tok('--fig-panel', '#f7f9fb'); ctx.strokeStyle = tok('--fig-ink', '#2c3e50'); ctx.lineWidth = 2;
            ctx.beginPath();
            if (ctx.roundRect) ctx.roundRect(tx, ty, tw, th, 8); else ctx.rect(tx, ty, tw, th);
            ctx.fill(); ctx.stroke();
            ctx.strokeStyle = tok('--fig-muted', '#7f8c8d'); ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(tx, y0); ctx.lineTo(tx + tw, y0); ctx.stroke();
            var yv = ty + (TANK_HI - tankShown) / (TANK_HI - TANK_LO) * th;
            ctx.fillStyle = domColor; ctx.globalAlpha = 0.7;
            if (tankShown >= 0) ctx.fillRect(tx + 3, yv, tw - 6, y0 - yv);
            else ctx.fillRect(tx + 3, y0, tw - 6, yv - y0);
            ctx.globalAlpha = 1;
            ctx.fillStyle = tok('--fig-ink', '#2c3e50'); ctx.font = FS13 + 'px sans-serif'; ctx.textAlign = 'left';
            /* title inside the tank, its top at least 4 px (screen) below the border */
            ctx.fillText('memory tank', tx + 10, ty + Math.round(FS13 * 0.8 + 4 * W / geom.cw + 4));
            ctx.textAlign = 'center'; ctx.fillStyle = tok('--fig-muted', '#555'); ctx.font = FS + 'px sans-serif';
            var domTxt = poured ? 'dominated by ' + domName : (live ? 'pouring' : 'tank is empty');
            if (compact && playing && playK >= 0) domTxt = 'pouring a step in';
            ctx.fillText(domTxt, tx + tw / 2, ty + th - 10);
            // segmented contribution bar: one segment per timestep, width ~ |i_k * x_k|,
            // colored by column, labeled t=k; the bar is full only when every gate is open
            var bX0 = 40, bX1 = 600, bW = bX1 - bX0;
            var barTitleY = compact ? 430 : 424, barY = compact ? 440 : 434, barH = 26;
            var tickY = barY + barH + (compact ? 22 : 20);
            ctx.textAlign = 'left'; ctx.fillStyle = tok('--fig-ink', '#2c3e50'); ctx.font = FS13 + 'px sans-serif';
            ctx.fillText('who poured what into the tank:', bX0, barTitleY);
            var maxSum = 17.3;
            var segs = [], segX = bX0, totAbs = 0;
            for (var sk = 0; sk < N; sk++) {
                var swd = Math.abs(contribs[sk]) / maxSum * bW;
                totAbs += Math.abs(contribs[sk]);
                segs.push({ x: segX, w: swd });
                segX += swd;
            }
            ctx.fillStyle = tok('--fig-grid', '#eef1f4');
            ctx.fillRect(bX0, barY, bW, barH);
            // While pouring, segments appear one per step: only steps up to
            // the current one are drawn. After the pour (or a preset / valve
            // drag) the full bar shows at once.
            var pouredK = playing ? playK : N - 1;
            for (var sk2 = 0; sk2 < N; sk2++) {
                if (live && sk2 <= pouredK && segs[sk2].w > 0.5) {
                    ctx.fillStyle = colColor(sk2);
                    ctx.fillRect(segs[sk2].x, barY, segs[sk2].w, barH);
                }
            }
            ctx.fillStyle = tok('--fig-panel', '#ffffff');
            for (var sk3 = 1; sk3 < N; sk3++) {
                if (live && sk3 <= pouredK && segs[sk3].w > 0.5) ctx.fillRect(segs[sk3].x - 1, barY, 2, barH);
            }
            ctx.strokeStyle = tok('--fig-border', '#bdc3c7'); ctx.lineWidth = 1;
            ctx.strokeRect(bX0, barY, bW, barH);
            ctx.textAlign = 'center';
            var tickWords = ['one', 'two', 'three', 'four', 'five', 'six'];
            if (!live || totAbs < 1e-9) {
                ctx.fillStyle = tok('--fig-muted', '#7f8c8d'); ctx.font = FS + 'px sans-serif';
                for (var zk = 0; zk < N; zk++) ctx.fillText(tickWords[zk], bX0 + (zk + 0.5) / N * bW, tickY);
            } else {
                var placedX = [];
                for (var lk = 0; lk < N; lk++) {
                    if (segs[lk].w < 0.5) continue;
                    if (playing && lk > playK) continue;
                    /* hairline slices (under 8 screen px) get no label: a
                       label under a sliver reads as a mislabel */
                    if (segs[lk].w * sc < 8) continue;
                    if (segs[lk].w >= 44) {
                        ctx.fillStyle = tok('--fig-panel', '#ffffff'); ctx.font = FS + 'px sans-serif';
                        ctx.fillText(tickWords[lk], segs[lk].x + segs[lk].w / 2, barY + barH / 2 + Math.round(FS * 0.35));
                    } else {
                        var lx = segs[lk].x + segs[lk].w / 2, okL = true;
                        for (var qk = 0; qk < placedX.length; qk++) {
                            if (Math.abs(lx - placedX[qk]) < 44) { okL = false; break; }
                        }
                        if (okL) {
                            placedX.push(lx);
                            ctx.fillStyle = tok('--fig-muted', '#555'); ctx.font = FS + 'px sans-serif';
                            ctx.fillText(tickWords[lk], lx, tickY);
                        }
                    }
                }
            }
            if (playing && playK >= 0) {
                ctx.strokeStyle = tok('--fig-ink', '#2c3e50'); ctx.lineWidth = 2.5;
                ctx.strokeRect(segs[playK].x, barY, Math.max(segs[playK].w, 4), barH);
            }
            // Gated loop: keep animating only while pouring or while the tank
            // level is still easing toward its target.
            if (playing || Math.abs(tankTarget - tankShown) > 0.002) requestAnimationFrame(frame);
            else running = false;
        }
        /* the chosen preset stays marked (aria-pressed plus style) */
        function markPreset(id) { ['sfP1', 'sfP2', 'sfP3'].forEach(function(b) { var el = $(b); if (el) el.setAttribute('aria-pressed', b === id ? 'true' : 'false'); }); }
        function preset(arr, id) { for (var k = 0; k < N; k++) vals[k] = arr[k]; markPreset(id); playing = false; playK = -1; live = true; poured = true; draw(); sfKick(); }
        $('sfP1').addEventListener('click', function() { preset([1, 1, 1, 1, 1, 1], 'sfP1'); });
        $('sfP2').addEventListener('click', function() { preset([1, 1, 1, 0, 1, 1], 'sfP2'); });
        $('sfP3').addEventListener('click', function() { preset([0, 0, 0, 0, 0, 0], 'sfP3'); });
        $('sfPlay').addEventListener('click', function() {
            var demo = $('sfToy');
            if (demo) playScrollEnsure(demo);
            live = true;
            if (sfReduce) { playing = false; playK = -1; poured = true; compute(); tankShown = total; draw(); sfKick(); return; }
            poured = false;
            draw();
            playing = true; playK = 0; playBase = 0;
            sfStepStart = performance.now(); tankShown = 0;
            sfStepDur = 800;
            sfKick();
        });
        $('sfReset').addEventListener('click', function() {
            playing = false; playK = -1; live = true; poured = true;
            for (var k = 0; k < N; k++) vals[k] = 1;
            markPreset('sfP1');
            compute(); tankShown = total; tankTarget = total;
            draw();
            sfKick();
        });
        window.addEventListener('resize', function() { sizeCanvas(); sfKick(); });
        document.addEventListener('site-theme-change', function() { draw(); sfKick(); });
        if ('IntersectionObserver' in window) {
            new IntersectionObserver(function(es) {
                visible = es[0].isIntersecting;
                if (visible && !running) { running = true; requestAnimationFrame(frame); }
            }).observe(cv);
        }
        sizeCanvas(); compute(); tankShown = total; draw();
        // Open on the end state of the default schedule (every gate open):
        // full tank, full bar, its verdict. Play replays the pour.
        running = true; frame(performance.now());
    })();
    