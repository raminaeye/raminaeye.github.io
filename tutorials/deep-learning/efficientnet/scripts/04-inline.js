
    (function () {
        var root = document.getElementById('effScaleToy');
        if (!root) return;
        var T2 = [
            { m: 'B0', w: '5.3M', f: '0.39B' },
            { m: 'B1', w: '7.8M', f: '0.70B' },
            { m: 'B2', w: '9.2M', f: '1.0B' },
            { m: 'B3', w: '12M', f: '1.8B' },
            { m: 'B4', w: '19M', f: '4.2B' },
            { m: 'B5', w: '30M', f: '9.9B' },
            { m: 'B6', w: '43M', f: '19B' },
            { m: 'B7', w: '66M', f: '37B' }
        ];
        var state = { phi: 0 };
        function $(id) { return document.getElementById(id); }
        function row(lab, pct, val, color) {
            return '<div class="bar-row"><span class="bar-lab">' + lab + '</span>' +
                '<span class="bar-track"><span class="bar-fill" style="display:block;width:' + pct.toFixed(1) + '%;background:' + color + '"></span></span>' +
                '<span class="bar-val">' + val + '</span></div>';
        }
        function render() {
            var phi = state.phi;
            $('effPhiVal').textContent = String(phi);
            var html = '';
            $('effModeLab').textContent = 'Compound scaling: phi 0 to 7, B0 to B7.';
            var d = Math.pow(1.2, phi), w = Math.pow(1.1, phi), r = Math.pow(1.15, phi);
            html += row('depth', d / Math.pow(1.2, 7) * 100, 'x' + d.toFixed(2), 'var(--fig-blue)');
            html += row('width', w / Math.pow(1.1, 7) * 100, 'x' + w.toFixed(2), 'var(--fig-amber)');
            html += row('resolution', r / Math.pow(1.15, 7) * 100, 'x' + r.toFixed(2), 'var(--fig-violet)');
            var m = T2[phi];
            $('effReadout').textContent = m.m + ': ' + m.w + ' weights, ' + m.f + ' FLOPs.';
            $('effBars').innerHTML = html;
        }
        $('effPhi').addEventListener('input', function () {
            state.phi = parseInt(this.value, 10);
            render();
        });
        render();
    })();
    