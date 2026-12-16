
    (function () {
        var canvas = document.getElementById('stair-canvas');
        var ctx = canvas.getContext('2d');
        var slider = document.getElementById('stair-bits');
        var elLegendN = document.getElementById('stair-legend-n');
        var playBtn = document.getElementById('stair-play');

        var VREF = 1.2;      /* +/- 1.2 V range */
        var AMP = 1.0;       /* sine amplitude in volts */
        var CYCLES = 2;

        function compute(n) {
            var codes = Math.pow(2, n);
            var lsb = (2 * VREF) / codes;          /* volts */
            var noise = lsb / Math.sqrt(12);        /* volts */
            var snr = 6.02 * n + 1.76;              /* dB */
            return { codes: codes, lsb: lsb, noise: noise, snr: snr };
        }

        function draw() {
            var n = parseInt(slider.value, 10);
            var c = compute(n);
            if (elLegendN) elLegendN.textContent = n;
            /* fix wave 1 row 42: say what each depth shows, including the 1-bit and fine-step cases */
            var rd = document.getElementById('stair-read'), fmt = window.adcFmtV;
            var valEl = document.getElementById('stair-bits-val');
            if (valEl) valEl.textContent = n + (n === 1 ? ' bit' : ' bits');
            slider.setAttribute('aria-valuetext', n + (n === 1 ? ' bit' : ' bits'));
            /* The stepper below reads its bit depth from this slider.
               Every path that changes the value ends in this draw, the
               slider itself, Play, Resume, Reset, and Play pressed at
               the top, so the event fires here rather than on the
               slider input event alone, which Play and Reset never
               send. The stepper listens and redraws at the new depth. */
            window.dispatchEvent(new Event('adc-stair-bits-changed'));
            if (rd) rd.innerHTML = n === 1 ? 'At 1 bit there are only two levels, one on the bottom rail and one in the middle, so the output never goes positive.'
              : 'At ' + n + ' bits, one step is <strong>' + fmt(c.lsb) + '</strong>' + (n === 6 ? ', about as thin as the drawn line.' : n >= 7 ? ', finer than the drawn line, so the stairs hide under the sine.' : '. Each extra bit halves the step.');

            /* size canvas to container, crisp on hidpi */
            var wrap = canvas.parentElement;
            var cssW = Math.min(wrap.clientWidth, 760);
            var cssH = (wrap.clientWidth < 480) ? 228 : 280;
            var dpr = window.devicePixelRatio || 1;
            canvas.width = Math.round(cssW * dpr);
            canvas.height = Math.round(cssH * dpr);
            canvas.style.height = cssH + 'px';
            canvas.style.width = cssW + 'px';
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            var W = cssW, H = cssH;
            var padL = 44, padR = 12, padT = 34, padB = 26;
            var pw = W - padL - padR, ph = H - padT - padB;
            var yMax = 1.35, yMin = -1.35;

            function xPix(t) { return padL + (t / CYCLES) * pw; }
            function yPix(v) { return padT + (1 - (v - yMin) / (yMax - yMin)) * ph; }

            ctx.clearRect(0, 0, W, H);

            /* grid + axes */
            ctx.strokeStyle = '#e5e5e5';
            ctx.lineWidth = 1;
            ctx.fillStyle = '#5f6b6d';
            ctx.font = '12px sans-serif';
            ctx.textAlign = 'right';
            var ticks = [-1.2, -0.6, 0, 0.6, 1.2];
            for (var i = 0; i < ticks.length; i++) {
                var y = yPix(ticks[i]);
                ctx.beginPath();
                ctx.moveTo(padL, y);
                ctx.lineTo(W - padR, y);
                ctx.stroke();
                ctx.fillText((ticks[i] < 0 ? '\u2212' : '') + Math.abs(ticks[i]).toFixed(1) + '\u00a0V', padL - 6, y + 4);
            }
            /* saturation limits */
            ctx.strokeStyle = '#c0392b';
            ctx.setLineDash([5, 4]);
            [1.2, -1.2].forEach(function (v) {
                ctx.beginPath();
                ctx.moveTo(padL, yPix(v));
                ctx.lineTo(W - padR, yPix(v));
                ctx.stroke();
            });
            ctx.setLineDash([]);

            var half = Math.pow(2, n - 1);
            function quantize(v) {
                var code = Math.round(v / c.lsb);
                if (code > half - 1) code = half - 1;
                if (code < -half) code = -half;
                return code * c.lsb;
            }

            /* staircase */
            ctx.strokeStyle = '#a04000';
            ctx.lineWidth = 2;
            ctx.beginPath();
            var steps = 400;
            var prevQ = quantize(AMP * Math.sin(0));
            ctx.moveTo(xPix(0), yPix(prevQ));
            for (var s = 1; s <= steps; s++) {
                var t = (s / steps) * CYCLES;
                var q = quantize(AMP * Math.sin(2 * Math.PI * t));
                var x = xPix(t);
                if (q !== prevQ) {
                    /* vertical riser at this x, then horizontal tread */
                    ctx.lineTo(x, yPix(prevQ));
                    ctx.lineTo(x, yPix(q));
                    prevQ = q;
                } else {
                    ctx.lineTo(x, yPix(q));
                }
            }
            ctx.stroke();

            /* true sine */
            ctx.strokeStyle = '#2980b9';
            ctx.lineWidth = 2;
            ctx.beginPath();
            for (var s2 = 0; s2 <= steps; s2++) {
                var t2 = (s2 / steps) * CYCLES;
                var v2 = AMP * Math.sin(2 * Math.PI * t2);
                var x2 = xPix(t2), y2 = yPix(v2);
                if (s2 === 0) ctx.moveTo(x2, y2); else ctx.lineTo(x2, y2);
            }
            ctx.stroke();
            /* in-place key in its own band above the plot */
            var kx = padL, ky = 16;
            var lgLine = (W < 480) ? 12 : 16, lgOff = (W < 480) ? 16 : 22, lgGap = (W < 480) ? 8 : 14;
            ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'left'; ctx.lineWidth = 3;
            ctx.strokeStyle = '#2980b9';
            ctx.beginPath(); ctx.moveTo(kx, ky - 4); ctx.lineTo(kx + lgLine, ky - 4); ctx.stroke();
            ctx.fillStyle = '#1f6391'; ctx.fillText('true sine', kx + lgOff, ky);
            kx += lgOff + ctx.measureText('true sine').width + lgGap;
            ctx.strokeStyle = '#a04000';
            ctx.beginPath(); ctx.moveTo(kx, ky - 4); ctx.lineTo(kx + lgLine, ky - 4); ctx.stroke();
            ctx.fillStyle = '#a3540f'; ctx.fillText('ADC output', kx + lgOff, ky);
            kx += lgOff + ctx.measureText('ADC output').width + lgGap;
            ctx.strokeStyle = '#c0392b'; ctx.setLineDash([5, 4]);
            ctx.beginPath(); ctx.moveTo(kx, ky - 4); ctx.lineTo(kx + lgLine, ky - 4); ctx.stroke(); ctx.setLineDash([]);
            ctx.fillStyle = '#c0392b'; ctx.fillText('rails', kx + lgOff, ky); fw3Mark(ctx, 1, kx + lgOff + ctx.measureText('rails').width + 12, ky - 4);
            ctx.fillStyle = '#5f6b6d'; ctx.font = '12px sans-serif'; ctx.textAlign = 'right';
            ctx.fillText('time', W - padR, H - 6);
            ctx.lineWidth = 1;
        }

        window.addEventListener('resize', draw);
        draw();
        var stairPlay = adcPlay({ btn: playBtn, slider: slider, canvas: canvas, name: 'staircase tool',
            seq: [1, 2, 4, 6, 8, 12, 16], dwell: 2000,
            get: function () { return parseInt(slider.value, 10); },
            set: function (v) { slider.value = v; draw(); } });
        slider.addEventListener('input', draw);
        document.getElementById('stair-reset').addEventListener('click', function () {
            stairPlay.stop(); slider.value = '4'; draw();
        });
    })();
    