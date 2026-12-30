
  /* Blend tool ported from multitask-intro.html; REST/END descs rewritten to outcome language. */
    (function () {
        var g1 = { x: 2, y: 0 }, g2 = { x: -1, y: 0.5 };
        /* Hand-verified min-norm weight: <g2,g2-g1>/||g1-g2||^2 = 3.25/9.25 */
        var WSTAR = (function () {
            var num = g2.x * (g2.x - g1.x) + g2.y * (g2.y - g1.y);
            var dx = g1.x - g2.x, dy = g1.y - g2.y;
            var w = num / (dx * dx + dy * dy);
            return Math.min(1, Math.max(0, w));
        })();
        var SCALE = 62, CX = 170, CY = 150;
        var slider = document.getElementById('pbSlider');
        var normEl = document.getElementById('pbNorm');
        /* Display form of a formatted score: true minus sign, and no negative zero. */
        function mzM(s) { return /^-0(\.0+)?$/.test(s) ? s.slice(1) : s.replace('-', '\u2212'); }
        var blendLine = document.getElementById('pbBlendLine');
        var blendLabel = document.getElementById('pbBlendLabel');
        var mgdaRing = document.getElementById('pbMgdaRing');
        var stageTitle = document.getElementById('pbStageTitle');
        var stageDesc = document.createElement('p'); /* detached: stage text is one line now */
        var playBtn = document.getElementById('pbPlay');
        var resetBtn = document.getElementById('pbReset');
        var diamond = document.getElementById('pbDiamond');
        var tickwrap = document.getElementById('pbTickwrap');
        var legendStar = document.getElementById('pbLegendStar');
        var rightMark = document.getElementById('pbRight');
        var readouts = document.querySelector('#paretoDemo .pb-readouts');
        var RM = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
        /* The min-norm point (diamond on the line, tick under the slider) is
           marked at every slider position, at rest too, so the reader can
           see where the blend is heading. */
        var found = false;
        var curW = 0;

        function render(w, readW) {
            var bx = w * g1.x + (1 - w) * g2.x;
            var by = w * g1.y + (1 - w) * g2.y;
            var px = CX + bx * SCALE, py = CY - by * SCALE;
            /* Near w = 0 or 1 the blend's tip reaches g2's or g1's tip. The
               gold arrow is then drawn just short of that head, along its own
               line, so both arrowheads stay in view. */
            [g1, g2].forEach(function (g) {
                var vx = g.x * SCALE, vy = -g.y * SCALE, L = Math.hypot(px - CX, py - CY);
                if (L < 1 || Math.hypot(px - CX - vx, py - CY - vy) >= 22) return;
                var ux = (px - CX) / L, uy = (py - CY) / L, along = ux * vx + uy * vy;
                var perp = vx * vx + vy * vy - along * along;
                var r = Math.max(0, Math.min(L, along - Math.sqrt(Math.max(0, 22 * 22 - perp))));
                px = CX + ux * r; py = CY + uy * r;
            });
            blendLine.setAttribute('x2', px.toFixed(1));
            blendLine.setAttribute('y2', py.toFixed(1));
            /* The "blend" label rides the tip in every frame, offset
               perpendicular to the dashed line so it never sits on the line
               or the arrows. */
            blendLabel.setAttribute('x', (px + 9.9).toFixed(1));
            blendLabel.setAttribute('y', (py - 18.5).toFixed(1));
            var norm = Math.sqrt(bx * bx + by * by);
            if (document.activeElement !== slider) { slider.value = w.toFixed(3); }
            /* Readouts always describe the drawn blend. During Play the
               moving stages grey them (pure visual steps); the held stages
               carry the text the reader needs (P33). */
            readouts.classList.toggle('pb-moving', !!readW);
            {
                normEl.textContent = norm.toFixed(2);
            }
            /* The ring and the Stage 2 text belong to the min-norm point itself,
               where both scores are equal; the diamond, tick and legend entry
               appear only once the blend has reached that point. */
            curW = w;
            var near = Math.abs(w - WSTAR) < 1e-9;
            blendLabel.innerHTML = near ? '<tspan class="mvar">d</tspan>*' : '<tspan class="mvar">d</tspan>';
            /* The fixed "all blends" tag steps aside (fades out) only while
               the riding label passes over it; the gold tip then sits on the
               line itself. */
            var ab = document.getElementById('pbAllBlends');
            if (ab) {
                /* Two spots along the dashed line, right end and left end; the
                   tag takes the first one the riding label does not cover. */
                var spots = [[268, 138], [148, 119.5]], placedAt = -1;
                for (var si = 0; si < spots.length && placedAt < 0; si++) {
                    ab.setAttribute('x', spots[si][0]); ab.setAttribute('y', spots[si][1]);
                    ab.setAttribute('transform', 'rotate(9.5 ' + spots[si][0] + ' ' + spots[si][1] + ')');
                    var q = blendLabel.getBoundingClientRect(), z = ab.getBoundingClientRect();
                    var hit = q.width > 0 && !(q.right < z.left - 3 || q.left > z.right + 3 || q.bottom < z.top - 3 || q.top > z.bottom + 3);
                    if (!hit) { placedAt = si; }
                }
                ab.style.opacity = placedAt < 0 ? '0' : '1';
            }
            mgdaRing.style.display = 'none';
            rightMark.style.display = near ? '' : 'none';
            found = true; /* the MGDA pick is marked at every slider position */
            diamond.style.display = (found && !near) ? '' : 'none';
            tickwrap.style.visibility = found ? 'visible' : 'hidden';
            legendStar.style.visibility = found ? 'visible' : 'hidden';
        }

        var ZERO_TITLE = '<var>d</var> is all <var>g<sub>2</sub></var>, so task 1\'s loss rises';
        var REST_DESC = '';
        var STAGES = [
            { dur: 2200, from: 0, to: 0,
              title: ZERO_TITLE,
              desc: '' },
            { dur: 2600, from: 0, to: WSTAR,
              title: '<var>d</var> gets shorter',
              desc: '' },
            { dur: 2600, from: WSTAR, to: WSTAR,
              title: '<var>d*</var> has equal dot products',
              desc: '' },
            { dur: 2600, from: WSTAR, to: 1,
              title: '<var>d</var> gets longer',
              desc: '' }
        ];
        var HOLD_IDX = 2;
        /* Slider and Pause narrate where d is, not which way it moves: a drag
           can go either way, so "gets shorter" could be false (recheck-2 M1). */
        var LEFT_TITLE = '<var>d</var> leans toward <var>g<sub>2</sub></var>';
        var RIGHT_TITLE = '<var>d</var> leans toward <var>g<sub>1</sub></var>';
        var END_TITLE = '<var>d</var> is all <var>g<sub>1</sub></var>, so task 2\'s loss rises';
        var REST_TITLE = STAGES[HOLD_IDX].title;
        var END_DESC = '';
        var totalDur = STAGES.reduce(function (a, s) { return a + s.dur; }, 0);

        /* Manual drags narrate too: pick the text from the w position so it
           never goes stale (it used to say "Start here (w = 0)" with the
           arrow sitting at full g1). */
        function narrateFor(w) {
            if (w <= 0) { stageTitle.innerHTML = ZERO_TITLE; stageDesc.innerHTML = REST_DESC; }
            else if (w >= 1) { stageTitle.innerHTML = END_TITLE; stageDesc.innerHTML = END_DESC; }
            else if (Math.abs(w - WSTAR) < 1e-9) { stageTitle.innerHTML = STAGES[2].title; stageDesc.innerHTML = STAGES[2].desc; }
            else if (w < WSTAR) { stageTitle.innerHTML = LEFT_TITLE; stageDesc.innerHTML = STAGES[1].desc; }
            else { stageTitle.innerHTML = RIGHT_TITLE; stageDesc.innerHTML = STAGES[3].desc; }
        }

        var rafId = null, playStart = 0, playing = false;
        /* pausedEl holds the elapsed time of a paused run (null when there is
           nothing to resume); lastEl is the elapsed time of the last frame. */
        var pausedEl = null, lastEl = 0;

        function stopPlay() {
            if (rafId) { cancelAnimationFrame(rafId); }
            rafId = null;
            playing = false;
            playBtn.textContent = 'Play';
            playBtn.classList.remove('playing');
        }

        /* Pause holds the frame on the slider's own 0.01 grid, so the slider,
           the readouts and the stage text all describe the same blend. */
        function pausePlay() {
            stopPlay();
            pausedEl = lastEl;
            var w = Math.round(curW * 100) / 100;
            if (Math.abs(w - WSTAR) < 0.005) { w = WSTAR; }
            narrateFor(w);
            render(w);
        }

        function tick(ts) {
            if (!playStart) { playStart = ts - (pausedEl || 0); pausedEl = null; }
            var el = ts - playStart;
            lastEl = el;
            var acc = 0, si = STAGES.length - 1;
            for (var i = 0; i < STAGES.length; i++) {
                if (el < acc + STAGES[i].dur) { si = i; break; }
                acc += STAGES[i].dur;
            }
            var st = STAGES[si];
            var p = Math.min(1, Math.max(0, (el - acc) / st.dur));
            var w = st.from + (st.to - st.from) * p;
            /* Every frame sits on the 0.01 grid the header prints, so the
               length and both scores are computed from the shown w1. Near the
               min-norm point the frame snaps to it, as Pause does. */
            if (st.from !== st.to) {
                w = Math.round(w * 100) / 100;
                /* Moving stages never land on the min-norm point itself, so the
                   gold "shortest blend" tag appears with its own stage text. */
                if (Math.abs(w - WSTAR) < 0.005) { w = WSTAR + (si === 1 ? -0.01 : 0.01); w = Math.round(w * 100) / 100; }
            }
            stageTitle.innerHTML = st.title;
            stageDesc.innerHTML = st.desc;
            render(w, st.from !== st.to);
            if (el < totalDur) {
                rafId = requestAnimationFrame(tick);
            } else {
                stopPlay();
                stageTitle.innerHTML = END_TITLE;
                stageDesc.innerHTML = END_DESC;
                render(1);
            }
        }

        playBtn.addEventListener('click', function () {
            if (playing) { pausePlay(); return; }
            /* Reduced motion: no sweep, jump to the end state at once. */
            if (RM && RM.matches) {
                pausedEl = null;
                stageTitle.innerHTML = END_TITLE;
                stageDesc.innerHTML = END_DESC;
                render(1);
                return;
            }
            playing = true;
            playStart = 0;
            if (pausedEl === null) {
                /* A fresh run starts at stage 1 with its first frame drawn at
                   once; the min-norm marker is found again by the sweep. */
                found = false;
                lastEl = 0;
                stageTitle.innerHTML = STAGES[0].title;
                stageDesc.innerHTML = STAGES[0].desc;
                render(0);
            }
            playBtn.textContent = 'Pause';
            playBtn.classList.add('playing');
            rafId = requestAnimationFrame(tick);
        });

        slider.addEventListener('input', function () {
            if (playing) { stopPlay(); }
            pausedEl = null;
            var w = parseFloat(slider.value);
            /* The slider moves in 0.01 steps; at 0.35 it sits on the
               min-norm point, so read out the exact point (scores equal). */
            if (Math.abs(w - WSTAR) < 0.005) { w = WSTAR; }
            narrateFor(w);
            render(w);
        });

        resetBtn.addEventListener('click', function () {
            stopPlay();
            pausedEl = null;
            found = false;
            stageTitle.innerHTML = REST_TITLE;
            stageDesc.innerHTML = REST_DESC;
            render(WSTAR);
        });

        /* Reserve the tallest stage text so the demo never grows while it
           plays or while the slider moves. Re-measured on resize. */
        function reserveStageHeight() {
            var t0 = stageTitle.innerHTML, d0 = stageDesc.innerHTML;
            var titleP = stageTitle.parentNode;
            titleP.style.minHeight = ''; stageDesc.style.minHeight = '';
            var titles = [ZERO_TITLE, END_TITLE], descs = [REST_DESC, END_DESC];
            STAGES.forEach(function (st) { titles.push(st.title); descs.push(st.desc); });
            var th = 0, dh = 0;
            titles.forEach(function (t) { stageTitle.innerHTML = t; th = Math.max(th, titleP.getBoundingClientRect().height); });
            descs.forEach(function (d) { stageDesc.innerHTML = d; dh = Math.max(dh, stageDesc.getBoundingClientRect().height); });
            titleP.style.minHeight = Math.ceil(th) + 'px';
            stageDesc.style.minHeight = Math.ceil(dh) + 'px';
            stageTitle.innerHTML = t0; stageDesc.innerHTML = d0;
        }
        reserveStageHeight();
        window.addEventListener('resize', reserveStageHeight);
        if (document.fonts && document.fonts.ready) { document.fonts.ready.then(reserveStageHeight); }

        stageTitle.innerHTML = REST_TITLE;
        render(WSTAR);
        var wtDemo = document.getElementById('paretoDemo');
        if (wtDemo && slider) wtDemo.wtStep = function (ordinal) {
            stopPlay();
            var lo = +slider.min || 0, hi = +slider.max || lo, stepN = +slider.step || 0.01;
            slider.value = String(Math.min(hi, lo + Math.max(0, ordinal | 0) * stepN));
            var w = parseFloat(slider.value);
            if (Math.abs(w - WSTAR) < 0.005) w = WSTAR;
            narrateFor(w);
            render(w);
        };
    })();
    