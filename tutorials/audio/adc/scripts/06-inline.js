
    (function () {
        var nEl = document.getElementById('lsb-n');
        var canvas = document.getElementById('lsb-canvas');
        var ctx = canvas.getContext('2d');
        function fmtV(v) {
            if (v >= 1) return parseFloat(v.toPrecision(3)) + '\u00a0V';
            if (v >= 0.001) return parseFloat((v * 1000).toPrecision(3)) + '\u00a0mV';
            return parseFloat((v * 1e6).toPrecision(3)) + '\u00a0\u00b5V';
        }
        function draw() {
            var VREF = 1.2;
            var SPIKE_UV = 100;
            var n = parseInt(nEl.value, 10);
            var lsb = (2 * VREF) / Math.pow(2, n);
            var spikeV = SPIKE_UV * 1e-6;
            var steps = spikeV / lsb;

            var verdict = document.getElementById('lsb-verdict');
            if (steps < 1) {
                verdict.innerHTML = '<span class="mk" aria-label="marker 2">2</span>At this bit depth the spike is smaller than one LSB step. The ADC rounds it away, so the spike is invisible.';
            } else {
                verdict.innerHTML = '<span class="mk" aria-label="marker 2">2</span>At this bit depth the spike spans more than one LSB step. The ADC can resolve it.';
            }
            var wrap = canvas.parentElement;
            var cssW = Math.min(wrap.clientWidth, 760);
            var cssH = 170;
            var dpr = window.devicePixelRatio || 1;
            canvas.width = Math.round(cssW * dpr);
            canvas.height = Math.round(cssH * dpr);
            canvas.style.height = cssH + 'px';
            canvas.style.width = cssW + 'px';
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, cssW, cssH);
            /* draw one LSB as a fixed-width blue bar, spike to the same scale */
            var barW = Math.min(Math.floor((cssW - 40) / 3), 220);   /* fix wave 1 row 41: room for the 2.73 steps of 16 bits */
            var x0 = 20, yLSB = 40, ySpike = 105;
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
            var rulerNote = 'one LSB, always drawn the same width';
            var noteY = yLSB + 26 + 14;
            var noteLines = [rulerNote];
            for (var nli = 0; nli < noteLines.length; nli++) {
                ctx.fillText(noteLines[nli], x0, noteY + nli * 14);
            }
            var noteBottom = noteY + (noteLines.length - 1) * 14;
            ctx.fillStyle = '#333';
            ctx.fillText('the spike', x0, ySpike + 44); fw3Mark(ctx, 2, Math.min(x0 + ctx.measureText('the spike').width + 14, cssW - 10), ySpike + 40);
            if (spikeW >= barW) {
                ctx.fillStyle = '#1e8449';
                ctx.fillText('spike overflows the bar and spans multiple steps', x0, Math.max(ySpike - 8, noteBottom + 14));
            }
        }
        nEl.addEventListener('input', function () { draw(); });
        window.addEventListener('resize', draw);
        draw();
        /* ---- Play: walk the bits 4 -> 8 -> 12 -> 16, 2200 ms per step ---- */
        var lsbPlayBtn = document.getElementById('lsb-play');
        var lsbTimer = null;
        function lsbStop(hideMs) {
            if (lsbTimer) { clearTimeout(lsbTimer); lsbTimer = null; }
            lsbPlayBtn.textContent = 'Play';
            nEl.disabled = false;
        }
        lsbPlayBtn.addEventListener('click', function () {
            if (lsbTimer) { lsbStop(2000); return; }
            lsbPlayBtn.textContent = 'Stop';
            var lsbHowto = document.getElementById('lsb-howto');
            playScrollEnsure(document.getElementById('lsb-canvas'));
            nEl.disabled = true;
            var seq = [4, 8, 12, 16], i = 0;
            nEl.value = seq[0];
            draw();
            function lsbSchedule() {
                lsbTimer = setTimeout(function () {
                    i++;
                    if (i >= seq.length) { lsbStop(2000); return; }
                    nEl.value = seq[i];
                    draw();
                    lsbSchedule();
                }, 2600);
            }
            lsbSchedule();
        });
        /* ---- Reset: stop the walk, sliders back to page defaults ---- */
        var lsbResetBtn = document.getElementById('lsb-reset');
        lsbResetBtn.addEventListener('click', function () {
            lsbStop(600);
            nEl.value = '10';
            draw();
        });
    })();
    