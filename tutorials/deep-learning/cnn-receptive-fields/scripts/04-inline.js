
    (function () {
        'use strict';
        function $(id) { return document.getElementById(id); }
        var ARCH = {
            lenet: { name: 'LeNet-style', steps: [
                { label: 'conv 5×5, stride 1', k: 5, s: 1 },
                { label: 'pool 2×2, stride 2', k: 2, s: 2 },
                { label: 'conv 5×5, stride 1', k: 5, s: 1 },
                { label: 'pool 2×2, stride 2', k: 2, s: 2 } ] },
            vgg: { name: 'VGG-16', steps: [] },
            resnet: { name: 'ResNet-50', steps: [] }
        };
        [2, 2, 3, 3, 3].forEach(function (n, bi) {
            for (var i = 0; i < n; i++) ARCH.vgg.steps.push({ label: 'conv 3×3, block ' + (bi + 1), k: 3, s: 1 });
            ARCH.vgg.steps.push({ label: 'pool 2×2, stride 2', k: 2, s: 2 });
        });
        ARCH.resnet.steps.push({ label: 'stem conv 7×7, stride 2', k: 7, s: 2 });
        ARCH.resnet.steps.push({ label: 'maxpool 3×3, stride 2', k: 3, s: 2 });
        [3, 4, 6, 3].forEach(function (nb, si) {
            for (var b = 0; b < nb; b++) {
                var st = (si > 0 && b === 0) ? 2 : 1;
                ARCH.resnet.steps.push({ label: 'two 1×1 layers, window unchanged', k: 1, s: 1, gray: true });
                ARCH.resnet.steps.push({ label: 'bottleneck 3×3, stride ' + st, k: 3, s: st });
            }
        });
        function compute(steps) {
            var rf = 1, jump = 1, out = [];
            steps.forEach(function (st) {
                var pj = jump, prf = rf;
                jump = jump * st.s;
                rf = rf + (st.k - 1) * pj;
                out.push({ label: st.label, k: st.k, s: st.s, gray: !!st.gray, rf: rf, jump: jump, prf: prf, pj: pj });
            });
            return out;
        }
        var state = { a: 'vgg', step: 0, timer: null, seq: compute(ARCH.vgg.steps) };
        var SY = 48, STRIP_H = 118;  // strip top and canvas height
        var cv = $('archStrip');
        function sizeCanvas(hCss) {
            var w = cv.clientWidth || 600;
            var dpr = (typeof window !== 'undefined' && window.devicePixelRatio) ? window.devicePixelRatio : 1;
            cv.width = Math.max(1, Math.round(w * dpr));
            cv.height = Math.max(1, Math.round(hCss * dpr));
            var ctx = cv.getContext('2d');
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            return { ctx: ctx, w: w };
        }
        function tickStepFor(maxV) {
            var cands = [1, 2, 5, 10, 20, 25, 50, 100, 200, 500];
            for (var i = 0; i < cands.length; i++) if (maxV / cands[i] <= 6) return cands[i];
            return 500;
        }
        function layerColor(st) {
            if (/pool/i.test(st.label)) return '#a04000';
            if (st.gray) return '#95a5a6';
            return '#2471a3';
        }
        function rrPath(ctx, x, y, w, h, r) {
            ctx.beginPath();
            ctx.moveTo(x + r, y);
            ctx.arcTo(x + w, y, x + w, y + h, r);
            ctx.arcTo(x + w, y + h, x, y + h, r);
            ctx.arcTo(x, y + h, x, y, r);
            ctx.arcTo(x, y, x + w, y, r);
            ctx.closePath();
        }
        function drawBase() {
            var A = ARCH[state.a], seq = state.seq, cur = seq[state.step];
            var g = sizeCanvas(STRIP_H), ctx = g.ctx, W = g.w;
            var maxRF = seq[seq.length - 1].rf, sc = W / maxRF;
            ctx.clearRect(0, 0, W, STRIP_H);
            ctx.font = '15px sans-serif';
            ctx.textAlign = 'left';
            ctx.fillStyle = '#2c3e50';
            ctx.fillText('the strip is the input, drawn to scale', 2, 14);
            // strip marks, clipped to the strip rect
            ctx.save();
            ctx.beginPath();
            ctx.rect(0, SY, W, 26);
            ctx.clip();
            ctx.fillStyle = '#e5e8ec';
            ctx.fillRect(0, SY, W, 26);
            ctx.fillStyle = '#4a7880';
            ctx.fillRect(0, SY, Math.max(2, cur.rf * sc), 26);
            ctx.restore();
            var winEnd = cur.rf * sc;
            // pinned callout at the pool position: names the jump change
            if (cur.s > 1) {
                var txt = 'the jump grows here';
                ctx.font = '15px sans-serif';
                var tw = ctx.measureText(txt).width;
                /* the callout sits in its own row above the strip, centred
                   on the window's end, so it never covers the strip */
                var pw = tw + 18, ph = 22, py = 19;
                var px = Math.min(Math.max(winEnd - pw / 2, 4), W - pw - 4);
                rrPath(ctx, px, py, pw, ph, 9);
                ctx.fillStyle = 'rgba(255,255,255,0.95)';
                ctx.fill();
                ctx.strokeStyle = '#7d3c98';
                ctx.lineWidth = 1.5;
                ctx.stroke();
                ctx.strokeStyle = '#7d3c98';
                ctx.lineWidth = 1;
                ctx.beginPath();
                var lx = Math.min(Math.max(winEnd, px + 6), px + pw - 6);
                ctx.moveTo(lx, py + ph);
                ctx.lineTo(Math.min(winEnd, W - 2), SY);
                ctx.stroke();
                ctx.fillStyle = '#7d3c98';
                ctx.textAlign = 'center';
                ctx.fillText(txt, px + pw / 2, py + 15);
                ctx.textAlign = 'left';
                ctx.font = '15px sans-serif';
            }
            // axis ticks in one neutral colour
            var ts = tickStepFor(maxRF);
            ctx.textAlign = 'center';
            ctx.fillStyle = '#5d6d7e';
            for (var v = 0; v <= maxRF; v += ts) {
                var x = v * sc;
                ctx.fillRect(x, SY + 28, 1, 5);
                ctx.fillText(String(v), Math.min(Math.max(x, 12), W - 12), SY + 44);
            }
            ctx.textAlign = 'left';
            ctx.fillStyle = '#2c3e50';
            ctx.fillText('\u25b2 window end, layer: ' + cur.label, Math.min(Math.max(winEnd - 6, 2), Math.max(2, W - 300)), SY + 62);
            $('archReadout').innerHTML = '<strong>' + A.name + '</strong>, step ' + (state.step + 1) + ' of ' + seq.length +
                ': ' + cur.label + '. Window so far: ' + cur.rf + ' pixels.';
            if (window.siteMath) siteMath.typeset($('archReadout'));
            var dots = $('archDots').children;
            for (var d = 0; d < dots.length; d++) dots[d].classList.toggle('arch-on', d === state.step);
        }
        var pulseRAF = null, pulseT0 = 0, pulseKey = '';
        function nowMs() { return (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now(); }
        function render() {
            drawBase();
            $('archStep').disabled = state.step >= state.seq.length - 1;
            var cur = state.seq[state.step];
            if (pulseRAF) { cancelAnimationFrame(pulseRAF); pulseRAF = null; }
            var key = state.a + ':' + state.step;
            if (cur.s > 1 && pulseKey !== key) {
                pulseKey = key;
                pulseT0 = nowMs();
                var W = cv.clientWidth || 600;
                var tick = function () {
                    var el = nowMs() - pulseT0;
                    drawBase();
                    if (el >= 650) { pulseRAF = null; return; }
                    var pctx = cv.getContext('2d');
                    pctx.fillStyle = 'rgba(74,120,128,' + (0.45 * (1 - el / 650)).toFixed(3) + ')';
                    pctx.fillRect(0, SY, W, 26);
                    pulseRAF = requestAnimationFrame(tick);
                };
                tick();
            } else {
                pulseKey = key;
            }
        }
        function buildDots() {
            var box = $('archDots'); box.innerHTML = '';
            $('archDotKey').hidden = !state.seq.some(function (st) { return st.gray; });
            state.seq.forEach(function (st, i) {
                var b = document.createElement('button');
                b.type = 'button';
                b.className = 'toy-btn arch-dot' + (st.gray ? ' arch-gray' : '');
                b.textContent = String(i + 1);
                b.title = st.label;
                b.setAttribute('aria-label', 'Go to layer ' + (i + 1) + ': ' + st.label);
                (function (idx) {
                    b.addEventListener('click', function () { stop(600); state.step = idx; render(); });
                })(i);
                box.appendChild(b);
            });
        }
        function stop() {
            if (state.timer) { clearTimeout(state.timer); state.timer = null; }
            $('archPlay').textContent = 'Play';
        }
        $('archPlay').addEventListener('click', function () {
            if (state.timer) { stop(2000); return; }
            if (window.cnnReduced && window.cnnReduced()) { state.step = state.seq.length - 1; render(); return; }
            if (state.step >= state.seq.length - 1) { state.step = 0; render(); }
            $('archPlay').textContent = 'Pause';
            playScrollEnsure(document.getElementById('archToy'));
            render();
            function archSchedule() {
                state.timer = setTimeout(function () {
                    if (state.step >= state.seq.length - 1) { stop(2000); return; }
                    state.step++; render();
                    if (state.timer) archSchedule();
                }, 3000);
            }
            archSchedule();
        });
        $('archStep').addEventListener('click', function () {
            stop(600);
            if (state.step < state.seq.length - 1) { state.step++; render(); }
        });
        $('archReset').addEventListener('click', function () {
            stop(600);
            state.step = 0; buildDots(); render();
        });
        var picks = document.querySelectorAll('#archToy .arch-pick');
        function pickHandler(btn) {
            return function () {
                stop(600);
                for (var q = 0; q < picks.length; q++) picks[q].classList.remove('arch-active');
                btn.classList.add('arch-active');
                state.a = btn.getAttribute('data-a');
                state.seq = compute(ARCH[state.a].steps);
                state.step = state.seq.length - 1; buildDots(); render();
            };
        }
        for (var p = 0; p < picks.length; p++) picks[p].addEventListener('click', pickHandler(picks[p]));
        if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('resize', render);
        $('archToy').wtStep = function (o) { stop(600); var n = state.seq.length; state.step = [0, Math.floor((n - 1) / 2), n - 1][Math.max(0, Math.min(2, o | 0))]; render(); };
        buildDots(); render();
    })();
    