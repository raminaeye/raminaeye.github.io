
    (function () {
        var nEl = document.getElementById('lsb-n');
        var canvas = document.getElementById('lsb-canvas');
        var ctx = canvas.getContext('2d');
        var fmtV = window.adcFmtV;
        function draw() {
            var VREF = 1.2;
            var SPIKE_UV = 1000; /* the same 1 millivolt spike as the gain tool */
            var n = parseInt(nEl.value, 10);
            var lsb = (2 * VREF) / Math.pow(2, n);
            var spikeV = SPIKE_UV * 1e-6;
            var steps = spikeV / lsb;

            var verdict = document.getElementById('lsb-verdict');
            var valEl = document.getElementById('lsb-n-val');
            if (valEl) valEl.textContent = n + (n === 1 ? ' bit' : ' bits');
            nEl.setAttribute('aria-valuetext', n + (n === 1 ? ' bit' : ' bits'));
            if (steps < 1) {
                verdict.innerHTML = 'At ' + n + (n === 1 ? ' bit' : ' bits') + ' one step is ' + fmtV(lsb) + ', wider than the spike, so the spike may vanish into the baseline code or flip it by one, depending on where the baseline sits against a level boundary.';
            } else {
                verdict.innerHTML = 'At ' + n + ' bits one step is ' + fmtV(lsb) + ', so the spike spans more than one step and shows as a code change. Seeing that change is resolving the spike.';
            }
            var wrap = canvas.parentElement;
            var cssW = Math.min(wrap.clientWidth, 760);
            var cssH = 164;
            var dpr = window.devicePixelRatio || 1;
            canvas.width = Math.round(cssW * dpr);
            canvas.height = Math.round(cssH * dpr);
            canvas.style.height = cssH + 'px';
            canvas.style.width = cssW + 'px';
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, cssW, cssH);
            /* draw one LSB as a fixed-width blue bar, spike to the same scale */
            var barW = Math.floor((cssW - 40) / Math.max(1.15, steps + 0.4)); /* rest state fills the canvas, and the spike still fits at 16 bits */
            var x0 = 20, yLSB = 34, ySpike = 110;
            ctx.fillStyle = '#2980b9';
            ctx.fillRect(x0, yLSB, barW, 26);
            ctx.strokeStyle = '#1a5276';
            ctx.lineWidth = 1;
            ctx.strokeRect(x0 + 0.5, yLSB + 0.5, barW - 1, 25);
            var spikeW = Math.min(barW * steps, cssW - 40);
            ctx.fillStyle = '#5d6d7e';
            ctx.fillRect(x0, ySpike, Math.max(spikeW, 2), 26);
            /* subdivide the spike bar into whole LSB steps: 1 step = barW px */
            if (steps >= 1 && barW > 24) {
                ctx.strokeStyle = 'rgba(255,255,255,0.9)';
                ctx.lineWidth = 1;
                var whole = Math.floor(spikeW / barW);
                for (var tk = 1; tk <= whole; tk++) {
                    var tx = x0 + tk * barW;
                    if (tx >= x0 + spikeW - 1) break;
                    ctx.beginPath();
                    ctx.moveTo(tx + 0.5, ySpike + 2);
                    ctx.lineTo(tx + 0.5, ySpike + 24);
                    ctx.stroke();
                }
            }
            ctx.fillStyle = '#333';
            ctx.font = '12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
            ctx.fillText('one LSB = ' + fmtV(lsb), x0, yLSB - 8); fw3Mark(ctx, 1, Math.min(x0 + ctx.measureText('one LSB = ' + fmtV(lsb)).width + 14, cssW - 10), yLSB - 14);   /* fix wave 14: 2 px higher, 4 px clear of the LSB bar */
            /* the ruler annotation: the fixed width is the design, not a bug */
            ctx.fillStyle = '#555';
            var rulerNote = 'one step, and the scale changes with the bits';
            var noteY = yLSB + 26 + 14;
            var noteLines = [rulerNote];
            for (var nli = 0; nli < noteLines.length; nli++) {
                ctx.fillText(noteLines[nli], x0, noteY + nli * 14);
            }
            var noteBottom = noteY + (noteLines.length - 1) * 14;
            ctx.fillStyle = '#333';
            ctx.fillText('the spike, 1 millivolt', x0, ySpike + 42); fw3Mark(ctx, 2, Math.min(x0 + ctx.measureText('the spike, 1 millivolt').width + 16, cssW - 10), ySpike + 38);
            if (spikeW >= barW) {
                ctx.fillStyle = '#1e8449';
                ctx.fillText('the spike spans more than one step', x0, Math.max(ySpike - 8, noteBottom + 14));
            }
        }
        window.addEventListener('resize', draw);
        draw();
        var lsbPlay = adcPlay({ btn: document.getElementById('lsb-play'), slider: nEl, canvas: canvas, name: 'step width tool',
            seq: [1, 2, 4, 8, 10, 12, 16], dwell: 2000,
            get: function () { return parseInt(nEl.value, 10); },
            set: function (v) { nEl.value = v; draw(); } });
        nEl.addEventListener('input', draw);
        document.getElementById('lsb-reset').addEventListener('click', function () {
            lsbPlay.stop(); nEl.value = '10'; draw();
        });
    })();
    