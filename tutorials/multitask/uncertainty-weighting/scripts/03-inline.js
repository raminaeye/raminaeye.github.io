
    (function () {
        "use strict";
        var DEFAULTS = [0.7, 1.5, 2.4];
        var sig = DEFAULTS.slice();
        var sliders = [null, null, document.getElementById("uncS2")];
        var segs = [document.getElementById("uncB0"), document.getElementById("uncB1"), document.getElementById("uncB2")];
        var totalEl = document.getElementById("uncTotal");

        function fmt(x, d) { return x.toFixed(d); }

        function render() {
            /* Aggregates use the mixed per-task forms the page teaches:
               semantics is classification, weight 1/(sigma^2);
               instance and depth are regression, weight 1/(2 sigma^2). */
            var mw = sig.map(function (s, i) {
                var s2 = s * s;
                return i === 0 ? 1 / s2 : 1 / (2 * s2);
            });
            var totalW = mw[0] + mw[1] + mw[2];
            var totalBill = 0;
            for (var i = 0; i < 3; i++) {
                var p = Math.log(sig[i]);
                totalBill += mw[i] * 1.0 + p;
                segs[i].style.width = (100 * mw[i] / totalW) + "%";
            }
            totalEl.textContent = fmt(totalBill, 2).replace("-", "\u2212");
            drawCurve();
        }

        /* Total bill against depth's noise, the other two held fixed: the
           discount falls as 1/(2 sigma^2) while the penalty log sigma
           climbs, so the bill has a lowest point. The dot is
           the slider's current setting. */
        var curve = document.getElementById("uncCurve");
        var NSV = "http://www.w3.org/2000/svg";
        function billAt(sd) {
            var b = 0;
            for (var k = 0; k < 2; k++) {
                var s2k = DEFAULTS[k] * DEFAULTS[k];
                b += (k === 0 ? 1 / s2k : 1 / (2 * s2k)) + Math.log(DEFAULTS[k]);
            }
            return b + 1 / (2 * sd * sd) + Math.log(sd);
        }
        var CX0 = 44, CX1 = 290, CY0 = 14, CY1 = 92, SMIN = 0.3, SMAX = 3;
        var BMIN = billAt(1), BMAX = billAt(SMIN);
        function cx(sd) { return CX0 + (sd - SMIN) / (SMAX - SMIN) * (CX1 - CX0); }
        function cy(b) { return CY1 - (b - BMIN) / (BMAX - BMIN) * (CY1 - CY0); }
        /* P70: symbols in SVG labels are drawn in the math style. */
        function mvText(t, s) {
            var re = /(σ|\bL\b)/g, last = 0, m;
            while ((m = re.exec(s))) {
                if (m.index > last) t.appendChild(document.createTextNode(s.slice(last, m.index)));
                var v = document.createElementNS("http://www.w3.org/2000/svg", "tspan");
                v.setAttribute("class", "mvar"); v.textContent = m[0]; t.appendChild(v);
                last = re.lastIndex;
            }
            if (last < s.length) t.appendChild(document.createTextNode(s.slice(last)));
        }
        function mk(tag, a, txt) {
            var e = document.createElementNS(NSV, tag);
            for (var k in a) e.setAttribute(k, a[k]);
            if (txt != null) mvText(e, String(txt));
            curve.appendChild(e);
            return e;
        }
        var curveDot = null;
        if (curve) {
            mk("line", { x1: CX0, y1: CY1 + 4, x2: CX1, y2: CY1 + 4, style: "stroke:#bdc3c7;stroke-width:1" });
            var d = "";
            for (var q = 0; q <= 60; q++) {
                var sd = SMIN + (SMAX - SMIN) * q / 60;
                d += (q ? " L" : "M") + cx(sd).toFixed(1) + "," + cy(billAt(sd)).toFixed(1);
            }
            mk("path", { d: d, style: "fill:none;stroke:#2c3e50;stroke-width:2" });
            mk("line", { x1: cx(1), y1: cy(BMIN) + 4, x2: cx(1), y2: CY1 + 8, style: "stroke:#7f8c8d;stroke-width:1;stroke-dasharray:3 3" });
            mk("text", { x: CX0, y: CY1 + 22, "text-anchor": "middle", style: "font-size:13px;fill:#5d6d7e" }, "0.3");
            mk("text", { x: CX1, y: CY1 + 22, "text-anchor": "end", style: "font-size:13px;fill:#5d6d7e" }, "σ = 3");
            mk("text", { x: CX1, y: CY0 + 2, "text-anchor": "end", style: "font-size:13px;fill:#5d6d7e" }, "total loss L as depth noise changes");
            curveDot = mk("circle", { r: 5, style: "fill:#8ab2d1;stroke:#2c3e50;stroke-width:1.5" });
        }
        function drawCurve() {
            if (!curveDot) return;
            curveDot.setAttribute("cx", cx(sig[2]).toFixed(1));
            curveDot.setAttribute("cy", cy(billAt(sig[2])).toFixed(1));
        }

        for (var s = 0; s < 3; s++) {
            if (!sliders[s]) continue;
            (function (i) {
                sliders[i].addEventListener("input", function () {
                    sig[i] = parseFloat(sliders[i].value);
                    render();
                });
            })(s);
        }
        /* Fix wave 7: Reset returns depth's noise slider and the drawing to rest. */
        document.getElementById("uncReset").addEventListener("click", function () {
            sig = DEFAULTS.slice();
            sliders[2].value = sliders[2].defaultValue;
            sig[2] = parseFloat(sliders[2].value);
            render();
        });


        render();
        var wtDemo = document.getElementById("uncDemo");
        if (wtDemo && sliders[2]) wtDemo.wtStep = function (ordinal) {
            var sl = sliders[2], lo = +sl.min || 0.3, hi = +sl.max || lo, stepN = +sl.step || 0.05;
            sl.value = String(Math.min(hi, lo + Math.max(0, ordinal | 0) * stepN));
            sig[2] = parseFloat(sl.value);
            render();
        };
    })();
    