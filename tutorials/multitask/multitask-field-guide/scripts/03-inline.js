
    /* ---------- BatchingWidget (static step row; round 5 removed Play, which only moved a highlight) ---------- */
    (function () {
        var COLORS = ['#c6a1ce', '#aaf7b3', '#e9b949', '#7ec8f0'];
        var NSTEPS = 8, SLOTS = 16;
        var bwMode = 'joint', bwN = 2;
        function taskOf(s, j) { return bwMode === 'joint' ? (j % bwN) : (s % bwN); }
        function render() {
            var html = '', s, j;
            for (s = 0; s < NSTEPS; s++) {
                html += '<div class="bw-card">';
                html += '<div class="bw-t">step ' + (s + 1) + '</div><div class="bw-grid">';
                for (j = 0; j < SLOTS; j++) {
                    html += '<span class="bw-cell" style="background:' + COLORS[taskOf(s, j)] + '"></span>';
                }
                html += '</div><div class="bw-voices">' + (bwMode === 'joint' ? bwN + ' gradients' : '1 gradient') + '</div></div>';
            }
            document.getElementById('bwSteps').innerHTML = html;
            var lg = '';
            for (var i = 0; i < bwN; i++) {
                lg += '<span><span class="sw" style="background:' + COLORS[i] + '"></span>task ' + (i + 1) + '</span>';
            }
            document.getElementById('bwLegend').innerHTML = lg;
            document.getElementById('bwReadout').textContent = bwMode === 'joint'
                ? 'Both gradients in every step.'
                : 'One gradient per step; rises go unseen.';
            renderLoss();
        }
        /* Illustrative task 2 loss over the 8 steps. Joint batch: every step uses both
           gradients, so a rise (step 4, a conflict as in Section 5.2) is in view of the
           method. Round robin: task 1 steps (1, 3, 5, 7) can raise it, unseen. */
        function renderLoss() {
            var W = 320, H = 132, x0 = 34, dx = 34, i, v = [1.0], col = [];
            for (i = 0; i < NSTEPS; i++) {
                if (bwMode === 'joint') { if (i === 3) { v.push(v[i] + 0.05); col.push(2); } else { v.push(v[i] * 0.92); col.push(0); } }
                else if (i % 2 === 0) { v.push(v[i] + 0.08); col.push(1); }
                else { v.push(v[i] - 0.16); col.push(0); }
            }
            function y(L) { return 26 + (1.1 - L) / 0.6 * 78; }
            var t = '<svg class="fg-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' +
                (bwMode === 'joint' ? 'Task 2 loss with both gradients in every step; its one rise, at step 4, is seen by the method.' : 'Task 2 loss rises on each task 1 step, unseen, and falls on each task 2 step.') + '">';
            t += '<text x="4" y="16" font-size="14" style="fill:#2c3e50;font-weight:700">task 2 loss</text>';
            t += '<line x1="' + x0 + '" y1="112" x2="' + (x0 + NSTEPS * dx) + '" y2="112" style="stroke:#bdc3c7;stroke-width:1"/>';
            for (i = 0; i < NSTEPS; i++) {
                var xa = x0 + i * dx, xb = xa + dx, up = col[i] > 0;
                t += '<line x1="' + xa + '" y1="' + y(v[i]).toFixed(1) + '" x2="' + xb + '" y2="' + y(v[i + 1]).toFixed(1) +
                    '" style="stroke:' + (col[i] === 2 ? '#b9770e' : (up ? '#c0392b' : '#2c3e50')) + ';stroke-width:' + (up ? 4 : 3) + ';stroke-linecap:round"/>';
                t += '<text x="' + (xa + dx / 2) + '" y="128" text-anchor="middle" font-size="14" style="fill:#5d6d7e">' + (i + 1) + '</text>';
            }
            for (i = 0; i <= NSTEPS; i++) {
                t += '<circle cx="' + (x0 + i * dx) + '" cy="' + y(v[i]).toFixed(1) + '" r="3" style="fill:#2c3e50"/>';
            }
            if (bwMode === 'joint') {
                t += '<text x="' + (W - 4) + '" y="16" text-anchor="end" font-size="14" style="fill:#2c3e50;font-weight:600">task 2 in every step</text>';
                var rx = x0 + 3.5 * dx, ry = (y(v[3]) + y(v[4])) / 2;
                t += '<circle cx="' + rx + '" cy="' + ry.toFixed(1) + '" r="11" style="fill:none;stroke:#b9770e;stroke-width:2.5"/>';
                t += '<text x="' + rx + '" y="' + (ry - 16).toFixed(1) + '" text-anchor="middle" font-size="14" style="fill:#7d6608;font-weight:700">rise seen</text>';
            } else {
                t += '<text x="' + (W - 4) + '" y="16" text-anchor="end" font-size="14" style="fill:#c0392b;font-weight:700">rises on task 1 steps, unseen</text>';
            }
            t += '</svg>';
            document.querySelector('#batchingWidget .bw-loss').innerHTML = t;
        }
        /* No Reset: the layout is the reader's own choice (a selector), and the step row has no
           other state to return to rest. Two tasks are enough to show the point. */
        var modes = document.querySelectorAll('.bw-mode');
        for (var m = 0; m < modes.length; m++) {
            modes[m].addEventListener('click', function () {
                bwMode = this.getAttribute('data-mode');
                for (var i = 0; i < modes.length; i++) {
                    modes[i].classList.toggle('active', modes[i] === this);
                }
                render();
            });
        }
        render();
        var wtDemo = document.getElementById('batchingWidget');
        if (wtDemo) wtDemo.wtStep = function (ordinal) {
            bwMode = (ordinal | 0) === 0 ? 'joint' : 'robin';
            var modes = document.querySelectorAll('.bw-mode');
            for (var i = 0; i < modes.length; i++) {
                modes[i].classList.toggle('active', modes[i].getAttribute('data-mode') === bwMode);
            }
            render();
        };
    })();
    