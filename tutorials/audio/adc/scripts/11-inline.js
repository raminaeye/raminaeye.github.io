
    (function () {
        var GAINS = [1, 10, 50, 100, 250, 500, 1000, 2000];
        var VREF = 1.2; /* ADC rails at +/-1.2 V */
        var LOGMIN = -6; /* 1 uV, in log10(volts) */
        var LOGMAX = Math.log10(2); /* 2 V, top of the electrode axis */
        var gEl = document.getElementById('gain-g');
        var canvas = document.getElementById('gain-canvas');
        var ctx = canvas.getContext('2d');
        var FONT = '12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
        var BOLDFONT = 'bold 12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
        var SPIKE_MV = 1; /* the spike is fixed at 1 mV: this tool is only about gain */
        function fmtV(v) { /* v in volts */
            if (v >= 1) return (Math.round(v * 10) / 10) + '\u00a0V';
            var mv = v * 1000;
            if (mv >= 1) return (Math.round(mv * 10) / 10) + '\u00a0mV';
            return Math.round(mv * 1000) + '\u00a0\u00b5V';
        }
        function draw() {
            var g = GAINS[parseInt(gEl.value, 10)];
            var sv = SPIKE_MV; /* mV, fixed */
            var svV = sv / 1000; /* spike, volts */
            var vmaxE = VREF / g; /* electrode input range edge, volts */
            var adcV = g * svV; /* amplified spike, volts */
            var clip = adcV > VREF;
            document.getElementById('gain-vmax').textContent = '±' + fmtV(vmaxE);
            var convStep = (2 * VREF) / Math.pow(2, 16);
            document.getElementById('gain-estep').textContent = window.adcFmtV(convStep / g);
            var badge = document.getElementById('gain-badge');
            badge.textContent = clip ? 'The spike is clipping past the rails.' : 'The spike fits inside the range.';
            var gVal = document.getElementById('gain-g-val');
            if (gVal) gVal.textContent = g;
            gEl.setAttribute('aria-valuetext', 'gain ' + g);
            var ticks = document.querySelectorAll('#gain-g-ticks span');
            for (var ti = 0; ti < ticks.length; ti++) ticks[ti].classList.toggle('sel', ti === parseInt(gEl.value, 10));
            badge.style.color = clip ? '#c0392b' : '#1e8449';
            var wrap = canvas.parentElement;
            var cssW = Math.min(wrap.clientWidth, 760);
            FONT = (cssW < 480 ? '13.5px' : '12px') + ' -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
            BOLDFONT = 'bold ' + FONT;
            /* 344 tall: leaves a clear row below the axis for the
               "too small to see" note, so it never crosses the spike dot */
            var cssH = (wrap.clientWidth < 480) ? 244 : 300; /* phone labels get a bigger font below, so the shorter drawing stays readable */
            var dpr = window.devicePixelRatio || 1;
            canvas.width = Math.round(cssW * dpr);
            canvas.height = Math.round(cssH * dpr);
            canvas.style.height = cssH + 'px';
            canvas.style.width = cssW + 'px';
            ctx.setTransform(dpr, 0, 0, dpr * cssH / 300, 0, 0);
            ctx.clearRect(0, 0, cssW, cssH);
            ctx.textBaseline = 'alphabetic';
            var px = 10, pw = cssW - 20;
            /* ============ top panel: electrode domain, log volts ============ */
            var tax = 124; /* axis y */
            function logX(v) { return px + (Math.log10(v) - LOGMIN) / (LOGMAX - LOGMIN) * pw; }
            ctx.textAlign = 'left';
            ctx.font = BOLDFONT; ctx.fillStyle = '#333';
            ctx.fillText(cssW < 480 ? 'electrode side, by size' : 'electrode side, by size, plus and minus together', px, 16);
            var edgeX = logX(vmaxE), spikeX = logX(svV);
            /* window region and its edge */
            ctx.fillStyle = 'rgba(41,128,185,0.18)';
            ctx.fillRect(px, 40, Math.max(edgeX - px, 0), tax - 40);
            ctx.strokeStyle = '#2980b9'; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(edgeX, 40); ctx.lineTo(edgeX, tax); ctx.stroke();
            /* the spike: fixed at 1 mV, never moves with gain */
            ctx.strokeStyle = '#5d6d7e'; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(spikeX, 40); ctx.lineTo(spikeX, tax); ctx.stroke();
            /* range label last, on a white chip, so the band edge and the
               spike line never strike through the words at high gain */
            ctx.font = BOLDFONT; ctx.textAlign = 'left';
            ctx.fillStyle = '#fff'; ctx.fillRect(px + 24, tax - 21, ctx.measureText('electrode side range').width + 6, 15); ctx.fillStyle = '#1f6391'; fw3Mark(ctx, 1, px + 12, tax - 14); ctx.fillText('electrode side range', px + 27, tax - 10);
            /* axis with decade ticks */
            ctx.strokeStyle = '#333'; ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(px, tax + 0.5); ctx.lineTo(px + pw, tax + 0.5); ctx.stroke();
            var decades = ['1 \u00b5V', '10 \u00b5V', '100 \u00b5V', '1\u00a0mV', '10\u00a0mV', '100\u00a0mV', '1\u00a0V'];
            ctx.fillStyle = '#555'; ctx.font = FONT; ctx.textAlign = 'center';
            var dstep = 1;   /* fix wave 9: every other decade label when neighbors would touch */
            for (var e9 = -6; e9 < 0; e9++) { var xa9 = logX(Math.pow(10, e9)), xb9 = logX(Math.pow(10, e9 + 1)), wa9 = ctx.measureText(decades[e9 + 6]).width, wb9 = ctx.measureText(decades[e9 + 7]).width; var ra9 = e9 === -6 ? xa9 + wa9 : xa9 + wa9 / 2; if (ra9 + 6 > xb9 - wb9 / 2) dstep = 2; }
            for (var e = -6; e <= 0; e++) {
                var dx = logX(Math.pow(10, e));
                ctx.beginPath(); ctx.moveTo(dx, tax); ctx.lineTo(dx, tax + 6); ctx.stroke();
                if ((e + 6) % dstep) {
                    /* thinned label: the tick stays */
                } else if (e === -6) {
                    /* first tick sits on the plot edge: left-align so it never clips */
                    ctx.textAlign = 'left';
                    ctx.fillText(decades[e + 6], dx, tax + 19);
                    ctx.textAlign = 'center';
                } else {
                    ctx.fillText(decades[e + 6], dx, tax + 19);
                }
            }
            /* edge label and spike label */
            ctx.font = BOLDFONT;
            var edgeLabel = '±' + fmtV(vmaxE);
            if (clip) {
                ctx.textAlign = 'right'; ctx.fillStyle = '#1f618d';
                /* edge label removed: it duplicated the DOM input-range readout (KEEP #22) */
                var clipMsg = cssW < 480 ? 'spike outside the range' : 'spike outside the electrode side range';
            } else {
                ctx.fillStyle = '#1f618d';
                var edgeW = ctx.measureText(edgeLabel).width;
                if (edgeX + 6 + edgeW > px + pw - 4) {
                    /* window edge hugs the right plot edge: park the label just
                       left of the edge line instead of straddling the line */
                    ctx.textAlign = 'right';
                } else {
                    ctx.textAlign = 'left';
                }
            }
            /* The spike label rides halfway up the spike line, clear of the
               decade ticks below and the ADC heading further below. When the
               spike lands on a decade, the label nudges sideways off the tick. */
            var sLab = cssW < 480 ? 'spike, 1 millivolt' : 'spike, fixed at 1 millivolt';
            ctx.font = FONT;
            var sLabW = ctx.measureText(sLab).width;
            var sLabX = spikeX + 10 + sLabW / 2, sNudged = false;
            for (var de = -6; de <= 0; de++) {
                if (Math.abs(spikeX - logX(Math.pow(10, de))) < 14) { sNudged = true; break; }
            }
            if (sNudged) { sLabX = spikeX + 14 + sLabW / 2; }
            if (sLabX + sLabW / 2 > px + pw - 4) { sLabX = spikeX - 10 - sLabW / 2; }
            /* never let the window edge line run through the label */
            if (Math.abs(edgeX - sLabX) < sLabW / 2 + 6) {
                if (edgeX > spikeX) { sLabX = spikeX - 10 - sLabW / 2; } else { sLabX = spikeX + 10 + sLabW / 2; }
            }
            if (Math.abs(edgeX - sLabX) < sLabW / 2 + 6) { sLabX = edgeX + 8 + sLabW / 2; }
            sLabX = Math.min(Math.max(sLabX, px + sLabW / 2 + 4), px + pw - sLabW / 2 - 4);
            var sLabY = 92;
            ctx.fillStyle = '#5f6b6d'; ctx.textAlign = 'center';
            ctx.fillStyle = '#fff';
            ctx.fillRect(sLabX - sLabW / 2 - 3, sLabY - 11, sLabW + 6, 15);
            ctx.fillStyle = '#333';
            ctx.fillText(sLab, sLabX, sLabY);
            if (clip) {   /* fix wave 10 (recheck9 M1): collision-safe placement, checked against every label at every gain */
                ctx.font = BOLDFONT;
                var eW10 = ctx.measureText(edgeLabel).width, irW10 = ctx.measureText('electrode side range').width, tW10 = ctx.measureText('electrode side, by size, plus and minus together').width;
                var mX10 = px + 20 + irW10;
                var others10 = [[edgeX - 6 - eW10, 49, edgeX - 6, 61], [sLabX - sLabW / 2, sLabY - 9, sLabX + sLabW / 2, sLabY + 3],
                    [px + 6, tax - 19, px + 6 + irW10, tax - 7], [mX10 - 9, tax - 23, mX10 + 9, tax - 5], [px, 7, px + tW10, 19]];
                var vl10 = [spikeX, edgeX], P10 = 3, pick10 = null;
                var clear10 = function (x, y, w) {
                    var b = [x, y - 9, x + w, y + 3];
                    if (x < px || x + w > px + pw) return false;
                    for (var i = 0; i < others10.length; i++) { var o = others10[i]; if (o[0] < b[2] + P10 && o[2] > b[0] - P10 && o[1] < b[3] + P10 && o[3] > b[1] - P10) return false; }
                    if (b[3] + P10 > 40 && b[1] - P10 < tax) for (var j = 0; j < vl10.length; j++) { if (vl10[j] + 1.5 > b[0] - P10 && vl10[j] - 1.5 < b[2] + P10) return false; }
                    return true;
                };
                /* The label sits with the spike it names, to the right
                   of the spike line and outside the shaded band. A
                   label reading outside the range placed inside the
                   band fights its own meaning. */
                if (cssW < 480) pick10 = [clipMsg, px + pw - ctx.measureText(clipMsg).width, 58];
                [clipMsg, 'outside the range'].forEach(function (m) {
                    if (pick10) return;
                    var w = ctx.measureText(m).width;
                    [58, 79].forEach(function (y) {
                        if (pick10) return;
                        [spikeX + 6, px + pw - w].forEach(function (x) { if (!pick10 && x >= spikeX + 4 && clear10(x, y, w)) pick10 = [m, x, y]; });
                    });
                });
                if (!pick10) pick10 = [clipMsg, px + pw - ctx.measureText(clipMsg).width, 36];
                ctx.textAlign = 'left';
                ctx.fillStyle = '#fff';
                ctx.fillRect(pick10[1] - 3, pick10[2] - 11, ctx.measureText(pick10[0]).width + 6, 15);
                ctx.fillStyle = '#c0392b';
                ctx.fillText(pick10[0], pick10[1], pick10[2]);
                ctx.font = FONT;
            }
            /* ============ bottom panel: ADC domain, linear volts ============ */
            var bax = 262; /* axis y */
            function linX(v) { return px + (v + 2) / 4 * pw; }
            var cx = linX(0);
            ctx.textAlign = 'left';
            ctx.font = BOLDFONT; ctx.fillStyle = '#333';
            ctx.fillText('at the ADC input (even voltage steps)', px, 164);

            /* rails */
            ctx.strokeStyle = '#2c3e50'; ctx.lineWidth = 4;
            [-1.2, 1.2].forEach(function (r) {
                ctx.beginPath(); ctx.moveTo(linX(r), 192); ctx.lineTo(linX(r), 256); ctx.stroke();
            });
            ctx.fillStyle = '#555'; ctx.font = FONT;
            /* rail labels are drawn after the amplified bar (see below), with a
               halo, so the bar never buries them when it slams the rails */
            /* center line */
            ctx.strokeStyle = '#999'; ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(cx, 206); ctx.lineTo(cx, 248); ctx.stroke();
            /* amplified spike bar, capped at the rails */
            var capped = Math.min(adcV, VREF);
            var halfW = capped / 4 * pw;
            ctx.fillStyle = '#e74c3c';
            if (halfW * 2 < 6) {
                /* honestly tiny: mark it instead of faking a bar. The note sits
                   below the axis, clear of the dot and its center marker. */
                ctx.beginPath(); ctx.arc(cx, 230, 3, 0, Math.PI * 2); ctx.fill();
            } else {
                ctx.fillRect(cx - halfW, 214, halfW * 2, 32);
            }
            if (!clip) {
                var ampLab = (halfW * 2 < 6) ? (cssW < 480 ? 'spike too small here' : 'spike too small to see here') : 'amplified spike';
                ctx.fillStyle = '#c0392b'; ctx.font = BOLDFONT; ctx.textAlign = 'center';
                ctx.fillText(ampLab, cx, 204); fw3Mark(ctx, 2, cx + 14 + ctx.measureText(ampLab).width / 2, 200);
            }
            if (clip) {
                /* slam caps where the bar hits the rails */
                [-1.2, 1.2].forEach(function (r) {
                    ctx.fillRect(linX(r) - 4, 210, 8, 40);
                });
                ctx.fillStyle = '#c0392b'; ctx.font = BOLDFONT; ctx.textAlign = 'center';
                ctx.fillText('peaks cut at the rails', cx, 202); fw3Mark(ctx, 2, cx + 14 + ctx.measureText('peaks cut at the rails').width / 2, 198);
            }
            /* rail labels, drawn after the bar and slam caps with a white halo
               so they stay readable when the bar covers the rails */
            ctx.font = FONT; ctx.lineWidth = 4; ctx.strokeStyle = '#ffffff'; ctx.lineJoin = 'round';
            ctx.textAlign = 'left';
            ctx.strokeText('rail', linX(-1.2) + 7, 258);
            ctx.fillStyle = '#555';
            ctx.fillText('rail', linX(-1.2) + 7, 258);
            ctx.textAlign = 'right';
            ctx.strokeText('rail', linX(1.2) - 7, 258);
            ctx.fillText('rail', linX(1.2) - 7, 258);
            /* axis */
            ctx.strokeStyle = '#333'; ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(px, bax + 0.5); ctx.lineTo(px + pw, bax + 0.5); ctx.stroke();
            ctx.fillStyle = '#555'; ctx.font = FONT; ctx.textAlign = 'center';
            var ticks = [['\u22122\u00a0V', -2], ['\u22121\u00a0V', -1], ['0', 0], ['1\u00a0V', 1], ['2\u00a0V', 2]];
            ticks.forEach(function (t) {
                ctx.beginPath(); ctx.moveTo(linX(t[1]), bax); ctx.lineTo(linX(t[1]), bax + 6); ctx.stroke();
                ctx.fillText(t[0], linX(t[1]), bax + 19);
            });
        }
        window.addEventListener('resize', draw);
        draw();
        var gainPlay = adcPlay({ btn: document.getElementById('gain-play'), slider: gEl, canvas: canvas, name: 'gain tool',
            seq: [0, 1, 2, 3, 4, 5, 6, 7], dwell: 2000,
            get: function () { return parseInt(gEl.value, 10); },
            set: function (v) { gEl.value = v; draw(); } });
        gEl.addEventListener('input', draw);
        document.getElementById('gain-reset').addEventListener('click', function () {
            gainPlay.stop(); gEl.value = '4'; draw();
        });
    })();
    