
    (function () {
        var canvas = document.getElementById('adc-steps-canvas');
        var ctx = canvas.getContext('2d');
        var prevBtn = document.getElementById('adc-steps-prev');
        var nextBtn = document.getElementById('adc-steps-next');
        var nav = document.getElementById('adc-steps-nav');
        var captionEl = document.getElementById('adc-steps-caption');
        var dots = [
            document.getElementById('adc-steps-dot-1'),
            document.getElementById('adc-steps-dot-2'),
            document.getElementById('adc-steps-dot-3'),
            document.getElementById('adc-steps-dot-4')
        ];
        /* One conversion, drawn from the reader's own inputs: the bit depth
           comes from the Figure 2 slider, the sample from the slider above
           this canvas. Levels and codes are computed from those named
           parameters by convertSample below; no bit depth, range, voltage
           or code is fixed here. The ladder is drawn as a fraction of the
           range, so no voltage value appears anywhere in this figure. */
        var bitsEl = document.getElementById('stair-bits');
        var sampleEl = document.getElementById('adc-sample');
        function convertSample(bits, sampleFraction) {
            var levels = Math.pow(2, bits);
            var nearest = Math.round(sampleFraction * (levels - 1));
            var codeBits = [];
            var i;
            for (i = bits - 1; i >= 0; i--) codeBits.push(((nearest >> i) & 1) ? '1' : '0');
            return { levels: levels, nearest: nearest, codeBits: codeBits };
        }
        function sampleFraction() { return parseInt(sampleEl.value, 10) / 100; }
        function bitsNow() { return parseInt(bitsEl.value, 10); }
        function sampleWords(f) {
            if (f < 0.2) return 'near the bottom of the range';
            if (f < 0.4) return 'in the lower part of the range';
            if (f < 0.6) return 'near the middle of the range';
            if (f < 0.8) return 'in the upper part of the range';
            return 'near the top of the range';
        }
        var FONT = '12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
        var BOLDFONT = 'bold 12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
        var STEPS = [
            { title: 'Step 1. Sample the voltage',
              caption: 'At time <var>\\(t\\)</var> the ADC samples the input <var>\\(V_{\\text{in}}\\)</var>. Its levels sit one <var>\\(\\text{LSB}\\)</var> apart. Move the input slider to place the sample.' },
            { title: 'Step 2. Quantize to the nearest level',
              caption: 'Counting up from <var>\\(V_{\\text{min}}\\)</var> in steps of one <var>\\(\\text{LSB}\\)</var>, the sample <var>\\(V_{\\text{in}}\\)</var> rounds to the nearest level, less than half a step away. That level number is its code.' },
            { title: 'Step 3. Encode as bits',
              caption: 'The code is stored in <var>\\(B\\)</var> bits, the depth chosen in Figure 2. Those bits are all the computer sees.' },
            { title: 'Step 4. The quantization error',
              caption: 'The gap between the true voltage and the recorded level is the quantization error. It can never exceed half a step.' }
        ];
        var step = 0;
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
                ts[j].classList.toggle('eqt-active',
                  terms.indexOf((ts[j].hasAttribute('data-k') ? ts[j] : (ts[j].querySelector('[data-k]') || ts[j])).getAttribute('data-k')) >= 0);
            }
        var ADCEQMAP = [
          { lines: [0], terms: ['Vin', 'LSB'] },
          { lines: [0], terms: ['code', 'Vin', 'Vmin', 'LSB'] },
          { lines: [1], terms: ['code', 'B'] },
          { lines: [2], terms: ['e', 'Vcode', 'Vin'] }
        ];
        function draw() {
            if (!bitsEl || !sampleEl) return;
            var bits = bitsNow();
            var frac = sampleFraction();
            var conv = convertSample(bits, frac);
            var levels = conv.levels, nearest = conv.nearest;
            var wrap = canvas.parentElement;
            var cssW = Math.min(wrap.clientWidth, 760);
            var cssH = (wrap.clientWidth < 480) ? 240 : 300;
            var dpr = window.devicePixelRatio || 1;
            canvas.width = Math.round(cssW * dpr);
            canvas.height = Math.round(cssH * dpr);
            canvas.style.height = cssH + 'px';
            canvas.style.width = cssW + 'px';
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, cssW, cssH);
            var padT = 46, padB = 22, padL = 16, padR = 16;
            var pw = cssW - padL - padR, ph = cssH - padT - padB;
            /* Ladder positions are fractions of the range: 0 is the bottom
               rail, 1 the top rail. No voltage enters the drawing. */
            function uPix(u) { return padT + (1 - u) * ph; }
            var xWire = padL + pw * 0.55;
            var i;
            var ySample = uPix(frac);
            var yNear = uPix(nearest / (levels - 1));
            /* the loser level: the neighbour the sample did not round to */
            var loserIdx = null;
            if (frac > nearest / (levels - 1)) loserIdx = (nearest + 1 < levels) ? nearest + 1 : nearest - 1;
            else if (frac < nearest / (levels - 1)) loserIdx = (nearest - 1 >= 0) ? nearest - 1 : nearest + 1;
            var yLoser = (loserIdx === null) ? 0 : uPix(loserIdx / (levels - 1));
            /* title */
            ctx.fillStyle = '#1a1a1a';
            ctx.font = 'bold 14px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
            ctx.textAlign = 'left';
            ctx.fillText(STEPS[step].title, 10, 26);
            ctx.font = FONT;
            /* step 4: error band between the sample and its level */
            if (step === 3) {
                var bandTop = Math.min(ySample, yNear), bandBot = Math.max(ySample, yNear);
                if (bandBot - bandTop < 2) { bandTop -= 1; bandBot += 1; }
                ctx.fillStyle = 'rgba(231,76,60,0.12)';
                ctx.fillRect(padL, bandTop, pw, bandBot - bandTop);
            }
            /* the levels, drawn without labels */
            var dim = (step === 2);
            /* Sample (S1) and error (S4) are the story; the ladder rests dimmed. */
            var rungA = (step === 0 || step === 3) ? 0.32 : 1;
            var spacing = ph / (levels - 1);
            ctx.save();
            ctx.globalAlpha = rungA;
            if (spacing >= 1.5) {
                for (i = 0; i < levels; i++) {
                    var y = uPix(i / (levels - 1));
                    var hl = (step >= 1 && i === nearest);
                    ctx.strokeStyle = hl ? '#2980b9' : (dim ? '#e6e6e6' : '#d5d5d5');
                    ctx.lineWidth = hl ? 3 : 1.5;
                    ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(cssW - padR, y); ctx.stroke();
                }
                ctx.lineWidth = 1;
            } else {
                /* At fine depths the rungs sit closer than a pixel, so the
                   ladder is drawn as one band, the way fine steps look. */
                ctx.fillStyle = dim ? '#eeeeee' : '#e2e2e2';
                ctx.fillRect(padL, uPix(1), pw, ph);
                if (step >= 1) {
                    ctx.strokeStyle = '#2980b9';
                    ctx.lineWidth = 3;
                    ctx.beginPath(); ctx.moveTo(padL, yNear); ctx.lineTo(cssW - padR, yNear); ctx.stroke();
                    ctx.lineWidth = 1;
                }
            }
            ctx.restore();
            if (step === 0) {
                /* the wire, grabbed */
                ctx.strokeStyle = '#555';
                ctx.setLineDash([7, 5]);
                ctx.lineWidth = 2;
                ctx.beginPath(); ctx.moveTo(xWire, uPix(0)); ctx.lineTo(xWire, uPix(1)); ctx.stroke();
                ctx.setLineDash([]);
                ctx.lineWidth = 1;
                ctx.fillStyle = '#1a1a1a';
                ctx.beginPath(); ctx.arc(xWire, ySample, 6, 0, Math.PI * 2); ctx.fill();
                ctx.font = BOLDFONT;
                ctx.textAlign = 'right';
                ctx.fillText('input', xWire - 12, ySample + 4); fw3Mark(ctx, 1, xWire - 25 - ctx.measureText('input').width, ySample);
                ctx.font = FONT;
            }
            if (step === 1) {
                /* the sample, still on the wire */
                ctx.fillStyle = '#1a1a1a';
                ctx.beginPath(); ctx.arc(xWire, ySample, 6, 0, Math.PI * 2); ctx.fill();
                ctx.font = BOLDFONT;
                ctx.textAlign = 'right';
                /* white chip behind 'input': the highlighted nearest-level rail
                   sits within half an LSB of the sample, so it would strike
                   through the word without a background */
                var iw = ctx.measureText('input').width;
                ctx.fillStyle = '#fff';
                ctx.fillRect(xWire - 12 - iw - 4, ySample - 7, iw + 8, 15);
                ctx.fillStyle = '#1a1a1a';
                ctx.fillText('input', xWire - 12, ySample + 4); fw3Mark(ctx, 1, xWire - 25 - ctx.measureText('input').width, ySample);
                ctx.font = FONT;
                if (Math.abs(ySample - yNear) > 2) {
                    /* elbow arrow: the snap from the sample to its level */
                    var ax = xWire + 26;
                    ctx.strokeStyle = '#2980b9';
                    ctx.lineWidth = 2.5;
                    ctx.beginPath();
                    ctx.moveTo(xWire - 2, ySample);
                    ctx.lineTo(ax, ySample);
                    ctx.lineTo(ax, yNear);
                    ctx.lineTo(xWire, yNear);
                    ctx.stroke();
                    ctx.lineWidth = 1;
                    ctx.fillStyle = '#2980b9';
                    ctx.beginPath();
                    ctx.moveTo(xWire, yNear);
                    ctx.lineTo(xWire + 8, yNear - 5);
                    ctx.lineTo(xWire + 8, yNear + 5);
                    ctx.closePath(); ctx.fill();
                }
                /* the loser level: labelled past its line, away from the sample */
                if (loserIdx !== null) {
                    ctx.fillStyle = '#5f6b6d';
                    ctx.textAlign = 'left';
                    ctx.fillText('too far', xWire + 12, (yLoser > ySample) ? yLoser + 14 : yLoser - 5);
                }
            }
            if (step === 2) {
                /* the code as bit boxes, computed live from the reader's input */
                var gap = (bits > 8) ? 4 : 8;
                var bw = Math.min(42, Math.floor((pw - (bits - 1) * gap) / bits));
                var bh = 48;
                var totalW = bits * bw + (bits - 1) * gap;
                /* the row stays centred on the wire, so it must fit on both
                   sides of it: shrink the boxes rather than letting the row
                   run past the canvas edge at high bit counts */
                var maxW = 2 * Math.min(xWire - padL, cssW - padR - xWire);
                if (totalW > maxW) {
                    bw = Math.max(8, Math.floor((maxW - (bits - 1) * gap) / bits));
                    totalW = bits * bw + (bits - 1) * gap;
                }
                var bx0 = xWire - totalW / 2;
                var by0 = yNear + 12;
                /* the label below the boxes keeps its baseline clear of the
                   bottom rail: the old clamp put it exactly on the rung line */
                if (by0 + bh + 22 > padT + ph - 14) by0 = padT + ph - 14 - bh - 22;
                var fontPx = Math.max(12, Math.min(22, bw - 10));
                ctx.font = 'bold ' + fontPx + 'px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
                ctx.textAlign = 'center';
                for (i = 0; i < bits; i++) {
                    var rx = bx0 + i * (bw + gap);
                    ctx.fillStyle = '#eaf4fb';
                    ctx.strokeStyle = '#2980b9';
                    ctx.lineWidth = 2;
                    ctx.fillRect(rx, by0, bw, bh);
                    ctx.strokeRect(rx + 0.5, by0 + 0.5, bw - 1, bh - 1);
                    ctx.fillStyle = '#1a1a1a';
                    ctx.fillText(conv.codeBits[i], rx + bw / 2, by0 + Math.round(bh / 2 + fontPx * 0.35));
                }
                ctx.lineWidth = 1;
                ctx.font = FONT;
                /* white chip behind the label: rungs cross this band at low
                   bit counts, and the label must read clear of every rail */
                var codeLabel = 'the level, stored as its code';
                var codeLabelY = by0 + bh + 22;
                var labW = ctx.measureText(codeLabel).width;
                ctx.fillStyle = '#fff';
                ctx.fillRect(xWire - labW / 2 - 4, codeLabelY - 11, labW + 8, 15);
                ctx.fillStyle = '#333';
                ctx.fillText(codeLabel, xWire, codeLabelY);
            }
            if (step === 3) {
                /* red bracket to the right of the two dots; label above it when the gap is too small to hold it */
                var ex = xWire + 16;
                ctx.strokeStyle = '#e74c3c';
                ctx.lineWidth = 2.5;
                ctx.beginPath();
                ctx.moveTo(ex, ySample); ctx.lineTo(ex, yNear);
                ctx.stroke();
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.moveTo(xWire + 5, ySample); ctx.lineTo(ex + 1, ySample);
                ctx.moveTo(xWire + 5, yNear); ctx.lineTo(ex + 1, yNear);
                ctx.stroke();
                ctx.lineWidth = 1;
                ctx.fillStyle = '#c0392b';
                ctx.font = BOLDFONT;
                ctx.textAlign = 'center';
                var errLabelY = (ySample + yNear) / 2;
                if (Math.abs(ySample - yNear) < 16) errLabelY = Math.min(ySample, yNear) - 10;
                ctx.fillText('error', ex, errLabelY + 4);
                ctx.font = FONT;
                /* true dot (dark) and recorded dot (blue), small with a white ring so the two stay apart */
                ctx.strokeStyle = '#fff';
                ctx.lineWidth = 1.5;
                ctx.fillStyle = '#1a1a1a';
                ctx.beginPath(); ctx.arc(xWire, ySample, 2.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                ctx.fillStyle = '#2980b9';
                ctx.beginPath(); ctx.arc(xWire, yNear, 2.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                ctx.lineWidth = 1;
            }
        }
        function setStep(i) {
            step = Math.max(0, Math.min(3, i));
            for (var d = 0; d < dots.length; d++) {
                if (d === step) { dots[d].setAttribute('aria-current', 'true'); }
                else { dots[d].removeAttribute('aria-current'); }
            }
            prevBtn.disabled = (step === 0);
            nextBtn.disabled = (step === 3);
            captionEl.innerHTML = STEPS[step].caption;
            if (window.siteMath) siteMath.typeset(captionEl);
            syncEq('adcStepsEq', ADCEQMAP[step].lines, ADCEQMAP[step].terms);
            draw();
        }
        prevBtn.addEventListener('click', function () { setStep(step - 1); });
        nextBtn.addEventListener('click', function () { setStep(step + 1); });
        dots.forEach(function (dot, d) {
            dot.addEventListener('click', function () { setStep(d); });
        });
        nav.addEventListener('keydown', function (e) {
            if (e.key === 'ArrowLeft') { setStep(step - 1); }
            else if (e.key === 'ArrowRight') { setStep(step + 1); }
        });
        sampleEl.addEventListener('input', function () {
            sampleEl.setAttribute('aria-valuetext', sampleWords(sampleFraction()));
            draw();
        });
        if (bitsEl) bitsEl.addEventListener('input', draw);
        window.addEventListener('resize', draw);
        /* fix wave 5 (recheck4 M2, minor 1): the step text and eq card hold the tallest single step, so the tool never jumps */
        function fw5Hold() {
            var els = [captionEl, document.getElementById('adcStepsEq')], mx = [0, 0], keep = step, k;
            els.forEach(function (e) { e.style.minHeight = ''; e.style.boxSizing = 'border-box'; });
            for (k = 0; k < 4; k++) { setStep(k); els.forEach(function (e, j) { mx[j] = Math.max(mx[j], e.getBoundingClientRect().height); }); }
            setStep(keep);
            els.forEach(function (e, j) { e.style.minHeight = Math.ceil(mx[j]) + 'px'; });
        }
        var fw5W = nav.clientWidth, fw5T = null;
        window.addEventListener('resize', function () { clearTimeout(fw5T); fw5T = setTimeout(function () { if (nav.clientWidth !== fw5W) { fw5W = nav.clientWidth; fw5Hold(); } }, 120); });
        setStep(0);
        fw5Hold();
        document.addEventListener('sitemath:ready', function () { setStep(step); fw5Hold(); });
    })();
    