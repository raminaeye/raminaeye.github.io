
    (function () {
        var root = document.getElementById('seGateToy');
        if (!root) return;
        var STOPS = [
            { r: 2, w: 45.7, mid: 36 },
            { r: 4, w: 35.7, mid: 28 },
            { r: 8, w: 30.7, mid: 20 },
            { r: 16, w: 28.1, mid: 14 },
            { r: 32, w: 26.9, mid: 8 }
        ];
        var BEFORE = [80, 70, 60, 75];
        var SCORES = [0.9, 0.2, 0.7, 0.1];
        var state = { on: true, idx: 3 };
        function $(id) { return document.getElementById(id); }
        function render() {
            var stop = STOPS[state.idx];
            for (var i = 0; i < 4; i++) {
                var h = state.on ? BEFORE[i] * SCORES[i] : BEFORE[i];
                var bar = $('seA' + i);
                bar.setAttribute('height', h.toFixed(1));
                bar.setAttribute('y', (232 - h).toFixed(1));
                $('seS' + i).style.display = state.on ? '' : 'none';
            }
            var mid = $('seGateMid');
            mid.setAttribute('width', stop.mid);
            mid.setAttribute('x', 200 - stop.mid / 2);
            var w = state.on ? stop.w : 25.6;
            var mx = 56 + state.idx * 78;
            var my = 386 - (w - 24) / 24 * 94;
            var dot = $('seDot');
            dot.setAttribute('cx', mx.toFixed(1));
            dot.setAttribute('cy', my.toFixed(1));
            var guide = $('seGuide');
            guide.setAttribute('x1', mx.toFixed(1));
            guide.setAttribute('x2', mx.toFixed(1));
            guide.setAttribute('y2', my.toFixed(1));
            var lab = $('seCostLab');
            lab.textContent = w.toFixed(1) + 'M';
            lab.setAttribute('x', (state.idx === 4 ? mx - 10 : mx + 10).toFixed(1));
            lab.setAttribute('y', (my - 8).toFixed(1));
            lab.setAttribute('text-anchor', state.idx === 4 ? 'end' : 'start');
            $('seRVal').textContent = String(stop.r);
            $('seR').setAttribute('aria-valuetext', 'reduction ratio ' + stop.r);
            var out = $('seGateReadout');
            if (state.on) {
                out.textContent = 'r ' + stop.r + ', ' + stop.w.toFixed(1) + 'M weights.';
            } else {
                out.textContent = 'Gate off: the channels pass through unchanged. Baseline without SE: 25.6M weights.';
            }
        }
        $('seGateOn').addEventListener('click', function () {
            state.on = true;
            $('seGateOn').classList.add('duel-active');
            $('seGateOff').classList.remove('duel-active');
            render();
        });
        $('seGateOff').addEventListener('click', function () {
            state.on = false;
            $('seGateOff').classList.add('duel-active');
            $('seGateOn').classList.remove('duel-active');
            render();
        });
        $('seR').addEventListener('input', function () {
            state.idx = parseInt(this.value, 10);
            render();
        });
        root.wtStep = function (ordinal) {
            var steps = [{ on: true, idx: 3 }, { on: true, idx: 0 }, { on: false, idx: 3 }];
            var st = steps[Math.max(0, Math.min(steps.length - 1, ordinal || 0))];
            state.on = st.on;
            state.idx = st.idx;
            $('seR').value = String(st.idx);
            $('seGateOn').classList.toggle('duel-active', st.on);
            $('seGateOff').classList.toggle('duel-active', !st.on);
            render();
        };
        render();
    })();
    