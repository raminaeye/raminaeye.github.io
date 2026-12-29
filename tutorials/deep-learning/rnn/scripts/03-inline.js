
    (function() {
        var tSlider = document.getElementById('gradT');
        var wSlider = document.getElementById('gradW');
        var tVal = document.getElementById('gradTVal');
        var wVal = document.getElementById('gradWVal');
        var readout = document.getElementById('gradReadout');
        var canvas = document.getElementById('gradCanvas');
        var playBtn = document.getElementById('gradPlay');
        var gradPlaying = false, gradAnimK = null, gradTimer = null;
        /* gradFull: the whole w^t curve is drawn at rest (page load, Reset
           and every slider move); Play replays it one step at a time while
           the readout stays on the verdict for the current sliders. */
        var gradFull = true;
        var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        function fmt(x) {
            /* 2 significant figures between 0.0001 and 10000 (so a value just
               under the 0.01 band never rounds up to 10^-2), else one significant
               figure times 10 to a power (1.5^27 = 5.7e4 shows 6 x 10^4) */
            if (x === 0) return "0";
            var ax = Math.abs(x);
            if (ax >= 0.0001 && ax <= 10000) return String(Number(x.toPrecision(2)));
            var e = Math.floor(Math.log10(ax)), m = Math.round(ax / Math.pow(10, e));
            if (m >= 10) { m = 1; e += 1; }
            var pw = "10<sup>" + String(e).replace('-', '&#8722;') + "</sup>";
            return "<span style=\"white-space:nowrap\">" + (m === 1 ? "" : m + "&#160;&#215;&#160;") + pw + "</span>";
        }
        function fmtTex(x) {
            /* same value as fmt, as a TeX fragment for the readout */
            if (x === 0) return "0";
            var ax = Math.abs(x);
            if (ax >= 0.0001 && ax <= 10000) return String(Number(x.toPrecision(2)));
            var e = Math.floor(Math.log10(ax)), m = Math.round(ax / Math.pow(10, e));
            if (m >= 10) { m = 1; e += 1; }
            return (m === 1 ? "" : m + " \\times ") + "10^{" + e + "}";
        }
        function powLabel(ctx, e, x, y) {
            /* right-aligned "10" with a raised exponent, no e-notation */
            if (e === 0) { ctx.textAlign = "right"; ctx.fillText("1", x, y); return; }
            var ex = String(e).replace('-', '\u2212');
            ctx.font = "10px sans-serif";
            var we = ctx.measureText(ex).width;
            ctx.textAlign = "right";
            ctx.fillText(ex, x, y - 6);
            ctx.font = "12px sans-serif";
            ctx.fillText("10", x - we - 1, y);
        }

        function draw() {
            var T = parseInt(tSlider.value, 10);
            var w = parseFloat(wSlider.value);
            tVal.textContent = '';
            wVal.textContent = '';

            var vmin = -16, vmax = 9;
            var padL = 52, padR = 70, padT = 14, padB = 36;
            var cw = Math.min(640, canvas.parentElement.clientWidth - 2);
            if (!(cw > 200)) cw = 200;
            var ch = 280;
            var dpr = window.devicePixelRatio || 1;
            canvas.width = Math.round(cw * dpr);
            canvas.height = Math.round(ch * dpr);
            canvas.style.width = cw + "px";
            canvas.style.height = ch + "px";
            var ctx = canvas.getContext('2d');
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            var pw = cw - padL - padR, ph = ch - padT - padB;
            /* x runs over steps back t = 0 .. T - 1: the first timestep of a
               T-step sequence is T - 1 steps back from the last */
            function X(t) { return padL + t / Math.max(1, T - 1) * pw; }
            function Y(v) { return padT + (vmax - v) / (vmax - vmin) * ph; }

            var cs = getComputedStyle(document.documentElement); var tok = function(n,f){ var v = cs.getPropertyValue(n).trim(); return v || f; };
            ctx.fillStyle = tok("--fig-panel", "#ffffff");
            ctx.fillRect(0, 0, cw, ch);

            // exploded zone (log10 > 2) and vanished zone (log10 < -2)
            ctx.fillStyle = "rgba(231, 76, 60, 0.10)";
            ctx.fillRect(padL, Y(vmax), pw, Y(2) - Y(vmax));
            ctx.fillRect(padL, Y(-2), pw, Y(vmin) - Y(-2));
            // usable band in between
            ctx.fillStyle = "rgba(39, 174, 96, 0.07)";
            ctx.fillRect(padL, Y(2), pw, Y(-2) - Y(2));

            // gridlines at powers of ten
            ctx.strokeStyle = tok("--fig-grid", "#e1e4e8");
            ctx.lineWidth = 1;
            ctx.fillStyle = tok("--fig-muted", "#777");
            ctx.font = "12px sans-serif";
            ctx.textAlign = "right";
            var e;
            for (e = -15; e <= 9; e += 3) {
                var y = Y(e);
                ctx.beginPath();
                ctx.moveTo(padL, y);
                ctx.lineTo(padL + pw, y);
                ctx.stroke();
                powLabel(ctx, e, padL - 6, y + 4);
            }

            // x ticks
            ctx.fillStyle = tok("--fig-muted", "#777");
            ctx.textAlign = "center";
            var step = T <= 10 ? 1 : (T <= 25 ? 5 : 10);
            for (var t = 0; t <= T - 1; t += step) {
                ctx.fillText(String(t), X(t), ch - 18);
            }
            ctx.fillStyle = tok("--fig-ink", "#555");
            ctx.fillText("t (timesteps back)", padL + pw / 2, ch - 3);
            ctx.save();
            ctx.translate(13, padT + ph / 2);
            ctx.rotate(-Math.PI / 2);
            ctx.fillText("gradient size", 0, 0);
            ctx.restore();

            /* zone labels sit in the right margin beside their bands, outside
               the plot, so the curve can never cross them. */
            ctx.textAlign = "left";
            ctx.font = "12px sans-serif";
            ctx.fillStyle = tok("--fig-rose", "#c0392b");
            ctx.fillText("exploded", padL + pw + 6, (Y(vmax) + Y(2)) / 2 + 4);
            ctx.fillText("vanished", padL + pw + 6, (Y(-2) + Y(vmin)) / 2 + 4);
            ctx.fillStyle = tok("--fig-teal", "#1e8449");
            ctx.fillText("usable", padL + pw + 6, (Y(2) + Y(-2)) / 2 + 4);
            ctx.font = "12px sans-serif";

            // the curve: gradient magnitude w^t (traced only up to the playhead while playing)
            var resting = (gradAnimK === null) && !gradFull;
            var K = (gradAnimK !== null) ? gradAnimK : (gradFull ? T - 1 : 0);
            if (resting) {
                /* at rest the dashed ghost previews only the opening of the
                   walk; where the curve ends up is what Play reveals, step by
                   step. The solid trace starts at t = 1. */
                ctx.save();
                ctx.setLineDash([5, 5]);
                ctx.strokeStyle = tok("--fig-muted", "#aeb9c4");
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                var ghostT = Math.min(T - 1, Math.max(1, Math.ceil(T * 0.12)));
                for (var t2 = 0; t2 <= ghostT; t2++) {
                    var v = t2 * Math.log(w) / Math.LN10;
                    var vc = Math.max(vmin, Math.min(vmax, v));
                    if (t2 === 0) ctx.moveTo(X(t2), Y(vc));
                    else ctx.lineTo(X(t2), Y(vc));
                }
                ctx.stroke();
                ctx.restore();
            }
            /* mirror curve: the reciprocal factor 1/w, so shrinking and
               growing are both on the plot whichever side of 1 w sits */
            ctx.save();
            ctx.setLineDash([6, 4]);
            ctx.strokeStyle = tok("--fig-rose", "#c0392b");
            ctx.lineWidth = 2;
            ctx.beginPath();
            for (t2 = 0; t2 <= K; t2++) {
                v = -t2 * Math.log(w) / Math.LN10;
                vc = Math.max(vmin, Math.min(vmax, v));
                if (t2 === 0) ctx.moveTo(X(t2), Y(vc));
                else ctx.lineTo(X(t2), Y(vc));
            }
            ctx.stroke();
            ctx.restore();
            ctx.font = "12px sans-serif";
            ctx.textAlign = "left";
            ctx.fillStyle = tok("--fig-blue", "#2980b9");
            ctx.fillText("chosen w", padL + 8, padT + 14);
            ctx.fillStyle = tok("--fig-rose", "#c0392b");
            ctx.fillText("mirror 1/w", padL + 8, padT + 30);
            ctx.strokeStyle = tok("--fig-blue", "#2980b9");
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            for (t2 = 0; t2 <= K; t2++) {
                v = t2 * Math.log(w) / Math.LN10;
                vc = Math.max(vmin, Math.min(vmax, v));
                if (t2 === 0) ctx.moveTo(X(t2), Y(vc));
                else ctx.lineTo(X(t2), Y(vc));
            }
            ctx.stroke();

            // endpoint dot
            var vT = K * Math.log(w) / Math.LN10;
            ctx.fillStyle = tok("--fig-blue", "#2980b9");
            ctx.beginPath();
            ctx.arc(X(K), Y(Math.max(vmin, Math.min(vmax, vT))), 5, 0, 2 * Math.PI);
            ctx.fill();

            ctx.save();
            ctx.setLineDash([4, 4]);
            ctx.strokeStyle = tok("--fig-muted", "#777");
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(X(K), Y(Math.max(vmin, Math.min(vmax, vT))));
            ctx.lineTo(X(K), Y(vmin));
            ctx.stroke();
            ctx.restore();

            // readout: the verdict for the current sliders, still during Play
            var n = T - 1;
            var val = Math.pow(w, n);
            var cls = val < 0.01 ? "vanished" : (val > 100 ? "exploded" : "usable");
            var verdict = n === 0 ? "A 1-step sequence, so step 1 is the last step: the gradient reaches it whole."
                : cls === "vanished" ? "Vanished: almost nothing reaches step 1."
                : cls === "exploded" ? "Exploded: step 1 gets far more than the loss."
                : val < 1 ? "Usable: only a small share reaches step 1."
                : "Usable: step 1 gets more than the loss, still usable.";
            var html = n === 0 ? verdict : "After " + n + " steps back the gradient size is " + fmt(val) + " of its size at the loss. " + verdict;
            if (readout.innerHTML !== html) { readout.innerHTML = html; if (window.siteMath) siteMath.typeset(readout); }
            /* the note follows the sliders too */
            var note = document.getElementById('gradNote');
            if (note) {
                var nh;
                /* same band as the chip: vanished, usable, exploded */
                var gated = "<a href=\"gru-lstm.html#gates\">gated RNNs</a> fix this.";
                var clip = "<a href=\"#clipping-gradients\">clipping</a> caps it.";
                if (Math.abs(val - 1) < 1e-9) nh = "The gradient reaches step 1 unchanged.";
                else if (cls === "vanished") nh = "Almost nothing reaches step 1, so it has vanished: " + gated;
                else if (cls === "exploded") nh = "Step 1 gets far more than the loss, so it explodes: " + clip;
                else if (val < 1) nh = "Only a small share reaches step 1, still usable; longer inputs need <a href=\"gru-lstm.html#gates\">gated RNNs</a>.";
                else nh = "Step 1 gets more than the loss, still usable; longer inputs need <a href=\"#clipping-gradients\">clipping</a>.";
                if (note.innerHTML !== nh) note.innerHTML = nh;
            }
        }

        function gradStopPlay() {
            gradPlaying = false; gradAnimK = null; gradFull = true;
            if (playBtn) playBtn.textContent = 'Play';
            if (gradTimer) { clearTimeout(gradTimer); gradTimer = null; }
            draw();
        }

        if (playBtn) {
            playBtn.addEventListener('click', function() {
                if (gradPlaying) { gradStopPlay(2000); return; }
                if (reduceMotion) { gradStopPlay(0); return; }
                var demo = document.getElementById('gradDemo');
                if (demo) playScrollEnsure(demo);
                gradPlaying = true; gradAnimK = 0;
                playBtn.textContent = 'Stop';
                draw();
                function gradSchedule() {
                    gradTimer = setTimeout(function() {
                        var T2 = parseInt(tSlider.value, 10);
                        gradAnimK++;
                        if (gradAnimK > T2 - 1) { gradStopPlay(2000); return; }
                        draw();
                        if (gradTimer) gradSchedule();
                    }, 800);
                }
                gradSchedule();
            });
        }
        var gradResetBtn = document.getElementById('gradReset');
        if (gradResetBtn) gradResetBtn.addEventListener('click', function() {
            gradStopPlay(600);
            tSlider.value = '28';
            wSlider.value = '0.90';
            gradAnimK = null; gradFull = true;
            draw();
        });

        tSlider.addEventListener('input', function() { gradFull = true; if (gradPlaying) gradStopPlay(600); else draw(); });
        wSlider.addEventListener('input', function() { gradFull = true; if (gradPlaying) gradStopPlay(600); else draw(); });
        window.addEventListener('resize', draw);
        document.addEventListener('site-theme-change', draw);
        var demoEl = document.getElementById('gradDemo');
        if (demoEl) demoEl.wtStep = function(ordinal) {
            var steps = [[28, 0.90], [28, 0.50], [28, 1.50]];
            var st = steps[Math.max(0, Math.min(steps.length - 1, ordinal || 0))];
            if (gradPlaying) gradStopPlay(0);
            tSlider.value = String(st[0]);
            wSlider.value = st[1].toFixed(2);
            gradAnimK = null; gradFull = true;
            draw();
        };
        draw();
    })();
    