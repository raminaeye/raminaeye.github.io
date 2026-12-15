
    (function () {
        var root = document.getElementById('alphaRho');
        if (!root) return;
        var state = { a: 1, s: 224 };
        var RHO = { 224: '1', 192: '0.86', 160: '0.71', 128: '0.57' };
        function render() {
            var side = 90 * state.s / 224;
            var inp = document.getElementById('arInput');
            inp.setAttribute('width', side.toFixed(1));
            inp.setAttribute('height', side.toFixed(1));
            document.getElementById('arInputLab').textContent = 'input ' + state.s;
            var bases = [190, 150, 110];
            for (var i = 0; i < 3; i++) {
                document.getElementById('arBar' + (i + 1)).setAttribute('width', (bases[i] * state.a).toFixed(1));
            }
            var rest = (state.a === 1 && state.s === 224) ? 'the baseline model' : 'a smaller phone model';
            document.getElementById('arReadout').textContent =
                'alpha ' + state.a + ', input side ' + state.s + ' (rho ' + RHO[state.s] + '): ' + rest + '.';
        }
        function bind(sel, attr, key) {
            var btns = root.querySelectorAll(sel);
            for (var i = 0; i < btns.length; i++) {
                btns[i].addEventListener('click', (function (b) {
                    return function () {
                        for (var j = 0; j < btns.length; j++) btns[j].classList.remove('duel-active');
                        b.classList.add('duel-active');
                        state[key] = key === 'a' ? parseFloat(b.getAttribute(attr)) : parseInt(b.getAttribute(attr), 10);
                        render();
                    };
                })(btns[i]));
            }
        }
        bind('[data-a]', 'data-a', 'a');
        bind('[data-s]', 'data-s', 's');
        render();
    })();
    