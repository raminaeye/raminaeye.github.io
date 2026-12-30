
    (function () {
        "use strict";
        var svg = document.getElementById("cgBallSvg");
        if (!svg) { return; }
        var NS = "http://www.w3.org/2000/svg";
        var T1 = "#8e44ad", T2 = "#a04000", DG = "#2c3e50", G0C = "#5d6d7e",
            BALLC = "#2471a3", WORSTC = "#c0392b";
        var g1 = [3, 1], g2 = [-1, 2];
        var g0 = [(g1[0] + g2[0]) / 2, (g1[1] + g2[1]) / 2];
        var c = 0.5;
        var r = c * Math.hypot(g0[0], g0[1]);
        var H = 280, XMIN = -1.3, YMIN = -0.3, S = 84, OX = 24, OY = 20;
        var BAR_MAX = 8;

        function X(x) { return OX + S * (x - XMIN); }
        function Y(y) { return H - OY - S * (y - YMIN); }
        function el(n, a, p) {
            var e = document.createElementNS(NS, n);
            for (var k in a) {
                if (Object.prototype.hasOwnProperty.call(a, k)) e.setAttribute(k, a[k]);
            }
            (p || svg).appendChild(e);
            return e;
        }
        /* A one-letter symbol with a digit, such as g0, is drawn with the
           digit as a subscript, the way the equations write it. */
        function subText(t, s, size) {
            /* A symbol (d, d*, g0, w1) is drawn in the math style (P70). */
            var m = /^([a-z])([0-9w]?)(\*?)$/.exec(s);
            if (!m) { t.textContent = s; return; }
            var v = document.createElementNS("http://www.w3.org/2000/svg", "tspan");
            v.setAttribute("class", "mvar");
            v.textContent = m[1];
            t.appendChild(v);
            if (m[2]) {
                var u = document.createElementNS("http://www.w3.org/2000/svg", "tspan");
                u.setAttribute("baseline-shift", "sub");
                u.setAttribute("font-size", Math.round(size * 0.85));
                u.setAttribute("font-style", "normal");
                u.textContent = m[2];
                v.appendChild(u);
            }
            if (m[3]) v.appendChild(document.createTextNode(m[3]));
        }
        function txt(x, y, s, a) {
            var t = el("text", a || {});
            t.setAttribute("x", x);
            t.setAttribute("y", y);
            t.setAttribute("font-size", "19");
            subText(t, s, 19);
            return t;
        }
        function arrow(x1, y1, x2, y2, color, width, dash, ah) {
            var a = { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color,
                "stroke-width": width, "marker-end": "url(#" + ah + ")",
                "stroke-linecap": "round" };
            if (dash) a["stroke-dasharray"] = dash;
            return el("line", a);
        }

        var defs = el("defs", {});
        function marker(id, color) {
            var m = el("marker", { id: id, viewBox: "0 0 10 10", refX: 8.5, refY: 5,
                markerWidth: 6.5, markerHeight: 6.5, orient: "auto" }, defs);
            el("path", { d: "M 0.5 1 L 9 5 L 0.5 9 z", fill: color }, m);
        }
        marker("cgBallAh1", T1);
        marker("cgBallAh2", T2);
        marker("cgBallAh0", G0C);
        marker("cgBallAhd", DG);

        var cx0 = X(g0[0]), cy0 = Y(g0[1]), rp = S * r;
        el("circle", { cx: cx0, cy: cy0, r: rp, fill: "rgba(52,152,219,0.10)",
            stroke: BALLC, "stroke-width": 1.5 });
        el("circle", { cx: X(0), cy: Y(0), r: 3, fill: "#adb5bd" });

        /* The worst-helped task's arrow wears a wide red band underneath it
           (a highlight, not a ring, so it never reads as a second handle). */
        var worstBand = el("line", { x1: X(0), y1: Y(0), stroke: WORSTC, "stroke-width": 10,
            "stroke-linecap": "round", opacity: 0.28, "pointer-events": "none" });
        arrow(X(0), Y(0), X(g1[0]), Y(g1[1]), T1, 3, null, "cgBallAh1");
        arrow(X(0), Y(0), X(g2[0]), Y(g2[1]), T2, 3, null, "cgBallAh2");
        var g0Arrow = arrow(X(0), Y(0), cx0, cy0, G0C, 2.5, "7,5", "cgBallAh0");

        var proj1 = el("line", { stroke: T1, "stroke-width": 1.5,
            "stroke-dasharray": "4,3", opacity: 0.85 });
        var proj2 = el("line", { stroke: T2, "stroke-width": 1.5,
            "stroke-dasharray": "4,3", opacity: 0.85 });
        var foot1 = el("circle", { r: 3.5, fill: T1 });
        var foot2 = el("circle", { r: 3.5, fill: T2 });

        /* CAGrad's answer d*: the ball-edge point with the largest worst-case
           improvement, found by scanning the edge (never hardcoded). */
        var dStar = g0, bestW = -1e9;
        for (var ai = 0; ai < 3600; ai++) {
            var an = ai / 3600 * 2 * Math.PI;
            var pe = [g0[0] + r * Math.cos(an), g0[1] + r * Math.sin(an)];
            var we = Math.min(g1[0] * pe[0] + g1[1] * pe[1], g2[0] * pe[0] + g2[1] * pe[1]);
            if (we > bestW) { bestW = we; dStar = pe; }
        }
        var tsx = X(dStar[0]), tsy = Y(dStar[1]);
        var dStarRing = el("circle", { cx: tsx, cy: tsy, r: 8, fill: "none", stroke: DG,
            "stroke-width": 2, "stroke-dasharray": "3,3", opacity: 0.75 });
        var tnx = (tsx - cx0) / rp, tny = (tsy - cy0) / rp;
        var dStarLbl = txt(tsx + tnx * 22, tsy + tny * 22 + 6, "d*", { fill: DG, "text-anchor": "middle", opacity: 0.85 });
        dStarLbl.setAttribute("font-size", "17");
        /* Fix wave 4: the d* label takes the first spot the handle does not
           cover: outside the edge, then beside the ring on either side. With
           the handle on d* (within 20 units) the ring and this label hide and
           the d label reads "d = d*" instead, so two labels never stack. */
        var DSL = [[tnx * 22, tny * 22], [tnx * 20 - tny * 26, tny * 20 + tnx * 26],
            [tnx * 20 + tny * 26, tny * 20 - tnx * 26], [tnx * 14 - tny * 32, tny * 14 + tnx * 32],
            [tnx * 14 + tny * 32, tny * 14 - tnx * 32], [tnx * 36, tny * 36]];
        var dsBox = null, dMerged = false;
        function placeDStar(dx, dy) {
            var near = Math.hypot(dx - tsx, dy - tsy) < 20;
            dStarRing.style.visibility = near ? "hidden" : "";
            dStarLbl.style.visibility = near ? "hidden" : "";
            if (near) { dsBox = null; return true; }
            var best = 0, bestG = -1e9;
            for (var i = 0; i < DSL.length; i++) {
                var lx = tsx + DSL[i][0], ly = tsy + DSL[i][1];
                if (lx < 14 || lx > 406 || ly < 12 || ly > 268) continue;
                var g = Math.hypot(Math.max(Math.abs(dx - lx) - 11, 0), Math.max(Math.abs(dy - ly) - 10, 0)) - HR;
                /* Clear of the least-helped label too, so the two never read as one phrase. */
                g = Math.min(g, Math.hypot(Math.max(Math.abs(wBox.x - lx) - wBox.hw - 11, 0), Math.max(Math.abs(wBox.y - ly) - wBox.hh - 10, 0)) - 2);
                if (g > bestG) { bestG = g; best = i; }
                if (g >= 3) { best = i; break; }
            }
            var px = tsx + DSL[best][0], py = tsy + DSL[best][1];
            dStarLbl.setAttribute("x", px.toFixed(1));
            dStarLbl.setAttribute("y", (py + 6).toFixed(1));
            dsBox = { x: px, y: py, hw: 11, hh: 10 };
            return false;
        }
        var dLine = arrow(X(0), Y(0), cx0, cy0, DG, 3.5, null, "cgBallAhd");
        el("circle", { cx: cx0, cy: cy0, r: 16, fill: "none", stroke: G0C,
            "stroke-width": 1.5, "stroke-dasharray": "5,4", opacity: 0.9 });

        var handle = el("g", { "class": "cg-ball-handle", tabindex: "0",
            role: "slider",
            "aria-label": "Candidate update d. Arrow keys move it inside the ball." });
        var hOuter = el("circle", { r: 13, fill: "rgba(44,62,80,0.08)" }, handle);
        var hPulse = el("circle", { r: 13, "class": "cg-ball-pulse" }, handle);
        var hInner = el("circle", { r: 9, fill: "#ffffff", stroke: DG, "stroke-width": 3 }, handle);
        /* Drag cue: four small arrowheads between the white dot and the
           handle's outer edge, pointing out, the usual move glyph. */
        var hCues = [0, 1, 2, 3].map(function () { return el("path", { "class": "cg-ball-cue" }, handle); });
        /* Round 15: g0's arrow is painted above the handle, and ignores the
           pointer, so its head is never hidden under the handle. */
        g0Arrow.setAttribute("pointer-events", "none");
        svg.appendChild(g0Arrow);
        /* Round 15: the handle keeps a finger-sized target on phone. HR is its
           outer radius in drawing units, at least about 20 px on screen. A tap
           anywhere on the drawing still moves d there, clamped to the ball. */
        var HR = 13, TOPPAD = 0;
        function sizeHandle() {
            var w = svg.getBoundingClientRect().width || 420, sc = w / 420;
            /* Phone: a bigger handle, about 26 px target and a 12 px dot on
               screen, so the finger finds d easily. */
            var phone = window.innerWidth <= 480;
            /* Fix wave 5: phone gets 30 units of room above the drawing, so the
               big handle is never cut flat at the top and a label fits above it. */
            TOPPAD = phone ? 30 : 0;
            svg.setAttribute("viewBox", "0 " + (-TOPPAD) + " 420 " + (280 + TOPPAD));
            HR = phone ? Math.min(40, Math.max(13, 26 / sc)) : Math.min(26, Math.max(13, 20 / sc));
            hOuter.setAttribute("r", HR.toFixed(1));
            var ri = phone ? Math.min(18, Math.max(9, 12 / sc)) : Math.min(12, Math.max(9, 8 / sc));
            hInner.setAttribute("r", ri.toFixed(1));
            hPulse.setAttribute("r", HR.toFixed(1));
            /* Arrowheads sit in the ring between the dot and the outer edge,
               at least about 5 px on screen. */
            var gap = HR - ri, a = Math.max(5 / sc, gap * 0.42), m = ri + Math.max(1.5, (gap - a) / 2);
            var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
            hCues.forEach(function (pth, i) {
                var ux = dirs[i][0], uy = dirs[i][1], px = -uy, py = ux;
                var bx = ux * m, by = uy * m, tx = ux * (m + a), ty = uy * (m + a), w = a * 0.75;
                pth.setAttribute("d", "M " + tx.toFixed(2) + " " + ty.toFixed(2) + " L " + (bx + px * w).toFixed(2) + " " + (by + py * w).toFixed(2) + " L " + (bx - px * w).toFixed(2) + " " + (by - py * w).toFixed(2) + " Z");
            });
        }
        /* The red band's plain-words label, beside the worst-helped arrow tip. */
        var worstLbl = el("text", { "font-size": "18", "font-weight": "700", fill: WORSTC });
        worstLbl.textContent = "least helped";
        var wBox = { x: 0, y: 0, hw: 0, hh: 0 };

        var dLabel = txt(0, 0, "d", { fill: DG, "font-weight": "700" });
        /* The d label's half width in drawing units: 6 for "d", measured once
           for "d = d*". */
        var dHW = 6, dHWm = 0;
        function setDText(merged) {
            if (merged === dMerged) return;
            dMerged = merged;
            while (dLabel.firstChild) dLabel.removeChild(dLabel.firstChild);
            if (!merged) { subText(dLabel, "d", 19); dHW = 6; return; }
            var a = document.createElementNS(NS, "tspan");
            a.setAttribute("class", "mvar"); a.textContent = "d";
            dLabel.appendChild(a);
            dLabel.appendChild(document.createTextNode(" = "));
            var b = document.createElementNS(NS, "tspan");
            b.setAttribute("class", "mvar"); b.textContent = "d";
            b.appendChild(document.createTextNode("*"));
            dLabel.appendChild(b);
            if (!dHWm) { try { dHWm = dLabel.getBBox().width / 2 + 1; } catch (e) { /* noop */ } }
            dHW = dHWm || 27;
        }
        txt(384, 182, "g1", { fill: T1, "font-weight": "700" });
        txt(31, 64, "g2", { fill: T2, "font-weight": "700", "text-anchor": "end" });
        /* The g0 label sits beside the g0 arrow, on the side away from d,
           so the d arrow never runs through it (it flips when d crosses). */
        var g0Label = txt(0, 0, "g0", { fill: G0C, "text-anchor": "middle" });
        var g0ux = (cx0 - X(0)), g0uy = (cy0 - Y(0));
        var g0ul = Math.hypot(g0ux, g0uy); g0ux /= g0ul; g0uy /= g0ul;
        function segRectGap(x1, y1, x2, y2, cx, cy, hw, hh) {
            /* Smallest distance from a line segment to an axis-aligned box. */
            var best = 1e9, i, t, x, y, dx, dy;
            for (i = 0; i <= 40; i++) {
                t = i / 40; x = x1 + (x2 - x1) * t; y = y1 + (y2 - y1) * t;
                dx = Math.max(Math.abs(x - cx) - hw, 0);
                dy = Math.max(Math.abs(y - cy) - hh, 0);
                best = Math.min(best, Math.hypot(dx, dy));
            }
            return best;
        }
        /* Distance from a label box to the ball's edge, which labels must
           not sit on (round 10). */
        function ringGap(cx, cy, hw, hh) {
            var dc = Math.hypot(cx - cx0, cy - cy0), rb = Math.hypot(hw, hh);
            return Math.max(Math.abs(dc - rp) - rb, 0);
        }
        /* Round 20: the same test for the dashed ring (radius 16) at g0's tip,
           so the d label never sits on it and reads as naming it. */
        function tipRingGap(cx, cy, hw, hh) {
            var dc = Math.hypot(cx - cx0, cy - cy0), rb = Math.hypot(hw, hh);
            return Math.max(Math.abs(dc - 16) - rb, 0);
        }
        /* The d label tries spots around the handle, first the upper right,
           and takes the first one clear of every line, the ball edge and the
           handle. */
        var DSPOTS = [[14, -12], [-24, -12], [16, 28], [-26, 28], [22, 6], [-32, 6], [-5, -24], [-5, 38], [28, -20], [-36, -20], [28, 32], [-36, 32], [34, -26], [-44, -26], [34, 44], [-44, 44], [40, 6], [-50, 6], [-5, -36], [-5, 52]];
        var dBox = { x: 0, y: 0, hw: 6, hh: 11 };
        function placeDLabel(dx, dy, segs) {
            /* Fix wave 4: the box is as wide as the label ("d" or "d = d*");
               spots on the left shift by the extra width, and the d* label and
               its ring count as obstacles too. */
            var hw = dHW, best = 0, bestG = -1e9;
            /* Fix wave 5: spots as text positions; "d = d*" first tries the
               spot centred just above the handle, outside the ball. */
            var spots = DSPOTS.map(function (q) { return [q[0] >= 0 ? q[0] : q[0] - (2 * hw - 12), q[1]]; });
            if (dMerged) spots.unshift([-hw + 2, -HR - 12]);
            for (var i = 0; i < spots.length; i++) {
                var bx = dx + spots[i][0] + hw - 2, by = dy + spots[i][1] - 5, g = 1e9;
                if (bx - hw < 2 || bx + hw > 418 || by < (TOPPAD ? 12 - TOPPAD : 10) || by > 272) continue;
                for (var k = 0; k < segs.length; k++) {
                    var sg = segs[k];
                    g = Math.min(g, segRectGap(sg[0], sg[1], sg[2], sg[3], bx, by, hw, 11));
                }
                g = Math.min(g, ringGap(bx, by, hw, 11));
                g = Math.min(g, tipRingGap(bx, by, hw, 11));
                g = Math.min(g, Math.hypot(Math.max(Math.abs(dx - bx) - hw, 0), Math.max(Math.abs(dy - by) - 11, 0)) - HR + (dMerged ? -2 : 3));
                g = Math.min(g, Math.hypot(Math.max(Math.abs(wBox.x - bx) - wBox.hw - hw, 0), Math.max(Math.abs(wBox.y - by) - wBox.hh - 11, 0)));
                if (dsBox) {
                    g = Math.min(g, Math.hypot(Math.max(Math.abs(dsBox.x - bx) - dsBox.hw - hw, 0), Math.max(Math.abs(dsBox.y - by) - dsBox.hh - 11, 0)) - 5);
                    g = Math.min(g, Math.hypot(Math.max(Math.abs(tsx - bx) - hw, 0), Math.max(Math.abs(tsy - by) - 11, 0)) - 9);
                }
                if (g > bestG) { bestG = g; best = i; }
                if (g >= 3) { best = i; break; }
            }
            dBox.x = dx + spots[best][0] + hw - 2; dBox.y = dy + spots[best][1] - 5; dBox.hw = hw;
            dLabel.setAttribute("x", dx + spots[best][0]);
            dLabel.setAttribute("y", dy + spots[best][1]);
        }
        var G0SPOTS = [];
        (function () {
            var sd, t, off;
            for (sd = -1; sd <= 1; sd += 2) {
                /* Round 22: spots reach farther from the arrow, so a clear one
                   exists even when d and both projection lines sit beside g0. */
                for (t = 30; t < 150; t += 6) {
                    for (off = 20; off <= 44; off += 6) {
                        var px = X(0) + g0ux * t - g0uy * sd * off;
                        var py = Y(0) + g0uy * t + g0ux * sd * off;
                        /* Keep clear of the dashed start ring at the ball centre. */
                        if (Math.hypot(px - cx0, py - cy0) > 31) {
                            G0SPOTS.push({ x: px, y: py, sd: sd, cost: Math.abs(t - 52) + (off - 20) });
                        }
                    }
                }
            }
        })();
        /* Round 18: the g0 label's real box, measured once, relative to the spot q
           (its baseline sits at q.y + 6); the lowered 0 counts in its height. */
        var g0Ext = null;
        function g0Box() {
            if (!g0Ext) {
                try {
                    var bb = g0Label.getBBox();
                    if (bb && bb.height) {
                        var lx = parseFloat(g0Label.getAttribute("x")) || 0, ly = parseFloat(g0Label.getAttribute("y")) || 0;
                        g0Ext = { dx: bb.x + bb.width / 2 - lx, dy: bb.y + bb.height / 2 - ly + 6, hw: bb.width / 2 + 1, hh: bb.height / 2 + 1 };
                    }
                } catch (err) { /* noop */ }
            }
            return g0Ext || { dx: 0, dy: 0, hw: 11, hh: 11 };
        }
        function placeG0Label(side, segs, hx, hy) {
            /* Spots beside the g0 arrow, cheapest first: the side away from d,
               near the arrow's lower half, close to the arrow. The first spot
               that clears every drawn line, the handle and the d label wins. */
            var spots = G0SPOTS.slice().sort(function (a, b) {
                return (a.cost + (a.sd === side ? 0 : 40)) - (b.cost + (b.sd === side ? 0 : 40));
            });
            var bestP = spots[0], bestG = -1, B = g0Box();
            for (var i = 0; i < spots.length; i++) {
                var q = spots[i], g = 1e9, bx = q.x + B.dx, by = q.y + B.dy;
                for (var k = 0; k < segs.length; k++) {
                    var sg = segs[k];
                    g = Math.min(g, segRectGap(sg[0], sg[1], sg[2], sg[3], bx, by, B.hw, B.hh));
                }
                g = Math.min(g, Math.hypot(Math.max(Math.abs(hx - bx) - B.hw, 0), Math.max(Math.abs(hy - by) - B.hh, 0)) - HR);
                /* Clear of the d label's box and of the ball's edge (round 10). */
                g = Math.min(g, Math.hypot(Math.max(Math.abs(dBox.x - bx) - dBox.hw - B.hw, 0), Math.max(Math.abs(dBox.y - by) - dBox.hh - B.hh, 0)));
                g = Math.min(g, ringGap(bx, by, B.hw, B.hh));
                if (g > bestG) { bestG = g; bestP = q; }
                if (g >= 4) { bestP = q; break; }
            }
            g0Label.setAttribute("x", bestP.x);
            g0Label.setAttribute("y", bestP.y + 6);
        }

        var worstVal = document.getElementById("cgBallWorstVal");
        var fill1 = document.getElementById("cgBallFill1");
        var fill2 = document.getElementById("cgBallFill2");
        var val1 = document.getElementById("cgBallVal1");
        var val2 = document.getElementById("cgBallVal2");
        var badge1 = document.getElementById("cgBallBadge1");
        var badge2 = document.getElementById("cgBallBadge2");
        var status = document.getElementById("cgBallStatus");
        var resetBtn = document.getElementById("cgBallReset");

        var d = g0.slice();

        function projFoot(g, p) {
            var n2 = g[0] * g[0] + g[1] * g[1];
            var t = (p[0] * g[0] + p[1] * g[1]) / n2;
            return [t * g[0], t * g[1]];
        }
        function clampBall(p) {
            var vx = p[0] - g0[0], vy = p[1] - g0[1];
            var n = Math.hypot(vx, vy);
            if (n > r) return [g0[0] + vx / n * r, g0[1] + vy / n * r];
            return p;
        }
        function fmt(v) { return (Math.round(v * 100) / 100).toFixed(2).replace("-", "\u2212"); }

        function update(announce) {
            var dx = X(d[0]), dy = Y(d[1]);
            dLine.setAttribute("x2", dx);
            dLine.setAttribute("y2", dy);
            /* While d sits on g0, or so close that the two heads would touch,
               the g0 arrow already draws it, so the d line and its head stay
               hidden and never stack on g0's head. */
            dLine.style.visibility = Math.hypot(dx - cx0, dy - cy0) < 26 ? "hidden" : "";
            handle.setAttribute("transform", "translate(" + dx + "," + dy + ")");
            /* Cross product sign: d to the right of the g0 arrow (on screen)
               puts the label on the left, and vice versa. */
            var crs = g0ux * (dy - Y(0)) - g0uy * (dx - X(0));
            var f1s = projFoot(g1, d), f2s = projFoot(g2, d);
            /* The worst-helped label goes first, so the d label can avoid it. */
            var w1 = (g1[0] * d[0] + g1[1] * d[1]) < (g2[0] * d[0] + g2[1] * d[1]);
            if (w1) { worstLbl.setAttribute("x", 412); worstLbl.setAttribute("y", 132); worstLbl.setAttribute("text-anchor", "end"); }
            else { worstLbl.setAttribute("x", 36); worstLbl.setAttribute("y", 40); worstLbl.setAttribute("text-anchor", "start"); }
            function boxW() { try { var wb = worstLbl.getBBox(); wBox = { x: wb.x + wb.width / 2, y: wb.y + wb.height / 2, hw: wb.width / 2, hh: wb.height / 2 }; } catch (e) { /* noop */ } }
            boxW();
            /* If the handle would cover the label, the g2-side label moves up
               to the free top-left corner. */
            /* Fix wave 4: it also moves while the handle is near d*, so the
               d* label and the d label have room beside the handle. */
            if (!w1 && (Math.hypot(Math.max(Math.abs(dx - wBox.x) - wBox.hw, 0), Math.max(Math.abs(dy - wBox.y) - wBox.hh, 0)) < HR + 14 ||
                    Math.hypot(dx - tsx, dy - tsy) < HR + 40)) {
                worstLbl.setAttribute("x", 10); worstLbl.setAttribute("y", 22); boxW();
            }
            setDText(placeDStar(dx, dy));
            placeDLabel(dx, dy, [
                [X(0), Y(0), dx, dy],
                [dx, dy, X(f1s[0]), Y(f1s[1])],
                [dx, dy, X(f2s[0]), Y(f2s[1])],
                [X(0), Y(0), X(g1[0]), Y(g1[1])],
                [X(0), Y(0), X(g2[0]), Y(g2[1])],
                [X(0), Y(0), cx0, cy0]]);
            placeG0Label(crs > 0.5 ? -1 : 1, [
                [X(0), Y(0), dx, dy],
                [dx, dy, X(f1s[0]), Y(f1s[1])],
                [dx, dy, X(f2s[0]), Y(f2s[1])],
                [X(0), Y(0), X(g1[0]), Y(g1[1])],
                [X(0), Y(0), X(g2[0]), Y(g2[1])],
                [X(0), Y(0), cx0, cy0]], dx, dy);
            var f1 = projFoot(g1, d), f2 = projFoot(g2, d);
            proj1.setAttribute("x1", dx); proj1.setAttribute("y1", dy);
            proj1.setAttribute("x2", X(f1[0])); proj1.setAttribute("y2", Y(f1[1]));
            proj2.setAttribute("x1", dx); proj2.setAttribute("y1", dy);
            proj2.setAttribute("x2", X(f2[0])); proj2.setAttribute("y2", Y(f2[1]));
            foot1.setAttribute("cx", X(f1[0])); foot1.setAttribute("cy", Y(f1[1]));
            foot2.setAttribute("cx", X(f2[0])); foot2.setAttribute("cy", Y(f2[1]));
            var s1 = g1[0] * d[0] + g1[1] * d[1];
            var s2 = g2[0] * d[0] + g2[1] * d[1];
            var worst = s1 < s2 ? 1 : 2;
            var wv = worst === 1 ? s1 : s2;
            worstVal.textContent = fmt(wv);
            fill1.style.width = Math.max(0, Math.min(100, s1 / BAR_MAX * 100)) + "%";
            fill2.style.width = Math.max(0, Math.min(100, s2 / BAR_MAX * 100)) + "%";
            if (val1) val1.textContent = fmt(s1);
            if (val2) val2.textContent = fmt(s2);
            badge1.hidden = worst !== 1;
            badge2.hidden = worst !== 2;
            var tip = worst === 1 ? g1 : g2;
            /* Ring centre on the arrowhead apex, not the line end: the
               marker tip (path vertex x=9, refX=8.5, viewBox 10 wide,
               markerWidth 6.5 at stroke-width 3) extends
               (9 - 8.5) / 10 * 6.5 * 3 = 0.975 units past the line end
               along the arrow direction. */
            var tpx = X(tip[0]), tpy = Y(tip[1]);
            var odx = tpx - X(0), ody = tpy - Y(0);
            var olen = Math.hypot(odx, ody);
            worstBand.setAttribute("x2", tpx + odx / olen * 0.975);
            worstBand.setAttribute("y2", tpy + ody / olen * 0.975);
            handle.setAttribute("aria-valuetext", "d at (" + fmt(d[0]) + ", " +
                fmt(d[1]) + "). Task 1 improvement " + fmt(s1) + ", task 2 improvement " +
                fmt(s2) + ". Least helped: task " + worst + ".");
            if (status && (announce || dragging)) {
                status.textContent = "Task " + worst + " is the least helped.";
            }
        }

        function toData(evt) {
            var pt = svg.createSVGPoint();
            pt.x = evt.clientX;
            pt.y = evt.clientY;
            var m = svg.getScreenCTM();
            if (!m) return null;
            var p = pt.matrixTransform(m.inverse());
            return [XMIN + (p.x - OX) / S, YMIN + (H - OY - p.y) / S];
        }

        var dragging = false;
        svg.addEventListener("pointerdown", function (evt) {
            var p = toData(evt);
            if (!p) return;
            svg.parentNode.classList.remove("cg-ball-fresh");
            d = clampBall(p);
            dragging = true;
            if (status) status.setAttribute("aria-live", "off");
            try { svg.setPointerCapture(evt.pointerId); } catch (e) { /* noop */ }
            update(false);
            evt.preventDefault();
        });
        svg.addEventListener("pointermove", function (evt) {
            if (!dragging) return;
            var p = toData(evt);
            if (!p) return;
            d = clampBall(p);
            update(false);
        });
        function endDrag() {
            if (!dragging) return;
            dragging = false;
            if (status) status.setAttribute("aria-live", "polite");
            update(true);
        }
        svg.addEventListener("pointerup", endDrag);
        svg.addEventListener("pointercancel", endDrag);

        handle.addEventListener("keydown", function (evt) {
            var step = 0.06, moved = true;
            svg.parentNode.classList.remove("cg-ball-fresh");
            if (evt.key === "ArrowLeft") d[0] -= step;
            else if (evt.key === "ArrowRight") d[0] += step;
            else if (evt.key === "ArrowUp") d[1] += step;
            else if (evt.key === "ArrowDown") d[1] -= step;
            else if (evt.key === "Home") { d = g0.slice(); }
            else moved = false;
            if (moved) {
                d = clampBall(d);
                update(true);
                evt.preventDefault();
            }
        });
        handle.addEventListener("focus", function () {
            hOuter.setAttribute("stroke", DG);
            hOuter.setAttribute("stroke-width", "2");
        });
        handle.addEventListener("blur", function () {
            hOuter.removeAttribute("stroke");
            hOuter.removeAttribute("stroke-width");
        });

        /* The status keeps the height of its first, longest text, so the
           tool does not shrink when a drag replaces it. */
        var statusInit = status ? status.innerHTML : "";
        function reserveStatus() {
            if (!status) return;
            var c = status.cloneNode(true);
            c.removeAttribute("id"); c.removeAttribute("aria-live");
            c.innerHTML = statusInit;
            c.style.cssText = "position:absolute;visibility:hidden;min-height:0;width:" + status.getBoundingClientRect().width + "px";
            status.parentNode.appendChild(c);
            status.style.minHeight = c.getBoundingClientRect().height + "px";
            status.parentNode.removeChild(c);
        }
        sizeHandle();
        reserveStatus();
        window.addEventListener("resize", function () { sizeHandle(); reserveStatus(); update(false); });
        resetBtn.addEventListener("click", function () {
            /* Fix wave 4: Reset brings back the fresh state, pulse cue included. */
            svg.parentNode.classList.add("cg-ball-fresh");
            d = g0.slice();
            update(false);
            if (status) status.textContent = "";
        });

        update(false);
        var wtDemo = document.getElementById("cgBallDemo");
        if (wtDemo) wtDemo.wtStep = function (ordinal) {
            var n = Math.max(0, ordinal | 0);
            d = n === 0 ? g0.slice() : clampBall([g0[0] + n * 0.15, g0[1] - n * 0.1]);
            update(false);
        };
    })();
    