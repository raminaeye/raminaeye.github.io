
    (function () {
        'use strict';
        function $(id) { return document.getElementById(id); }
        var state = { cin: 32, cout: 64, k: 3, mode: 'log' };
        function counts() {
            return {
                std: state.cin * state.cout * state.k * state.k,
                sep: state.cin * state.k * state.k + state.cin * state.cout
            };
        }
        function fmt(n) { return n.toLocaleString('en-US'); }
        var cv = $('duelBars');
        var SUP = { 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷' };
        function render() {
            var c = counts();
            var w = cv.clientWidth || 560;
            var dpr = (typeof window !== 'undefined' && window.devicePixelRatio) ? window.devicePixelRatio : 1;
            cv.width = Math.max(1, Math.round(w * dpr));
            var H = 100;
            cv.height = Math.max(1, Math.round(H * dpr));
            var ctx = cv.getContext('2d');
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, w, H);
            ctx.font = '12px sans-serif';
            // measured label gutter: widest row label sets the bar start
            var labX = Math.ceil(Math.max(ctx.measureText('standard').width, ctx.measureText('separable').width)) + 12;
            var barX = labX + 10, trackW = Math.max(40, w - barX - 8);
            /* fixed 10 to 10^7 axis: the largest count (128 x 256 x 7 x 7) stays on the chart */
            var logMin = 1, logMax = Math.max(7, Math.log10(Math.max(c.std, c.sep, 10)));
            var linMax = Math.max(c.std, c.sep, 1);
            function barW(count) {
                if (state.mode === 'log') {
                    return Math.max(3, (Math.log10(Math.max(count, 1)) - logMin) / (logMax - logMin) * trackW);
                }
                return Math.max(2, count / linMax * trackW);
            }
            // decade ticks on the log track, marks first
            if (state.mode === 'log') {
                ctx.fillStyle = '#bdc3c7';
                for (var k = 2; k <= 7; k++) {
                    if (k < logMin || k > logMax) continue;
                    var tx = barX + (k - logMin) / (logMax - logMin) * trackW;
                    ctx.fillRect(tx, 4, 1, 72);
                }
            }
            function bar(y, count, color, label) {
                var bw = barW(count);
                ctx.fillStyle = color;
                ctx.fillRect(barX, y, bw, 22);
                // labels after the marks they annotate
                ctx.fillStyle = '#2c3e50';
                ctx.textAlign = 'right';
                ctx.fillText(label, labX, y + 15);
                var cl = fmt(count), clw = ctx.measureText(cl).width;
                ctx.textAlign = 'left';
                if (barX + bw + 6 + clw > w - 2) {
                    ctx.fillStyle = '#ffffff';
                    ctx.textAlign = 'right';
                    ctx.fillText(cl, barX + bw - 6, y + 15);
                } else {
                    ctx.fillStyle = '#2c3e50';
                    ctx.fillText(cl, barX + bw + 6, y + 15);
                }
            }
            bar(8, c.std, '#2471a3', 'standard');
            bar(50, c.sep, '#a04000', 'separable');
            if (state.mode === 'log') {
                ctx.fillStyle = '#5d6d7e';
                ctx.textAlign = 'center';
                for (var k2 = 2; k2 <= 7; k2++) {
                    if (k2 < logMin || k2 > logMax) continue;
                    var tx2 = barX + (k2 - logMin) / (logMax - logMin) * trackW;
                    ctx.fillText('10' + SUP[k2], Math.min(Math.max(tx2, 14), w - 14), 92);
                }
                ctx.textAlign = 'left';
            }
            var ratio = c.std / c.sep;
            if (state.k === 1 && c.sep >= c.std) {
                $('duelReadout').textContent = 'At a 1\u00d71 kernel the split costs more weights.';
            } else {
                $('duelReadout').innerHTML = 'The split uses <strong>' + ratio.toFixed(1) + '\u00d7 fewer weights</strong>.';
            }
            $('duelCoutVal').textContent = '';
        }
        $('duelCout').addEventListener('input', function () { state.cout = parseInt(this.value, 10); render(); });
        var coutSweep = [4, 8, 16, 32, 64, 128, 256];
        var coutIdx = 0, coutTimer = null;
        function stopCoutSweep() {
            if (coutTimer) { clearTimeout(coutTimer); coutTimer = null; }
            $('duelPlay').textContent = 'Play';
        }
        $('duelPlay').addEventListener('click', function () {
            if (coutTimer) { stopCoutSweep(2000); return; }
            if (window.cnnReduced && window.cnnReduced()) { state.cout = 256; $('duelCout').value = '256'; render(); return; }
            /* REQUIRED: Play always resets cout to 4 on start */
            state.cout = 4; $('duelCout').value = '4'; render();
            coutIdx = 0;
            $('duelPlay').textContent = 'Pause';
            playScrollEnsure(document.getElementById('duelToy'));
            function duelScheduleSweep() {
                coutTimer = setTimeout(function () {
                    coutIdx++;
                    if (coutIdx >= coutSweep.length) { stopCoutSweep(2000); return; }
                    state.cout = coutSweep[coutIdx];
                    $('duelCout').value = String(coutSweep[coutIdx]);
                    render();
                    if (coutTimer) duelScheduleSweep();
                }, 3000);
            }
            duelScheduleSweep();
        });
        $('duelReset').addEventListener('click', function () {
            stopCoutSweep(600);
            state.cout = 64; $('duelCout').value = '64';
            state.k = 3;
            for (var i = 0; i < kbtns.length; i++) kbtns[i].classList.toggle('duel-active', kbtns[i].getAttribute('data-k') === '3');
            render();
        });
        var kbtns = document.querySelectorAll('#duelToy .duel-kbtn');
        function kHandler(btn) {
            return function () {
                for (var i = 0; i < kbtns.length; i++) kbtns[i].classList.remove('duel-active');
                btn.classList.add('duel-active');
                state.k = parseInt(btn.getAttribute('data-k'), 10);
                render();
            };
        }
        for (var b = 0; b < kbtns.length; b++) kbtns[b].addEventListener('click', kHandler(kbtns[b]));
        if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('resize', render);
        render();
    })();
    