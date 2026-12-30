
    (function () {
        "use strict";
        /* ---- Toy landscape: same formulas as the precompute script ---- */
        function f1(t) { return Math.log(Math.max(Math.abs(0.5 * (-t[0] - 7) - Math.tanh(-t[1])), 5e-6)) + 6; }
        function f2(t) { return Math.log(Math.max(Math.abs(0.5 * (-t[0] + 3) + Math.tanh(-t[1]) + 2), 5e-6)) + 6; }
        function gg1(t) { return ((-t[0] + 7) * (-t[0] + 7) + 0.1 * (-t[1] - 8) * (-t[1] - 8)) / 10 - 20; }
        function gg2(t) { return ((-t[0] - 7) * (-t[0] - 7) + 0.1 * (-t[1] - 8) * (-t[1] - 8)) / 10 - 20; }
        function losses(t) {
            var c1 = Math.max(Math.tanh(0.5 * t[1]), 0), c2 = Math.max(Math.tanh(-0.5 * t[1]), 0);
            return [c1 * f1(t) + c2 * gg1(t), c1 * f2(t) + c2 * gg2(t)];
        }

        /* ---- Config ---- */
        var METHODS = [
            { key: "gd", label: "GD (plain average)", color: "#c0392b" },
            { key: "mgda", label: "MGDA", color: "#8b6508" },
            { key: "pcgrad", label: "PCGrad", color: "#2e8b57" },
            { key: "gradnorm", label: "GradNorm", color: "#c2185b" },
            { key: "gradvac", label: "GradVac", color: "#0097a7" },
            { key: "cagrad", label: "CAGrad", html: "CAGrad", color: "#1f6fb5" }
        ];
        var STARTS = [[-8.5, 7.5], [-8.5, 5], [0, 0], [9, 9], [10, -8]];
        var STEPS = 60000, PARETO_Y = -8.3552, STAR = [0, -8.3552];
        var RACE_MS = 6000;

        /* ---- State ---- */
        var startIdx = 0, progress = 0, playing = false, rafId = 0;

        /* ---- DOM ---- */
        function $(id) { return document.getElementById(id); }
        var mapCv = $("cgMap"), curvesSvg = $("cgCurves");
        var statusEl = $("cgStatus"), legendEl = $("cgLegend");
        var replayBtn = $("cgReplay"), resetBtn = $("cgReset");

        function setStatus(t) { statusEl.textContent = t; }

        /* ---- Map background: light contour map, computed once ---- */
        var bgCv = document.createElement("canvas");
        (function buildBg() {
            /* Built at twice the drawn size and scaled down with smoothing, so the
               contour bands render as smooth curves at every width (R7-10). */
            var N = 920, i, j, x, y, L;
            bgCv.width = N; bgCv.height = N;
            var vals = new Float64Array(N * N), mn = Infinity, mx = -Infinity, k = 0;
            for (j = 0; j < N; j++) for (i = 0; i < N; i++) {
                x = -10 + 20 * i / (N - 1); y = 10 - 20 * j / (N - 1);
                L = losses([x, y]); L = (L[0] + L[1]) / 2;
                vals[k++] = L; if (L < mn) mn = L; if (L > mx) mx = L;
            }
            var ctx = bgCv.getContext("2d"), img = ctx.createImageData(N, N);
            var bands = new Int16Array(N * N);
            for (k = 0; k < N * N; k++) bands[k] = Math.floor(((vals[k] - mn) / (mx - mn || 1)) * 14);
            var b, r, g, bl, o;
            for (j = 0; j < N; j++) for (i = 0; i < N; i++) {
                k = j * N + i; b = bands[k];
                r = 247 - b * 4; g = 244 - b * 4.4; bl = 239 - b * 4.8;
                if ((i + 1 < N && bands[k + 1] !== b) || (j + 1 < N && bands[k + N] !== b) ||
                    (i + 2 < N && bands[k + 2] !== b) || (j + 2 < N && bands[k + 2 * N] !== b)) { r = 168; g = 158; bl = 148; }
                o = k * 4;
                img.data[o] = r; img.data[o + 1] = g; img.data[o + 2] = bl; img.data[o + 3] = 255;
            }
            ctx.putImageData(img, 0, 0);
        })();

        /* D9/P36: at rest the finished race is shown; while playing or paused, the live progress. */
        function shownFrac() { return (playing || progress > 0) ? progress : 1; }
        var BOLD = { gd: 1, cagrad: 1 };
        function pathFor(key) { return CG_BAKED.methods[key].starts[startIdx].path; }
        function worstHistFor(key) { return CG_BAKED.methods[key].starts[startIdx].worstHist; }
        function finalLossFor(key) { return CG_BAKED.methods[key].starts[startIdx].finalLoss; }
        function finalWorstFor(key) { var s = CG_BAKED.methods[key].starts[startIdx]; return Math.max(s.finalL1, s.finalL2); }

        /* ---- Trajectory map ---- */
        function drawMap() {
            var size = 480, ctx = mapCv.getContext("2d");
            /* The backing store is twice the 480-unit drawing size, so the map stays sharp on phones. */
            if (mapCv.width !== 2 * size) { mapCv.width = 2 * size; mapCv.height = 2 * size; }
            ctx.setTransform(2, 0, 0, 2, 0, 0);
            var M = 10;   /* inset so a start on the domain edge (10, -8) draws whole */
            ctx.clearRect(0, 0, size, size);
            ctx.fillStyle = "#f7f4ef"; ctx.fillRect(0, 0, size, size);
            ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
            ctx.drawImage(bgCv, M, M, size - 2 * M, size - 2 * M);
            function px(t) { return [M + ((t[0] + 10) / 20) * (size - 2 * M), M + ((10 - t[1]) / 20) * (size - 2 * M)]; }
            /* The Pareto bar and its starred best point are what the race
               discovers, so they fade in with the replay's progress and are
               absent at rest; at the end state they stand at full strength. */
            /* Round 4 (P35/P36): the text tells the reader to look for the bar,
               the star and the diamond, so they are drawn at rest too. */
            var reveal = 1;
            if (reveal > 0) {
                ctx.save();
                ctx.globalAlpha = reveal;
                var a = px([-7, PARETO_Y]), b = px([7, PARETO_Y]);
                ctx.strokeStyle = "#6e757e"; ctx.lineWidth = 5; ctx.lineCap = "round";
                ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
                ctx.restore();
            }
            /* Round 19 (newcomer C4): the star and its violet diamond are drawn
               after the trails, larger and with a white halo, so they stay
               readable on the gray bar and under every trail. */
            function drawStar() {
                var s = px(STAR);
                ctx.save();
                ctx.font = "28px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
                ctx.lineJoin = "round"; ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 4;
                ctx.strokeText("\u2605", s[0], s[1] + 1);
                ctx.fillStyle = "#2c3e50"; ctx.fillText("\u2605", s[0], s[1] + 1);
                /* The star is also the landscape's best worst-task point (both tasks
                   sit level there), so it wears a violet diamond: CAGrad's target. */
                ctx.strokeStyle = "#7d3c98"; ctx.lineWidth = 2.5;
                ctx.beginPath();
                ctx.moveTo(s[0], s[1] - 19); ctx.lineTo(s[0] + 19, s[1]);
                ctx.lineTo(s[0], s[1] + 19); ctx.lineTo(s[0] - 19, s[1]);
                ctx.closePath(); ctx.stroke();
                ctx.restore();
            }
            var i, p;
            /* Only the chosen start is drawn; the other starts live on the buttons. */
            p = px(STARTS[startIdx]);
            ctx.strokeStyle = "#212529"; ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.arc(p[0], p[1], 7.5, 0, 7); ctx.stroke();
            ctx.fillStyle = "#212529";
            ctx.beginPath(); ctx.arc(p[0], p[1], 4, 0, 7); ctx.fill();
            /* On-map labels name the bar, the star and the chosen start in place. */
            function drawLabels() {
                var fam = getComputedStyle(mapCv).fontFamily || "sans-serif";
                ctx.save();
                ctx.font = "700 25px " + fam; ctx.textBaseline = "middle";
                ctx.lineJoin = "round"; ctx.lineWidth = 5; ctx.strokeStyle = "#ffffff";
                function lab(t, x, y, al, col) { ctx.textAlign = al; ctx.strokeText(t, x, y); ctx.fillStyle = col; ctx.fillText(t, x, y); }
                var a = px([-4.5, PARETO_Y]), s = px(STAR);
                lab("Pareto set", a[0], a[1] + 21, "center", "#4b5259");
                /* The shading's meaning, in the top middle where no start or trail sits. */
                lab("darker = higher loss", 232, 30, "center", "#4b5259");
                lab("best", s[0] + 24, s[1] - 24, "left", "#7d3c98");
                var p0 = px(STARTS[startIdx]);
                if (p0[1] > 380) lab("start", p0[0] - 8, p0[1] - 24, "right", "#212529");
                else if (p0[0] < 240) lab("start", p0[0] + 14, p0[1], "left", "#212529");
                else lab("start", p0[0] - 14, p0[1], "right", "#212529");
                ctx.restore();
            }
            var frac = shownFrac();
            if (frac <= 0) { drawStar(); drawLabels(); }
            if (frac > 0) {
                var ends = [];
                for (var m = 0; m < METHODS.length; m++) {
                    var path = pathFor(METHODS[m].key);
                    var n = Math.max(2, Math.floor(path.length * frac));
                    if (n > path.length) n = path.length;
                    /* GD is drawn first as a wide band so the trails that share
                       its opening path ride on top of it and the red still shows
                       on both sides (round 5 interaction F8). */
                    var isGd = METHODS[m].key === "gd";
                    var bold = BOLD[METHODS[m].key];
                    ctx.strokeStyle = METHODS[m].color; ctx.lineWidth = isGd ? 7 : (bold ? 3 : 1.6);
                    ctx.globalAlpha = isGd ? 0.55 : (bold ? 1 : 0.35);
                    ctx.lineJoin = "round"; ctx.lineCap = "round";
                    ctx.beginPath();
                    for (i = 0; i < n; i++) { p = px(path[i]); if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]); }
                    ctx.stroke();
                    ctx.globalAlpha = 1;
                    p = px(path[n - 1]);
                    ends.push({ p: p, color: METHODS[m].color, gd: isGd, faint: !bold });
                }
                drawStar(); drawLabels();
                /* End markers go on after every trail. Markers that would land
                   on top of each other (several methods finishing at the same
                   spot, such as the star) are fanned out on a small circle
                   around that spot, so no marker hides another. Each marker is
                   ringed in white; GD's is a little larger. */
                var used = [], c, q, k, j2;
                for (k = 0; k < ends.length; k++) {
                    if (used[k]) continue;
                    var grp = [k]; used[k] = true;
                    for (j2 = k + 1; j2 < ends.length; j2++) {
                        if (!used[j2] && Math.hypot(ends[j2].p[0] - ends[k].p[0], ends[j2].p[1] - ends[k].p[1]) < 9) { grp.push(j2); used[j2] = true; }
                    }
                    for (j2 = 0; j2 < grp.length; j2++) {
                        c = ends[grp[j2]];
                        var ang = -Math.PI / 2 + 2 * Math.PI * j2 / grp.length, rr = grp.length > 1 ? 7.5 : 0;
                        q = [c.p[0] + rr * Math.cos(ang), c.p[1] + rr * Math.sin(ang)];
                        ctx.fillStyle = c.color; ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.5;
                        ctx.globalAlpha = c.faint ? 0.5 : 1;
                        ctx.beginPath(); ctx.arc(q[0], q[1], c.gd ? 5.5 : 4.5, 0, 7); ctx.fill(); ctx.stroke();
                        ctx.globalAlpha = 1;
                    }
                }
                drawMarks(frac >= 1 ? ends[0].p : null);
            }
            /* P74 numbered markers, matched by the caption under the race:
               1 the best point, 2 where plain GD ends (finished race only),
               3 the Pareto set. */
            function drawMarks(gdEnd) {
                var fam = getComputedStyle(mapCv).fontFamily || "sans-serif";
                var s = px(STAR), a = px([-4.5, PARETO_Y]);
                function mark(n, x, y) {
                    x = Math.max(18, Math.min(size - 18, x)); y = Math.max(18, Math.min(size - 18, y));
                    ctx.save();
                    ctx.fillStyle = "#2c3e50"; ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3;
                    ctx.beginPath(); ctx.arc(x, y, 15, 0, 7); ctx.fill(); ctx.stroke();
                    ctx.fillStyle = "#ffffff"; ctx.font = "700 24px " + fam;
                    ctx.textAlign = "center"; ctx.textBaseline = "middle";
                    ctx.fillText(String(n), x, y + 1);
                    ctx.restore();
                }
                mark(1, s[0] - 34, s[1] - 30);
                if (gdEnd) {
                    if (Math.hypot(gdEnd[0] - s[0], gdEnd[1] - s[1]) < 40) mark(2, s[0] + 34, s[1] + 30);
                    else mark(2, gdEnd[0] + 26, gdEnd[1] - 26);
                }
                mark(3, a[0] - 88, a[1] + 21);
            }
        }

        /* ---- Legend (shared by map and curves) ---- */
        function drawLegend() {
            legendEl.innerHTML = "";
            var done = shownFrac() >= 1;
            METHODS.forEach(function (m) {
                var chip = document.createElement("span");
                chip.className = "cg-chip";
                if (!BOLD[m.key]) chip.classList.add("cg-chip-dim");
                var d = document.createElement("span");
                d.className = "cg-dot"; d.style.background = m.color;
                chip.appendChild(d);
                var lab = document.createElement("span");
                lab.innerHTML = m.html || m.label;
                chip.appendChild(lab);
                legendEl.appendChild(chip);
            });
            if (window.siteMath) siteMath.typeset(legendEl);
            /* The not-raced note lives inside the empty loss chart (drawCurves),
               not here, so the legend reserves no empty row once the race has
               run (round 10). */
        }

        /* ---- SVG helpers ---- */
        var SVGNS = "http://www.w3.org/2000/svg";
        function svgEl(tag, attrs, parent) {
            var e = document.createElementNS(SVGNS, tag);
            for (var k in attrs) e.setAttribute(k, attrs[k]);
            parent.appendChild(e);
            return e;
        }
        function svgText(parent, x, y, str, attrs) {
            var t = svgEl("text", attrs || {}, parent);
            t.textContent = str;
            t.setAttribute("x", x); t.setAttribute("y", y);
            return t;
        }
        var TICK_FILL = "#6c757d", GRID = "#e9ecef";
        /* The first solid background behind an element, for knockouts. */
        function cardBg(node) {
            for (var e = node; e && e.nodeType === 1; e = e.parentElement) {
                var c = getComputedStyle(e).backgroundColor;
                if (c && c !== "transparent" && !/rgba\(.*,\s*0\)$/.test(c)) return c;
            }
            return "#ffffff";
        }

        /* ---- Loss curves ---- */
        function drawCurves() {
            while (curvesSvg.firstChild) curvesSvg.removeChild(curvesSvg.firstChild);
            var PH = window.innerWidth <= 480, W = 400, H = PH ? 170 : 228, P = { l: PH ? 64 : 60, r: 10, t: 12, b: 52 }, FS = PH ? 17 : 15;
            curvesSvg.setAttribute("viewBox", "0 0 " + W + " " + H);
            var i, m, all = [];
            /* One fixed vertical axis for every start (newcomer C2): the range
               spans all five starts, so switching starts never rescales it. */
            METHODS.forEach(function (mm) {
                CG_BAKED.methods[mm.key].starts.forEach(function (st) {
                    st.worstHist.forEach(function (pt) { all.push(pt[1]); });
                });
            });
            var mn = Math.min.apply(null, all), mx = Math.max.apply(null, all);
            if (mx - mn < 1e-9) { mx = mn + 1; }
            /* Evenly spaced round ticks: the axis is widened to whole
               multiples of a 1, 2 or 5 times a power of ten step, chosen so
               there are at most six intervals. */
            var tStep = 1, nTicks, base, cand, ci;
            for (base = 0.1; base < 1e6; base *= 10) {
                cand = [1, 2, 5];
                for (ci = 0; ci < 3; ci++) {
                    tStep = cand[ci] * base;
                    if (Math.ceil(mx / tStep - 1e-9) - Math.floor(mn / tStep + 1e-9) <= 6) { base = 1e7; break; }
                }
            }
            mn = Math.floor(mn / tStep + 1e-9) * tStep;
            mx = Math.ceil(mx / tStep - 1e-9) * tStep;
            nTicks = Math.round((mx - mn) / tStep);
            function X(v) { return P.l + (W - P.l - P.r) * v / STEPS; }
            function Y(v) { return H - P.b - (H - P.t - P.b) * (v - mn) / (mx - mn); }
            var f, L;
            for (f = 0; f <= nTicks; f++) {
                L = mn + tStep * f;
                svgEl("line", { x1: P.l, x2: W - P.r, y1: Y(L), y2: Y(L), stroke: GRID }, curvesSvg);
                svgText(curvesSvg, P.l - 8, Y(L) + 5, String(Math.abs(L) < 1e-9 ? 0 : +L.toFixed(2)).replace("-", "\u2212"), { "text-anchor": "end", "font-size": FS, fill: TICK_FILL });
            }
            [0, 0.25, 0.5, 0.75, 1].map(function (f) { return Math.round(f * STEPS); }).forEach(function (st) {
                svgText(curvesSvg, X(st), H - P.b + 22, st === 0 ? "0" : (st / 1000) + "k",
                    { "text-anchor": st === STEPS ? "end" : "middle", "font-size": FS, fill: TICK_FILL });
            });
            /* Axis titles sit outside the plot, clear of every curve. */
            svgText(curvesSvg, P.l + (W - P.l - P.r) / 2, H - 6, "training step", { "text-anchor": "middle", "font-size": FS, fill: TICK_FILL });
            var yt = svgText(curvesSvg, 0, 0, "higher task loss", { "text-anchor": "middle", "font-size": FS, fill: TICK_FILL });
            yt.setAttribute("transform", "translate(14," + (P.t + (H - P.t - P.b) / 2) + ") rotate(-90)");
            if (!playing && shownFrac() === 0) {
                var nry = svgText(curvesSvg, P.l + (W - P.l - P.r) / 2, P.t + (H - P.t - P.b) / 2 + 5,
                    "Not raced yet",
                    { "text-anchor": "middle", "font-size": FS + 1, fill: "#868e96", "font-style": "italic",
                      stroke: "#ffffff", "stroke-width": 4, "paint-order": "stroke" });
                /* Round 13: a solid knockout behind the placeholder, so no
                   gridline runs through it. */
                try {
                    var nb = nry.getBBox();
                    var nrect = svgEl("rect", { x: (nb.x - 8).toFixed(1), y: (nb.y - 4).toFixed(1),
                        width: (nb.width + 16).toFixed(1), height: (nb.height + 8).toFixed(1), rx: 4, fill: cardBg(curvesSvg) }, curvesSvg);
                    curvesSvg.insertBefore(nrect, nry);
                } catch (e) { /* not rendered yet: the halo still applies */ }
            }
            if (shownFrac() > 0) {
                var upto = shownFrac() * STEPS;
                METHODS.forEach(function (mm) {
                    var pts = worstHistFor(mm.key).filter(function (pt) { return pt[0] <= upto; });
                    if (pts.length < 2) return;
                    var pl = svgEl("polyline", {
                        points: pts.map(function (pt) { return X(pt[0]).toFixed(1) + "," + Y(pt[1]).toFixed(1); }).join(" "),
                        fill: "none", stroke: mm.color,
                        "stroke-width": BOLD[mm.key] ? 2.6 : 1.3,
                        "stroke-opacity": BOLD[mm.key] ? 1 : 0.4,
                        "stroke-linejoin": "round", "stroke-linecap": "round"
                    }, curvesSvg);
                    void pl;
                });
            }
        }

        function drawAll() { drawMap(); drawLegend(); drawCurves(); }

        /* ---- Replay ---- */
        function stopRace() {
            playing = false;
            if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
            replayBtn.classList.remove("playing");
            replayBtn.textContent = "Play";
            statusEl.setAttribute("aria-live", "polite");
        }
        function finalsLine() {
            return METHODS.map(function (m) { return m.label.split(" ")[0] + " " + finalWorstFor(m.key).toFixed(2).replace("-", "\u2212"); }).join(", ");
        }
        function stepLine(from) {
            /* P33: one steady line while the race runs, naming the step it
               starts or resumes from, rounded to the 100-step replay spacing. */
            return "Racing to the end of the run\u2026";
        }
        function doneLine() { return "Done."; }
        function pausedLine(step) {
            return "Paused.";
        }
        function pauseRace() {
            stopRace();
            setStatus(pausedLine(Math.round(progress * STEPS / 100) * 100));
        }
        /* Play resumes a paused race from the step it holds; a finished or
           fresh race plays from step 0 (round 13). */
        function startRace() {
            stopRace();
            if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
                /* Reduced motion: Play shows the finished race at once. */
                progress = 1; drawAll(); setStatus(doneLine()); showStartNote(true); return;
            }
            if (!(progress > 0 && progress < 1)) progress = 0;
            playing = true;
            showStartNote(false);
            replayBtn.classList.add("playing");
            replayBtn.textContent = "Pause";
            /* The step counter updates every frame from the same progress that
               draws the trails (R6-7); screen readers hear only the result. */
            statusEl.setAttribute("aria-live", "off");
            drawAll();
            setStatus(stepLine(Math.round(progress * STEPS / 100) * 100));
            var t0 = performance.now() - progress * RACE_MS;
            var lastPhase = "rest";
            function frame(now) {
                if (!playing) return;
                progress = Math.max(0, Math.min(1, (now - t0) / RACE_MS));
                var phase = progress >= 1 ? "done" : "playing";
                if (phase !== lastPhase) { lastPhase = phase; drawLegend(); }
                drawMap(); drawCurves();
                if (progress < 1) rafId = requestAnimationFrame(frame);
                else stopRace(), setStatus(doneLine()), showStartNote(true);
            }
            rafId = requestAnimationFrame(frame);
        }

        /* ---- Reset ---- */
        function resetAll() {
            stopRace();
            progress = 0;
            drawAll();
            setStatus(restLine());
            showStartNote(true);
        }
        function restLine() { return doneLine(); }

        /* ---- Wiring ---- */
        /* Each start's note, under the start buttons, describes only the
           start. The outcome line under the race grid fills in when the
           replay reaches Done, so nothing gives away the result before Play.
           It sits below both the map and the scoreboard at every width, so
           filling it moves nothing above it. */
        var START_DESCS = [
            "High on task 1's upper valley.",
            "Lower on the same slope.",
            "On the ridge between valleys and bowls.",
            "High on task 2's upper valley.",
            "Task 1 nearly solved, task 2 at its worst."
        ];
        var START_OUTCOMES = [
            "Only GradVac and CAGrad reach the star.",
            "GD, GradVac and CAGrad reach the star.",
            "Every method reaches the star.",
            "Only GradVac and CAGrad reach the star.",
            "GD, GradVac and CAGrad reach the star."
        ];
        var startNoteEl = $("cgStartNote"), outcomeEl = $("cgOutcome");
        function showStartNote(done) {
            startNoteEl.textContent = START_DESCS[startIdx];
            outcomeEl.textContent = (done || (!playing && progress <= 0)) ? START_OUTCOMES[startIdx] : "";
        }
        /* Nothing moves under the finger or during the replay: the note, the
           status line and the legend each reserve the height of their longest
           state (any start, finished race) up front, and again on resize. */
        function reserveRaceHeights() {
            var keepIdx = startIdx, keepProg = progress, keepStatus = statusEl.textContent;
            startNoteEl.style.minHeight = ""; statusEl.style.minHeight = ""; legendEl.style.minHeight = ""; outcomeEl.style.minHeight = "";
            var mn = 0, ms = 0, ml = 0, mo = 0;
            for (var k = 0; k < START_DESCS.length; k++) {
                startIdx = k;
                showStartNote(true); mn = Math.max(mn, startNoteEl.offsetHeight); mo = Math.max(mo, outcomeEl.offsetHeight);
                progress = 1; drawLegend(); ml = Math.max(ml, legendEl.offsetHeight);
                setStatus(doneLine()); ms = Math.max(ms, statusEl.offsetHeight);
                setStatus(pausedLine(30000)); ms = Math.max(ms, statusEl.offsetHeight);
            }
            progress = 0; drawLegend(); ml = Math.max(ml, legendEl.offsetHeight);
            startIdx = keepIdx; progress = keepProg;
            showStartNote(progress >= 1); drawLegend(); setStatus(keepStatus);
            startNoteEl.style.minHeight = mn + "px"; statusEl.style.minHeight = ms + "px"; legendEl.style.minHeight = ml + "px"; outcomeEl.style.minHeight = mo + "px";
        }
        document.querySelectorAll(".cg-start").forEach(function (btn) {
            btn.addEventListener("click", function () {
                document.querySelectorAll(".cg-start").forEach(function (x) { x.classList.remove("on"); });
                btn.classList.add("on");
                startIdx = parseInt(btn.getAttribute("data-s"), 10);
                resetAll();
            });
        });
        showStartNote();
        replayBtn.addEventListener("click", function () { if (playing) pauseRace(); else startRace(); });
        resetBtn.addEventListener("click", function () {
            /* Reset returns the whole tool to its load state: the first start
               selected, no race progress (SW-1 recheck 6, m11). */
            var starts = document.querySelectorAll(".cg-start");
            starts.forEach(function (x, i) { x.classList.toggle("on", i === 0); });
            startIdx = 0;
            showStartNote();
            resetAll();
        });

        /* ---- Init: rest state. No autoplay, no trails, no curves, no panel
           selected: the figure tour starts neutral. ---- */
        drawAll();
        setStatus(restLine());
        showStartNote(true);
        reserveRaceHeights();
        var raceResizeT = 0;
        window.addEventListener("resize", function () {
            clearTimeout(raceResizeT);
            raceResizeT = setTimeout(function () { if (!playing) reserveRaceHeights(); }, 150);
        });
        document.addEventListener("sitemath:ready", function () { if (!playing) reserveRaceHeights(); });
        var wtDemo = document.getElementById("cgDemo");
        if (wtDemo) wtDemo.wtStep = function (ordinal) {
            var starts = document.querySelectorAll(".cg-start");
            startIdx = Math.max(0, Math.min(starts.length - 1, ordinal | 0));
            starts.forEach(function (x, i) { x.classList.toggle("on", i === startIdx); });
            resetAll();
        };
    })();
    