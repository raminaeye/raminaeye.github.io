
    (function () {
        var root = document.getElementById('invResStep');
        if (!root) return;
        var parts = root.querySelectorAll('.ir-part');
        var dots = root.querySelectorAll('.walk-dot');
        var terms = root.querySelectorAll('#invResEq .eqt');
        var label = document.getElementById('irLabel');
        var prev = document.getElementById('irPrev');
        var next = document.getElementById('irNext');
        var TXT = [
            '&#9312; A 1&#215;1 widens the narrow input \\(t\\) times, to the middle width, so the next layer has many channels to work on.',
            '&#9313; A depthwise 3&#215;3 filters each wide channel on its own, the cheap half of the split convolution.',
            '&#9314; A 1&#215;1 projects back to the narrow width with no activation, so nothing is cut at the narrow end.',
            '&#9315; The shortcut adds the block&#8217;s input to the projected output, so the block only has to learn a change.'
        ];
        var cur = 0;
        function show(s) {
            cur = s;
            var i;
            for (i = 0; i < parts.length; i++) {
                var k = +parts[i].getAttribute('data-p');
                parts[i].classList.toggle('eq-hl', k === s);
                parts[i].classList.toggle('eq-dim', k > s);
            }
            for (i = 0; i < dots.length; i++) {
                var on = +dots[i].getAttribute('data-s') === s;
                dots[i].classList.toggle('walk-dot-on', on);
                dots[i].setAttribute('aria-pressed', on ? 'true' : 'false');
            }
            var STEPKEY = { w: 0, d: 1, p: 2, sc: 3 };
            for (i = 0; i < terms.length; i++) {
                /* KaTeX puts htmlData on an inner span, so read the key there */
                var kEl = terms[i].hasAttribute('data-k') ? terms[i] : terms[i].querySelector('[data-k]');
                terms[i].classList.toggle('eqt-active',
                    !!kEl && STEPKEY[kEl.getAttribute('data-k')] === s);
            }
            var hl = document.getElementById('irHLine'), hw = document.getElementById('irHWhy');
            if (hl) { hl.style.display = s === 0 ? 'block' : 'none'; hl.classList.toggle('eq-active', s === 0); }
            if (hw) { hw.style.display = s === 0 ? 'block' : 'none'; hw.classList.toggle('eq-active', s === 0); }
            label.innerHTML = TXT[s];
            if (window.siteMath) siteMath.typeset(label);
            if (window.siteMath) siteMath.typeset(label);
            if (window.siteMath) siteMath.typeset(label);
            if (window.siteMath) siteMath.typeset(label);
            prev.disabled = s === 0;
            next.disabled = s === 3;
        }
        prev.addEventListener('click', function () { if (cur > 0) show(cur - 1); });
        next.addEventListener('click', function () { if (cur < 3) show(cur + 1); });
        for (var j = 0; j < dots.length; j++) {
            dots[j].addEventListener('click', function () { show(+this.getAttribute('data-s')); });
        }
        show(0);
        document.addEventListener('sitemath:ready', function () { terms = root.querySelectorAll('#invResEq .eqt'); show(cur); });
    })();
    