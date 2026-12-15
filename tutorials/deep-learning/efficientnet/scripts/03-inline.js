
    (function () {
        var root = document.getElementById('effStep');
        if (!root) return;
        var parts = root.querySelectorAll('.eff-part');
        var dots = root.querySelectorAll('.walk-dot');
        var lines = root.querySelectorAll('#cnnEffEq .eq-line');
        var whys = root.querySelectorAll('#cnnEffEq .eq-why');
        var baseLine = document.getElementById('effBaseLine');
        var label = document.getElementById('effLabel');
        var prev = document.getElementById('effPrev');
        var next = document.getElementById('effNext');
        var TXT = [
            'Start from the baseline B0: phi 0, no scaling yet.',
            'Fix phi at 1 and grid-search the three bases: depth 1.2, width 1.1, resolution 1.15.',
            'Freeze the bases: each phi step about doubles the FLOPs.',
            'Raise phi and the family grows: B1 to B7 from the same three bases.'
        ];
        var STEP_PARTS = [[0], [1], [2], [1]];
        var STEP_LINES = [[], [0, 1, 2], [3], [0, 1, 2]];
        var cur = 0;
        function show(s) {
            cur = s;
            var i, j;
            for (i = 0; i < parts.length; i++) {
                var k = +parts[i].getAttribute('data-p');
                var on = STEP_PARTS[s].indexOf(k) >= 0;
                parts[i].classList.toggle('eq-hl', on);
                parts[i].classList.toggle('eq-dim', !on);
            }
            for (i = 0; i < dots.length; i++) {
                var don = +dots[i].getAttribute('data-s') === s;
                dots[i].classList.toggle('walk-dot-on', don);
                dots[i].setAttribute('aria-pressed', don ? 'true' : 'false');
            }
            for (i = 0; i < lines.length; i++) {
                var lon = STEP_LINES[s].indexOf(i) >= 0;
                lines[i].classList.toggle('eq-active', lon);
                whys[i].classList.toggle('eq-active', lon);
            }
            baseLine.style.display = s === 0 ? 'block' : 'none';
            label.textContent = TXT[s];
            prev.disabled = s === 0;
            next.disabled = s === 3;
        }
        prev.addEventListener('click', function () { if (cur > 0) show(cur - 1); });
        next.addEventListener('click', function () { if (cur < 3) show(cur + 1); });
        for (var j = 0; j < dots.length; j++) {
            dots[j].addEventListener('click', function () { show(+this.getAttribute('data-s')); });
        }
        show(0);
    })();
    