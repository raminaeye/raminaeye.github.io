
    /* Math kit tool: four draggable panels, folded in from the former
       math-kit page. Vanilla JS, no libraries. Panel (b) is the redesigned
       conflict check: both task pulls are draggable. */
    (function () {
        "use strict";
var NS = "http://www.w3.org/2000/svg";

        function el(name, attrs, parent) {
            var e = document.createElementNS(NS, name);
            for (var k in attrs) { e.setAttribute(k, attrs[k]); }
            parent.appendChild(e);
            return e;
        }
        function txt(parent, x, y, str, fill, size, anchor) {
            var t = el("text", { x: x, y: y, fill: fill, "font-size": size || 12 }, parent);
            if (anchor) { t.setAttribute("text-anchor", anchor); }
            var m = /^([a-z])([0-9])$/.exec(str);
            if (m) {
                /* g1 is drawn g with a lowered 1, the way the prose writes it; the
                   digit keeps the label size so it stays readable on a phone. */
                t.textContent = m[1];
                t.setAttribute("class", "mvar");
                var u = el("tspan", { "baseline-shift": "sub", "font-size": size || 12, "font-style": "normal" }, t);
                u.textContent = m[2];
            } else {
                t.textContent = str;
            }
            return t;
        }
        function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
        /* Shortest length for a dragged arrow, in data units, so it always
           shows a shaft and not just a head; returns the new length. */
        function atLeast(v, minr) {
            var n = Math.hypot(v.x, v.y);
            if (n >= minr) return n;
            if (n < 1e-9) { v.x = minr; v.y = 0; } else { v.x *= minr / n; v.y *= minr / n; }
            return minr;
        }
        /* Largest k in (0, 1] so that every point (ox + k*dx, oy + k*dy)
           stays inside the 300x200 viewBox with the given padding. Used to
           scale a dragged arrow back so it, and any arrow derived from it,
           never leaves its panel. */
        function fitK(ox, oy, pts, pad) {
            var k = 1;
            for (var i = 0; i < pts.length; i++) {
                var dx = pts[i][0], dy = pts[i][1];
                if (dx > 1e-9) k = Math.min(k, (300 - pad - ox) / dx);
                if (dx < -1e-9) k = Math.min(k, (pad - ox) / dx);
                if (dy > 1e-9) k = Math.min(k, (200 - pad - oy) / dy);
                if (dy < -1e-9) k = Math.min(k, (pad - oy) / dy);
            }
            return Math.max(k, 0);
        }
        function f2(v) { return (Math.round(v * 100) / 100).toFixed(2); }
        function f1(v) { return (Math.round(v * 10) / 10).toFixed(1); }
        /* Display form of a formatted number: true minus sign, and no negative zero. */
        function mz(s) { s = String(s); return /^-0(\.0+)?$/.test(s) ? s.slice(1) : s.replace("-", "\u2212"); }

        /* ---------- label placement: no text on text, no text on a shaft it
           does not belong to, always inside the 300x200 viewBox. Candidates
           are tried in order; the first whose padded rect avoids every placed
           rect and every avoid-segment wins. Widths are measured live with
           getComputedTextLength, never guessed. ---------- */
        function labelRect(x, y, w, anchor) {
            var rx = anchor === "end" ? x - w : (anchor === "middle" ? x - w / 2 : x);
            return { x: rx - 7, y: y - 14, w: w + 14, h: 18 };
        }
        function rectsOverlap(a, b) {
            return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
        }
        function segInt(ax, ay, bx, by, cx, cy, dx, dy) {
            var d1x = bx - ax, d1y = by - ay, d2x = dx - cx, d2y = dy - cy;
            var den = d1x * d2y - d1y * d2x;
            if (Math.abs(den) < 1e-12) return false;
            var t = ((cx - ax) * d2y - (cy - ay) * d2x) / den;
            var u = ((cx - ax) * d1y - (cy - ay) * d1x) / den;
            return t >= 0 && t <= 1 && u >= 0 && u <= 1;
        }
        function segHitsRect(x1, y1, x2, y2, r, pad) {
            if (Math.hypot(x2 - x1, y2 - y1) < 1e-9) return false;
            var rx = r.x - pad, ry = r.y - pad, rw = r.w + 2 * pad, rh = r.h + 2 * pad;
            if (x1 > rx && x1 < rx + rw && y1 > ry && y1 < ry + rh) return true;
            if (x2 > rx && x2 < rx + rw && y2 > ry && y2 < ry + rh) return true;
            return segInt(x1, y1, x2, y2, rx, ry, rx + rw, ry) ||
                segInt(x1, y1, x2, y2, rx + rw, ry, rx + rw, ry + rh) ||
                segInt(x1, y1, x2, y2, rx + rw, ry + rh, rx, ry + rh) ||
                segInt(x1, y1, x2, y2, rx, ry + rh, rx, ry);
        }
        function distPtRect(px, py, r) {
            var dx = Math.max(r.x - px, 0, px - (r.x + r.w));
            var dy = Math.max(r.y - py, 0, py - (r.y + r.h));
            return Math.hypot(dx, dy);
        }
        function clampLabelX(x, w, anchor) {
            /* 10-unit margin so no label touches the panel's edge at phone width */
            if (anchor === "end") return clamp(x, w + 10, 290);
            if (anchor === "middle") return clamp(x, w / 2 + 10, 290 - w / 2);
            return clamp(x, 10, 290 - w);
        }
        /* Round 18: a label's measured top and bottom relative to its baseline,
           so a lowered subscript digit counts in its box and stays inside the
           viewBox. Null when the label is not rendered. */
        function labelExt(lab) {
            try {
                var bb = lab.getBBox();
                if (!bb || !bb.height) return null;
                var ly = parseFloat(lab.getAttribute("y")) || 0;
                return { t: bb.y - ly, b: bb.y + bb.height - ly };
            } catch (err) { return null; }
        }
        function evalCandidate(w, c, placed, avoidSegs, ext) {
            var an = c.anchor || "start";
            var x = clampLabelX(c.x, w, an), y = clamp(c.y, 15, 195);
            if (ext) { y = clamp(y, 1 - ext.t, 199 - ext.b); }
            var r = labelRect(x, y, w, an);
            if (ext) {
                var rt = Math.min(r.y, y + ext.t - 1), rb = Math.max(r.y + r.h, y + ext.b + 1);
                r = { x: r.x, y: rt, w: r.w, h: rb - rt };
            }
            var rectOk = true, shaftOk = true, score = 1e9;
            for (var j = 0; j < placed.length; j++) {
                if (rectsOverlap(r, placed[j])) { rectOk = false; break; }
                var dx = Math.max(placed[j].x - (r.x + r.w), r.x - (placed[j].x + placed[j].w), 0);
                var dy = Math.max(placed[j].y - (r.y + r.h), r.y - (placed[j].y + placed[j].h), 0);
                score = Math.min(score, Math.hypot(dx, dy));
            }
            if (avoidSegs) {
                for (var k = 0; k < avoidSegs.length; k++) {
                    var s = avoidSegs[k];
                    /* an avoid entry with cx, cy, rr is a handle ring */
                    if (s.rr ? distPtRect(s.cx, s.cy, r) < s.rr : segHitsRect(s.x1, s.y1, s.x2, s.y2, r, s.pad)) { shaftOk = false; break; }
                }
            }
            return { an: an, x: x, y: y, r: r, rectOk: rectOk, shaftOk: shaftOk, score: score };
        }
        /* Spots around a tip, closest first: four classic spots just clear
           of the handle ring, then rings of centred spots, so a label that
           cannot sit in a classic spot still lands as near its own tip as
           the drawing allows. */
        function nearTip(x, y) {
            var out = [
                { x: x + 24, y: y + 5, anchor: "start" }, { x: x - 24, y: y + 5, anchor: "end" },
                { x: x, y: y - 22, anchor: "middle" }, { x: x, y: y + 31, anchor: "middle" },
                { x: x + 18, y: y - 16, anchor: "start" }, { x: x - 18, y: y - 16, anchor: "end" },
                { x: x + 18, y: y + 28, anchor: "start" }, { x: x - 18, y: y + 28, anchor: "end" }
            ];
            [28, 34, 40, 48, 56, 66].forEach(function (r) {
                for (var a = 0; a < 16; a++) {
                    var t = a * Math.PI / 8;
                    out.push({ x: x + Math.cos(t) * r, y: y + Math.sin(t) * r * 0.8 + 4, anchor: "middle" });
                }
            });
            return out;
        }
        function commitLabel(lab, e, placed) {
            lab.setAttribute("x", e.x.toFixed(1));
            lab.setAttribute("y", e.y.toFixed(1));
            lab.setAttribute("text-anchor", e.an);
            placed.push(e.r);
            return e.r;
        }
        function placeLabel(lab, cands, placed, avoidSegs) {
            var w = lab.getComputedTextLength();
            var ext = labelExt(lab);
            var best = null, bestScore = -1;
            function consider(c) {
                var e = evalCandidate(w, c, placed, avoidSegs, ext);
                if (e.rectOk && e.shaftOk) { return commitLabel(lab, e, placed); }
                /* Last-resort ranking prefers, in order: no label overlap,
                   no shaft hit, then the farthest from the other labels. */
                var s = (e.rectOk ? 1e6 : 0) + (e.shaftOk ? 1e3 : 0) + Math.min(e.score, 999);
                if (s > bestScore) { bestScore = s; best = e; }
                return null;
            }
            var i, a, rad, ang;
            for (i = 0; i < cands.length; i++) {
                var r = consider(cands[i]);
                if (r) return r;
            }
            /* Widen the search before giving up: a ring of extra candidates
               around the first anchor. Only runs when every listed candidate
               failed, so passing states never reach it. */
            if (cands.length) {
                var ax = cands[0].x, ay = cands[0].y;
                for (rad = 34; rad <= 70; rad += 12) {
                    for (a = 0; a < 8; a++) {
                        ang = a * Math.PI / 4 + rad * 0.13;
                        var r2 = consider({
                            x: ax + Math.cos(ang) * rad,
                            y: ay + Math.sin(ang) * rad,
                            anchor: "middle"
                        });
                        if (r2) return r2;
                    }
                }
            }
            return commitLabel(lab, best, placed);
        }


        /* Shared colors. */
        var C = {
            axis: "#c8cfd6",
            blue: "#2980b9",
            purple: "#8e44ad",
            green: "#1e8449",
            orange: "#d35400",
            red: "#c0392b",
            gold: "#b7950b",
            dark: "#2c3e50",
            gray: "#7f8c8d"
        };

        function arrowMarker(svg, id, color) {
            var defs = el("defs", {}, svg);
            var m = el("marker", {
                id: id, markerWidth: 9, markerHeight: 9,
                refX: 8, refY: 4, orient: "auto", markerUnits: "userSpaceOnUse"
            }, defs);
            el("path", { d: "M0,0 L8,4 L0,8 z", fill: color }, m);
        }

        /* Attach drag-anywhere-on-svg: pointer down jumps the point there. */
        function makeDraggable(svg, toData, onPoint) {
            var dragging = false;
            function fromEvent(e) {
                var r = svg.getBoundingClientRect();
                var px = (e.clientX - r.left) / r.width * 300;
                var py = (e.clientY - r.top) / r.height * 200;
                onPoint(toData(px, py));
            }
            svg.addEventListener("pointerdown", function (e) {
                dragging = true;
                try { svg.setPointerCapture(e.pointerId); } catch (err) {}
                fromEvent(e);
                e.preventDefault();
            });
            svg.addEventListener("pointermove", function (e) {
                if (dragging) { fromEvent(e); }
            });
            function stop() { dragging = false; }
            svg.addEventListener("pointerup", stop);
            svg.addEventListener("pointercancel", stop);
            svg.style.touchAction = "none";
            svg.style.cursor = "grab";
        }

        function axes(g, w, h, ox, oy) {
            el("line", { x1: 0, y1: oy, x2: w, y2: oy, stroke: C.axis, "stroke-width": 1 }, g);
            el("line", { x1: ox, y1: 0, x2: ox, y2: h, stroke: C.axis, "stroke-width": 1 }, g);
        }

        function handle(g, color) {
            var ring = el("circle", { r: 15, fill: "none", stroke: color, "stroke-width": 2, "class": "mk-pulse" }, g);
            var dot = el("circle", { r: 9, fill: color, "fill-opacity": 0.35, stroke: color, "stroke-width": 2.5 }, g);
            return {
                place: function (x, y) {
                    ring.setAttribute("cx", x); ring.setAttribute("cy", y);
                    dot.setAttribute("cx", x); dot.setAttribute("cy", y);
                }
            };
        }

        function arrow(g, markerId, color, width) {
            var ln = el("line", { stroke: color, "stroke-width": width || 3, "marker-end": "url(#" + markerId + ")" }, g);
            return {
                set: function (x1, y1, x2, y2) {
                    ln.setAttribute("x1", x1); ln.setAttribute("y1", y1);
                    ln.setAttribute("x2", x2); ln.setAttribute("y2", y2);
                    /* A zero-length arrow would still draw its head, so it is hidden. */
                    ln.style.display = Math.hypot(x2 - x1, y2 - y1) < 0.5 ? "none" : "";
                }
            };
        }

        /* ---------------- Figure 9: dot product (old panel b) ---------------- */
        var B = (function () {
            var svg = document.getElementById("mkDotSvg");
            var read = document.getElementById("mkDotRead");
            var W = 300, H = 200, OX = 150, OY = 110, S = 30, MAXR = 3.9;
            /* Both task pulls are draggable: this panel is the standard
               conflict check on every pair of task gradients. */
            var g1 = { x: 3, y: 1 };
            var g2 = { x: -1, y: 2 };
            var g = el("g", {}, svg);
            arrowMarker(svg, "mkBHead1", C.purple);
            arrowMarker(svg, "mkBHead2", C.green);
            /* The average's head: darker gray with a 2 px white casing
               (paint-order stroke), so it separates from the axis and from
               a task arrow it lies on. */
            (function () {
                var defs = el("defs", {}, svg);
                var m = el("marker", {
                    id: "mkBHeadAvg", markerWidth: 9, markerHeight: 9,
                    refX: 8, refY: 4, orient: "auto", markerUnits: "userSpaceOnUse",
                    style: "overflow:visible"
                }, defs);
                el("path", { d: "M0,0 L8,4 L0,8 z", "class": "mk-avghead" }, m);
                /* The casing head rides on the white underlay, which stops 7
                   short of the tip, so its tip is set 7 past the line end. */
                var mc = el("marker", {
                    id: "mkBHeadAvgCase", markerWidth: 9, markerHeight: 9,
                    refX: 1, refY: 4, orient: "auto", markerUnits: "userSpaceOnUse",
                    style: "overflow:visible"
                }, defs);
                el("path", { d: "M0,0 L8,4 L0,8 z", "class": "mk-avgheadcase" }, mc);
            })();
            axes(g, W, H, OX, OY);
            /* The faded gray arrow is the average of the two pulls, the
               direction the verdict is about. Its tip is halfway between the
               two tips, so it always stays inside the panel. */
            /* The angle arc between g1 and g2 at the origin takes the verdict's
               colour: green when they agree, orange or red when the angle is
               obtuse and they fight, gray at a right angle. */
            var angArc = el("path", { fill: "none", "stroke-width": 3, "stroke-linecap": "round" }, g);
            var avgLn = el("line", { "class": "mk-avgline", "marker-end": "url(#mkBHeadAvg)" }, g);
            var labAvg = txt(g, 0, 0, "average", C.gray, 13);
            labAvg.style.fill = "#5d6d7e";
            labAvg.setAttribute("font-weight", "600");
            /* White halo so an axis line under the label never cuts it. */
            labAvg.setAttribute("stroke", "#ffffff");
            labAvg.setAttribute("stroke-width", "3.5");
            labAvg.setAttribute("stroke-linejoin", "round");
            labAvg.setAttribute("paint-order", "stroke");
            var ar1 = arrow(g, "mkBHead1", C.purple, 3);
            var ar2 = arrow(g, "mkBHead2", C.green, 3);
            var hd1 = handle(g, C.purple);
            var hd2 = handle(g, C.green);
            /* The average is drawn above both task arrows and both handles:
               when the pulls point opposite ways it lies along the longer one,
               and when its tip sits near a handle it would otherwise vanish
               under it. A very short average draws as a dot in its color. */
            /* White underlay under the average's shaft: the 2 px casing. It
               stops at the head's base, where the head's own casing takes over. */
            var avgCase = el("line", { "class": "mk-avgcase", "marker-end": "url(#mkBHeadAvgCase)" }, g);
            g.appendChild(avgLn);
            var avgDot = el("circle", { r: 4, "class": "mk-avgdot" }, g);
            /* Thin leader in the average's color, used when the label has no
               clean spot beside the arrow; and the corner key's swatch arrow. */
            var avgLead = el("line", { "class": "mk-avglead" }, g);
            var avgKey = el("line", { "marker-end": "url(#mkBHeadAvg)", "class": "mk-avgkey" }, g);
            g.appendChild(labAvg);
            var lab1 = txt(g, 0, 0, "g1", C.purple, 13);
            var lab2 = txt(g, 0, 0, "g2", C.green, 13);
            lab1.setAttribute("font-weight", "600");
            lab2.setAttribute("font-weight", "600");

            function tipPt(p) { return { x: OX + p.x * S, y: OY - p.y * S }; }

            function update() {
                var n1 = Math.hypot(g1.x, g1.y);
                if (n1 > MAXR) { g1.x *= MAXR / n1; g1.y *= MAXR / n1; n1 = MAXR; }
                n1 = atLeast(g1, 0.8);
                var n2 = Math.hypot(g2.x, g2.y);
                if (n2 > MAXR) { g2.x *= MAXR / n2; g2.y *= MAXR / n2; n2 = MAXR; }
                n2 = atLeast(g2, 0.8);
                var kB1 = fitK(OX, OY, [[g1.x * S, -g1.y * S]], 16);
                if (kB1 < 1) { g1.x *= kB1; g1.y *= kB1; n1 *= kB1; }
                var kB2 = fitK(OX, OY, [[g2.x * S, -g2.y * S]], 16);
                if (kB2 < 1) { g2.x *= kB2; g2.y *= kB2; n2 *= kB2; }
                var t1 = tipPt(g1), t2 = tipPt(g2);
                ar1.set(OX, OY, t1.x, t1.y);
                ar2.set(OX, OY, t2.x, t2.y);
                hd1.place(t1.x, t1.y);
                hd2.place(t2.x, t2.y);
                var am = { x: (t1.x + t2.x) / 2, y: (t1.y + t2.y) / 2 };
                /* The average is drawn in every state: it is the direction the
                   verdict is about. Under 10 units it is a dot in its color, so
                   a nearly cancelling pair still shows where the average sits. */
                var aLen0 = Math.hypot(am.x - OX, am.y - OY);
                var avgAsDot = aLen0 < 10;
                avgLn.setAttribute("x1", OX); avgLn.setAttribute("y1", OY);
                avgLn.setAttribute("x2", am.x); avgLn.setAttribute("y2", am.y);
                avgLn.style.display = avgAsDot ? "none" : "";
                if (!avgAsDot) {
                    var cK = Math.max(0, aLen0 - 7) / aLen0;
                    avgCase.setAttribute("x1", OX); avgCase.setAttribute("y1", OY);
                    avgCase.setAttribute("x2", (OX + (am.x - OX) * cK).toFixed(1));
                    avgCase.setAttribute("y2", (OY + (am.y - OY) * cK).toFixed(1));
                }
                avgCase.style.display = avgAsDot ? "none" : "";
                avgDot.setAttribute("cx", am.x.toFixed(1)); avgDot.setAttribute("cy", am.y.toFixed(1));
                avgDot.style.display = avgAsDot ? "" : "none";
                avgLead.style.display = "none";
                avgKey.style.display = "none";
                labAvg.style.display = "";
                var avgSeg = avgAsDot ? [{ cx: am.x, cy: am.y, rr: 7 }] : [{ x1: OX, y1: OY, x2: am.x, y2: am.y, pad: 3 }];
                var arcR = Math.min(22, 0.6 * Math.min(n1, n2) * S);
                if (!avgAsDot) { arcR = Math.max(8, Math.min(arcR, 0.6 * aLen0)); }
                avgSeg = avgSeg.concat([{ cx: OX, cy: OY, rr: arcR + 4 }]);
                /* Labels: g1 is placed first, but still dodges the g2 arrow;
                   the g2 label then tries spots around the g2 tip and takes
                   the first one that overlaps neither the g1 label nor either
                   arrow shaft, so the arrows can cross without the labels
                   ever stacking or sitting on a shaft. */
                var placedB = [];
                placeLabel(lab1, [
                    { x: t1.x + 20, y: t1.y - 16, anchor: "start" },
                    { x: t1.x + 20, y: t1.y + 28, anchor: "start" },
                    { x: t1.x - 20, y: t1.y - 16, anchor: "end" },
                    { x: t1.x - 20, y: t1.y + 28, anchor: "end" }
                ].concat(nearTip(t1.x, t1.y)), placedB, [
                    { x1: OX, y1: OY, x2: t2.x, y2: t2.y, pad: 6 },
                    { x1: OX, y1: OY, x2: t1.x, y2: t1.y, pad: 2 },
                    { x1: 0, y1: OY, x2: W, y2: OY, pad: 1 },
                    { x1: OX, y1: 0, x2: OX, y2: H, pad: 1 },
                    { cx: t1.x, cy: t1.y, rr: 19 },
                    { cx: t2.x, cy: t2.y, rr: 19 }
                ].concat(avgSeg));
                placeLabel(lab2, [
                    { x: t2.x + 20, y: t2.y - 16, anchor: "start" },
                    { x: t2.x + 20, y: t2.y + 28, anchor: "start" },
                    { x: t2.x - 20, y: t2.y - 16, anchor: "end" },
                    { x: t2.x - 20, y: t2.y + 28, anchor: "end" },
                    { x: t2.x, y: t2.y + 36, anchor: "middle" }
                ].concat(nearTip(t2.x, t2.y)), placedB, [
                    { x1: OX, y1: OY, x2: t1.x, y2: t1.y, pad: 7 },
                    { x1: OX, y1: OY, x2: t2.x, y2: t2.y, pad: 2 },
                    { x1: 0, y1: OY, x2: W, y2: OY, pad: 1 },
                    { x1: OX, y1: 0, x2: OX, y2: H, pad: 1 },
                    { cx: t1.x, cy: t1.y, rr: 19 },
                    { cx: t2.x, cy: t2.y, rr: 19 }
                ].concat(avgSeg));
                {
                    /* The average's label goes last, beside its own arrow:
                       spots past its tip first, then either side of its
                       shaft from the tip back to 40% of its length. A spot
                       counts only when its box keeps 5 px outside both
                       handle rings (ring edge at 16), 3 px off every shaft
                       and the angle arc, clear of the g1 and g2 labels, and
                       within 14 px of the average arrow (the box carries a
                       7 px margin); of the spots that pass, the one
                       closest to the arrow wins. With no such spot the
                       label moves farther out with a thin leader that lands
                       on the arrow, or into a corner key; the arrow itself
                       always stays drawn. */
                    var wA = labAvg.getComputedTextLength();
                    var aLen = Math.hypot(am.x - OX, am.y - OY) || 1;
                    var aux = (am.x - OX) / aLen, auy = (am.y - OY) / aLen;
                    var anx = -auy, any = aux;
                    var aSpot = function (x, y, nx, ny) {
                        var an = nx > 0.35 ? "start" : (nx < -0.35 ? "end" : "middle");
                        return { x: x, y: y + (an === "middle" ? (ny > 0 ? 13 : -3) : 5), anchor: an };
                    };
                    var aCands = [];
                    for (var aai = 0; aai < 24; aai++) {
                        var aca = Math.cos(aai * Math.PI / 12), asa = Math.sin(aai * Math.PI / 12);
                        if (aca * aux + asa * auy < -0.2) continue;
                        [6, 10, 14, 18, 24].forEach(function (off) {
                            aCands.push(aSpot(am.x + aca * off, am.y + asa * off, aca, asa));
                        });
                    }
                    [1, 0.85, 0.7, 0.55, 0.4].forEach(function (f) {
                        [6, 10, 14, 18, 24, 30].forEach(function (off) {
                            [1, -1].forEach(function (sg) {
                                aCands.push(aSpot(OX + (am.x - OX) * f + sg * anx * off, OY + (am.y - OY) * f + sg * any * off, sg * anx, sg * any));
                            });
                        });
                    });
                    var aAvoid = [
                        avgAsDot ? { cx: am.x, cy: am.y, rr: 7 } : { x1: OX, y1: OY, x2: am.x, y2: am.y, pad: 2 },
                        { x1: OX, y1: OY, x2: t1.x, y2: t1.y, pad: 3 },
                        { x1: OX, y1: OY, x2: t2.x, y2: t2.y, pad: 3 },
                        { cx: t1.x, cy: t1.y, rr: 21 },
                        { cx: t2.x, cy: t2.y, rr: 21 },
                        { cx: OX, cy: OY, rr: arcR + 3 }
                    ];
                    var aDone = null, aBest = null, aBestD = 1e9;
                    for (var aci = 0; aci < aCands.length; aci++) {
                        var ae = evalCandidate(wA, aCands[aci], placedB, aAvoid);
                        if (!ae.rectOk || !ae.shaftOk) continue;
                        var aNear = 1e9;
                        for (var sf = 0.4; sf <= 1.0001; sf += 0.05) {
                            aNear = Math.min(aNear, distPtRect(OX + (am.x - OX) * sf, OY + (am.y - OY) * sf, ae.r));
                        }
                        if (avgAsDot) { aNear = Math.max(0, distPtRect(am.x, am.y, ae.r) - 4); }
                        if (aNear <= 12 && aNear < aBestD - 0.5) { aBest = ae; aBestD = aNear; }
                    }
                    if (aBest) { aDone = commitLabel(labAvg, aBest, placedB); labAvg.setAttribute("data-place", "spot"); }
                    /* Points on the angle arc, so a leader or the key never
                       crosses it (the arc only spans the angle between g1 and g2). */
                    var arcPts = [];
                    var pa = Math.atan2(-g1.y, g1.x), pb = Math.atan2(-g2.y, g2.x), pd = pb - pa;
                    while (pd > Math.PI) { pd -= 2 * Math.PI; }
                    while (pd <= -Math.PI) { pd += 2 * Math.PI; }
                    for (var pk = 0; pk <= 24; pk++) {
                        arcPts.push({ x: OX + arcR * Math.cos(pa + pd * pk / 24), y: OY + arcR * Math.sin(pa + pd * pk / 24) });
                    }
                    var segDist = function (ax, ay, bx, by, cx, cy, dx, dy) {
                        if (segInt(ax, ay, bx, by, cx, cy, dx, dy)) return 0;
                        var pt = function (px, py, x1, y1, x2, y2) {
                            var vx = x2 - x1, vy = y2 - y1, L2 = vx * vx + vy * vy;
                            var t = L2 ? clamp(((px - x1) * vx + (py - y1) * vy) / L2, 0, 1) : 0;
                            return Math.hypot(px - x1 - t * vx, py - y1 - t * vy);
                        };
                        return Math.min(pt(ax, ay, cx, cy, dx, dy), pt(bx, by, cx, cy, dx, dy), pt(cx, cy, ax, ay, bx, by), pt(dx, dy, ax, ay, bx, by));
                    };
                    /* A line drawn from (x1, y1) to (x2, y2) is clear when it keeps
                       2 px outside both handle rings, 2.5 px off the g1 and g2
                       shafts and the arc, off the g1 and g2 labels, and never
                       along an axis. skipEnd
                       units at its far end are exempt from the shaft test, so a
                       leader may land on an average that lies along a shaft. */
                    var lineClear = function (x1, y1, x2, y2, skipEnd) {
                        var L = Math.hypot(x2 - x1, y2 - y1) || 1, k = Math.max(0, (L - skipEnd) / L);
                        var ex = x1 + (x2 - x1) * k, ey = y1 + (y2 - y1) * k;
                        /* never along an axis line, where it would read as the axis */
                        if (Math.max(Math.abs(x1 - OX), Math.abs(x2 - OX)) < 6) return false;
                        if (Math.max(Math.abs(y1 - OY), Math.abs(y2 - OY)) < 6) return false;
                        if (segDist(x1, y1, x2, y2, t1.x, t1.y, t1.x, t1.y) < 18) return false;
                        if (segDist(x1, y1, x2, y2, t2.x, t2.y, t2.x, t2.y) < 18) return false;
                        if (segDist(x1, y1, ex, ey, OX, OY, t1.x, t1.y) < 2.5) return false;
                        if (segDist(x1, y1, ex, ey, OX, OY, t2.x, t2.y) < 2.5) return false;
                        for (var q = 0; q < arcPts.length; q++) {
                            if (segDist(x1, y1, x2, y2, arcPts[q].x, arcPts[q].y, arcPts[q].x, arcPts[q].y) < 3) return false;
                        }
                        for (var q2 = 0; q2 < placedB.length; q2++) {
                            if (segHitsRect(x1, y1, x2, y2, placedB[q2], 0)) return false;
                        }
                        return true;
                    };
                    var rectArcOk = function (r) {
                        for (var q = 0; q < arcPts.length; q++) { if (distPtRect(arcPts[q].x, arcPts[q].y, r) < 1) return false; }
                        return true;
                    };
                    if (!aDone) {
                        /* Leader: the closest legal spot farther out, joined to the
                           nearest point of the arrow (or the dot's edge). */
                        var lBest = null, lLen = 1e9, lP = null, lQ = null;
                        var qs = [];
                        if (avgAsDot) { qs.push({ x: am.x, y: am.y, dot: true }); }
                        else { for (var qf = 0.35; qf <= 1.0001; qf += 0.05) { qs.push({ x: OX + (am.x - OX) * qf, y: OY + (am.y - OY) * qf }); } }
                        for (var gy = 15; gy <= 195; gy += 6) {
                            for (var gx = 10; gx <= 290; gx += 8) {
                                var le = evalCandidate(wA, { x: gx, y: gy, anchor: "middle" }, placedB, aAvoid);
                                if (!le.rectOk || !le.shaftOk || !rectArcOk(le.r)) continue;
                                var inr = { x: le.r.x + 6, y: le.r.y + 3, w: le.r.w - 12, h: le.r.h - 5 };
                                for (var qi = 0; qi < qs.length; qi++) {
                                    var Q = qs[qi];
                                    var Px = clamp(Q.x, inr.x, inr.x + inr.w), Py = clamp(Q.y, inr.y, inr.y + inr.h);
                                    var d = Math.hypot(Q.x - Px, Q.y - Py);
                                    if (d < 6 || d > 120 || d >= lLen) continue;
                                    var Qx = Q.x, Qy = Q.y;
                                    if (Q.dot) { Qx = Q.x + (Px - Q.x) * 4 / d; Qy = Q.y + (Py - Q.y) * 4 / d; }
                                    if (!lineClear(Px, Py, Qx, Qy, Q.dot ? 0 : 3)) continue;
                                    lBest = le; lLen = d; lP = { x: Px, y: Py }; lQ = { x: Qx, y: Qy };
                                }
                            }
                        }
                        if (lBest) {
                            aDone = commitLabel(labAvg, lBest, placedB);
                            labAvg.setAttribute("data-place", "leader");
                            avgLead.setAttribute("x1", lP.x.toFixed(1)); avgLead.setAttribute("y1", lP.y.toFixed(1));
                            avgLead.setAttribute("x2", lQ.x.toFixed(1)); avgLead.setAttribute("y2", lQ.y.toFixed(1));
                            avgLead.style.display = "";
                        }
                    }
                    if (!aDone) {
                        /* Corner key: a swatch arrow in the average's color and
                           the word, in the first clear corner. */
                        var kw = 20 + wA;
                        var corners = [[12, 20], [288 - kw, 20], [12, 190], [288 - kw, 190]];
                        var kc = corners[0];
                        for (var ci = 0; ci < corners.length; ci++) {
                            var cx0 = corners[ci][0], cy0 = corners[ci][1];
                            var kr = { x: cx0 - 4, y: cy0 - 14, w: kw + 8, h: 18 };
                            var kOk = rectArcOk(kr);
                            for (var cj = 0; cj < placedB.length && kOk; cj++) { if (rectsOverlap(kr, placedB[cj])) kOk = false; }
                            for (var ck = 0; ck < aAvoid.length && kOk; ck++) {
                                var s = aAvoid[ck];
                                if (s.rr ? distPtRect(s.cx, s.cy, kr) < s.rr : segHitsRect(s.x1, s.y1, s.x2, s.y2, kr, s.pad)) kOk = false;
                            }
                            if (kOk) { kc = corners[ci]; break; }
                        }
                        avgKey.setAttribute("x1", kc[0]); avgKey.setAttribute("y1", kc[1] - 4);
                        avgKey.setAttribute("x2", kc[0] + 16); avgKey.setAttribute("y2", kc[1] - 4);
                        avgKey.style.display = "";
                        labAvg.setAttribute("x", kc[0] + 20); labAvg.setAttribute("y", kc[1]);
                        labAvg.setAttribute("text-anchor", "start");
                        labAvg.setAttribute("data-place", "key");
                    }
                }
                var dot = g1.x * g2.x + g1.y * g2.y;
                var word, wcolor, cosTxt;
                /* Thresholds match the 2-decimal display: only an arrow whose length shows
                   as 0.00 counts as zero; a dot product or a cosine that shows as 0.00 gets
                   the right-angle verdict (round 18), so the verdict never contradicts the
                   printed cosine; otherwise the verdict follows the sign of the dot product. */
                if (n1 < 0.005 || n2 < 0.005) {
                    word = "no direction";
                    wcolor = C.gray;
                    cosTxt = "n/a";
                } else {
                    var cos = dot / (n1 * n2);
                    /* The sum g1 + g2 scores |g1|^2 + dot for task 1 and
                       |g2|^2 + dot for task 2, so a step against it raises task j's loss
                       only when dot < -|gj|^2. A negative dot alone only
                       means the pulls partly oppose each other. */
                    var sc1 = n1 * n1 + dot, sc2 = n2 * n2 + dot;
                    if (Math.abs(cos) < 0.005) { word = "both fall"; wcolor = C.gray; cosTxt = f2(Math.abs(cos)); }
                    else if (dot >= 0.005) { word = "both fall"; wcolor = C.green; cosTxt = f2(cos); }
                    else if (dot <= -0.005) {
                        cosTxt = f2(cos);
                                                var sx = g1.x + g2.x, sy = g1.y + g2.y;
                        /* A cosine displayed as -1.00 with neither task raised means nearly equal,
                           nearly opposite pulls: that reads as cancelling, never as partly opposing. */
                        /* A rising loss is checked first: "they cancel" is said only when
                           neither score is negative (recheck-5), so a near-opposite pair that
                           still raises one loss reads red, matching the caption. */
                        if (sc1 < -0.005) { word = "loss 1 rises"; wcolor = C.red; }
                        else if (sc2 < -0.005) { word = "loss 2 rises"; wcolor = C.red; }
                        else if (Math.sqrt(sx * sx + sy * sy) < 0.05 * Math.max(n1, n2) || cosTxt === "-1.00") { word = "they cancel"; wcolor = C.orange; }
                        else if (sc1 <= 0.005) { word = "loss 1 flat"; wcolor = C.orange; }
                        else if (sc2 <= 0.005) { word = "loss 2 flat"; wcolor = C.orange; }
                        else { word = "both still fall"; wcolor = C.orange; }
                    }
                    else { word = "both fall"; wcolor = C.gray; cosTxt = f2(cos); }
                }
                if (n1 < 0.005 || n2 < 0.005) { angArc.style.display = "none"; }
                else {
                    var aA = Math.atan2(-g1.y, g1.x), aB = Math.atan2(-g2.y, g2.x), dA = aB - aA;
                    while (dA > Math.PI) { dA -= 2 * Math.PI; }
                    while (dA <= -Math.PI) { dA += 2 * Math.PI; }
                    angArc.setAttribute("d", "M " + (OX + arcR * Math.cos(aA)).toFixed(1) + " " + (OY + arcR * Math.sin(aA)).toFixed(1) +
                        " A " + arcR.toFixed(1) + " " + arcR.toFixed(1) + " 0 0 " + (dA > 0 ? 1 : 0) + " " +
                        (OX + arcR * Math.cos(aB)).toFixed(1) + " " + (OY + arcR * Math.sin(aB)).toFixed(1));
                    angArc.setAttribute("stroke", wcolor);
                    angArc.style.display = "";
                }
                read.innerHTML = "dot product <strong>" + mz(f2(dot)) + "</strong> &rarr; <span style=\"color:" + wcolor + ";font-weight:700\">" + word +
                    "</span>";
            }
            /* Both arrows are draggable: the press grabs whichever arrowhead
               is nearer, and that arrow jumps to the press point, matching the
               drag-anywhere behavior of the other panels. */
            var dragWhich = 0;
            function pointFromEvent(e) {
                var r = svg.getBoundingClientRect();
                return {
                    x: (e.clientX - r.left) / r.width * 300,
                    y: (e.clientY - r.top) / r.height * 200
                };
            }
            function setArrow(which, px, py) {
                var p = { x: (px - OX) / S, y: (OY - py) / S };
                if (which === 1) { g1 = p; } else { g2 = p; }
                update();
            }
            svg.addEventListener("pointerdown", function (e) {
                var p = pointFromEvent(e);
                var t1 = tipPt(g1), t2 = tipPt(g2);
                var d1 = Math.hypot(p.x - t1.x, p.y - t1.y);
                var d2 = Math.hypot(p.x - t2.x, p.y - t2.y);
                dragWhich = (d1 <= d2) ? 1 : 2;
                try { svg.setPointerCapture(e.pointerId); } catch (err) {}
                setArrow(dragWhich, p.x, p.y);
                e.preventDefault();
            });
            svg.addEventListener("pointermove", function (e) {
                if (!dragWhich) return;
                var p = pointFromEvent(e);
                setArrow(dragWhich, p.x, p.y);
            });
            function stopDrag() { dragWhich = 0; }
            svg.addEventListener("pointerup", stopDrag);
            svg.addEventListener("pointercancel", stopDrag);
            svg.style.touchAction = "none";
            svg.style.cursor = "grab";
            /* Keyboard path: arrow keys move the g1 tip, Shift with an arrow key moves the g2 tip. */
            svg.setAttribute("tabindex", "0");
            svg.addEventListener("keydown", function (e) {
                var k = { ArrowLeft: [-0.2, 0], ArrowRight: [0.2, 0], ArrowUp: [0, 0.2], ArrowDown: [0, -0.2] }[e.key];
                if (!k) return;
                var p = e.shiftKey ? g2 : g1;
                var q = { x: p.x + k[0], y: p.y + k[1] };
                if (e.shiftKey) { g2 = q; } else { g1 = q; }
                update();
                e.preventDefault();
            });
            update();
            return { reset: function () { g1 = { x: 3, y: 1 }; g2 = { x: -1, y: 2 }; update(); }, step: function (n) { g1 = { x: 3, y: 1 - Math.max(0, n) * 0.4 }; update(); } };
        })();

        /* ---------------- Figure 10: projection (old panel c) ---------------- */
        var Pc = (function () {
            var svg = document.getElementById("mkProjSvg");
            var read = document.getElementById("mkProjRead");
            var W = 300, H = 200, OX = 150, OY = 110, S = 30, MAXR = 3.9;
            var g1 = { x: 3, y: -1 };
            var g2 = { x: -1, y: 2 };
            var g = el("g", {}, svg);
            arrowMarker(svg, "mkCHead1", C.purple);
            arrowMarker(svg, "mkCHead2", C.green);
            arrowMarker(svg, "mkCHeadS", C.orange);
            axes(g, W, H, OX, OY);
            function P(p) { return { x: OX + p.x * S, y: OY - p.y * S }; }
            var n2 = Math.hypot(g2.x, g2.y);
            var u2 = { x: g2.x / n2, y: g2.y / n2 };
            var ext = el("line", { stroke: C.green, "stroke-width": 1.5, "stroke-dasharray": "4 5", "stroke-opacity": 0.45 }, g);
            var kE = 1.9 * fitK(OX, OY, [[g2.x * 1.9 * S, -g2.y * 1.9 * S], [-g2.x * 1.9 * S, g2.y * 1.9 * S]], 2);
            var e1 = P({ x: g2.x * kE, y: g2.y * kE }), e2 = P({ x: -g2.x * kE, y: -g2.y * kE });
            ext.setAttribute("x1", e1.x); ext.setAttribute("y1", e1.y);
            ext.setAttribute("x2", e2.x); ext.setAttribute("y2", e2.y);
            var ar2 = arrow(g, "mkCHead2", C.green, 3);
            var ar1 = arrow(g, "mkCHead1", C.purple, 3);
            var sh = arrow(g, "mkCHeadS", C.orange, 5);
            var shDot = el("circle", { r: 5, fill: C.orange, stroke: "#ffffff", "stroke-width": 1.5 }, g);
            var drop = el("line", { stroke: C.blue, "stroke-width": 2.5 }, g);
            var ra = el("polyline", { fill: "none", stroke: C.dark, "stroke-width": 1.5 }, g);
            var hd = handle(g, C.purple);
            /* Layers: the shadow's shaft draws above the g1 handle, so a short
               shadow under the handle stays visible, but under the g2 and g1
               arrows, so it never paints over either input. The g2 and shadow
               heads are separate tiny segments on top, so each head shows
               even where it lies on another arrow's shaft. */
            var shLine = g.querySelector('line[marker-end="url(#mkCHeadS)"]');
            var ln2 = g.querySelector('line[marker-end="url(#mkCHead2)"]');
            var ln1 = g.querySelector('line[marker-end="url(#mkCHead1)"]');
            shLine.removeAttribute("marker-end");
            ln2.removeAttribute("marker-end");
            var g2Head = el("line", { stroke: C.green, "stroke-width": 1, "marker-end": "url(#mkCHead2)" }, g);
            var shHead = el("line", { stroke: C.orange, "stroke-width": 1, "marker-end": "url(#mkCHeadS)" }, g);
            g.appendChild(shLine);
            g.appendChild(ln2);
            g.appendChild(ln1);
            g.appendChild(g2Head);
            g.appendChild(shHead);
            g.appendChild(shDot);
            var lab2 = txt(g, 0, 0, "g2", C.green, 13);
            var lab1 = txt(g, 0, 0, "g1", C.purple, 13);
            var labS = txt(g, 0, 0, "projection", C.orange, 13);
            var labL = txt(g, 0, 0, "remainder", C.blue, 13);
            lab2.setAttribute("font-weight", "600");
            lab1.setAttribute("font-weight", "600");
            labS.setAttribute("font-weight", "600");
            labL.setAttribute("font-weight", "600");

            function update() {
                var n = Math.hypot(g1.x, g1.y);
                if (n > MAXR) { g1.x *= MAXR / n; g1.y *= MAXR / n; n = MAXR; }
                n = atLeast(g1, 0.8);
                /* The shadow scales with g1, so shrinking g1 until both its
                   tip and the shadow's tip fit keeps every arrow in the panel. */
                var tC = (g1.x * g2.x + g1.y * g2.y) / (g2.x * g2.x + g2.y * g2.y);
                var kC = fitK(OX, OY, [[g1.x * S, -g1.y * S], [tC * g2.x * S, -tC * g2.y * S]], 16);
                if (kC < 1) { g1.x *= kC; g1.y *= kC; n *= kC; }
                var dot = g1.x * g2.x + g1.y * g2.y;
                var n2sq = g2.x * g2.x + g2.y * g2.y;
                var t = dot / n2sq;
                var sw = { x: t * g2.x, y: t * g2.y };
                var left = { x: g1.x - sw.x, y: g1.y - sw.y };
                var p1 = P(g1), p2 = P(g2), ps = P(sw);
                var g2p = P(g2);
                ar2.set(OX, OY, g2p.x, g2p.y);
                g2Head.setAttribute("x1", g2p.x - u2.x); g2Head.setAttribute("y1", g2p.y + u2.y);
                g2Head.setAttribute("x2", g2p.x); g2Head.setAttribute("y2", g2p.y);
                ar1.set(OX, OY, p1.x, p1.y);
                /* When g1 lies on g2's line, g1 and the projection would both
                   cover g2: g1 then draws under g2 as a wide purple outline,
                   and the projection runs 7 px beside the line, so all three
                   stay visible. */
                var remPx = Math.hypot(p1.x - ps.x, p1.y - ps.y);
                var onLine = remPx < 6;
                var ofx = onLine ? 7 * u2.y : 0, ofy = onLine ? 7 * u2.x : 0;
                if (onLine) {
                    ln1.setAttribute("stroke-width", 7);
                    g.insertBefore(ln1, ln2);
                } else {
                    ln1.setAttribute("stroke-width", 3);
                    g.insertBefore(ln1, g2Head);
                }
                sh.set(OX + ofx, OY + ofy, ps.x + ofx, ps.y + ofy);
                var shLen0 = Math.hypot(ps.x - OX, ps.y - OY);
                var shShown = shLen0 >= 20;
                shLine.style.display = shShown ? "" : "none";
                /* When the shadow's tip lands on g2's tip or on g1's tip (g1
                   along g2), the shadow equals that arrow there: its own head
                   and tip dot step aside so the other arrow's head stays in
                   view, and the orange shaft under it still shows the shadow. */
                var shOnHead = shShown && !onLine && (Math.hypot(ps.x - g2p.x, ps.y - g2p.y) < 13 ||
                    Math.hypot(ps.x - p1.x, ps.y - p1.y) < 17);
                shHead.setAttribute("x1", ps.x + ofx - (ps.x - OX) / (shLen0 || 1));
                shHead.setAttribute("y1", ps.y + ofy - (ps.y - OY) / (shLen0 || 1));
                shHead.setAttribute("x2", ps.x + ofx); shHead.setAttribute("y2", ps.y + ofy);
                shHead.style.display = shShown && !shOnHead ? "" : "none";
                shDot.style.display = shOnHead ? "none" : "";
                ra.style.display = Math.hypot(p1.x - ps.x, p1.y - ps.y) < 14 ? "none" : "";
                labS.style.display = "";
                shDot.setAttribute("cx", ps.x + ofx); shDot.setAttribute("cy", ps.y + ofy);
                drop.style.display = remPx < 2 ? "none" : "";
                drop.setAttribute("x1", p1.x); drop.setAttribute("y1", p1.y);
                drop.setAttribute("x2", ps.x); drop.setAttribute("y2", ps.y);
                /* right-angle marker at the shadow tip */
                var ux = u2.x, uy = u2.y, q = 7;
                var c1 = { x: ps.x + ux * q, y: ps.y - uy * q };
                var c2 = { x: ps.x + (ux - uy) * q, y: ps.y - (uy + ux) * q };
                var c3 = { x: ps.x - uy * q, y: ps.y - ux * q };
                ra.setAttribute("points",
                    c1.x + "," + c1.y + " " + c2.x + "," + c2.y + " " + c3.x + "," + c3.y);
                hd.place(p1.x, p1.y);
                /* Labels: g2 is fixed so its label is placed first. The g1 label
                   tries spots around the g1 tip. The shadow label rides beside
                   the shadow arrow, offset perpendicular from its tip, facing
                   away from g1; when the shadow collapses to a dot it parks
                   away from g1 instead. Each takes the first spot that
                   overlaps neither the other labels nor any arrow shaft, so
                   the coincident-arrow case stays legible too. */
                var placedC = [];
                /* g2 is fixed, but its label still dodges the dragged g1
                   arrow, the drop line, and the shadow arrow. */
                placeLabel(lab2, [
                    { x: g2p.x - 30, y: g2p.y - 10, anchor: "start" },
                    { x: g2p.x + 18, y: g2p.y - 10, anchor: "start" },
                    { x: g2p.x - 30, y: g2p.y + 26, anchor: "start" },
                    { x: g2p.x + 18, y: g2p.y + 26, anchor: "start" }
                ].concat(nearTip(g2p.x, g2p.y)), placedC, [
                    { x1: OX, y1: OY, x2: p1.x, y2: p1.y, pad: 6 },
                    { x1: p1.x, y1: p1.y, x2: ps.x, y2: ps.y, pad: 6 },
                    { x1: OX, y1: OY, x2: ps.x, y2: ps.y, pad: 4 },
                    { x1: OX, y1: OY, x2: g2p.x, y2: g2p.y, pad: 2 },
                    { x1: e2.x, y1: e2.y, x2: e1.x, y2: e1.y, pad: 2 },
                    { x1: 0, y1: OY, x2: W, y2: OY, pad: 1 },
                    { x1: OX, y1: 0, x2: OX, y2: H, pad: 1 },
                    { cx: p1.x, cy: p1.y, rr: 16 }
                ]);
                placeLabel(lab1, [
                    { x: p1.x + 20, y: p1.y - 16, anchor: "start" },
                    { x: p1.x + 20, y: p1.y + 28, anchor: "start" },
                    { x: p1.x - 20, y: p1.y - 16, anchor: "end" },
                    { x: p1.x - 20, y: p1.y + 28, anchor: "end" }
                ].concat(nearTip(p1.x, p1.y)), placedC, [
                    { x1: e2.x, y1: e2.y, x2: e1.x, y2: e1.y, pad: 7 },
                    { x1: OX, y1: OY, x2: p1.x, y2: p1.y, pad: 2 },
                    { x1: OX, y1: OY, x2: ps.x, y2: ps.y, pad: 5 },
                    { x1: p1.x, y1: p1.y, x2: ps.x, y2: ps.y, pad: 5 },
                    { x1: 0, y1: OY, x2: W, y2: OY, pad: 1 },
                    { x1: OX, y1: 0, x2: OX, y2: H, pad: 1 },
                    { cx: p1.x, cy: p1.y, rr: 16 }
                ]);
                var shCands = [];
                var shx = ps.x - OX, shy = ps.y - OY, shLen = Math.hypot(shx, shy);
                if (shLen > 14) {
                    var sux = shx / shLen, suy = shy / shLen;
                    var snx = -suy, sny = sux;
                    if ((p1.x - ps.x) * snx + (p1.y - ps.y) * sny > 0) { snx = -snx; sny = -sny; }
                    shCands.push({ x: ps.x + snx * 24, y: ps.y + sny * 24 + 4, anchor: "middle" });
                    shCands.push({ x: ps.x - snx * 24, y: ps.y - sny * 24 + 4, anchor: "middle" });
                    var smx = OX + shx / 2, smy = OY + shy / 2;
                    shCands.push({ x: smx + snx * 24, y: smy + sny * 24 + 4, anchor: "middle" });
                    shCands.push({ x: smx - snx * 24, y: smy - sny * 24 + 4, anchor: "middle" });
                } else {
                    /* Short shadow: the label steps off the dashed g2 line along
                       that line's normal, on the side away from g1, so it sits
                       next to the shadow without crossing the line. */
                    var lnx = u2.y, lny = u2.x;
                    if ((p1.x - ps.x) * lnx + (p1.y - ps.y) * lny > 0) { lnx = -lnx; lny = -lny; }
                    [34, 44, 56].forEach(function (d) {
                        shCands.push({ x: ps.x + lnx * d, y: ps.y + lny * d + 4, anchor: "middle" });
                    });
                    [34, 44, 56].forEach(function (d) {
                        shCands.push({ x: ps.x - lnx * d, y: ps.y - lny * d + 4, anchor: "middle" });
                    });
                }
                var shAvoid = [
                    { x1: e2.x, y1: e2.y, x2: e1.x, y2: e1.y, pad: 6 },
                    { x1: OX, y1: OY, x2: p1.x, y2: p1.y, pad: 6 },
                    { x1: p1.x, y1: p1.y, x2: ps.x, y2: ps.y, pad: 6 },
                    { x1: 0, y1: OY, x2: W, y2: OY, pad: 1 },
                    { x1: OX, y1: 0, x2: OX, y2: H, pad: 1 },
                    { cx: p1.x, cy: p1.y, rr: 16 }
                ];
                /* The usual spots keep clearances wide enough that, when the
                   shadow is short or lies along g1, the label lands 30 or more
                   units from the shadow. First try close spots, with tighter
                   clearances (the label box already carries its own margin):
                   beside the shaft on the side away from g1, then a ring
                   around the shadow's tip. */
                var shClose = null;
                var wS = labS.getComputedTextLength();
                var closeAvoid = [
                    { x1: e2.x, y1: e2.y, x2: e1.x, y2: e1.y, pad: 2 },
                    { x1: OX, y1: OY, x2: p1.x, y2: p1.y, pad: 2 },
                    { x1: p1.x, y1: p1.y, x2: ps.x, y2: ps.y, pad: 2 },
                    { x1: OX, y1: OY, x2: ps.x, y2: ps.y, pad: 2 },
                    { x1: 0, y1: OY, x2: W, y2: OY, pad: 0 },
                    { x1: OX, y1: 0, x2: OX, y2: H, pad: 0 },
                    { cx: p1.x, cy: p1.y, rr: 16 },
                    { x1: c1.x, y1: c1.y, x2: c2.x, y2: c2.y, pad: 2 },
                    { x1: c2.x, y1: c2.y, x2: c3.x, y2: c3.y, pad: 2 },
                    { cx: ps.x, cy: ps.y, rr: 6 }
                ];
                var closeCands = [];
                function sideSpot(x, y, nx, ny) {
                    var an = nx > 0.3 ? "start" : (nx < -0.3 ? "end" : "middle");
                    return { x: x, y: y + (an === "middle" ? (ny > 0 ? 12 : -2) : 5), anchor: an };
                }
                if (shLen > 14) {
                    var qnx = -shy / shLen, qny = shx / shLen;
                    if ((p1.x - ps.x) * qnx + (p1.y - ps.y) * qny > 0) { qnx = -qnx; qny = -qny; }
                    [10, 14, 18].forEach(function (off) {
                        [1, 0.75, 0.5, 0.25].forEach(function (f) {
                            closeCands.push(sideSpot(OX + shx * f + qnx * off, OY + shy * f + qny * off, qnx, qny));
                            closeCands.push(sideSpot(OX + shx * f - qnx * off, OY + shy * f - qny * off, -qnx, -qny));
                        });
                    });
                }
                [8, 11, 14, 18, 22].forEach(function (r) {
                    for (var a = 0; a < 16; a++) {
                        var ca = Math.cos(a * Math.PI / 8), sa = Math.sin(a * Math.PI / 8);
                        closeCands.push(sideSpot(ps.x + ca * r, ps.y + sa * r, ca, sa));
                    }
                });
                for (var ci = 0; ci < closeCands.length && !shClose; ci++) {
                    var ce = evalCandidate(wS, closeCands[ci], placedC, closeAvoid);
                    if (ce.rectOk && ce.shaftOk) { shClose = commitLabel(labS, ce, placedC); }
                }
                if (!shClose) { placeLabel(labS, shCands.concat(nearTip(ps.x, ps.y)), placedC, shAvoid); }
                labS.style.display = (shShown || !shOnHead) ? "" : "none";
                /* The remainder label sits beside the remainder segment, on the
                   side away from the origin. It shows only when at least 4 px
                   of the remainder lie outside the g1 handle ring (ring edge
                   at 16 px), so it never names a segment hidden by the handle. */
                var dx = p1.x - ps.x, dy = p1.y - ps.y, dl = Math.hypot(dx, dy), lOk = null;
                labL.style.display = "";
                if (dl >= 20) {
                    var lnx = -dy / dl, lny = dx / dl;
                    var mx = (p1.x + ps.x) / 2, my = (p1.y + ps.y) / 2;
                    if ((mx - OX) * lnx + (my - OY) * lny < 0) { lnx = -lnx; lny = -lny; }
                    var wL = labL.getComputedTextLength();
                    var lAvoid = closeAvoid.concat([{ cx: p1.x, cy: p1.y, rr: 16 }]);
                    var lC = [];
                    [0.5, 0.35, 0.65, 0.2, 0.8].forEach(function (f) {
                        [12, 18, 26, 36].forEach(function (off) {
                            [1, -1].forEach(function (sg) {
                                var cx = ps.x + dx * f + sg * lnx * off, cy = ps.y + dy * f + sg * lny * off;
                                lC.push({ x: cx, y: cy + 4, anchor: "middle" });
                            });
                        });
                    });
                    for (var li = 0; li < lC.length && !lOk; li++) {
                        if (lC[li].x - wL / 2 < 2 || lC[li].x + wL / 2 > W - 2 || lC[li].y < 12 || lC[li].y > H - 3) continue;
                        var le = evalCandidate(wL, lC[li], placedC, lAvoid);
                        if (le.rectOk && le.shaftOk) { lOk = commitLabel(labL, le, placedC); }
                    }
                    if (!lOk) { lOk = placeLabel(labL, lC, placedC, lAvoid) || true; }
                }
                labL.style.display = lOk ? "" : "none";
                /* The zero test uses the unrounded t and two decimals are printed
                   (recheck-5), so a small drawn projection is never called zero. */
                if (Math.abs(t) < 0.005) {
                    read.innerHTML = "Zero projection, a right angle.";
                } else {
                    read.innerHTML = "Projection " + mz(t.toFixed(2)) + " &#215; <var>g<sub>2</sub></var>, " +
                        (t > 0 ? "along" : "against") + " <var>g<sub>2</sub></var>";
                }
            }
            makeDraggable(svg, function (px, py) {
                return { x: (px - OX) / S, y: (OY - py) / S };
            }, function (p) { g1 = p; update(); });
            /* Keyboard path: arrow keys move the g1 tip. */
            svg.setAttribute("tabindex", "0");
            svg.addEventListener("keydown", function (e) {
                var k = { ArrowLeft: [-0.2, 0], ArrowRight: [0.2, 0], ArrowUp: [0, 0.2], ArrowDown: [0, -0.2] }[e.key];
                if (!k) return;
                g1 = { x: g1.x + k[0], y: g1.y + k[1] };
                update();
                e.preventDefault();
            });
            update();
            return { reset: function () { g1 = { x: 3, y: -1 }; update(); }, step: function (n) { g1 = { x: 3, y: -1 + Math.max(0, n) * 0.4 }; update(); } };
        })();

        document.getElementById("mkDotReset").addEventListener("click", function () { B.reset(); });
        document.getElementById("mkProjReset").addEventListener("click", function () { Pc.reset(); });
        var dotDemo = document.getElementById("mkDotDemo");
        var kitDemo = document.getElementById("mathKitDemo");
        if (dotDemo) dotDemo.wtStep = function (ordinal) { B.step(ordinal | 0); };
        if (kitDemo) kitDemo.wtStep = function (ordinal) { Pc.step(ordinal | 0); };
    })();
    