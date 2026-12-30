
    (function () {
        "use strict";
        var NS = "http://www.w3.org/2000/svg";
        var svg = document.getElementById("cgStepSvg");
        var out = document.getElementById("cgStepOutcome");
        var prev = document.getElementById("cgStepPrev");
        var next = document.getElementById("cgStepNext");
        var dots = Array.prototype.slice.call(document.querySelectorAll("#cgStep .cg-stepdot"));
        if (!svg || !out || !prev || !next) return;

        /* One CAGrad update on two task gradients. The ball radius and the
           final update are computed from the dual, never hardcoded. */
        var g1 = [3, 1], g2 = [-1, 2], CC = 0.5;
        var g0 = [(g1[0] + g2[0]) / 2, (g1[1] + g2[1]) / 2];
        var R = CC * Math.hypot(g0[0], g0[1]);
        var n2 = Math.hypot(g2[0], g2[1]);
        var ds = [g0[0] + R * g2[0] / n2, g0[1] + R * g2[1] / n2];
        function tscore(d) {
            return Math.min(g1[0] * d[0] + g1[1] * d[1], g2[0] * d[0] + g2[1] * d[1]);
        }
        var scoreStart = tscore(g0), scoreEnd = tscore(ds);
        /* The update built from blend (w1, w2): the average plus one radius
           nudge along the blend. Step 3 shows this update's worst score for the
           blend on the bars, computed every frame (round 4 math F3). */
        function dOfBlend(w1, w2) {
            var gw = [w1 * g1[0] + w2 * g2[0], w1 * g1[1] + w2 * g2[1]];
            var n = Math.hypot(gw[0], gw[1]);
            return [g0[0] + R * gw[0] / n, g0[1] + R * gw[1] / n];
        }
        var scoreEven = tscore(dOfBlend(0.5, 0.5));

        var T1 = "#8e44ad", T2 = "#a04000", G0C = "#5d6d7e",
            BALLC = "#2471a3", DC = "#2c3e50", MUT = "#5d6d7e", AMBER = "#f39c12";

        /* Shared walkthrough equation-card sync (verbatim, all pages). */
                function syncEq(cardId, lines, terms){
              var card = document.getElementById(cardId);
              if(!card) return;
              lines = lines || []; terms = terms || [];
              var stepped = lines.length > 0;
              card.classList.toggle('eq-stepped', stepped);
              var ls = card.querySelectorAll('.eq-line');
              for(var i = 0; i < ls.length; i++)
                ls[i].classList.toggle('eq-active', !stepped || lines.indexOf(i) >= 0);
              var ws = card.querySelectorAll('.eq-why');
              for(var i = 0; i < ws.length; i++){
                var ln = parseInt(ws[i].getAttribute('data-eqline'), 10);
                ws[i].classList.toggle('eq-active', stepped && lines.indexOf(ln) >= 0);
              }
              /* Height split: only the active step's equation dropdowns
                 stand in the card, heads included. A dropdown the reader
                 or the marker opens stays visible through eq-open. */
              var drops = card.querySelectorAll('.eq-drop');
              for(var d = 0; d < drops.length; d++){
                var on = false;
                var tagged = drops[d].querySelectorAll('[data-eqline]');
                for(var t = 0; t < tagged.length; t++)
                  if(lines.indexOf(parseInt(tagged[t].getAttribute('data-eqline'), 10)) >= 0) on = true;
                drops[d].classList.toggle('eq-step-on', on);
              }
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
              var ts = card.querySelectorAll('.eqt');
              for(var j = 0; j < ts.length; j++)
              {
                /* KaTeX puts htmlData on an inner span, so read the key there */
                var kEl = ts[j].hasAttribute('data-k') ? ts[j] : ts[j].querySelector('[data-k]');
                ts[j].classList.toggle('eqt-active',
                  !!kEl && terms.indexOf(kEl.getAttribute('data-k')) >= 0);
              }
            }
        /* Step map: S1 goal line; S2 ball line; S3 blend, weights and F rows; S4 d* rows. */
        var EQMAP = [
            { lines: [0],   terms: ["worst", "g0"] },
            { lines: [1],   terms: ["ballr", "d", "g0"] },
            { lines: [2, 3, 4, 5], terms: ["w1", "w2", "F"] },
            { lines: [6, 7], terms: ["ds", "g0", "ballr"] }
        ];

        /* Plane: SVG origin (140,250), 64 px per unit. */
        var OX = 140, OY = 250, S = 64;
        function X(x) { return OX + S * x; }
        function Y(y) { return OY - S * y; }
        var g0x = X(g0[0]), g0y = Y(g0[1]), br = S * R;
        var dsx = X(ds[0]), dsy = Y(ds[1]);

        var titles = ["Find the least-helped task (step 1 of 4)", "Draw the ball (step 2 of 4)",
                      "Solve the weights (step 3 of 4)", "Move to the ball's edge (step 4 of 4)"];
        var outcomes = [
            "<var>\\(g_{0}\\)</var> helps <span style=\"color:#a04000\">task 2</span> least.",
            "Allowed directions fill the ball.",
            "<span style=\"color:#a04000\">Task 2</span> gets all weight, so <var>\\(g_{w}\\)</var> is <var>\\(g_{2}\\)</var>.",
            "<var>\\(d^{*}\\)</var> is <var>\\(g_{0}\\)</var> plus one radius along <var>\\(g_{w}^{*}\\)</var>&#8217;s direction."
        ];

        /* Step 3 while the bars are still moving: the final score is named
           only once the bars reach it (R6-7). */
        var outcome2Pre = outcomes[2];

        function el(t, a, p) {
            var e = document.createElementNS(NS, t);
            for (var k in a) e.setAttribute(k, a[k]);
            (p || svg).appendChild(e);
            return e;
        }
        /* Phone labels: at 390 the 420-wide diagram shrinks to about 300 px,
           so the 16-unit labels are drawn 1.3 times larger there (round 10). */
        var FS = 1;
        function phoneScale() { return svg.getBoundingClientRect().width < 400 ? 1.3 : 1; }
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
        function tx(x, y, s, size, anchor, fill, weight, p) {
            size = size || 16;
            if (size === 16) size = Math.round(16 * FS * 10) / 10;
            var t = el("text", { x: x, y: y, "font-size": size,
                "text-anchor": anchor || "start", fill: fill || DC }, p);
            if (weight) t.setAttribute("font-weight", weight);
            subText(t, s, size);
            return t;
        }
        function arrow(x1, y1, x2, y2, color, width, dash, ah, p) {
            var a = { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color,
                "stroke-width": width, "marker-end": "url(#" + ah + ")",
                "stroke-linecap": "round" };
            if (dash) a["stroke-dasharray"] = dash;
            return el("line", a, p);
        }

        /* Blend-weight bars (steps 3 and 4). */
        var BARX = 70, BARW = 200, BARH = 20, ROW1 = 318, ROW2 = 350;
        var wFill1, wFill2, wVal1, wVal2, scoreNum;
        function fmtW(v) { return (Math.round(v * 100) / 100).toFixed(2); }
        function drawBars(p) {
            tx(8, 300, "task weights", 16, "start", MUT, 0, p);
            tx(8, ROW1 + 16, "w1", 16, "start", MUT, 700, p);
            el("rect", { x: BARX, y: ROW1, width: BARW, height: BARH, rx: 6, fill: "#eef1f4" }, p);
            wFill1 = el("rect", { x: BARX, y: ROW1, width: 0, height: BARH, rx: 6, fill: T1 }, p);
            wVal1 = tx(BARX + 8, ROW1 + 16, "", 16, 0, 0, 0, p);
            tx(8, ROW2 + 16, "w2", 16, "start", MUT, 700, p);
            el("rect", { x: BARX, y: ROW2, width: BARW, height: BARH, rx: 6, fill: "#eef1f4" }, p);
            wFill2 = el("rect", { x: BARX, y: ROW2, width: 0, height: BARH, rx: 6, fill: T2 }, p);
            wVal2 = tx(BARX + 8, ROW2 + 16, "", 16, 0, 0, 0, p);
            tx(412, 300, "worst-case improvement", 16, "end", MUT, 0, p);
            scoreNum = tx(412, 348, "", 30, "end", DC, 700, p);
        }
        function setBars(w1, w2, sc) {
            wFill1.setAttribute("width", (BARW * w1).toFixed(1));
            wFill2.setAttribute("width", (BARW * w2).toFixed(1));
            /* Fix wave 5: both values sit right of their track, placed the same way. */
            wVal1.setAttribute("x", BARX + BARW + 8);
            wVal2.setAttribute("x", BARX + BARW + 8);
            /* P87: the bars show the weights; no printed values. */
            scoreNum.textContent = sc.toFixed(2);
            /* Step 3: the nudge that the current blend builds, drawn in the ball. */
            if (cand) {
                var cx = X(w1 * g1[0] + w2 * g2[0]), cy = Y(w1 * g1[1] + w2 * g2[1]);
                cand.dot.setAttribute("cx", cx.toFixed(1)); cand.dot.setAttribute("cy", cy.toFixed(1));
                /* Fix wave 4: near g2's tip the label moves to the dot's upper
                   right, so it never stacks on the g2 label to the left. */
                if (w2 > 0.8) {
                    cand.lab.setAttribute("text-anchor", "start");
                    cand.lab.setAttribute("x", (cx + 12).toFixed(1)); cand.lab.setAttribute("y", (cy - 14).toFixed(1));
                } else {
                    cand.lab.setAttribute("text-anchor", "end");
                    cand.lab.setAttribute("x", (cx - 6).toFixed(1)); cand.lab.setAttribute("y", (cy - 22).toFixed(1));
                }
            }
        }
        var cand = null;
        /* Before the solve step no blend exists yet, so the bars and the score
           stay empty (round 5: the same bars must never carry two scores). */
        function clearBars() {
            wFill1.setAttribute("width", "0");
            wFill2.setAttribute("width", "0");
            wVal1.textContent = ""; wVal2.textContent = "";
            scoreNum.textContent = "";
        }
        var tweenId = 0;
        function tweenBars(done) {
            if (tweenId) cancelAnimationFrame(tweenId);
            /* Round 19: under reduced motion the bars jump straight to the solved blend. */
            if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
                tweenId = 0; setBars(0, 1, tscore(dOfBlend(0, 1))); if (done) done(); return;
            }
            setBars(0.5, 0.5, scoreEven);
            var t0 = performance.now(), MS = 700;
            function fr(now) {
                var t = Math.min(1, (now - t0) / MS);
                var w1 = 0.5 * (1 - t), w2 = 1 - w1;
                setBars(w1, w2, tscore(dOfBlend(w1, w2)));
                if (t < 1) tweenId = requestAnimationFrame(fr);
                else { tweenId = 0; if (done) done(); }
            }
            tweenId = requestAnimationFrame(fr);
        }

        function render(k) {
            if (tweenId) { cancelAnimationFrame(tweenId); tweenId = 0; }
            FS = phoneScale();
            while (svg.firstChild) svg.removeChild(svg.firstChild);
            tx(210, 26, titles[k], 18, "middle", DC, 700);

            var defs = el("defs", {});
            function mk(id, color) {
                var m = el("marker", { id: id, viewBox: "0 0 10 10", refX: 8.5,
                    refY: 5, markerWidth: 6.5, markerHeight: 6.5, orient: "auto" }, defs);
                el("path", { d: "M 0.5 1 L 9 5 L 0.5 9 z", fill: color }, m);
            }
            mk("cgStepAh1", T1); mk("cgStepAh2", T2);
            mk("cgStepAh0", G0C); mk("cgStepAhd", DC);

            /* Step 1: the gradients. */
            var gG = el("g", { "data-eqk": "g" }, svg);
            el("circle", { cx: OX, cy: OY, r: 3, fill: "#adb5bd" }, gG);
            arrow(OX, OY, X(g1[0]), Y(g1[1]), T1, 3, null, "cgStepAh1", gG);
            arrow(OX, OY, X(g2[0]), Y(g2[1]), T2, 3, null, "cgStepAh2", gG);
            arrow(OX, OY, g0x, g0y, G0C, 2.5, "7,5", "cgStepAh0", gG);
            tx(X(g1[0]) + 14, Y(g1[1]) + 6, "g1", 16, "start", T1, 700, gG);
            tx(X(g2[0]) - 14, Y(g2[1]) + 6, "g2", 16, "end", T2, 700, gG);
            tx(g0x + 20, g0y - 16, "g0", 16, "start", G0C, 700, gG);

            {
                /* Step 2: the ball. Hidden before step 2; the eq-dim sync
                   below dims it on later steps where it is not the focus. */
                var lG = el("g", { "data-eqk": "ballr" }, svg);
                el("circle", { cx: g0x, cy: g0y, r: br.toFixed(1),
                    fill: "rgba(52,152,219,0.10)", stroke: BALLC, "stroke-width": 1.5 }, lG);
                el("line", { x1: g0x, y1: g0y, x2: g0x + br, y2: g0y,
                    stroke: BALLC, "stroke-width": 1.5, "stroke-dasharray": "5,4" }, lG);
                tx(g0x + br + 16, g0y + 5, "radius", 16, "start", BALLC, 700, lG);
            }
            {
                /* Step 3: the dual solve. Always drawn; dimmed by the
                   eq-dim sync on steps where it is not the focus. Before
                   the solve step the bars show the starting blend. */
                var wG = el("g", { "data-eqk": "w" }, svg);
                cand = null;
                if (k === 2) {
                    /* g_w = w1 g1 + w2 g2 slides along the dashed line between
                       the two tips as the bars move: g0 at equal weights. */
                    el("line", { x1: X(g1[0]), y1: Y(g1[1]), x2: X(g2[0]), y2: Y(g2[1]), stroke: MUT,
                        "stroke-width": 1.5, "stroke-dasharray": "4,4", opacity: 0.8 }, wG);
                    cand = { dot: el("circle", { cx: g0x, cy: g0y, r: 5.5, fill: DC }, wG),
                             lab: tx(g0x - 6, g0y - 22, "gw", 16, "end", DC, 700, wG) };
                }
                drawBars(wG);
                if (k === 2) tweenBars(function () { out.innerHTML = "<span class=\"cg-mk cg-mk-amber\">3</span> " + outcomes[2]; if (window.siteMath) siteMath.typeset(out); });
                else if (k >= 3) setBars(0, 1, scoreEnd);
                else clearBars();
            }
            {
                /* Step 4: the nudge. Hidden before step 4. */
                var dG = el("g", { "data-eqk": "ds" }, svg);
                /* d* runs from the origin to the ball's edge; the dashed line
                   from g0 is the nudge. It is drawn first and has no head of its
                   own, so d*'s head marks where it ends and no two heads stack
                   (round 15). */
                el("line", { x1: g0x, y1: g0y, x2: dsx, y2: dsy, stroke: DC,
                    "stroke-width": 2, "stroke-dasharray": "5,4", "stroke-linecap": "round" }, dG);
                arrow(OX, OY, dsx, dsy, DC, 3.5, null, "cgStepAhd", dG);
                tx(dsx - 14, dsy - 18, "d*", 16, "middle", DC, 700, dG);
                /* Fix wave 4: the ball's "radius" label already names the
                   nudge's length, so step 4 carries no second "radius". */
            }

            /* Per-step focal highlight on the new element. */
            if (k === 0) {
                el("circle", { cx: g0x, cy: g0y, r: 15, fill: "none",
                    stroke: AMBER, "stroke-width": 3 });
            } else if (k === 1) {
                el("circle", { cx: g0x, cy: g0y, r: (br + 9).toFixed(1), fill: "none",
                    stroke: AMBER, "stroke-width": 3 });
            } else if (k === 2) {
                el("rect", { x: 58, y: 306, width: 356, height: 78, rx: 10,
                    fill: "none", stroke: AMBER, "stroke-width": 3 });
            } else {
                el("circle", { cx: dsx, cy: dsy, r: 15, fill: "none",
                    stroke: AMBER, "stroke-width": 3 });
            }
            /* P74: a numbered badge on the ring; the outcome line under the
               drawing opens with the same badge. */
            var bd = Math.SQRT1_2 * (br + 9);
            var BADGE = [[g0x - 32, g0y - 22], [g0x - bd - 4, g0y - bd - 4], [398, 384], [dsx - 36, dsy + 14]][k];
            el("circle", { cx: BADGE[0].toFixed(1), cy: BADGE[1].toFixed(1), r: 13, fill: AMBER,
                stroke: "#ffffff", "stroke-width": 2 });
            var bt = el("text", { x: BADGE[0].toFixed(1), y: (BADGE[1] + 6).toFixed(1), "font-size": 18,
                "font-weight": 700, "text-anchor": "middle", fill: "#1b2631" });
            bt.textContent = String(k + 1);

            out.innerHTML = "<span class=\"cg-mk cg-mk-amber\">" + (k + 1) + "</span> " +
                ((k === 2 && tweenId) ? outcome2Pre : outcomes[k]); if (window.siteMath) siteMath.typeset(out);
            dots.forEach(function (d, i) { d.classList.toggle("active", i === k); });
            prev.disabled = (k === 0);
            next.disabled = (k === 3);

            /* Equation-diagram sync: dim the groups that are not this step's,
               keep the page's amber-ring highlight as the focal marker. */
            var dkey = ["g", "ballr", "w", "ds"][k];
            var keyed = svg.querySelectorAll("[data-eqk]");
            for (var qi = 0; qi < keyed.length; qi++) {
                keyed[qi].classList.toggle("eq-dim",
                    keyed[qi].getAttribute("data-eqk") !== dkey);
            }
            /* A result is not drawn before the step that computes it (R7-9):
               the ball appears at step 2 and d* with its nudge at step 4. */
            var firstStep = { ballr: 1, ds: 3 };
            for (var qj = 0; qj < keyed.length; qj++) {
                var fk = firstStep[keyed[qj].getAttribute("data-eqk")];
                keyed[qj].style.visibility = (typeof fk === "number" && k < fk) ? "hidden" : "";
            }
            syncEq("cgStepEq", EQMAP[k].lines, EQMAP[k].terms);
        }

        /* Fix wave 4: the outcome line keeps the height of its longest text
           at the current width, so the card below never jumps between steps. */
        function reserveOut() {
            var c = out.cloneNode(false);
            c.removeAttribute("id"); c.removeAttribute("aria-live");
            c.style.cssText = "position:absolute;visibility:hidden;left:0;top:0;min-height:0;margin:0;width:" + out.getBoundingClientRect().width + "px";
            out.parentNode.appendChild(c);
            var mh = 0;
            outcomes.forEach(function (o, i) {
                c.innerHTML = "<span class=\"cg-mk cg-mk-amber\">" + (i + 1) + "</span> " + o;
                if (window.siteMath) siteMath.typeset(c);
                mh = Math.max(mh, c.getBoundingClientRect().height);
            });
            out.parentNode.removeChild(c);
            out.style.minHeight = Math.ceil(mh) + "px";
        }
        /* Fix wave 5: the eq-card under the diagram keeps the height of its
           tallest step at the current width, so the whole walkthrough has one
           height on every step. */
        function reserveEq() {
            /* Height split: the card sizes to the active step. Reserving
               the tallest step left a tall empty box at the other steps. */
            var card = document.getElementById("cgStepEq");
            if (!card) return;
            card.style.minHeight = "";
            syncEq("cgStepEq", EQMAP[cur].lines, EQMAP[cur].terms);
        }
        var cur = 0;
        function go(k) {
            cur = Math.max(0, Math.min(3, k));
            render(cur);
        }
        prev.addEventListener("click", function () { go(cur - 1); });
        next.addEventListener("click", function () { go(cur + 1); });
        dots.forEach(function (d) {
            d.addEventListener("click", function () { go(parseInt(d.getAttribute("data-s"), 10)); });
        });
        window.addEventListener("resize", function () { reserveOut(); reserveEq(); if (phoneScale() !== FS) render(cur); });
        reserveOut();
        reserveEq();
        window.addEventListener("load", function () { reserveOut(); reserveEq(); });
        document.addEventListener("sitemath:ready", function () { reserveOut(); reserveEq(); });
        render(0);
        document.addEventListener("DOMContentLoaded", function () { render(cur); });
        var wtDemo = document.getElementById("cgStep");
        if (wtDemo) wtDemo.wtStep = function (ordinal) { go(ordinal | 0); };
    })();
    