
    (function () {
        var canvas = document.getElementById('adc-steps-canvas');
        var ctx = canvas.getContext('2d');
        var prevBtn = document.getElementById('adc-steps-prev');
        var nextBtn = document.getElementById('adc-steps-next');
        var nav = document.getElementById('adc-steps-nav');
        var captionEl = document.getElementById('adc-steps-caption');
        var announcerEl = document.getElementById('adc-steps-announcer');
        var announcerTimer = null;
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
            /* true page grid: levels at -Vref + code*LSB, top level one step
               below the top rail, so the top rail itself clips to the top code */
            var nearest = Math.max(0, Math.min(levels - 1, Math.round(sampleFraction * levels)));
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
              caption: 'The dark dot is the sampled input among the levels it can round to.' },
            { title: 'Step 2. Round to the nearest level',
              caption: 'The sample rounds to the nearest level, the blue line, and that level number is the code.' },
            { title: 'Step 3. Store the code as bits',
              caption: 'The code is stored as bits, and those bits are all the computer sees.' },
            { title: 'Step 4. The error left behind',
              caption: 'The red bracket spans the gap between the true and recorded voltages.' }
        ];
        var step = 0;
                function syncEq(cardId, lines, terms){
              var card = document.getElementById(cardId);
              if(!card) return;
              lines = lines || []; terms = [];
              var stepped = false;
              card.classList.toggle('eq-stepped', stepped);
              var ls = card.querySelectorAll('.eq-line');
              for(var i = 0; i < ls.length; i++)
                ls[i].classList.toggle('eq-active', !stepped || lines.indexOf(i) >= 0);
              var ws = card.querySelectorAll('.eq-why');
              for(var i = 0; i < ws.length; i++){
                var ln = parseInt(ws[i].getAttribute('data-eqline'), 10);
                ws[i].classList.toggle('eq-active', !stepped || lines.indexOf(ln) >= 0);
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
            var cssH = (wrap.clientWidth < 480) ? 160 : 260;
            var dpr = window.devicePixelRatio || 1;
            canvas.width = Math.round(cssW * dpr);
            canvas.height = Math.round(cssH * dpr);
            canvas.style.height = cssH + 'px';
            canvas.style.width = cssW + 'px';
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, cssW, cssH);
            var padT = 46, padB = 22, padL = 34, padR = 16;
            var pw = cssW - padL - padR, ph = cssH - padT - padB;
            /* Ladder positions are fractions of the range: 0 is the bottom
               rail, 1 the top rail. No voltage enters the drawing. */
            function uPix(u) { return padT + (1 - u) * ph; }
            var xWire = padL + pw * 0.55;
            var i;
            /* Past 32 levels the full ladder merges into a slab, so the
               drawing zooms in near the sample and says so. The window
               spans ten steps, centred on the nearest level. Step 4
               always zooms, and its window is sized from the gap itself,
               about five times the gap, so the error bracket is a
               visible length at every bit depth instead of a speck when
               the gap is a small part of one step. The bracket still
               spans exactly from the sample to its level. */
            var gapStepsDraw = Math.abs(frac * levels - nearest);
            var zoom = levels > 32 || step === 3;
            var winBot, winTop;
            if (step === 3) {
                var spanSteps = gapStepsDraw < 1e-9 ? 4 : Math.max(0.8, Math.min(10, gapStepsDraw * 5));
                var centreIdx = (frac * levels + nearest) / 2;
                winBot = centreIdx - spanSteps / 2; winTop = centreIdx + spanSteps / 2;
                if (winBot < 0) { winTop -= winBot; winBot = 0; }
                if (winTop > levels) { winBot -= winTop - levels; winTop = levels; }
                if (winBot < 0) winBot = 0;
            } else {
                winBot = Math.max(0, nearest - 5); winTop = Math.min(levels, nearest + 5);
            }
            function idxPix(idx) { return zoom ? padT + (winTop - idx) / (winTop - winBot) * ph : uPix(idx / levels); }
            var ySample = idxPix(frac * levels);
            var yNear = idxPix(nearest);
            /* the loser level: the neighbour the sample did not round to */
            var loserIdx = null;
            if (frac > nearest / levels) loserIdx = (nearest + 1 < levels) ? nearest + 1 : nearest - 1;
            else if (frac < nearest / levels) loserIdx = (nearest - 1 >= 0) ? nearest - 1 : nearest + 1;
            var yLoser = (loserIdx === null) ? 0 : idxPix(loserIdx);
            /* A tie is equal distance to the picked level and the other
               level, measured in steps. At the top band the other level
               is farther, so this stays false there. The dot already
               sits midway between the two lines in a tie, since its
               height comes from the input fraction itself. */
            var tie = loserIdx !== null &&
                Math.abs(Math.abs(frac * levels - nearest) - Math.abs(frac * levels - loserIdx)) < 1e-9 &&
                Math.abs(frac * levels - nearest) > 1e-9;
            /* title */
            ctx.fillStyle = '#1a1a1a';
            ctx.font = 'bold 14px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
            ctx.textAlign = 'left';
            ctx.fillText(STEPS[step].title, 10, 26);
            ctx.font = FONT;
            ctx.save(); ctx.translate(14, padT + ph / 2); ctx.rotate(-Math.PI / 2);
            ctx.fillStyle = '#5f6b6d'; ctx.textAlign = 'center';
            ctx.fillText('voltage', 0, 0); ctx.restore();
            var vTxt = trioText().inputTxt;
            var sv = document.getElementById('adc-sample-val'); if (sv) sv.textContent = vTxt;
            sampleEl.setAttribute('aria-valuetext', vTxt.replace(' mV', ' millivolts') + ', ' + sampleWords(frac));
            var bv = document.getElementById('adc-steps-bits');
            if (bv) bv.textContent = bits + (bits === 1 ? ' bit' : ' bits');
            /* step 4: error band between the sample and its level */
            if (step === 3 && gapStepsDraw >= 1e-9) {
                var bandTop = Math.min(ySample, yNear), bandBot = Math.max(ySample, yNear);
                ctx.fillStyle = 'rgba(231,76,60,0.12)';
                ctx.fillRect(padL, bandTop, pw, bandBot - bandTop);
            }
            /* the levels, drawn without labels */
            var dim = (step === 2);
            /* Sample (S1) and error (S4) are the story; the ladder rests dimmed. */
            var rungA = (step === 0 || step === 3) ? 0.75 : 1;
            ctx.save();
            ctx.globalAlpha = rungA;
            var loIdx = zoom ? Math.max(0, Math.ceil(winBot)) : 0;
            var hiIdx = zoom ? Math.min(levels - 1, Math.floor(winTop)) : levels - 1;
            for (i = loIdx; i <= hiIdx; i++) {
                var y = idxPix(i);
                var hl = (step >= 1 && i === nearest);
                ctx.strokeStyle = hl ? '#2980b9' : (dim ? '#c9d4dc' : '#9fb3c0');
                ctx.lineWidth = hl ? 3 : 2;
                ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(cssW - padR, y); ctx.stroke();
            }
            ctx.lineWidth = 1;
            ctx.restore();
            if (zoom) {
                ctx.font = FONT; ctx.fillStyle = '#5f6b6d'; ctx.textAlign = 'right';
                ctx.fillText('zoomed in near the sample', cssW - padR, cssH - 6);
                ctx.textAlign = 'left';
            }
            /* the figure caption names the zoom whenever the drawing uses it */
            var fcNow = document.getElementById('adc-steps-figcap');
            if (fcNow) {
                var linesWords = zoom ? 'The drawing zooms in near the sample. Lines are nearby levels, one step apart.'
                                      : 'Lines are the levels, one step apart, voltage rising bottom to top.';
                fcNow.innerHTML = '<span class="fignum">Figure 4.</span> ' + [
                    'Step 1 of 4. ' + linesWords + ' <span class="mk" aria-label="marker 1">1</span>The dark dot is the sampled input.',
                    'Step 2 of 4. ' + linesWords + ' <span class="mk" aria-label="marker 1">1</span>The dark dot is the sampled input, and the blue line is ' + (tie ? 'the level the tool picks.' : 'its nearest level.'),
                    'Step 3 of 4. The boxes hold the level number stored as bits.',
                    'Step 4 of 4. ' + linesWords + (gapStepsDraw < 1e-9 ? ' The sample sits on its level, so there is no error gap to draw.' : ' The red bracket spans the error gap.')][step];
            }
            if (step === 0) {
                /* the wire, grabbed */
                ctx.strokeStyle = '#555';
                ctx.setLineDash([7, 5]);
                ctx.lineWidth = 2;
                ctx.beginPath(); ctx.moveTo(xWire, padT + ph); ctx.lineTo(xWire, padT); ctx.stroke();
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
                    ctx.textAlign = 'left';
                    var farTxt = tie ? 'other, equally near' : 'farther level';
                    var nearTxt = tie ? 'picked, equally near' : 'nearest level';
                    var nearY = (yNear > ySample) ? yNear + 16 : yNear - 8;
                    var farY = (yLoser > ySample) ? yLoser + 14 : yLoser - 5;
                    nearY = Math.max(padT + 12, Math.min(padT + ph - 4, nearY));
                    farY = Math.max(padT + 12, Math.min(padT + ph - 4, farY));
                    if (Math.abs(nearY - farY) < 17) {
                        if (nearY <= farY) { farY = nearY + 17; } else { farY = nearY - 17; }
                        farY = Math.max(padT + 12, Math.min(padT + ph - 4, farY));
                        if (Math.abs(nearY - farY) < 17) nearY = farY + (nearY <= farY ? -17 : 17);
                    }
                    ctx.font = BOLDFONT;
                    var nearW = ctx.measureText(nearTxt).width;
                    var nearX = Math.max(padL, Math.min(xWire + 14, cssW - padR - nearW));
                    ctx.fillStyle = '#fff';
                    ctx.fillRect(nearX - 4, nearY - 11, nearW + 8, 15);
                    ctx.fillStyle = '#1f6391';
                    ctx.fillText(nearTxt, nearX, nearY);
                    ctx.font = FONT;
                    var farW = ctx.measureText(farTxt).width;
                    var farX = Math.max(padL, Math.min(xWire + 14, cssW - padR - farW));
                    ctx.fillStyle = '#fff';
                    ctx.fillRect(farX - 4, farY - 11, farW + 8, 15);
                    ctx.fillStyle = '#5f6b6d';
                    ctx.fillText(farTxt, farX, farY);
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
                var ex = xWire + 16;
                if (gapStepsDraw >= 1e-9) {
                    /* red bracket to the right of the two dots, spanning
                       exactly from the sample to its level. The label
                       carries a white halo on the letters only, with no
                       box, so no level line is covered. */
                    ctx.strokeStyle = '#e74c3c';
                    ctx.lineWidth = 3;
                    ctx.beginPath();
                    ctx.moveTo(ex, ySample); ctx.lineTo(ex, yNear);
                    ctx.stroke();
                    ctx.lineWidth = 2;
                    ctx.beginPath();
                    ctx.moveTo(xWire + 5, ySample); ctx.lineTo(ex + 5, ySample);
                    ctx.moveTo(xWire + 5, yNear); ctx.lineTo(ex + 5, yNear);
                    ctx.stroke();
                    ctx.lineWidth = 1;
                    ctx.font = BOLDFONT;
                    ctx.textAlign = 'left';
                    var errLabelY = (ySample + yNear) / 2 + 4;
                    if (Math.abs(ySample - yNear) < 28) {
                        errLabelY = (Math.max(ySample, yNear) + 18 <= padT + ph - 4)
                            ? Math.max(ySample, yNear) + 18
                            : Math.min(ySample, yNear) - 8;
                    }
                    errLabelY = Math.max(padT + 14, Math.min(padT + ph - 4, errLabelY));
                    var errW = ctx.measureText('error gap').width;
                    var errX = Math.max(padL, Math.min(ex + 12, cssW - padR - errW));
                    ctx.fillStyle = '#fff';
                    ctx.fillRect(errX - 4, errLabelY - 11, errW + 8, 15);
                    ctx.fillStyle = '#c0392b';
                    ctx.fillText('error gap', errX, errLabelY);
                    ctx.lineWidth = 1;
                    ctx.font = FONT;
                } else {
                    /* zero gap paints no gap mark at all. The words say
                       the sample sits on its level, clear of the line. */
                    ctx.font = BOLDFONT;
                    ctx.textAlign = 'left';
                    var zeroY = yNear - 12;
                    if (zeroY < padT + 14) zeroY = yNear + 20;
                    var zeroW = ctx.measureText('sample on its level').width;
                    var zeroX = Math.max(padL, Math.min(ex + 4, cssW - padR - zeroW));
                    ctx.fillStyle = '#fff';
                    ctx.fillRect(zeroX - 4, zeroY - 11, zeroW + 8, 15);
                    ctx.fillStyle = '#1f6391';
                    ctx.fillText('sample on its level', zeroX, zeroY);
                    ctx.lineWidth = 1;
                    ctx.font = FONT;
                }
                /* true dot (dark) and recorded dot (blue), small with a white ring so the two stay apart */
                ctx.strokeStyle = '#fff';
                ctx.lineWidth = 1.5;
                ctx.fillStyle = '#1a1a1a';
                ctx.beginPath(); ctx.arc(xWire, ySample, 3.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                if (gapStepsDraw >= 1e-9) {
                    ctx.fillStyle = '#2980b9';
                    ctx.beginPath(); ctx.arc(xWire, yNear, 3.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                }
                ctx.lineWidth = 1;
            }
        }
        function setStep(i, announce) {
            step = Math.max(0, Math.min(3, i));
            for (var d = 0; d < dots.length; d++) {
                if (d === step) { dots[d].setAttribute('aria-current', 'true'); }
                else { dots[d].removeAttribute('aria-current'); }
            }
            prevBtn.disabled = (step === 0);
            nextBtn.disabled = (step === 3);
            syncEq('adcStepsEq', ADCEQMAP[step].lines, ADCEQMAP[step].terms);
            draw();
            refreshCaption(announce);
        }
        prevBtn.addEventListener('click', function () { setStep(step - 1, true); });
        nextBtn.addEventListener('click', function () { setStep(step + 1, true); });
        dots.forEach(function (dot, d) {
            dot.addEventListener('click', function () { setStep(d, true); });
        });
        nav.addEventListener('keydown', function (e) {
            if (e.key === 'ArrowLeft') { setStep(step - 1, true); }
            else if (e.key === 'ArrowRight') { setStep(step + 1, true); }
        });
        /* The three printed voltages in the readout subtract exactly
           as printed, in every state. Input, level, and gap share one
           resolution, chosen so the gap prints to four significant
           figures. The printed gap is the exact difference of the
           printed input and the printed level, worked in whole units
           of that resolution, and each printed value sits within half
           a unit of its exact value. The control label prints the
           same input string as the readout. */
        function trioText() {
            var bits2 = bitsNow(), frac2 = sampleFraction(), conv2 = convertSample(bits2, frac2);
            var inputMv = -1200 + frac2 * 2400;
            var levelMv = -1200 + conv2.nearest * (2400 / conv2.levels);
            var errMv = inputMv - levelMv;
            var gapMv = Math.abs(errMv);
            function trimUnits(units, dec) {
                var sign = units < 0 ? '\u2212' : '';
                var s = String(Math.abs(units));
                while (s.length <= dec) s = '0' + s;
                var whole = dec ? s.slice(0, s.length - dec) : s;
                var part = dec ? s.slice(s.length - dec).replace(/0+$/, '') : '';
                return sign + whole + (part ? '.' + part : '');
            }
            if (gapMv < 1e-9) {
                var exactTxt = trimUnits(Math.round(inputMv), 0) + ' mV';
                return { inputTxt: exactTxt, levelTxt: exactTxt, gapTxt: null };
            }
            var dec = Math.max(0, Math.min(6, 3 - Math.floor(Math.log10(gapMv))));
            var scale = Math.pow(10, dec);
            var inputUnits = Math.round(inputMv * scale);
            var gapUnits = Math.floor(gapMv * scale + 0.5 + 1e-7);
            var levelUnits = inputUnits - (errMv > 0 ? gapUnits : -gapUnits);
            var gapTxt;
            if (gapMv >= 1000) gapTxt = trimUnits(gapUnits, dec + 3) + ' V';
            else if (gapMv >= 1) gapTxt = trimUnits(gapUnits, dec) + ' mV';
            else gapTxt = trimUnits(gapUnits, dec - 3) + ' \u00b5V';
            return {
                inputTxt: trimUnits(inputUnits, dec) + ' mV',
                levelTxt: trimUnits(levelUnits, dec) + ' mV',
                gapTxt: gapTxt
            };
        }
        function refreshCaption(announce) {
            var bits2 = bitsNow(), frac2 = sampleFraction(), conv2 = convertSample(bits2, frac2);
            var inputV = -1.2 + frac2 * 2.4;
            var levelV = -1.2 + conv2.nearest * (2.4 / conv2.levels);
            var errV = inputV - levelV;
            /* exact means the gap is truly zero, measured in steps.
               The top rail is one full step from the top level, so it
               is never exact, at any bit depth. */
            var gapSteps = Math.abs(frac2 * conv2.levels - conv2.nearest);
            var onLevel = gapSteps < 1e-9;
            var trio = trioText();
            var gapWords = onLevel ? 'the gap is zero'
                : 'the gap is ' + trio.gapTxt + ', with the true voltage ' + (errV > 0 ? 'above' : 'below') + ' the recorded level';
            var outcome;
            /* Each step readout shows only what that step has earned.
               The code and level arrive at the rounding step, the bits
               at the storing step, and the gap only at the error step. */
            if (step === 0) {
                outcome = ' At ' + bits2 + (bits2 === 1 ? ' bit' : ' bits') + ' your input is ' + trio.inputTxt + ', ' + sampleWords(frac2) + '. The next step rounds it to a level.';
            } else if (step === 1) {
                outcome = ' Your input is ' + trio.inputTxt + ' at ' + bits2 + (bits2 === 1 ? ' bit' : ' bits') + '. It rounds to code ' + conv2.nearest + ', level ' + trio.levelTxt + '.';
            } else if (step === 2) {
                outcome = ' Code ' + conv2.nearest + ' is stored as ' + conv2.codeBits.join('') + '. Its level is ' + trio.levelTxt + ', and your input is ' + trio.inputTxt + '.';
            } else {
                outcome = ' Your input is ' + trio.inputTxt + ' at ' + bits2 + (bits2 === 1 ? ' bit' : ' bits') + '. It rounds to code ' + conv2.nearest + ', level ' + trio.levelTxt + ', and ' + gapWords + '.';
            }
            /* The tie case gets its own sentence. Both levels are
               equally near, and the tool picks the upper one, which is
               the code the rounding rule gives here. */
            var loser2 = null;
            if (frac2 > conv2.nearest / conv2.levels) loser2 = (conv2.nearest + 1 < conv2.levels) ? conv2.nearest + 1 : conv2.nearest - 1;
            else if (frac2 < conv2.nearest / conv2.levels) loser2 = (conv2.nearest - 1 >= 0) ? conv2.nearest - 1 : conv2.nearest + 1;
            var tie2 = loser2 !== null &&
                Math.abs(Math.abs(frac2 * conv2.levels - conv2.nearest) - Math.abs(frac2 * conv2.levels - loser2)) < 1e-9 &&
                gapSteps > 1e-9;
            var base = (step === 1 && tie2)
                ? 'Your input sits exactly halfway between two levels, so both are equally near. The tool picks the upper level, the blue line. Its number, counted up from the bottom, is the code.'
                : (step === 3 && onLevel)
                ? 'The sample sits on its level, so rounding leaves no error.'
                : STEPS[step].caption;
            var want = '';
            if (onLevel && step === 1) want = ' The sample sits exactly on its level.';
            if (step === 3 && frac2 >= 1) want = ' At the top rail the gap is one full step, because the top level sits one step below the rail.';
            else if (step === 3 && gapSteps > 0.5) want = ' Near the top rail the gap grows past half a step, up to one full step at the rail, because the top level sits one step below it.';
            else if (onLevel && step === 3) want = ' There is no bracket to draw.';
            else if (step === 3) want = ' The gap stays within half a step here.';
            /* The visible caption is never a live region, on any path.
               The hidden announcer always carries the same text as the
               visible caption. The stepper own controls, Previous,
               Next, the dots, arrow keys on the step group, and the
               input voltage slider, announce that text once per action.
               A coupled staircase change, slider, Play, Pause, Resume,
               Reset, or keyboard, syncs the announcer text silently:
               the live region is off while the text changes and polite
               returns after a short quiet gap, so no coupled path
               floods a screen reader and no copy goes stale. */
            var speak = announce && !window.__adcHold;
            var captionText = base + outcome + want;
            if (captionEl.textContent !== captionText) captionEl.textContent = captionText;
            if (announcerEl && announcerEl.textContent !== captionText) {
                if (announcerTimer) { clearTimeout(announcerTimer); announcerTimer = null; }
                if (speak) {
                    announcerEl.setAttribute('aria-live', 'polite');
                    announcerEl.textContent = captionText;
                } else {
                    announcerEl.setAttribute('aria-live', 'off');
                    announcerEl.textContent = captionText;
                    announcerTimer = setTimeout(function () {
                        announcerTimer = null;
                        announcerEl.setAttribute('aria-live', 'polite');
                    }, 80);
                }
            }
            canvas.setAttribute('aria-label', STEPS[step].title + '.' + ((step === 1 && tie2) ? ' Both levels are equally near, and the tool picks the upper one.' : '') + outcome);
        }
        sampleEl.addEventListener('input', function () { draw(); refreshCaption(true); });
        if (bitsEl) bitsEl.addEventListener('input', function () { draw(); refreshCaption(); });
        /* Play, Resume, Reset, and Play at the top change the staircase
           value without a slider input event. The staircase draw fires
           this event on every path, so the printed bit depth, the code,
           and the level here always match the staircase tool. */
        window.addEventListener('adc-stair-bits-changed', function () { draw(); refreshCaption(); });
        window.addEventListener('resize', draw);
        setStep(0);
        document.addEventListener('sitemath:ready', function () { setStep(step); });
    })();
    