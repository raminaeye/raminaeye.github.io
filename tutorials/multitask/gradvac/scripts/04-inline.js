
    (function () {
        /* Walk through one GradVac step: a fixed illustrative pair, no sliders,
           no autoplay. Self-contained; wv* ids only. */
        var g1 = { x: 2.2, y: 0.6 };
        var G2LEN = 1.8;
        var BASE = Math.atan2(g1.y, g1.x);
        var COS0 = 0.30, TARGET0 = 0.45, BETA = 0.01;
        var ANG = Math.acos(COS0);
        var g2 = { x: G2LEN * Math.cos(BASE + ANG), y: G2LEN * Math.sin(BASE + ANG) };
        var TARGET1 = (1 - BETA) * TARGET0 + BETA * COS0;
        function dot(a, b) { return a.x * b.x + a.y * b.y; }
        function norm(a) { return Math.hypot(a.x, a.y); }
        /* Dose solve, copied from the gvDemo tool below: the nudge amount that
           lands the pair exactly on the target. */
        function solveA(cos, target) {
            if (cos >= target) return 0;
            var sqT = Math.sqrt(Math.max(0, 1 - target * target));
            if (sqT < 1e-9) return 0;
            var sqC = Math.sqrt(Math.max(0, 1 - cos * cos));
            return norm(g1) * (target * sqC - cos * sqT) / (G2LEN * sqT);
        }
        /* GradVac checks and nudges against the target as it stood before this
           batch (TARGET0), then folds the batch's cosine into it (TARGET1). */
        var ADOSE = solveA(COS0, TARGET0);
        var g1p = { x: g1.x + ADOSE * g2.x, y: g1.y + ADOSE * g2.y };
        var g2End = { x: g1p.x + g2.x, y: g1p.y + g2.y };

        var OX = 118, OY = 262, SC = 65;
        function X(p) { return OX + p.x * SC; }
        function Y(p) { return OY - p.y * SC; }
        function deg(r) { return r * 180 / Math.PI; }
        function rad(d) { return d * Math.PI / 180; }
        function arcD(th1, th2, r) {
            var x1 = OX + r * Math.cos(rad(th1)), y1 = OY - r * Math.sin(rad(th1));
            var x2 = OX + r * Math.cos(rad(th2)), y2 = OY - r * Math.sin(rad(th2));
            var large = (th2 - th1) > 180 ? 1 : 0;
            return 'M ' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' A ' + r + ' ' + r +
                ' 0 ' + large + ' 0 ' + x2.toFixed(1) + ' ' + y2.toFixed(1);
        }
        function $(id) { return document.getElementById(id); }
        function setLine(line, p1, p2) {
            line.setAttribute('x1', X(p1).toFixed(1));
            line.setAttribute('y1', Y(p1).toFixed(1));
            line.setAttribute('x2', X(p2).toFixed(1));
            line.setAttribute('y2', Y(p2).toFixed(1));
        }
        function place(lbl, px, py) {
            lbl.setAttribute('x', px.toFixed(1));
            lbl.setAttribute('y', py.toFixed(1));
        }
        function tipLabel(lbl, p, angDeg, dist, text) {
            var r = rad(angDeg);
            place(lbl, X(p) + dist * Math.cos(r), Y(p) - dist * Math.sin(r));
            lbl.innerHTML = text;
        }
        /* Label beside an arrow's midpoint, pushed perpendicular away from the origin. */
        function sideLabel(lbl, p1, p2, off, text) {
            var ax = X(p1), ay = Y(p1), bx = X(p2), by = Y(p2);
            var dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy) || 1;
            var nx = -dy / len, ny = dx / len;
            var px = (ax + bx) / 2, py = (ay + by) / 2;
            if ((px - OX) * nx + (py - OY) * ny < 0) { nx = -nx; ny = -ny; }
            place(lbl, px + nx * off, py + ny * off);
            lbl.innerHTML = text;
        }

        var el = {
            zoneA: $('wvZoneA'), zoneB: $('wvZoneB'), zoneC: $('wvZoneC'),
            focalA: $('wvFocalA'), focalC: $('wvFocalC'), newRing: $('wvNewRing'),
            newDot: $('wvNewDot'), newTargetLabel: $('wvNewTargetLabel'), afterTag: $('wvAfterTag'),
            gapBand: $('wvGapBand'), tgtLine: $('wvTgtLine'), tgtText: $('wvTgtText'),
            batchLine: $('wvBatchLine'), batchText: $('wvBatchText'), sagText: $('wvSagText'),
            g1: $('wvG1'), g2: $('wvG2'), g1Label: $('wvG1Label'), g2Label: $('wvG2Label'),
            arc: $('wvArc'), arcLabel: $('wvArcLabel'),
            nudgeG: $('wvNudgeG'), dose: $('wvDose'), doseLabel: $('wvDoseLabel'),
            g1p: $('wvG1p'), g1pLabel: $('wvG1pLabel'),
            redArc: $('wvRedArc'), redArcLabel: $('wvRedArcLabel'),
            sumG: $('wvSumG'), g1pS: $('wvG1pS'), g2Shift: $('wvG2Shift'), dLine: $('wvD'),
            dsLabel: $('wvDSLabel'), g2sLabel: $('wvG2SLabel'), dLabel: $('wvDLabel'),
            title: $('wvTitle'), outcome: $('wvOutcome'), readout: $('wvReadout'),
            prev: $('wvPrev'), next: $('wvNext')
        };
        var dots = document.querySelectorAll('#wvDemo [data-wv-step]');

        var O = { x: 0, y: 0 };
        var th1 = deg(BASE), th2 = deg(BASE + ANG);
        var thP = deg(Math.atan2(g1p.y, g1p.x));
        var thD = deg(Math.atan2(g2End.y, g2End.x));

        function init() {
            setLine(el.g1, O, g1);
            setLine(el.g2, O, g2);
            /* Label placement: the arrow tips all land in the same corner,
               so the labels are spread inside the dashed stage instead of
               stacked at the tips, each one clear of the stage border and
               clear of every arrowhead: the gray cosine and g1 along the
               bottom, the red cosine in the open upper left, the dose
               and g1 prime labels above their own heads, and the sum labels spread down
               the right edge, the shifted g2 label on the outer side of its
               dashed segment, away from d. */
            place(el.g1Label, 276, 276);
            el.g1Label.innerHTML = '<tspan class="mvar">g</tspan><tspan baseline-shift="sub" font-size="14">1</tspan>';
            place(el.g2Label, 156, 152);
            el.g2Label.innerHTML = '<tspan class="mvar">g</tspan><tspan baseline-shift="sub" font-size="14">2</tspan>';
            el.arc.setAttribute('d', arcD(th1, th2, 52));
            place(el.arcLabel, 186, 279);
            el.arcLabel.textContent = 'cos';
            /* Round 15b: the dose is drawn at its true length as a copy of
               the step from g1's tip to g1 prime's tip, moved 14 px to the
               side away from the origin, so its head sits beside g1 prime's
               head instead of against it (round 14 stopped it 8 px short,
               which left the heads about 2 px apart). Its tag sits just
               above its own head, and g1 prime's tag above g1 prime's head. */
            var dAx = X(g1), dAy = Y(g1), dBx = X(g1p), dBy = Y(g1p);
            var dLen = Math.hypot(dBx - dAx, dBy - dAy) || 1;
            var dUx = (dBx - dAx) / dLen, dUy = (dBy - dAy) / dLen, dNx = -dUy, dNy = dUx;
            if (((dAx + dBx) / 2 - OX) * dNx + ((dAy + dBy) / 2 - OY) * dNy < 0) { dNx = -dNx; dNy = -dNy; }
            var DOSE_SIDE = 14;
            el.dose.setAttribute('x1', (dAx + dNx * DOSE_SIDE).toFixed(1));
            el.dose.setAttribute('y1', (dAy + dNy * DOSE_SIDE).toFixed(1));
            el.dose.setAttribute('x2', (dBx + dNx * DOSE_SIDE - dUx * 2).toFixed(1));
            el.dose.setAttribute('y2', (dBy + dNy * DOSE_SIDE - dUy * 2).toFixed(1));
            place(el.doseLabel, dBx + dNx * DOSE_SIDE + 14, dBy - 12);
            el.doseLabel.innerHTML = '<tspan class="mvar">a</tspan>\u00D7<tspan class="mvar">g</tspan><tspan baseline-shift="sub" font-size="14">2</tspan>';
            setLine(el.g1p, O, g1p);
            place(el.g1pLabel, dBx - 22, dBy - 14);
            el.g1pLabel.innerHTML = '<tspan class="mvar">g</tspan><tspan baseline-shift="sub" font-size="14">1</tspan>\u2032';
            el.redArc.setAttribute('d', arcD(thP, th2, 52));
            place(el.redArcLabel, 176, 203);
            el.redArcLabel.textContent = 'target';
            setLine(el.g1pS, O, g1p);
            /* Round 17: the dashed g2 copy is drawn at g2's full length, as
               a copy of the step from g1 prime's tip to d's tip moved 18 units
               to the side away from the origin, so the sum closes at its true
               length and its head sits beside d's head (head gap about 11
               units) instead of under it. The caption says it is drawn beside. */
            var sAx = X(g1p), sAy = Y(g1p), sBx = X(g2End), sBy = Y(g2End);
            var sLen = Math.hypot(sBx - sAx, sBy - sAy) || 1;
            var sNx = -(sBy - sAy) / sLen, sNy = (sBx - sAx) / sLen;
            if (((sAx + sBx) / 2 - OX) * sNx + ((sAy + sBy) / 2 - OY) * sNy < 0) { sNx = -sNx; sNy = -sNy; }
            var SUM_SIDE = 18;
            el.g2Shift.setAttribute('x1', (sAx + sNx * SUM_SIDE).toFixed(1));
            el.g2Shift.setAttribute('y1', (sAy + sNy * SUM_SIDE).toFixed(1));
            el.g2Shift.setAttribute('x2', (sBx + sNx * SUM_SIDE).toFixed(1));
            el.g2Shift.setAttribute('y2', (sBy + sNy * SUM_SIDE).toFixed(1));
            setLine(el.dLine, O, g2End);
            /* g1 prime's tag sits above-left of its own tip, as at the nudge
               step, away from g1's head. */
            place(el.dsLabel, sAx - 22, sAy - 14);
            el.dsLabel.innerHTML = '<tspan class="mvar">g</tspan><tspan baseline-shift="sub" font-size="14">1</tspan>\u2032';
            place(el.g2sLabel, 306, 152);
            el.g2sLabel.innerHTML = '<tspan class="mvar">g</tspan><tspan baseline-shift="sub" font-size="14">2</tspan>';
            place(el.dLabel, 238, 96);
            el.dLabel.innerHTML = '<tspan class="mvar">d</tspan>';
        }

        var steps = [
            { title: 'Measure the pair (step 1 of 5)',
              outcome: 'This batch\'s cosine says how aligned the pair is right now.',
              readout: '' },
            { title: 'Check against the target (step 2 of 5)',
              outcome: 'This batch\'s cosine sits below the pair\'s target, so GradVac edits it.',
              readout: '' },
            { title: 'Nudge <var>g<sub>1</sub></var> toward <var>g<sub>2</sub></var> (step 3 of 5)',
              outcome: 'GradVac adds <var>a</var> times <var>g<sub>2</sub></var> to <var>g<sub>1</sub></var>, with the amount solved so the pair\'s cosine lands exactly on the target.',
              readout: '<var>a</var>, the nudge amount' },
            { title: 'Update the target (step 4 of 5)',
              outcome: 'After the edit, the target takes one small step toward this batch\'s cosine, so one noisy batch barely moves it.',
              readout: '' },
            { title: 'Step with the edited sum (step 5 of 5)',
              outcome: 'The edited <var>g<sub>1</sub>\u2032</var> and the unedited <var>g<sub>2</sub></var> add head-to-tail into the combined gradient <var>d</var>, and training steps against <var>d</var>.',
              readout: '' }
        ];

        var cur = 1;
        /* Walkthrough standard: the base diagram stays drawn on every step;
           parts a step has finished with stay drawn, dimmed to 0.13. The
           before-state arrows and labels (g1, g2, the gray arc and their
           tags) stay readable at the standard dim of 0.35 when a later
           step draws over them. */
        function show(elm, on) { elm.style.display = ''; elm.style.opacity = on ? '' : '0.13'; }
        /* Walkthrough standard: equation-card sync map (indexed by step 1..5). */
        var EQMAP = [
            { lines: [0], terms: ['cos'] },
            { lines: [0], terms: ['cos', 'phi'] },
            { lines: [1, 2], terms: ['dose'] },
            { lines: [3], terms: ['phi'] },
            { lines: [4], terms: ['g1p', 'gj'] }
        ];
                function syncEq(cardId, lines, terms){
              var card = document.getElementById(cardId);
              if(!card) return;
              lines = lines || []; terms = terms || [];
              var stepped = true;
              card.classList.toggle('eq-stepped', stepped);
              var ls = card.querySelectorAll('.eq-line');
              for(var i = 0; i < ls.length; i++)
                ls[i].classList.toggle('eq-active', !stepped || lines.indexOf(i) >= 0);
              var ws = card.querySelectorAll('.eq-why');
              for(var i = 0; i < ws.length; i++){
                var ln = parseInt(ws[i].getAttribute('data-eqline'), 10);
                ws[i].classList.toggle('eq-active', stepped && lines.indexOf(ln) >= 0);
              }
              /* Height split: only the active stage's equation dropdowns stand in
                 the card, heads included. A dropdown the reader or the marker
                 opens stays visible through its eq-open class in page.css. */
              card.querySelectorAll('.eq-drop').forEach(function (el2) {
                var on = false;
                el2.querySelectorAll('[data-eqline]').forEach(function (el3) {
                  if (lines.indexOf(parseInt(el3.getAttribute('data-eqline'), 10)) !== -1) on = true;
                });
                el2.classList.toggle('eq-step-on', on);
              });
              var items = card.querySelectorAll('.eq-item');
              for(var i = 0; i < items.length; i++){
                var show = !stepped;
                if(stepped){
                  var dt = items[i].getAttribute('data-terms');
                  var dl = items[i].getAttribute('data-lines');
                  if(dt){
                    var itemTerms = dt.split(',');
                    show = terms.some(function(t){ return itemTerms.indexOf(t) >= 0; });
                  } else if(dl){
                    var itemLines = dl.split(',').map(function(x){ return parseInt(x, 10); });
                    show = lines.some(function(l){ return itemLines.indexOf(l) >= 0; });
                  } else { show = true; }
                }
                items[i].classList.toggle('eq-active', show);
              }
              /* KaTeX puts data-k on the inner span; .eqt is its wrapper. */
              var ts = card.querySelectorAll('.eq-line [data-k]');
              for(var j = 0; j < ts.length; j++){
                var dk = ts[j].getAttribute('data-k') || '';
                var wrap = ts[j].closest('.eqt') || ts[j];
                wrap.classList.toggle('eqt-active',
                  terms.some(function(t){ return dk === t || dk.indexOf('-' + t + '-') >= 0; }));
              }
            }
        function render(n) {
            cur = n;
            var s = steps[n - 1];
            el.title.innerHTML = s.title;
            el.outcome.innerHTML = s.outcome;
            el.readout.innerHTML = s.readout;
            /* The readout box shows only a number the narration does not
               already state (the nudge amount a at step 3); otherwise it is hidden. */
            el.readout.style.display = s.readout ? '' : 'none';
            el.zoneA.style.opacity = (n === 2 || n === 4) ? '0.45' : '1';
            el.zoneB.style.opacity = n === 4 ? '1' : '0.45';
            el.zoneC.style.opacity = n === 2 ? '1' : '0.45';
            show(el.focalA, n === 1 || n === 3 || n === 5);
            show(el.focalC, n === 2);
            /* A result is not drawn before the step that computes it (R7-9):
               before its first step a layer is hidden; after its last step it
               stays drawn, dimmed. The comparison panel's contents appear at
               step 2, the nudge at step 3, the updated target at step 4 and
               the edited sum at step 5. */
            function byStep(elm, first, last) {
                elm.style.display = '';
                elm.style.opacity = n < first ? '0' : (n > last ? '0.13' : '');
            }
            byStep(el.newRing, 4, 4);
            byStep(el.newDot, 4, 5);
            byStep(el.newTargetLabel, 4, 5);
            byStep(el.afterTag, 4, 5);
            byStep(el.gapBand, 2, 5);
            byStep(el.tgtLine, 2, 5);
            byStep(el.tgtText, 2, 5);
            byStep(el.batchLine, 2, 5);
            byStep(el.batchText, 2, 5);
            byStep(el.sagText, 2, 5);
            /* The nudge is computed at step 3; on steps 4 and 5 it stays drawn
               at the same dim as g1 and g2 (round 27), not faded out. */
            el.nudgeG.style.display = '';
            el.nudgeG.style.opacity = n < 3 ? '0' : (n === 5 ? '0.35' : '');
            byStep(el.sumG, 5, 5);
            /* Step 1 keeps the later numeric values out of the frame:
               the nudged cosine text, the updated target label, and
               the comparison panel's target text stay hidden until
               their steps; the dimmed construction around them stays.
               show() above resets the two panel labels every render,
               so only the arc label needs its opacity set here. */
            el.redArcLabel.style.opacity = n === 1 ? '0' : '';
            if (n < 4) el.newTargetLabel.style.opacity = '0';
            if (n === 1) el.tgtText.style.opacity = '0';
            /* Labels of not-yet-reached layers are hidden (round 2, P32). The
               nudge labels stay with their dimmed layer at step 4; at step 5
               they are hidden so no faded label sits on the sum's arrows. */
            [el.doseLabel, el.g1pLabel, el.redArcLabel].forEach(function (l) { l.style.opacity = (n === 3 || n === 4) ? '' : '0'; });
            [el.dsLabel, el.g2sLabel, el.dLabel].forEach(function (l) { l.style.opacity = n === 5 ? '' : '0'; });
            /* Step 5: the base gradients and the arc stay in the diagram,
               dimmed behind the edited sum, never display:none. Step 3
               likewise dims the superseded cos label instead of hiding it. */
            var atSum = n === 5;
            show(el.g1, true); show(el.g2, true);
            show(el.arc, true); show(el.arcLabel, atSum || n !== 3);
            show(el.g1Label, atSum || n !== 3);
            show(el.g2Label, true);
            var baseOp = atSum ? '0.35' : '1';
            el.g1.style.opacity = n === 3 ? '0.35' : baseOp;
            el.g2.style.opacity = baseOp;
            el.arc.style.opacity = baseOp;
            el.arcLabel.style.opacity = n === 3 ? '0.35' : baseOp;
            el.g1Label.style.opacity = n === 3 ? '0.35' : baseOp;
            el.g2Label.style.opacity = baseOp;
            el.prev.disabled = (n === 1);
            el.next.disabled = (n === 5);
            for (var i = 0; i < dots.length; i++) {
                dots[i].classList.toggle('active', (i + 1) === n);
            }
            syncEq('wvDemoEq', EQMAP[n - 1].lines, EQMAP[n - 1].terms);
            /* Step 1 reads the measured cosine only; step 2 reads the comparison. */
            document.querySelector('#wvDemoEq .wv-why1').style.display = n === 1 ? '' : 'none';
            document.querySelector('#wvDemoEq .wv-why2').style.display = n === 1 ? 'none' : '';
        }
        for (var i = 0; i < dots.length; i++) {
            (function (k) {
                dots[k].addEventListener('click', function () { render(k + 1); });
            })(i);
        }
        el.prev.addEventListener('click', function () { if (cur > 1) render(cur - 1); });
        el.next.addEventListener('click', function () { if (cur < 5) render(cur + 1); });
        init();
        render(1);
        document.addEventListener('DOMContentLoaded', function () { render(cur); });
        var wtDemo = document.getElementById('wvDemo');
        if (wtDemo) wtDemo.wtStep = function (ordinal) {
            render(Math.max(1, Math.min(5, (ordinal | 0) + 1)));
        };
        /* KaTeX builds the .eqt spans after this script runs; re-sync then. */
        document.addEventListener('sitemath:ready', function () {
            syncEq('wvDemoEq', EQMAP[cur - 1].lines, EQMAP[cur - 1].terms);
        });
    })();
    