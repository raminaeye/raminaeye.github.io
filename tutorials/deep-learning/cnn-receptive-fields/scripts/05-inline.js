
    (function () {
        'use strict';
        function $(id) { return document.getElementById(id); }
        var state = { rf: 427, obj: 300, raf: null };
        var VERDICT = [
            { cls: 'see-green', text: 'fully seen', note: 'the object fits inside the effective receptive field' },
            { cls: 'see-amber', text: 'partly seen', note: 'part of the object falls outside the effective receptive field, where influence is below half its peak' },
            { cls: 'see-red', text: 'not covered', note: 'the object is wider than the receptive field, and no amount of training fixes this' }
        ];
        function verdictIdx(obj, rf) {
            if (obj <= 0.471 * rf) return 0;
            if (obj <= rf) return 1;
            return 2;
        }
        var shown = -1;
        function render(playing) {
            var rf = state.rf, obj = state.obj;
            var s = 340 / Math.max(rf, obj), cx = 200, sig = rf / 5;
            var half = rf * s / 2;
            $('seeWin').setAttribute('x', (cx - half).toFixed(1));
            $('seeWin').setAttribute('width', (2 * half).toFixed(1));
            var d = '';
            for (var i = 0; i <= 80; i++) {
                var r = -rf / 2 + rf * i / 80;
                var y = 100 - 70 * Math.exp(-r * r / (2 * sig * sig));
                d += (i ? ' L ' : 'M ') + (cx + r * s).toFixed(1) + ' ' + y.toFixed(1);
            }
            $('seeBell').setAttribute('d', d);
            var mid = 0.471 * rf * s;
            $('seeMid').setAttribute('x', (cx - mid / 2).toFixed(1));
            $('seeMid').setAttribute('width', mid.toFixed(1));
            $('seeObjBar').setAttribute('x', (cx - obj * s / 2).toFixed(1));
            $('seeObjBar').setAttribute('width', (obj * s).toFixed(1));
            $('seeWinLab').textContent = 'window';
            /* rounded down, so an object of the shown width never contradicts the verdict */
            $('seeMidLab').textContent = 'effective receptive field ' + Math.floor(0.471 * rf) + ' px';
            $('seeObjLab').textContent = 'object';
            $('seeObjVal').textContent = Math.round(obj) + ' px';
            var v = verdictIdx(obj, rf);
            if (v !== shown) {
                shown = v;
                var V = VERDICT[v];
                $('seeBadge').innerHTML = '<span class="see-badge ' + V.cls + '">' + V.text + '</span> ' + V.note + '.';
            }
        }
        function stop() {
            if (state.raf) { cancelAnimationFrame(state.raf); state.raf = null; }
            $('seePlay').textContent = 'Play';
            state.obj = Math.round(state.obj);
            $('seeObj').value = String(state.obj);
            render(false);
        }
        /* Play grows the object from 0.1 to 1.4 times the window over 10 s:
           each verdict holds 2.8 s or longer (2.85, 4.07, 3.08 s). */
        var T = 10000, A = 0.1, B = 1.4;
        $('seePlay').addEventListener('click', function () {
            if (state.raf) { stop(); return; }
            if (window.cnnReduced && window.cnnReduced()) { state.obj = Math.min(600, Math.round(B * state.rf)); stop(); return; }
            $('seePlay').textContent = 'Pause';
            var t0 = null;
            function frame(ts) {
                if (t0 === null) t0 = ts;
                var f = Math.min(1, (ts - t0) / T);
                state.obj = (A + (B - A) * f) * state.rf;
                $('seeObj').value = String(Math.round(state.obj));   /* the thumb moves with the object */
                render(true);
                if (f < 1) state.raf = requestAnimationFrame(frame);
                else { state.raf = null; stop(); }
            }
            state.raf = requestAnimationFrame(frame);
        });
        $('seeObj').addEventListener('input', function () { if (state.raf) { cancelAnimationFrame(state.raf); state.raf = null; $('seePlay').textContent = 'Play'; } state.obj = parseInt(this.value, 10); render(false); });
        var picks = document.querySelectorAll('#seeToy .see-pick');
        function pick(rf) {
            for (var i = 0; i < picks.length; i++) picks[i].classList.toggle('see-active', parseInt(picks[i].getAttribute('data-rf'), 10) === rf);
            state.rf = rf;
        }
        for (var p = 0; p < picks.length; p++) {
            picks[p].addEventListener('click', function () {
                if (state.raf) { cancelAnimationFrame(state.raf); state.raf = null; $('seePlay').textContent = 'Play'; }
                state.obj = Math.round(state.obj); $('seeObj').value = String(state.obj);
                pick(parseInt(this.getAttribute('data-rf'), 10)); render(false);
            });
        }
        $('seeReset').addEventListener('click', function () {
            if (state.raf) { cancelAnimationFrame(state.raf); state.raf = null; }
            pick(427); state.obj = 300; stop();
        });
        (function reserve() {
            var el = $('seeBadge'), max = 0;
            for (var i = 0; i < VERDICT.length; i++) {
                el.innerHTML = '<span class="see-badge ' + VERDICT[i].cls + '">' + VERDICT[i].text + '</span> ' + VERDICT[i].note + '.';
                max = Math.max(max, el.getBoundingClientRect().height);
            }
            el.style.minHeight = Math.ceil(max) + 'px';
        })();
        $('seeToy').wtStep = function (o) { if (state.raf) { cancelAnimationFrame(state.raf); state.raf = null; $('seePlay').textContent = 'Play'; } state.obj = Math.min(600, Math.round([0.3, 0.7, 1.2][Math.max(0, Math.min(2, o | 0))] * state.rf)); $('seeObj').value = String(state.obj); render(false); };
        render(false);
    })();
    