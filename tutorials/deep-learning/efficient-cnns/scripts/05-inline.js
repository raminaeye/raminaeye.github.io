
    (function () {
        var root = document.getElementById('alphaRho');
        if (!root) return;
        var state = { a: 1, s: 224 };
        function rho() { return state.s / 224; }
        function px(a) { return 56 + (a - 0.25) / 0.75 * 312; }
        function py(c) { return 238 - 88 * c; }
        function render() {
            var side = 84 * rho();
            var inp = document.getElementById('arInput');
            inp.setAttribute('width', side.toFixed(1));
            inp.setAttribute('height', side.toFixed(1));
            document.getElementById('arInputLab').textContent = 'input ' + state.s;
            var bases = [210, 165, 120];
            for (var i = 0; i < 3; i++) {
                document.getElementById('arBar' + (i + 1)).setAttribute('width', (bases[i] * state.a).toFixed(1));
            }
            var d = '';
            for (var j = 0; j <= 30; j++) {
                var a = 0.25 + 0.75 * j / 30;
                d += (j === 0 ? 'M' : 'L') + px(a).toFixed(1) + ' ' + py(a * a * rho() * rho()).toFixed(1);
            }
            document.getElementById('arCurve').setAttribute('d', d);
            var compute = state.a * state.a * rho() * rho();
            var dot = document.getElementById('arDot');
            dot.setAttribute('cx', px(state.a).toFixed(1));
            dot.setAttribute('cy', py(compute).toFixed(1));
            var guide = document.getElementById('arGuide');
            guide.setAttribute('x1', px(state.a).toFixed(1));
            guide.setAttribute('x2', px(state.a).toFixed(1));
            guide.setAttribute('y2', py(compute).toFixed(1));
            document.getElementById('arAlphaVal').textContent = state.a.toFixed(2).replace(/0$/, '');
            document.getElementById('arReadout').textContent =
                'alpha ' + state.a.toFixed(2) + ', input side ' + state.s + ' (rho ' + rho().toFixed(2) + '): compute ' +
                Math.round(compute * 100) + '% of baseline, weights ' + Math.round(state.a * state.a * 100) + '% of baseline.';
        }
        var slider = document.getElementById('arAlpha');
        slider.addEventListener('input', function () { state.a = parseInt(slider.value, 10) / 100; render(); });
        var btns = root.querySelectorAll('[data-s]');
        for (var i = 0; i < btns.length; i++) {
            btns[i].addEventListener('click', (function (b) {
                return function () {
                    for (var j = 0; j < btns.length; j++) btns[j].classList.remove('duel-active');
                    b.classList.add('duel-active');
                    state.s = parseInt(b.getAttribute('data-s'), 10);
                    render();
                };
            })(btns[i]));
        }
        root.wtStep = function (ordinal) {
            var steps = [[1, 224], [0.5, 224], [0.5, 128]];
            var st = steps[Math.max(0, Math.min(steps.length - 1, ordinal || 0))];
            state.a = st[0]; state.s = st[1]; slider.value = String(Math.round(st[0] * 100));
            for (var j = 0; j < btns.length; j++) btns[j].classList.toggle('duel-active', parseInt(btns[j].getAttribute('data-s'), 10) === st[1]);
            render();
        };
        render();
    })();
    