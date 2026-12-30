
    (function () {
        /* GradVac nudge tool: pure math, no libraries. */
        var g1 = { x: 2.2, y: 0.6 };
        var BASE = Math.atan2(g1.y, g1.x) * 180 / Math.PI;
        var G2LEN = 1.8;
        var OX = 150, OY = 280, SC = 62;
        var STAGE_MS = 2600;
        var DEFAULTS = { angle: 115, target: 0.2 };
        var st = { angle: DEFAULTS.angle, target: DEFAULTS.target, touched: false };

        /* Fit the drawing scale so the nudged arrow never leaves the
           frame, even at extreme targets (~0.9). Margins leave room for the
           arrowheads and the tip labels. At default settings this is a no-op. */
        function fitScale(c) {
            var pts = [g1, c.g2, c.g1p], s = 62, i, p;
            for (i = 0; i < pts.length; i++) {
                p = pts[i];
                if (p.x > 0.01) s = Math.min(s, 190 / p.x);
                else if (p.x < -0.01) s = Math.min(s, 110 / -p.x);
                if (p.y > 0.01) s = Math.min(s, 205 / p.y);
                else if (p.y < -0.01) s = Math.min(s, 100 / -p.y);
            }
            SC = Math.max(18, s);
        }

        function $(id) { return document.getElementById(id); }
        function dot(a, b) { return a.x * b.x + a.y * b.y; }
        function norm(a) { return Math.hypot(a.x, a.y); }
        function g2At(angle) {
            var r = (BASE + angle) * Math.PI / 180;
            return { x: G2LEN * Math.cos(r), y: G2LEN * Math.sin(r) };
        }
        function cosOf(angle) {
            var g2 = g2At(angle);
            var c = dot(g1, g2) / (norm(g1) * norm(g2));
            return Math.max(-1, Math.min(1, c));
        }
        function solveA(cos, target) {
            if (cos >= target) return 0;
            var sqT = Math.sqrt(Math.max(0, 1 - target * target));
            if (sqT < 1e-9) return 0;
            var sqC = Math.sqrt(Math.max(0, 1 - cos * cos));
            return norm(g1) * (target * sqC - cos * sqT) / (G2LEN * sqT);
        }
        function X(p) { return OX + p.x * SC; }
        function Y(p) { return OY - p.y * SC; }
        function f2(x) { var s = x.toFixed(2); return s === '-0.00' ? '0.00' : s; }
        /* The nudge amount a at the walkthrough's precision: two decimals,
           three only when two would round a real nudge to zero. */
        function fa(x) { return x.toFixed(x > 0 && x < 0.005 ? 3 : 2); }
        /* One precision for every cosine and target on show: three decimals when
           the cosine and its target would round to the same two-decimal value. */
        function fp(x, c) {
            var s = x.toFixed(f2(c.cos) === f2(st.target) ? 3 : 2);
            return (/^-0\.0+$/.test(s) ? s.slice(1) : s).replace('-', '\u2212');
        }
        function arcD(th1, th2, r) {
            var a1 = th1 * Math.PI / 180, a2 = th2 * Math.PI / 180;
            var x1 = OX + r * Math.cos(a1), y1 = OY - r * Math.sin(a1);
            var x2 = OX + r * Math.cos(a2), y2 = OY - r * Math.sin(a2);
            var large = (th2 - th1) > 180 ? 1 : 0;
            return 'M ' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' A ' + r + ' ' + r + ' 0 ' + large + ' 0 ' + x2.toFixed(1) + ' ' + y2.toFixed(1);
        }
        function compute() {
            var g2 = g2At(st.angle);
            var cos = cosOf(st.angle);
            var a = solveA(cos, st.target);
            var g1p = { x: g1.x + a * g2.x, y: g1.y + a * g2.y };
            var newCos = a > 0 ? dot(g1p, g2) / (norm(g1p) * norm(g2)) : cos;
            newCos = Math.max(-1, Math.min(1, newCos));
            return { g2: g2, cos: cos, a: a, g1p: g1p, newCos: newCos, acts: a > 0 };
        }

        var el = {
            g1: $('gvG1'), g2: $('gvG2'), arc: $('gvArc'), arcLabel: $('gvArcLabel'),
            g1Label: $('gvG1Label'), g2Label: $('gvG2Label'), targetLabel: $('gvTargetLabel'),
            ghost: $('gvGhost'), ghostNudge: $('gvGhostNudge'), ghostG1p: $('gvGhostG1p'), ghostLabel: $('gvGhostLabel'),
            playG: $('gvPlayG'), nudge: $('gvNudge'), g1p: $('gvG1p'), newArc: $('gvNewArc'),
            newArcLabel: $('gvNewArcLabel'), nudgeLabel: $('gvNudgeLabel'), g1pLabel: $('gvG1pLabel'),
            focusG: $('gvFocusG'), focusRect: $('gvFocusRect'), focusCirc: $('gvFocusCirc'),
            status: $('gvStatus'), readout: $('gvReadout'), stage: $('gvStage'),
            legDose: $('gvLegDose'), legG1p: $('gvLegG1p'), legGhost: $('gvLegGhost'),
            target: $('gvTarget'),
            play: $('gvPlay'), reset: $('gvReset')
        };

        function setLine(line, p1, p2) {
            line.setAttribute('x1', X(p1).toFixed(1)); line.setAttribute('y1', Y(p1).toFixed(1));
            line.setAttribute('x2', X(p2).toFixed(1)); line.setAttribute('y2', Y(p2).toFixed(1));
        }
        function drawBase(c) {
            setLine(el.g1, { x: 0, y: 0 }, g1);
            el.g1.setAttribute('marker-end', 'url(#gvArrowD)');
            setLine(el.g2, { x: 0, y: 0 }, c.g2);
            el.arc.setAttribute('d', arcD(BASE, BASE + st.angle, 58));
            el.arcLabel.textContent = 'cos = ' + fp(c.cos, c);
            /* Labels sit past the arrow tips, never on the arrows themselves. */
            tipLabel(el.g1Label, g1, BASE, 24);
            tipLabel(el.g2Label, c.g2, BASE + st.angle, 24);
            if (c.acts) {
                pushFrom(el.g1Label, X(c.g1p), Y(c.g1p), 30);
                pushFrom(el.g2Label, X(c.g1p), Y(c.g1p), 30);
            }
            pushFrom(el.g1Label, X(c.g2), Y(c.g2), 28);
            pushFrom(el.g2Label, X(g1), Y(g1), 28);
            clampLabel(el.g1Label); clampLabel(el.g2Label);
        }
        /* Place a label past an arrow tip along its direction, centered, clear of the arrowhead. */
        function tipLabel(lbl, p, deg, dist) {
            var r = deg * Math.PI / 180;
            lbl.setAttribute('x', (X(p) + dist * Math.cos(r)).toFixed(1));
            lbl.setAttribute('y', (Y(p) - dist * Math.sin(r)).toFixed(1));
            lbl.setAttribute('text-anchor', 'middle');
        }
        function lblPos(lbl) { return [parseFloat(lbl.getAttribute('x')), parseFloat(lbl.getAttribute('y'))]; }
        /* Push a label away from a point so tags never stack on each other. */
        function pushFrom(lbl, px, py, minD) {
            var q = lblPos(lbl), dx = q[0] - px, dy = q[1] - py, d = Math.sqrt(dx * dx + dy * dy);
            if (d < minD) {
                if (d < 0.01) { dx = minD; dy = 0; d = minD; }
                lbl.setAttribute('x', (px + dx / d * minD).toFixed(1));
                lbl.setAttribute('y', (py + dy / d * minD).toFixed(1));
            }
        }
        /* Keep a label inside the viewBox. Round 23: the viewBox is cropped to
           the drawn content (x 44 to 346, y 8 to 326), so the default state fills
           the frame instead of leaving room the extreme targets never use. */
        function clampLabel(lbl) {
            var b;
            try { b = lbl.getBBox(); } catch (e) { return; }
            var dx = 0, dy = 0;
            if (b.x < 48) dx = 48 - b.x; else if (b.x + b.width > 342) dx = 342 - (b.x + b.width);
            if (b.y < 12) dy = 12 - b.y; else if (b.y + b.height > 322) dy = 322 - (b.y + b.height);
            if (dx || dy) {
                var q = lblPos(lbl);
                lbl.setAttribute('x', (q[0] + dx).toFixed(1));
                lbl.setAttribute('y', (q[1] + dy).toFixed(1));
            }
        }
        /* If a label grazes the fixed "pair target" tag at the top, drop it just
           below that tag instead of letting the two texts touch. */
        function belowTargetTag(lbl) {
            var a, b;
            if (el.targetLabel.style.display === 'none') return;
            try { a = lbl.getBBox(); b = el.targetLabel.getBBox(); } catch (e) { return; }
            if (a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height) {
                var q = lblPos(lbl);
                lbl.setAttribute('y', (b.y + b.height + 13).toFixed(1));
            }
        }
        /* Round 18: move a tag until its box, padded, clears the whole
           triangle of an arrowhead, not only the tip point. */
        function clearOfTri(lbl, T, pad) {
            if (!lbl || lbl.style.display === 'none') return;
            function box() { try { return lbl.getBBox(); } catch (e) { return null; } }
            function hits(b) {
                var x0 = b.x - pad, y0 = b.y - pad, x1 = b.x + b.width + pad, y1 = b.y + b.height + pad, k, s;
                for (k = 0; k < 3; k++) for (s = 0; s <= 12; s++) {
                    var a = T[k], c = T[(k + 1) % 3];
                    var px = a[0] + (c[0] - a[0]) * s / 12, py = a[1] + (c[1] - a[1]) * s / 12;
                    if (px >= x0 && px <= x1 && py >= y0 && py <= y1) return true;
                }
                return false;
            }
            var cx = (T[0][0] + T[1][0] + T[2][0]) / 3, cy = (T[0][1] + T[1][1] + T[2][1]) / 3, n = 0, b = box();
            while (b && hits(b) && n < 60) {
                var bx = b.x + b.width / 2 - cx, by = b.y + b.height / 2 - cy, d = Math.hypot(bx, by) || 1;
                var q = lblPos(lbl);
                lbl.setAttribute('x', (q[0] + bx / d).toFixed(1));
                lbl.setAttribute('y', (q[1] + by / d).toFixed(1));
                n++; b = box();
            }
        }
        /* Round 22: move a tag straight away from a line segment until its
           box clears the whole segment (the dose's shaft and round-capped
           tail, not only its head) by pad units. */
        function clearOfSeg(lbl, ax, ay, bx, by, pad) {
            if (!lbl || lbl.style.display === 'none') return;
            function gap(b) {
                var m = 1e9, k;
                for (k = 0; k <= 60; k++) {
                    var x = ax + (bx - ax) * k / 60, y = ay + (by - ay) * k / 60;
                    var dx = Math.max(b.x - x, 0, x - b.x - b.width), dy = Math.max(b.y - y, 0, y - b.y - b.height);
                    m = Math.min(m, Math.hypot(dx, dy));
                }
                return m;
            }
            var L = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / L, ny = (bx - ax) / L, b, n = 0;
            try { b = lbl.getBBox(); } catch (e) { return; }
            var cx = b.x + b.width / 2, cy = b.y + b.height / 2;
            if ((cx - (ax + bx) / 2) * nx + (cy - (ay + by) / 2) * ny < 0) { nx = -nx; ny = -ny; }
            while (gap(b) < pad && n < 60) {
                var q = lblPos(lbl);
                lbl.setAttribute('x', (q[0] + nx).toFixed(1));
                lbl.setAttribute('y', (q[1] + ny).toFixed(1));
                n++; try { b = lbl.getBBox(); } catch (e) { return; }
            }
        }
        /* True when a data point lands inside the viewBox. */
        function onScreen(p) { var x = X(p), y = Y(p); return x >= 44 && y >= 8 && x <= 346 && y <= 326; }
        /* Round 15b: an arrowhead's triangle for the 16 px markers (tip 3 px
           past the line's end, base 13 px back, 8 px to each side), and the
           gap between two triangles (0 when they touch), so heads are kept
           apart by measuring them, not by fixed lengths. */
        var HEAD_GAP = 8;
        function headTri(x1, y1, x2, y2) {
            var dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
            return [[x2 + ux * 3, y2 + uy * 3], [x2 - ux * 13 - uy * 8, y2 - uy * 13 + ux * 8], [x2 - ux * 13 + uy * 8, y2 - uy * 13 - ux * 8]];
        }
        function triGap(P, Q) {
            function cr(o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); }
            function inside(q, T) {
                var a = cr(T[0], T[1], q), b = cr(T[1], T[2], q), c = cr(T[2], T[0], q);
                return !((a < 0 || b < 0 || c < 0) && (a > 0 || b > 0 || c > 0));
            }
            function segPt(q, a, b) {
                var dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy;
                var t = L ? Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / L)) : 0;
                return Math.hypot(q[0] - a[0] - t * dx, q[1] - a[1] - t * dy);
            }
            var i, j, m = Infinity;
            for (i = 0; i < 3; i++) if (inside(P[i], Q) || inside(Q[i], P)) return 0;
            for (i = 0; i < 3; i++) for (j = 0; j < 3; j++) {
                var a = P[i], b = P[(i + 1) % 3], c = Q[j], d = Q[(j + 1) % 3];
                if (cr(a, b, c) * cr(a, b, d) < 0 && cr(c, d, a) * cr(c, d, b) < 0) return 0;
                m = Math.min(m, segPt(a, c, d), segPt(c, a, b));
            }
            return m;
        }
        function drawGhost(c) {
            var nudgeLen = Math.hypot(X(c.g1p) - X(g1), Y(c.g1p) - Y(g1));
            if (!c.acts) { el.ghost.style.display = 'none'; return; }
            el.ghost.style.display = '';
            setLine(el.ghostNudge, g1, c.g1p);
            setLine(el.ghostG1p, { x: 0, y: 0 }, c.g1p);
            /* The tag is skipped when the nudge is a stub (it would stack on g1's tag)
               or when the tip leaves the frame (nothing sensible to anchor it to). */
            if (nudgeLen >= 36 && onScreen(c.g1p)) {
                el.ghostLabel.style.display = '';
                /* The tag sits beside the dashed nudge arrow's midpoint, offset
                   perpendicular away from the origin: never on the g1p tip,
                   where the red g1' tag lands during Play (Round 12: the two
                   tags used to share the tip anchor and overlapped). */
                (function () {
                    var ax = X(g1), ay = Y(g1), bx = X(c.g1p), by = Y(c.g1p);
                    var dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy) || 1;
                    var nx = -dy / len, ny = dx / len;
                    var px = (ax + bx) / 2, py = (ay + by) / 2;
                    if ((px - OX) * nx + (py - OY) * ny < 0) { nx = -nx; ny = -ny; }
                    el.ghostLabel.setAttribute('x', (px + nx * 26).toFixed(1));
                    el.ghostLabel.setAttribute('y', (py + ny * 26).toFixed(1));
                    el.ghostLabel.setAttribute('text-anchor', 'middle');
                    /* The longer "g1' (preview)" tag steps further out along the
                       normal until its box clears the dashed nudge line. */
                    function hits() {
                        var bb; try { bb = el.ghostLabel.getBBox(); } catch (e) { return false; }
                        for (var k = 0; k <= 24; k++) {
                            var sx = ax + dx * k / 24, sy = ay + dy * k / 24;
                            if (sx > bb.x - 3 && sx < bb.x + bb.width + 3 && sy > bb.y - 3 && sy < bb.y + bb.height + 3) return true;
                        }
                        return false;
                    }
                    for (var off = 30; off <= 90 && hits(); off += 4) {
                        el.ghostLabel.setAttribute('x', (px + nx * off).toFixed(1));
                        el.ghostLabel.setAttribute('y', (py + ny * off).toFixed(1));
                    }
                })();
                var q1 = lblPos(el.g1Label), q2 = lblPos(el.g2Label);
                pushFrom(el.ghostLabel, q1[0], q1[1], 30);
                pushFrom(el.ghostLabel, q2[0], q2[1], 30);
                clampLabel(el.ghostLabel);
                belowTargetTag(el.ghostLabel);
            } else {
                el.ghostLabel.style.display = 'none';
            }
        }
        function focusNone() { el.focusG.style.display = 'none'; }
        /* Round 12: the dashed ring around the origin was never named, so the
           measure and check stages draw no focus mark. */
        function focusArc() { focusNone(); }
        function focusRect(p1, p2) {
            el.focusG.style.display = '';
            el.focusCirc.style.display = 'none'; el.focusRect.style.display = '';
            /* The margin clears the arrowheads (about 30 px long at this stroke). */
            var x1 = Math.max(46, Math.min(X(p1), X(p2)) - 26), x2 = Math.min(344, Math.max(X(p1), X(p2)) + 26);
            var y1 = Math.max(38, Math.min(Y(p1), Y(p2)) - 26), y2 = Math.min(324, Math.max(Y(p1), Y(p2)) + 26);
            el.focusRect.setAttribute('x', x1.toFixed(1)); el.focusRect.setAttribute('y', y1.toFixed(1));
            el.focusRect.setAttribute('width', (x2 - x1).toFixed(1)); el.focusRect.setAttribute('height', (y2 - y1).toFixed(1));
        }
        /* Round 18: grow the focus box so it holds a set of points (the dose
           arrow's ends and head) with a margin. */
        function focusInclude(pts, pad) {
            var r = el.focusRect, x1 = +r.getAttribute('x'), y1 = +r.getAttribute('y');
            var x2 = x1 + +r.getAttribute('width'), y2 = y1 + +r.getAttribute('height');
            pts.forEach(function (q) {
                x1 = Math.min(x1, q[0] - pad); y1 = Math.min(y1, q[1] - pad);
                x2 = Math.max(x2, q[0] + pad); y2 = Math.max(y2, q[1] + pad);
            });
            x1 = Math.max(46, x1); y1 = Math.max($('gvSvg').viewBox.baseVal.y + 2, y1); x2 = Math.min(344, x2); y2 = Math.min(324, y2);
            r.setAttribute('x', x1.toFixed(1)); r.setAttribute('y', y1.toFixed(1));
            r.setAttribute('width', (x2 - x1).toFixed(1)); r.setAttribute('height', (y2 - y1).toFixed(1));
        }
        /* Round 14: grow the focus box so it fully contains each tag that
           touches it, so the dashed edge never runs through a tag. */
        function focusFit(lbls) {
            var r = el.focusRect, x1 = +r.getAttribute('x'), y1 = +r.getAttribute('y');
            var x2 = x1 + +r.getAttribute('width'), y2 = y1 + +r.getAttribute('height');
            var minX = x1 + 18;
            /* Growing the box for one tag can make it touch another, so repeat. */
            for (var pass = 0; pass < 4; pass++) {
                lbls.forEach(function (lbl) {
                    if (lbl.style.display === 'none' || !lbl.textContent) return;
                    var b; try { b = lbl.getBBox(); } catch (e) { return; }
                    var p = 7;
                    if (b.x - p < x2 && b.x + b.width + p > x1 && b.y - p < y2 && b.y + b.height + p > y1) {
                        x1 = Math.min(x1, b.x - p); y1 = Math.min(y1, b.y - p); minX = Math.min(minX, b.x);
                        x2 = Math.max(x2, b.x + b.width + p); y2 = Math.max(y2, b.y + b.height + p);
                    }
                });
            }
            /* Keep the box's edge off the fixed "pair target" tag: start the box
               right of the tag when everything inside allows it, else below it. */
            var tb = { x: 0, y: 0, width: 0, height: 0 };
            if (el.targetLabel.style.display !== 'none') { try { tb = el.targetLabel.getBBox(); } catch (e) { tb = { x: 16, y: 10, width: 120, height: 20 }; } }
            var tR = tb.x + tb.width + 5, tB = tb.y + tb.height + 5;
            x1 = Math.max(46, x1);
            if (y1 < tB && x1 < tR) { if (minX >= tR + 4) x1 = tR; else y1 = tB; }
            y1 = Math.max($('gvSvg').viewBox.baseVal.y + 2, y1); x2 = Math.min(344, x2); y2 = Math.min(324, y2);
            r.setAttribute('x', x1.toFixed(1)); r.setAttribute('y', y1.toFixed(1));
            r.setAttribute('width', (x2 - x1).toFixed(1)); r.setAttribute('height', (y2 - y1).toFixed(1));
        }
        /* stage: during Play, the Play stage on show (0 measure, 1 nudge, 2 check).
           Before the check stage the status states only the measurement; the
           outcome clause joins once the stage that draws it is reached (R7-9). */
        function statusHTML(c, stage) {
            var early = (typeof stage === 'number') && stage < (c.acts ? 2 : 1);
            if (early) {
                if (c.acts) return 'It is below the target' +
                    (c.cos < 0 ? ': the gradients conflict.' : ': the pair is below its target.');
                return 'It is at or above the target' +
                    (c.cos < 0 ? ': the gradients conflict, but no more than the target allows.' : ': the pair is at or above its target.');
            }
            if (c.acts) {
                if (c.cos < 0) return 'It is below the target: the gradients conflict, and GradVac raises the cosine ' +
                    (st.target > 0 ? 'past zero to its own target.' :
                     st.target === 0 ? 'to its target, the same projection PCGrad makes.' :
                     'only up to its target, which is still negative.');
                return 'It is below the target' +
                    ': the pair is below its target, so GradVac acts while the cosine is still positive.';
            }
            if (c.cos < 0) return 'It is at or above the target' +
                ': the cosine is negative but not below the target, so GradVac leaves it alone.';
            return 'It is at or above the target' +
                ': the pair is at or above its usual level, so nothing happens.';
        }
        /* upTo: how many readout lines are revealed during Play (R5-7, R6-7).
           With no upTo (rest, slider, Reset) the readout describes only what is
           drawn then: the measured cosine and the gray dashed preview. Hidden
           lines keep their space so nothing shifts. */
        function readoutHTML(c, upTo) {
            var idle = 'No nudge, so <var>g<sub>1</sub></var> stays as it is.';
            if (typeof upTo !== 'number') {
                return c.acts
                    ? 'The preview shows the nudge that lifts the cosine to its target.'
                    : idle;
            }
            function ln(txt, k) { return '<span style="visibility:' + (k <= upTo ? 'visible' : 'hidden') + '">' + txt + '</span>'; }
            /* The readout starts at the nudge; hidden lines keep their space
               so nothing shifts. */
            if (c.acts) {
                return ln('The nudge lifts the cosine toward its target.', 1) + ' <br>' +
                    ln('After the nudge, the pair sits at its target.', 2);
            }
            return ln(idle, 1);
        }
        /* Legend entries name only what is drawn now (R6-7). */
        function legendFor(ghostOn, playOn) {
            if (!el.legGhost) return;  /* the on-figure tags name every arrow; no separate legend */
            el.legGhost.style.visibility = ghostOn ? 'visible' : 'hidden';
            el.legDose.style.visibility = playOn ? 'visible' : 'hidden';
            el.legG1p.style.visibility = playOn ? 'visible' : 'hidden';
        }
        /* The frame's top follows the drawn content for the current target, so
           the default state has no empty band above the vectors. The final
           landing (the preview) is the highest point of every Play stage; the 62-unit
           margin holds the red g1prime tag that sits above that tip during Play. */
        function cropTop() {
            var svg = $('gvSvg'), mn = 1e9;
            svg.querySelectorAll('line,text,path,circle').forEach(function (e) {
                if (e.closest('defs') || e.closest('#gvFocusG')) return;
                for (var q = e; q && q !== svg; q = q.parentNode) {
                    var cs = getComputedStyle(q);
                    if (cs.display === 'none' || cs.opacity === '0') return;
                }
                var b; try { b = e.getBBox(); } catch (x) { return; }
                if (b.width === 0 && b.height === 0) return;
                mn = Math.min(mn, b.y);
            });
            var top = mn < 1e9 ? Math.max(8, Math.floor(mn - 62)) : 8;
            svg.setAttribute('viewBox', '44 ' + top + ' 302 ' + (326 - top));
        }
        function renderRest() {
            var c = compute();
            fitScale(c);
            el.playG.style.display = 'none';
            el.newArcLabel.textContent = ''; el.newArc.setAttribute('d', '');
            el.arcLabel.style.display = '';
            drawBase(c);
            /* The ghost draws the nudge's exact landing, so it is part of the
               rest-state purity rule below: before the reader has played or
               dragged, no landing is drawn. Once touched, it previews the
               reader's own target setting and settles the finished run. */
            /* Round 2 (P36): the preview and the verdict draw at load too, for the
               default target, so the reader sees the nudge before touching anything. */
            drawGhost(c);
            focusNone();
            el.status.innerHTML = statusHTML(c);
            el.status.className = 'gv-status ' + (c.acts ? 'acts' : 'idle');
            el.readout.innerHTML = readoutHTML(c);
            el.readout.style.visibility = '';
            legendFor(c.acts, false);
            el.stage.innerHTML = '';
            cropTop();
            return c;
        }

        /* Play: stage 0 measure, stage 1 nudge (animated dose), stage 2 check. */
        var playTimer = null, rafId = 0, token = 0, stageIdx = -1;
        /* The growth fraction at which the purple dose first showed in this
           nudge (null until then); the red result waits for it. */
        var doseFirstF = null;
        function stopPlay() {
            token++;
            if (playTimer) { clearInterval(playTimer); playTimer = null; }
            if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
            el.play.classList.remove('playing'); el.play.textContent = 'Play';
            stageIdx = -1;
        }
        function stageText(i, c) {
            if (!c.acts) {
                if (i === 0) return '<span class="gv-stage-tag">Measure (1 of 2).</span> cos(<var>g<sub>1</sub></var>, <var>g<sub>2</sub></var>) against the pair\'s running target.';
                return '<span class="gv-stage-tag">Nothing happens (2 of 2).</span> GradVac edits only pairs whose cosine is below their target.';
            }
            if (i === 0) return '<span class="gv-stage-tag">Measure (1 of 3).</span> cos(<var>g<sub>1</sub></var>, <var>g<sub>2</sub></var>) against the pair\'s running target.';
            if (i === 1) return '<span class="gv-stage-tag">Edit (2 of 3).</span> The nudge' + (c.doseTiny
                ? ' (the added arrow is shorter than its arrowhead here)' : '') + ' turns <var>g<sub>1</sub></var> toward <var>g<sub>2</sub></var> just enough to reach the target.';
            return '<span class="gv-stage-tag">Land (3 of 3).</span> The new cosine sits exactly on the pair\'s own target' +
                (st.target !== 0 ? ', not zero.' : '.');
        }
        function renderPlayStage(c, i, frac) {
            fitScale(c);
            el.ghost.style.display = 'none';
            drawBase(c);
            el.stage.innerHTML = stageText(i, c);
            el.status.innerHTML = stageText(i, c);
            el.status.className = 'gv-status gv-playing';
            el.readout.innerHTML = readoutHTML(c, i);
            el.readout.style.visibility = i >= 1 ? '' : 'hidden';
            legendFor(false, c.acts && i > 0);
            if (!c.acts || i === 0) {
                el.playG.style.display = 'none';
                el.arcLabel.style.display = '';
                focusArc();
                return;
            }
            el.playG.style.display = '';
            el.arcLabel.style.display = 'none';
            var f = (typeof frac === 'number') ? frac : 1;
            /* Round 19: the nudge plays in two parts, so each arrow the stage text
               names is on screen while it grows. First the purple dose grows beside
               g1's tip (round 20), drawn from the first frame. Then the red g1 prime fades in
               where it lands. It does not grow: on its way out its head would cross
               the dose's head wherever the two arrows run close (target 0.9). Every
               tag and box is laid out once, for the finished arrows, so nothing jumps. */
            var fD = Math.min(1, f / 0.45), fR = Math.max(0, Math.min(1, (f - 0.45) / 0.55));
            var tip = c.g1p;
            /* Round 20: the dose is drawn at its true length, parallel to the
               step from g1's tip to g1 prime's tip and just beside it, shifted
               away from the origin, so its arrowheads stay apart (the walkthrough's
               construction). The shift is the smallest, from 14 px, that keeps its
               head HEAD_GAP clear of the g1 prime, g1 and g2 heads. A short dose
               (under 56 px) still moves g1's tag below g1's tip. */
            var nudgeFullPx = Math.hypot(X(c.g1p) - X(g1), Y(c.g1p) - Y(g1));
            var nAx = X(g1), nAy = Y(g1), nBx = X(tip), nBy = Y(tip);
            var nUx = (X(c.g1p) - nAx) / (nudgeFullPx || 1), nUy = (Y(c.g1p) - nAy) / (nudgeFullPx || 1);
            var nudgeShown = true, gvBracket = nudgeFullPx < 56, finPx = Math.max(nudgeFullPx, 1);
            c.doseTiny = finPx < 16;
            var g1Head = headTri(OX, OY, X(g1), Y(g1)), g2Head = headTri(OX, OY, X(c.g2), Y(c.g2));
            var g1pHead = headTri(OX, OY, X(tip), Y(tip));
            var bNx = -nUy, bNy = nUx;
            if (((nAx + X(c.g1p)) / 2 - OX) * bNx + ((nAy + Y(c.g1p)) / 2 - OY) * bNy < 0) { bNx = -bNx; bNy = -bNy; }
            var offPx = 14;
            while (offPx < 60) {
                var dH = headTri(nBx + bNx * offPx - nUx * finPx, nBy + bNy * offPx - nUy * finPx, nBx + bNx * offPx, nBy + bNy * offPx);
                if (Math.min(triGap(dH, g1pHead), triGap(dH, g1Head), triGap(dH, g2Head)) >= HEAD_GAP) break;
                offPx += 1;
            }
            nAx += bNx * offPx; nAy += bNy * offPx; nBx += bNx * offPx; nBy += bNy * offPx;
            /* The dose starts at the shortest length (at least 20 px) whose head
               clears g1's and g2's heads, and grows to its finished length. */
            var minPx = Math.min(finPx, 20);
            while (minPx < finPx && Math.min(triGap(headTri(nAx, nAy, nAx + nUx * minPx, nAy + nUy * minPx), g1Head),
                                             triGap(headTri(nAx, nAy, nAx + nUx * minPx, nAy + nUy * minPx), g2Head)) < HEAD_GAP) minPx += 1;
            /* Label avoidance uses the finished dose, so tags hold still. */
            var fBx = nAx + nUx * finPx, fBy = nAy + nUy * finPx;
            var doseTipX = fBx + nUx * 3, doseTipY = fBy + nUy * 3;
            /* The red g1 prime is drawn at full length from the second part on,
               fading from a quarter of full strength to full. */
            var redShown = f === 1 || fR > 0;
            setLine(el.g1p, { x: 0, y: 0 }, c.g1p);
            el.g1p.style.display = redShown ? '' : 'none';
            el.g1p.style.opacity = (f === 1) ? '' : (0.25 + 0.75 * fR).toFixed(3);
            if (el.legG1p) el.legG1p.style.visibility = redShown ? 'visible' : 'hidden';
            /* A small dose leaves g1 prime's head within HEAD_GAP of g1's head
               (round 15b: measured on the finished g1 prime; it was a fixed dose
               under 16 px, which left the heads 1 to 4 px apart at targets
               -0.32 to -0.28), so g1 keeps only its shaft for the whole nudge
               and check, rather than losing its head as g1 prime lands. */
            var g1Clash = triGap(g1Head, headTri(OX, OY, X(c.g1p), Y(c.g1p))) < HEAD_GAP;
            if (g1Clash) el.g1.setAttribute('marker-end', 'none');

            /* With a short dose the bracket sits where g1's tag would go, so the
               tag moves just below g1's tip. */
            if (gvBracket) {
                el.g1Label.setAttribute('x', (X(g1) + 12).toFixed(1));
                el.g1Label.setAttribute('y', (Y(g1) + 34).toFixed(1));
                el.g1Label.setAttribute('text-anchor', 'middle');
            }
            /* Keep the g1 and g2 tags clear of the dose arrow's head and shaft. */
            [el.g1Label, el.g2Label].forEach(function (lbl) {
                pushFrom(lbl, doseTipX, doseTipY, 26);
                pushFrom(lbl, (nAx + fBx) / 2, (nAy + fBy) / 2, 22);
                pushFrom(lbl, X(tip), Y(tip), 28);
                if (nudgeShown) clearOfTri(lbl, headTri(nAx, nAy, fBx, fBy), 3);
                if (nudgeShown) clearOfSeg(lbl, nAx, nAy, fBx, fBy, 8);
                clampLabel(lbl);
            });
            /* Round 20: the growing dose also starts past the g1 and g2 tags, so
               its head never runs over a tag in the first frames. */
            function headOnTag(px) {
                var T = headTri(nAx, nAy, nAx + nUx * px, nAy + nUy * px);
                return [el.g1Label, el.g2Label].some(function (lbl) {
                    var b; try { b = lbl.getBBox(); } catch (e) { return false; }
                    return T.some(function (q, k) {
                        var r = T[(k + 1) % 3], sI;
                        for (sI = 0; sI <= 12; sI++) {
                            var x = q[0] + (r[0] - q[0]) * sI / 12, y = q[1] + (r[1] - q[1]) * sI / 12;
                            if (x >= b.x - 3 && x <= b.x + b.width + 3 && y >= b.y - 3 && y <= b.y + b.height + 3) return true;
                        }
                        return false;
                    });
                });
            }
            while (minPx < finPx && headOnTag(minPx)) minPx += 1;
            var drawnPx = minPx + (finPx - minPx) * fD;
            nBx = nAx + nUx * drawnPx; nBy = nAy + nUy * drawnPx;
            el.nudge.style.display = '';
            el.nudge.setAttribute('x1', nAx.toFixed(1)); el.nudge.setAttribute('y1', nAy.toFixed(1));
            el.nudge.setAttribute('x2', nBx.toFixed(1)); el.nudge.setAttribute('y2', nBy.toFixed(1));
            var nmid = { x: g1.x + (c.g1p.x - g1.x) * 0.5 * drawnPx / finPx, y: g1.y + (c.g1p.y - g1.y) * 0.5 * drawnPx / finPx };
            /* Round 15: the tag shows only while the purple arrow is drawn and
               rides the midpoint of the arrow as it grows, never ahead of it. */
            el.nudgeLabel.style.display = nudgeShown ? '' : 'none';
            /* "a.g2" sits beside the purple arrow, offset perpendicular away from the
               origin so it never lands on the arrow, the arc, or another label.
               A stub nudge gets a fixed spot below g1's tip instead: there is no
               room for a perpendicular offset when the arrow is a dot. */
            if (!gvBracket) {
                (function () {
                    var ax = X(g1), ay = Y(g1), bx = X(c.g1p), by = Y(c.g1p);
                    var dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy) || 1;
                    var nx = -dy / len, ny = dx / len;
                    var px = X(nmid), py = Y(nmid);
                    if ((px - OX) * nx + (py - OY) * ny < 0) { nx = -nx; ny = -ny; }
                    el.nudgeLabel.setAttribute('x', (px + nx * (offPx + 26)).toFixed(1));
                    el.nudgeLabel.setAttribute('y', (py + ny * (offPx + 26)).toFixed(1));
                    el.nudgeLabel.setAttribute('text-anchor', 'middle');
                })();
            } else {
                /* Short dose: the tag sits past the bracket, further from the origin. */
                el.nudgeLabel.setAttribute('x', ((nAx + fBx) / 2 + bNx * 34).toFixed(1));
                el.nudgeLabel.setAttribute('y', ((nAy + fBy) / 2 + bNy * 34 + 5).toFixed(1));
                el.nudgeLabel.setAttribute('text-anchor', 'middle');
            }
            pushFrom(el.nudgeLabel, doseTipX, doseTipY, 30);
            el.nudgeLabel.innerHTML = '<tspan class="mvar">a</tspan>\u00D7<tspan class="mvar">g</tspan><tspan baseline-shift="sub" font-size="12">2</tspan>';
            var q1 = lblPos(el.g1Label), q2 = lblPos(el.g2Label);
            pushFrom(el.nudgeLabel, q1[0], q1[1], 30);
            pushFrom(el.nudgeLabel, q2[0], q2[1], 30);
            clampLabel(el.nudgeLabel);
            belowTargetTag(el.nudgeLabel);
            if (nudgeShown) clearOfTri(el.nudgeLabel, headTri(nAx, nAy, fBx, fBy), 3);
            if (nudgeShown) clearOfTri(el.nudgeLabel, headTri(nAx, nAy, nBx, nBy), 3);
            /* Round 16: g1 prime keeps its tag at every target that nudges, even
               when its tip sits close to g1's (the old 36 px minimum left the red
               arrow unlabeled at targets -0.40 to -0.20). */
            /* Round 19: the tag shows with the red arrow, laid out for its tip. */
            if (onScreen(c.g1p) && redShown) {
                el.g1pLabel.style.display = '';
                tipLabel(el.g1pLabel, tip, Math.atan2(tip.y, tip.x) * 180 / Math.PI, 34);
                pushFrom(el.g1pLabel, q1[0], q1[1], 30);
                pushFrom(el.g1pLabel, q2[0], q2[1], 30);
                var qn = lblPos(el.nudgeLabel);
                pushFrom(el.g1pLabel, qn[0], qn[1], 42);
                pushFrom(el.g1pLabel, doseTipX, doseTipY, 30);
                /* Belt and braces: the gray preview tag's anchor (midpoint of
                   the nudge arrow) can sit close to the tip in folded
                   geometries, so keep the red tag clear of it too. */
                var qg = lblPos(el.ghostLabel);
                pushFrom(el.g1pLabel, qg[0], qg[1], 30);
                /* Round 20: the dose tip push can send the tag back onto g1's tag
                   when the dose is tiny, so g1's tag gets the last word. */
                pushFrom(el.g1pLabel, q1[0], q1[1], 30);
                clampLabel(el.g1pLabel);
                /* If the tag would touch the fixed "pair target" tag or sit under the
                   arrowhead, put it beside the tip instead, on the side away from the
                   purple dose arrow. */
                (function () {
                    var a, b, hit = false;
                    try { a = el.g1pLabel.getBBox(); b = el.targetLabel.getBBox(); } catch (e) { return; }
                    hit = el.targetLabel.style.display !== 'none' && a.x < b.x + b.width + 6 && b.x < a.x + a.width + 6 && a.y < b.y + b.height + 6 && b.y < a.y + a.height + 6;
                    var tx = X(tip), ty = Y(tip), cx = a.x + a.width / 2, cy = a.y + a.height / 2;
                    if (Math.hypot(cx - tx, cy - ty) < 22) hit = true;
                    if (!hit) return;
                    var len = Math.hypot(tx - OX, ty - OY) || 1;
                    var nx = -(ty - OY) / len, ny = (tx - OX) / len;
                    var mx = (X(g1) + tx) / 2, my = (Y(g1) + ty) / 2;
                    if ((mx - tx) * nx + (my - ty) * ny > 0) { nx = -nx; ny = -ny; }
                    var lx = tx + nx * 26 - (ty - OY) / len * 0 , ly = ty + ny * 26 + 14;
                    el.g1pLabel.setAttribute('x', lx.toFixed(1));
                    el.g1pLabel.setAttribute('y', ly.toFixed(1));
                    el.g1pLabel.setAttribute('text-anchor', nx < 0 ? 'end' : 'start');
                    clampLabel(el.g1pLabel);
                })();
                if (nudgeShown) clearOfTri(el.g1pLabel, headTri(nAx, nAy, fBx, fBy), 3);
            } else {
                el.g1pLabel.style.display = 'none';
            }
            if (i === 1) {
                /* The after-nudge arc and its label belong to the check stage only;
                   hide them here so no value from an earlier run can show. */
                el.newArc.style.display = 'none'; el.newArcLabel.style.display = 'none';
                el.newArcLabel.textContent = '';
                focusRect(g1, tip);
                if (nudgeShown) focusInclude([[nAx, nAy], [fBx, fBy]].concat(headTri(nAx, nAy, fBx, fBy)), 10);
                focusFit([el.g1Label, el.g2Label, el.g1pLabel, el.nudgeLabel]);
            } else {
                el.newArc.style.display = ''; el.newArcLabel.style.display = '';
                var thP = Math.atan2(c.g1p.y, c.g1p.x) * 180 / Math.PI;
                var th2 = BASE + st.angle;
                el.newArc.setAttribute('d', arcD(thP, th2, 58));
                el.newArcLabel.textContent = 'now at the target';
                focusArc();
            }
            el.stage.innerHTML = stageText(i, c);
            el.status.innerHTML = stageText(i, c);
        }
        function animNudge(c, myToken, done) {
            var t0 = null;
            doseFirstF = null;
            function frame(t) {
                if (myToken !== token) return;
                if (t0 === null) t0 = t;
                var f = Math.min(1, (t - t0) / 1800);
                renderPlayStage(c, 1, f);
                if (f < 1) { rafId = requestAnimationFrame(frame); }
                else { rafId = 0; if (done) done(); }
            }
            rafId = requestAnimationFrame(frame);
        }
        function play() {
            stopPlay();
            st.touched = true;
            var c = compute();
            var my = ++token;
            var last = c.acts ? 2 : 1;
            /* Reduced motion: show the finished stage at once, no timer. */
            if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                stageIdx = last; renderPlayStage(c, last); return;
            }
            el.play.classList.add('playing'); el.play.textContent = 'Pause';
            stageIdx = 0;
            renderPlayStage(c, 0);
            playTimer = setInterval(function () {
                if (my !== token) return;
                stageIdx++;
                if (stageIdx > last) { stopPlay(); return; } /* hold the finished frame until Reset, the slider, or the next Play (R4-6) */
                if (c.acts && stageIdx === 1) { animNudge(c, my); }
                else { renderPlayStage(c, stageIdx); }
            }, STAGE_MS);
        }
        /* Reset stops play, puts the target slider back at its rest value and
           redraws the rest state (fix wave 6: same as the MGDA and intro tools). */
        function reset() {
            stopPlay();
            el.target.value = DEFAULTS.target;
            st.target = DEFAULTS.target;
            st.touched = false;
            renderRest();
            reserveReadoutPhone();
        }
        function onInput() {
            stopPlay();
            st.target = parseFloat(el.target.value);
            st.touched = true;
            renderRest();
            reserveReadoutPhone();
        }
        el.target.addEventListener('input', onInput);
        /* Pause holds the current frame; the next Play restarts from stage 1 (R6-7). */
        el.play.addEventListener('click', function () { if (playTimer || rafId) stopPlay(); else play(); });
        el.reset.addEventListener('click', reset);

        /* No-scroll-on-Play: reserve the tallest stage's height up front. */
        function reserveStageHeight() {
            var c = compute();
            var prev = el.stage.innerHTML, max = 0;
            el.stage.style.minHeight = '';
            /* Round 25: the reservation covers every variant, including the
               short-dose nudge text, which depends on the slider value. */
            var texts = [];
            [true, false].forEach(function (a) { [true, false].forEach(function (t) {
                var v = Object.assign({}, c, { acts: a, doseTiny: t });
                texts.push(stageText(0, v), stageText(1, v), stageText(2, v));
            }); });
            texts.forEach(function (t) { el.stage.innerHTML = t; max = Math.max(max, Math.ceil(el.stage.getBoundingClientRect().height)); });
            el.stage.innerHTML = prev;
            el.stage.style.minHeight = max + 'px';
            reserveVerdictHeight();
        }
        /* Round 2 (G2): the verdict and readout keep one fixed height across every
           slider value, so the slider never moves under the reader's finger. */
        function reserveVerdictHeight() {
            var keep = st.target, ms = 0, mr = 0;
            var lo = parseFloat(el.target.min), hi = parseFloat(el.target.max), stp = parseFloat(el.target.step);
            el.status.style.minHeight = ''; el.readout.style.minHeight = '';
            var ps = el.status.innerHTML, pr = el.readout.innerHTML;
            for (var v = lo; v <= hi + 1e-9; v += stp) {
                st.target = Math.round(v * 100) / 100;
                var c = compute();
                el.status.innerHTML = statusHTML(c); ms = Math.max(ms, Math.ceil(el.status.getBoundingClientRect().height));
                el.readout.innerHTML = readoutHTML(c); mr = Math.max(mr, Math.ceil(el.readout.getBoundingClientRect().height));
            }
            st.target = keep;
            var c0 = compute();
            [true, false].forEach(function (a) { [true, false].forEach(function (t) {
                var v = Object.assign({}, c0, { acts: a, doseTiny: t });
                [0, 1, 2].forEach(function (k) {
                    el.status.innerHTML = stageText(k, v);
                    ms = Math.max(ms, Math.ceil(el.status.getBoundingClientRect().height));
                });
            }); });
            el.status.innerHTML = ps; el.readout.innerHTML = pr;
            /* The readout has padding, so its reserved content height is the
               measured box height minus that padding. */
            var rcs = getComputedStyle(el.readout), rpad = parseFloat(rcs.paddingTop) + parseFloat(rcs.paddingBottom);
            el.status.style.minHeight = ms + 'px'; el.readout.style.minHeight = Math.max(0, mr - rpad) + 'px';
            reserveReadoutPhone();
        }
        /* Round 15: on phone the slider sits above the readout, so the readout
           cannot move it. There the readout reserves only the current target's
           rest and Play states, which keeps Play steady without an empty band. */
        function reserveReadoutPhone() {
            var sl = document.querySelector('#gvDemo .gv-sliders');
            if (!sl || sl.getBoundingClientRect().top > el.readout.getBoundingClientRect().top) return;
            var c = compute(), pr = el.readout.innerHTML, mr = 0;
            el.readout.style.minHeight = '';
            [readoutHTML(c), readoutHTML(c, 0), readoutHTML(c, 1), readoutHTML(c, 2)].forEach(function (t) {
                el.readout.innerHTML = t; mr = Math.max(mr, Math.ceil(el.readout.getBoundingClientRect().height));
            });
            el.readout.innerHTML = pr;
            var rcs = getComputedStyle(el.readout);
            el.readout.style.minHeight = Math.max(0, mr - parseFloat(rcs.paddingTop) - parseFloat(rcs.paddingBottom)) + 'px';
        }
        var gvLastW = 0, gvRT = null;
        window.addEventListener('resize', function () {
            if (gvRT) clearTimeout(gvRT);
            gvRT = setTimeout(function () {
                if (window.innerWidth !== gvLastW) { gvLastW = window.innerWidth; reserveStageHeight(); }
            }, 150);
        });
        renderRest();
        gvLastW = window.innerWidth;
        reserveStageHeight();
        var wtDemo = document.getElementById('gvDemo');
        if (wtDemo && el.target) wtDemo.wtStep = function (ordinal) {
            stopPlay();
            var lo = +el.target.min || -0.5, hi = +el.target.max || lo, stepN = +el.target.step || 0.02;
            el.target.value = String(Math.min(hi, lo + Math.max(0, ordinal | 0) * stepN));
            st.target = parseFloat(el.target.value);
            renderRest();
        };
    })();
    