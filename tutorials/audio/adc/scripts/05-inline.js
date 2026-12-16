
    /* One Play rule for every tool on this page. A fresh Play starts the
       named sequence at its first value and holds that value first, then
       walks upward through the rest, so the instruction line is true from
       the resting state and after Reset. Pause holds the shown state and
       Resume continues the walk. Moving the slider during Play pauses and
       keeps the reader value, and Resume then continues upward from that
       value, not the old Play sequence. The run ends by itself with the
       label back to Play. Resize never stops a run. Reset is each tool
       returning to its rest value and calling stop(). */
    /* One voltage formatter for every tool on this page, so the same
       quantity prints the same way in every tool. Four significant
       figures, rounded half up, with a small guard so a value that is
       exact in decimal but a hair under in binary, such as the step at
       seven bits, still rounds the way the exact value rounds. */
    window.adcFmtV = function (v) {
        if (v === 0) return '0\u00a0V';
        var sign = v < 0 ? '\u2212' : '', a = Math.abs(v), scaled, unit;
        if (a >= 0.1) { scaled = a; unit = 'V'; }
        else if (a >= 0.001) { scaled = a * 1000; unit = 'mV'; }
        else { scaled = a * 1e6; unit = '\u00b5V'; }
        var dec = 3 - Math.floor(Math.log10(scaled));
        var f = Math.pow(10, dec);
        var r = Math.floor(scaled * f + 0.5 + 1e-7) / f;
        return sign + parseFloat(r.toFixed(Math.max(0, dec))) + '\u00a0' + unit;
    };
    window.adcPlay = function (opts) {
        var timer = null, run = [], idx = 0, playing = false, paused = false, resync = false;
        function label() {
            opts.btn.textContent = playing ? 'Pause' : (paused ? 'Resume' : 'Play');
            if (opts.name) opts.btn.setAttribute('aria-label', opts.btn.textContent + ', ' + opts.name);
            opts.btn.removeAttribute('aria-pressed');
        }
        function buildRun() {
            /* Fresh Play, the whole named sequence from its first value. */
            run = opts.seq.slice();
            idx = 0;
        }
        function buildRunFromSlider() {
            /* Resume after a slider move during Play or Pause, upward
               from the value on screen. */
            var cur = opts.get();
            run = [cur].concat(opts.seq.filter(function (v) { return v > cur; }));
            idx = 1;
        }
        function step() {
            if (idx >= run.length) { playing = false; paused = false; timer = null; label(); if (opts.onEnd) opts.onEnd(); return; }
            opts.set(run[idx]);
            if (opts.onStep) opts.onStep(idx, run.length);
            idx++;
            timer = setTimeout(step, opts.dwell || 2000);
        }
        function start() {
            var resuming = paused;
            /* A slider move since Pause rebuilds the run from the value on
               screen, so Resume advances to the next stop above it. The
               rebuild waits until Resume so a tool whose own slider handler
               resets its state, the Figure 5 ramp phase, is read after that
               reset, and so repeated slider moves settle on the last value. */
            if (!paused) buildRun(); else if (resync) buildRunFromSlider();
            resync = false;
            /* Resume with no next chosen value ends at once. This covers
               Pause at the top value and a slider move to the top value
               during Play or Pause, on every list tool and the ramp. */
            if (resuming && idx >= run.length) {
                playing = false; paused = false; label();
                if (opts.onEnd) opts.onEnd();
                return;
            }
            playing = true; paused = false; label();
            if (window.playScrollEnsure && opts.canvas) playScrollEnsure(opts.canvas);
            if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                step();
                if (timer) { clearTimeout(timer); timer = null; }
                if (idx < run.length) { playing = false; paused = true; label(); }
                else if (playing) { playing = false; paused = false; label(); }
                return;
            }
            if (resuming) timer = setTimeout(step, opts.dwell || 2000); else step();
        }
        function pause() {
            if (timer) { clearTimeout(timer); timer = null; }
            if (playing) { playing = false; paused = true; }
            label();
        }
        opts.btn.addEventListener('click', function () { if (playing) pause(); else start(); });
        if (opts.slider) opts.slider.addEventListener('input', function (e) {
            if (window.__adcHold) return;
            if (playing) pause();
            if (paused) resync = true;
        });
        label();
        return {
            stop: function () { if (timer) { clearTimeout(timer); timer = null; } playing = false; paused = false; resync = false; label(); },
            isPlaying: function () { return playing; }
        };
    };
    