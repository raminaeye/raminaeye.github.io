
    (function () {
        var nEl = document.getElementById('micro-n');
        var playBtn = document.getElementById('micro-play');
        var canvas = document.getElementById('micro-canvas');
        var ctx = canvas.getContext('2d');
        var phase = 0; /* animated ramp offset in LSB units */
        var timer = null;
        function stepsFor(n) {
            /* Fixed-voltage zoom window: a smaller LSB packs more steps into
               the same span. True scaling is 2x per bit (256x over 4→12);
               compressed to 2→32 so every depth stays drawable. */
            return Math.round(2 * Math.pow(2, (n - 4) / 2));
        }
        function errOf(x) { /* x in LSB units, mid-tread quantizer */
            return x - Math.round(x);
        }
        function draw() {
            var n = parseInt(nEl.value, 10);
            var valEl = document.getElementById('micro-n-val');
            if (valEl) valEl.textContent = n + ' bits';
            nEl.setAttribute('aria-valuetext', n + ' bits');
            var mr = document.getElementById('micro-read');
            var halfStepV = (2.4 / Math.pow(2, n)) / 2;
            var halfTxt = window.adcFmtV(halfStepV);
            if (mr) mr.textContent = 'At ' + n + ' bits the window spans ' + stepsFor(n) + ' steps. The largest error in the window is half a step, ' + halfTxt + '.' + (n >= 11 ? ' The steps merge into the ramp at this depth.' : '');
            var wrap = canvas.parentElement;
            var cssW = Math.min(wrap.clientWidth, 760);
            var cssH = (wrap.clientWidth < 480) ? 218 : 300;
            var dpr = window.devicePixelRatio || 1;
            canvas.width = Math.round(cssW * dpr);
            canvas.height = Math.round(cssH * dpr);
            canvas.style.height = cssH + 'px';
            canvas.style.width = cssW + 'px';
            ctx.setTransform(dpr, 0, 0, dpr * cssH / 300, 0, 0);
            ctx.clearRect(0, 0, cssW, cssH);
            ctx.font = '12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
            var padL = 46, padR = 12;
            var pw = cssW - padL - padR;
            /* ---- panel 1: zoomed steps (y-window tracks the climbing phase) ---- */
            /* titles sit in their own band above each plot and are drawn AFTER
               the traces, so no mark can cover a label */
            var p1y = 22, p1h = 82;
            var STEPS_SHOWN = stepsFor(n);
            var vMin = phase - 0.5, vMax = phase + STEPS_SHOWN - 0.5;
            function xPix(u) { return padL + (u / STEPS_SHOWN) * pw; }
            function yPix(v) { return p1y + p1h - ((v - vMin) / (vMax - vMin)) * p1h; }
            var baseCode = Math.round(phase);
            var qLo = Math.ceil(vMin + 0.5), qHi = Math.floor(vMax + 0.5);
            var labEvery = Math.max(1, Math.ceil(STEPS_SHOWN / 6));
            for (var g = qLo; g <= qHi; g++) {
                ctx.strokeStyle = '#eee';
                ctx.beginPath(); ctx.moveTo(padL, yPix(g - 0.5)); ctx.lineTo(cssW - padR, yPix(g - 0.5)); ctx.stroke();
                if (((g - qLo) % labEvery) === 0) {
                    ctx.fillStyle = '#5f6b6d';
                    ctx.fillText('step ' + g, 4, yPix(g - 0.5) + 12);
                }
            }
            /* clip the data traces to the plot rect */
            ctx.save();
            ctx.beginPath();
            ctx.rect(padL, p1y, pw, p1h);
            ctx.clip();
            /* true ramp (blue): spans exactly the tracked window */
            ctx.strokeStyle = '#2980b9';
            ctx.lineWidth = 2;
            ctx.beginPath();
            for (var i = 0; i <= 100; i++) {
                var u = (i / 100) * STEPS_SHOWN;
                var v = vMin + (u / STEPS_SHOWN) * (vMax - vMin);
                var X = xPix(u), Y = yPix(v);
                if (i === 0) ctx.moveTo(X, Y); else ctx.lineTo(X, Y);
            }
            ctx.stroke();
            /* quantized steps (orange): flat per code, risers at boundaries.
               Drawn across the whole window so the bit depth sets the count. */
            ctx.strokeStyle = '#a04000';
            ctx.lineWidth = 2;
            ctx.beginPath();
            for (var q = Math.floor(vMin) - 1; q <= Math.ceil(vMax) + 1; q++) {
                var uStart = Math.max(0, q - 0.5 - vMin);
                var uEnd = Math.min(STEPS_SHOWN, q + 0.5 - vMin);
                if (uEnd <= uStart) continue;
                var Yq = yPix(q);
                ctx.moveTo(xPix(uStart), Yq);
                ctx.lineTo(xPix(uEnd), Yq);
                if (uEnd < STEPS_SHOWN - 1e-9) {
                    ctx.moveTo(xPix(uEnd), Yq);
                    ctx.lineTo(xPix(uEnd), yPix(q + 1));
                }
            }
            ctx.stroke();
            ctx.restore();
            ctx.lineWidth = 1;
            ctx.fillStyle = '#5f6b6d';
            var zl1 = 'zoomed window, more bits fit more steps'; ctx.fillText(zl1, padL, 16); fw3Mark(ctx, 1, padL + 14 + ctx.measureText(zl1).width, 12);
            /* in-place labels: the empty corners either side of the diagonal */
            ctx.font = 'bold 12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
            ctx.textAlign = 'left';
            ctx.fillStyle = '#fff'; ctx.fillRect(padL + 2, p1y + 5, ctx.measureText('true ramp').width + 8, 15);
            ctx.fillStyle = '#1f6391';
            ctx.fillText('true ramp', padL + 6, p1y + 16);
            ctx.textAlign = 'right';
            ctx.fillStyle = '#fff'; ctx.fillRect(cssW - padR - 2 - ctx.measureText('ADC steps').width - 8, p1y + p1h - 19, ctx.measureText('ADC steps').width + 8, 15);
            ctx.fillStyle = '#a3540f';
            ctx.fillText('ADC steps', cssW - padR - 6, p1y + p1h - 8);
            ctx.textAlign = 'left';
            ctx.font = '12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
            /* ---- panel 2: error sawtooth ---- */
            /* its own title lane: clear of panel 1's code labels above */
            var p2y = 136, p2h = 52;
            function ePix(e) { return p2y + p2h - ((e + 0.5) / 1.0) * p2h; }
            ctx.strokeStyle = '#e5e5e5';
            [0.5, 0, -0.5].forEach(function (e) {
                ctx.beginPath(); ctx.moveTo(padL, ePix(e)); ctx.lineTo(cssW - padR, ePix(e)); ctx.stroke();
            });
            ctx.fillStyle = '#fff';
            ctx.fillRect(0, ePix(0.5) - 8, 44, 14);
            ctx.fillRect(0, ePix(-0.5) - 8, 44, 14);
            ctx.fillStyle = '#5f6b6d';
            ctx.fillText('+0.5', 2, ePix(0.5) + 4);
            ctx.fillText('\u22120.5', 2, ePix(-0.5) + 4);
            /* clip the animated sawtooth to the plot rect */
            ctx.save();
            ctx.beginPath();
            ctx.rect(padL, p2y, pw, p2h);
            ctx.clip();
            ctx.strokeStyle = '#e74c3c';
            ctx.lineWidth = 2;
            ctx.beginPath();
            var started = false, prevE = null;
            for (var k = 0; k <= 200; k++) {
                var uu2 = (phase - 0.5) + (k / 200) * STEPS_SHOWN;
                var e2 = errOf(uu2);
                var EX = padL + (k / 200) * pw, EY = ePix(e2);
                if (!started || (prevE !== null && Math.abs(e2 - prevE) > 0.75)) {
                    ctx.moveTo(EX, EY);
                    started = true;
                } else {
                    ctx.lineTo(EX, EY);
                }
                prevE = e2;
            }
            ctx.stroke();
            ctx.restore();
            ctx.lineWidth = 1;
            ctx.fillStyle = '#c0392b';
            var t9 = 'rounding error in steps, within half a step'; if (padL + 26 + ctx.measureText(t9).width > cssW) t9 = 'rounding error within half a step'; ctx.fillText(t9, padL, 126); fw3Mark(ctx, 2, padL + 14 + ctx.measureText(t9).width, 122);
            /* ---- panel 3: ideal flat shape under the even spread model ---- */
            var p3y = 214, p3h = 42;
            var NB = 12;
            for (var b2 = 0; b2 < NB; b2++) {
                var bh = p3h - 8;
                ctx.fillStyle = '#8e44ad';
                ctx.fillRect(padL + b2 * (pw / NB) + 1, p3y + p3h - bh, pw / NB - 2, bh);
            }
            ctx.fillStyle = '#5f6b6d';
            ctx.fillText('how often each error size would occur', padL, 204); fw3Mark(ctx, 3, padL + 14 + ctx.measureText('how often each error size would occur').width, 200);
            ctx.fillText('ideal flat shape, every error equally likely', padL, p3y + p3h + 14);
            ctx.textAlign = 'right';
            ctx.textAlign = 'right'; ctx.fillText('error size', cssW - padR, p3y + p3h + 30); ctx.textAlign = 'left';
            ctx.textAlign = 'left';
        }
        var microPlay = adcPlay({ btn: playBtn, slider: nEl, canvas: canvas, name: 'rounding error tool',
            seq: [0, 1, 2, 3, 4, 5, 6, 7], dwell: 2000,
            get: function () { return Math.round(phase / 0.5); },
            set: function (v) { phase = (v % 8) * 0.5; draw(); },
            onStep: function () {
                var mr = document.getElementById('micro-read');
                var shift = phase === 0 ? 'Play starts with the zoomed window unshifted'
                    : 'Play has slid the zoomed window ' + phase + (phase === 1 ? ' step' : ' steps') + ' from where it started';
                if (mr) mr.textContent = shift + ', and the ramp and the error sawtooth slide with it.';
            },
            onEnd: function () { phase = 0; draw(); } });
        nEl.addEventListener('input', function () { phase = 0; draw(); });
        document.getElementById('micro-reset').addEventListener('click', function () {
            microPlay.stop(); nEl.value = '8'; phase = 0; draw();
        });
        window.addEventListener('resize', draw);
        draw();
    })();
    