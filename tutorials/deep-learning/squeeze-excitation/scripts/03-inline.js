
    (function () {
        var root = document.getElementById('seStep');
        if (!root) return;
        var parts = root.querySelectorAll('.se-part');
        var dots = root.querySelectorAll('.walk-dot');
        var lines = root.querySelectorAll('#seEq .eq-line');
        var whys = root.querySelectorAll('#seEq .eq-why');
        var label = document.getElementById('seLabel');
        var prev = document.getElementById('sePrev');
        var next = document.getElementById('seNext');
        var TXT = [
            'Squeeze: each channel map collapses to its average.',
            'Excite: two small layers turn the averages into scores between 0 and 1.',
            'Scale: each channel is multiplied by its score.'
        ];
        var cur = 0;
        function show(s) {
            cur = s;
            var i;
            for (i = 0; i < parts.length; i++) {
                var k = +parts[i].getAttribute('data-p');
                parts[i].classList.toggle('eq-hl', k === s);
                parts[i].classList.toggle('eq-dim', k !== s);
            }
            for (i = 0; i < dots.length; i++) {
                var on = +dots[i].getAttribute('data-s') === s;
                dots[i].classList.toggle('walk-dot-on', on);
                dots[i].setAttribute('aria-pressed', on ? 'true' : 'false');
            }
            for (i = 0; i < lines.length; i++) lines[i].classList.toggle('eq-active', i === s);
            for (i = 0; i < whys.length; i++) whys[i].classList.toggle('eq-active', i === s);
            label.textContent = TXT[s];
            prev.disabled = s === 0;
            next.disabled = s === 2;
        }
        prev.addEventListener('click', function () { if (cur > 0) show(cur - 1); });
        next.addEventListener('click', function () { if (cur < 2) show(cur + 1); });
        for (var j = 0; j < dots.length; j++) {
            dots[j].addEventListener('click', function () { show(+this.getAttribute('data-s')); });
        }
        root.wtStep = function (ordinal) { show(Math.max(0, Math.min(2, ordinal | 0))); };
        show(0);
    })();
    