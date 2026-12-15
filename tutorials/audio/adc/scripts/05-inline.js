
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
            var rd = document.getElementById('stair-read'), fmt = function (v) { return v >= 0.01 ? parseFloat(v.toPrecision(3)) + '\u00a0V' : v >= 0.001 ? parseFloat((v * 1000).toPrecision(3)) + '\u00a0mV' : parseFloat((v * 1e6).toPrecision(3)) + '\u00a0\u00b5V'; };
            if (rd) rd.innerHTML = n === 1 ? 'At one bit there are only two levels, and the output never goes positive.'
              : 'Step size = <strong>' + fmt(c.lsb) + '</strong>' + (n === 6 ? ', about as thin as the drawn line.' : n >= 7 ? ', finer than the drawn line, so the stairs hide under the sine.' : '. Each extra bit halves it.');

            /* size canvas to container, crisp on hidpi */
            var wrap = canvas.parentElement;
            var cssW = Math.min(wrap.clientWidth, 760);
            var cssH = 280;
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
            ctx.fillStyle = '#c0392b';
            ctx.textAlign = 'left';
            ctx.fillText('rail', padL + 6, yPix(1.2) - 8); fw3Mark(ctx, 1, padL + 18 + ctx.measureText('rail').width, yPix(1.2) - 14);   /* fix wave 14: 2 px higher, 4 px clear of the rail line */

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
            ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'left'; ctx.lineWidth = 3;
            ctx.strokeStyle = '#2980b9';
            ctx.beginPath(); ctx.moveTo(kx, ky - 4); ctx.lineTo(kx + 16, ky - 4); ctx.stroke();
            ctx.fillStyle = '#1f6391'; ctx.fillText('true sine', kx + 22, ky);
            kx += 22 + ctx.measureText('true sine').width + 14;
            ctx.strokeStyle = '#a04000';
            ctx.beginPath(); ctx.moveTo(kx, ky - 4); ctx.lineTo(kx + 16, ky - 4); ctx.stroke();
            ctx.fillStyle = '#a3540f'; ctx.fillText('ADC output', kx + 22, ky);
            ctx.lineWidth = 1;
        }

        slider.addEventListener('input', function () {
            /* dragging the bits slider stops Play and hands the depth back */
            if (playTimer) { playStop(false, 600); }
            draw();
        });
        window.addEventListener('resize', draw);
        draw();

        /* ---- Play: walk the bit depth down 16 -> 12 -> 8 -> 4 -> 1 ---- */
        var playTimer = null;
        var prePlayVal = null;
        function playStop(restore, hideMs) {
            if (playTimer) { clearTimeout(playTimer); playTimer = null; }
            playBtn.textContent = 'Play';
            if (restore && prePlayVal !== null) {
                slider.value = prePlayVal;
                draw();
            }
            prePlayVal = null;
        }
        function playStart() {
            prePlayVal = slider.value;
            var stairHowto = document.getElementById('stair-howto');
            playScrollEnsure(document.getElementById('stair-canvas'));
            playBtn.textContent = 'Stop';
            var steps = [16, 12, 8, 4, 1];
            var i = 0;
            function nextStep() {
                if (i >= steps.length) {
                    /* hold the final 1-bit state a full step, then hand the slider back */
                    playTimer = setTimeout(function () { playStop(true, 2000); }, 2400);
                    return;
                }
                slider.value = steps[i];
                draw();
                i++;
                playTimer = setTimeout(nextStep, 2400);
            }
            nextStep();
        }
        playBtn.addEventListener('click', function () {
            if (playTimer) { playStop(true, 2000); } else { playStart(); }
        });
        /* ---- Reset: stop the walk, bit depth back to 4 (fix wave 3 M2) ---- */
        var stairResetBtn = document.getElementById('stair-reset');
        stairResetBtn.addEventListener('click', function () {
            if (playTimer) { playStop(true, 600); }
            slider.value = '4';
            draw();
        });
    })();
    