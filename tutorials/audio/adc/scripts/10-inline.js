
    (function () {
        var nEl = document.getElementById('snr-n');
        var playBtn = document.getElementById('snr-play');
        var canvas = document.getElementById('snr-canvas');
        var ctx = canvas.getContext('2d');
        var timer = null;
        var BASE = 1.76, PERBIT = 6.02;
        function snr(n) { return PERBIT * n + BASE; }
        function draw(hl) {
            var n = parseInt(nEl.value, 10);
            var s = snr(n);
            document.getElementById('snr-big').textContent = s.toFixed(2) + '\u00a0dB';
            var valEl = document.getElementById('snr-n-val');
            if (valEl) valEl.textContent = n + (n === 1 ? ' bit' : ' bits');
            nEl.setAttribute('aria-valuetext', n + (n === 1 ? ' bit' : ' bits'));
            var sr = document.getElementById('snr-read');
            if (sr) sr.textContent = n <= 3
                ? 'At ' + n + (n === 1 ? ' bit' : ' bits') + ' this is the ideal formula value only, and a real converter falls well short of it.'
                : n < 8
                ? 'At ' + n + ' bits the measured value under that setup still falls short of this ideal value, by less as the bits rise toward eight.'
                : 'At ' + n + ' bits the ideal value holds well under that setup, and real room noise lowers what you measure.';
            var wrap = canvas.parentElement;
            var cssW = Math.min(wrap.clientWidth, 760);
            var cssH = (wrap.clientWidth < 480) ? 170 : 210;
            var dpr = window.devicePixelRatio || 1;
            canvas.width = Math.round(cssW * dpr);
            canvas.height = Math.round(cssH * dpr);
            canvas.style.height = cssH + 'px';
            canvas.style.width = cssW + 'px';
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, cssW, cssH);
            var FONT = '12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
            ctx.font = FONT;
            /* vertical dB scale 0..100 */
            var padL = 44, padR = 14, padT = 30, padB = 24;
            /* padL measured from the widest tick label so none clip into the plot */
            var tickW = 0;
            for (var dbm = 0; dbm <= 100; dbm += 20) {
                tickW = Math.max(tickW, ctx.measureText(dbm + '\u00a0dB').width);
            }
            padL = Math.ceil(tickW) + 12;
            var pw = cssW - padL - padR, ph = cssH - padT - padB;
            function yPix(db) { return padT + (1 - db / 100) * ph; }
            ctx.strokeStyle = '#e5e5e5';
            ctx.fillStyle = '#888';
            for (var db = 0; db <= 100; db += 20) {
                ctx.beginPath(); ctx.moveTo(padL, yPix(db)); ctx.lineTo(cssW - padR, yPix(db)); ctx.stroke();
                (ctx.save(), ctx.fillStyle = '#5f6b6d', ctx.fillText(db + '\u00a0dB', 4, yPix(db) + 4), ctx.restore());
            }
            /* stacked column growing up from 0 dB: teal base + N blue segments */
            /* fix wave 12: leave room left of the column for marker 1 and its label, and right of it for marker 2
               and its label, so neither badge touches the column, a tick label or a gridline */
            var roomL = 4 + tickW + 4 + 18 + 4 + ctx.measureText('+6.02\u00a0dB').width + 10;
            var roomR = 6 + 18 + 4 + ctx.measureText('sine shape').width + 2;
            var bw = Math.max(40, Math.min(pw * 0.55, 320, cssW - roomL - roomR));
            var bx = Math.max(roomL, Math.min(padL + (pw - bw) / 2, cssW - roomR - bw));
            function segRect(lo, hi) {
                var y1 = yPix(hi), y2 = yPix(lo);
                ctx.fillRect(bx, y1, bw, y2 - y1);
            }
            ctx.fillStyle = '#16a085';
            segRect(0, BASE);
            var blues = ['#2980b9', '#5dade2'];
            for (var i = 1; i <= n; i++) {
                ctx.fillStyle = (hl === i) ? '#f39c12' : blues[(i - 1) % 2];
                segRect(BASE + (i - 1) * PERBIT, BASE + i * PERBIT);
            }
            /* white dividers so the segments are countable */
            ctx.strokeStyle = 'rgba(255,255,255,0.9)';
            ctx.lineWidth = 1;
            for (var j = 0; j <= n; j++) {
                var yy = yPix(BASE + j * PERBIT) + 0.5;
                ctx.beginPath(); ctx.moveTo(bx, yy); ctx.lineTo(bx + bw, yy); ctx.stroke();
            }
            /* outline around the whole stack */
            ctx.strokeStyle = '#1a5276';
            ctx.strokeRect(bx + 0.5, yPix(s) + 0.5, bw - 1, yPix(0) - yPix(s) - 1);
            /* leader line + label naming the base segment */
            var baseMidY = (yPix(0) + yPix(BASE)) / 2;
            ctx.strokeStyle = '#777';
            ctx.beginPath(); ctx.moveTo(bx + bw, baseMidY); ctx.lineTo(cssW - padR - 4, baseMidY); ctx.stroke();
            ctx.fillStyle = '#555';
            var baseLabel = '1.76\u00a0dB';
            ctx.fillText(baseLabel, bx + bw + 28, baseMidY - 5);
            ctx.fillText('sine shape', bx + bw + 28, baseMidY - 19); fw3Mark(ctx, 2, bx + bw + 15, yPix(0) - 16);   /* fix wave 12: 6 px right of the column, between the 0 and 20 dB gridlines */
            /* total on top of the column removed: it duplicated the DOM SNR readout (KEEP #19) */
            ctx.font = FONT;
            ctx.fillStyle = '#555';
            var sub = n + (n === 1 ? ' bit' : ' bits');
            ctx.fillText(sub, bx + bw / 2 - ctx.measureText(sub).width / 2, yPix(0) + 18);
            /* in-place label for one bit's block: left of the column, at the first block */
            if (n >= 1) {
                var segMid = (yPix(BASE) + yPix(BASE + PERBIT)) / 2;
                ctx.fillStyle = '#1f6391'; ctx.textAlign = 'right';
                ctx.fillText('+6.02\u00a0dB', bx - 10, segMid - 10);
                ctx.fillText('per bit', bx - 10, segMid + 4); fw3Mark(ctx, 1, bx - 23 - ctx.measureText('+6.02\u00a0dB').width, yPix(0) - 16);   /* fix wave 12: between the 0 and 20 dB gridlines, clear of the tick labels */
                ctx.textAlign = 'left';
                ctx.strokeStyle = '#1f6391'; ctx.lineWidth = 1;
                ctx.beginPath(); ctx.moveTo(bx - 7, segMid); ctx.lineTo(bx - 1, segMid); ctx.stroke();
            }
        }
        var snrPlay = adcPlay({ btn: playBtn, slider: nEl, canvas: canvas, name: 'signal-to-noise ratio tool',
            seq: [1, 4, 7, 10, 13, 16], dwell: 2000,
            get: function () { return parseInt(nEl.value, 10); },
            set: function (v) { nEl.value = v; draw(0); } });
        nEl.addEventListener('input', function () { draw(0); });
        document.getElementById('snr-reset').addEventListener('click', function () {
            snrPlay.stop(); nEl.value = '10'; draw(0);
        });
        window.addEventListener('resize', function () { draw(0); });
        draw(0);
    })();
    