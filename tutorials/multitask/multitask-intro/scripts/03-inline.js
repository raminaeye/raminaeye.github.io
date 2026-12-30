
    (function () {
        var demo = document.getElementById('conflictDemo');
        if (!demo) return;
        function $(id) { return document.getElementById(id); }
        var w1El = $('cdW1'), w2El = $('cdW2'), resetBtn = $('cdReset');
        var seg1 = $('cdSeg1'), seg2 = $('cdSeg2'), totalEl = $('cdTotal');
        /* Fix wave 7: the w2 slider is a log scale, so its rest value 1 sits a
           fifth of the way along the track instead of pinned at the left end.
           Position 0 is off, 25 is 1, each 25 steps is ten times more, and the
           right end is 3000. Values of 10 or more are whole numbers. */
        function w2Of(pos) {
            var s = parseFloat(pos);
            if (s <= 0) return 0;
            var v = Math.min(3000, Math.pow(10, (s - 25) / 25));
            return v >= 10 ? Math.round(v) : Math.round(v * 10) / 10;
        }
        function render() {
            var w1 = parseFloat(w1El.value), w2 = w2Of(w2El.value);
            var t1 = w1 * 600, t2 = w2 * 0.4, tot = t1 + t2;
            if (tot <= 0) {
                seg1.style.width = '0%'; seg2.style.width = '0%';
                totalEl.textContent = 'total loss 0';
                return;
            }
            var p1 = 100 * t1 / tot, p2 = 100 * t2 / tot;
            seg1.style.width = (t1 > 0 ? Math.max(p1, 0.8) : 0) + '%';
            seg2.style.width = (t2 > 0 ? Math.max(p2, 0.8) : 0) + '%';
            totalEl.textContent = 'total loss ' + String(Math.round(tot * 100) / 100);
        }
        w1El.addEventListener('input', render);
        w2El.addEventListener('input', render);
        resetBtn.addEventListener('click', function () {
            w1El.value = '1'; w2El.value = '25';
            render();
        });
        render();
        demo.wtStep = function (ordinal) {
            var n = Math.max(0, ordinal | 0);
            w1El.value = String(Math.min(+w1El.max || 2, (+w1El.min || 0) + n * (+w1El.step || 0.1)));
            render();
        };
    })();
    