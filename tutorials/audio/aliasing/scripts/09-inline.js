
    (function () {
        // Phase: a cosine (pi/2) below and above Nyquist. Exactly at f = fs/2 the tool
        // draws a sine (phase 0) instead, so every sample lands on a zero crossing and the
        // dots read all zeros: the honest reason fs/2 is not safe (fix wave 2).
        var PHASE = Math.PI / 2;
        var TWIN = 20; // ms window

        var cv = document.getElementById('alias-canvas');
        var ctx = cv.getContext('2d');
        var sSig = document.getElementById('alias-fsig');
        var sFs = document.getElementById('alias-fs');

        function foldFreq(fSig, fs) {
            var half = fs / 2;
            var m = ((fSig + half) % fs + fs) % fs;
            return m - half; // signed, in [-fs/2, fs/2)
        }

        function sizeCanvas(c, hCss) {
            var w = c.clientWidth || 600;
            var dpr = (typeof window !== 'undefined' && window.devicePixelRatio) ? window.devicePixelRatio : 1;
            c.width = Math.round(w * dpr);
            c.height = Math.round(hCss * dpr);
            var g = c.getContext('2d');
            g.setTransform(dpr, 0, 0, dpr, 0, 0);
            return { w: w, h: hCss };
        }

        function draw() {
            var fSig = parseInt(sSig.value, 10);
            var fs = parseInt(sFs.value, 10);
            var nyq = fs / 2;
            var fFold = foldFreq(fSig, fs);
            var fAlias = Math.abs(fFold);
            var aliased = fSig > nyq;
            /* exactly at Nyquist: the fold lands on the signal itself, so no
               new wave forms, but the signal is AT the limit, not below it */
            var atNyq = fSig === nyq;
            var ph = atNyq ? 0 : PHASE;

            var fWrap = document.getElementById('alias-f-wrap');
            if (fWrap) {
                fWrap.innerHTML = aliased ? ('<span class="mk" aria-label="marker 1">1</span>An alias forms' + (fAlias === 0 ? ', a constant: every sample lands at the same point of the cycle' : '')) : (atNyq ? 'Every sample reads <strong>0</strong>, the tone is lost' : 'No alias forms');
            }
            var outCard = document.getElementById('alias-out-card');
            if (outCard) { outCard.style.display = aliased ? '' : 'none'; }
            var badge = document.getElementById('alias-badge');
            badge.textContent = aliased ? 'ALIASED' : (atNyq ? 'NOT SAFE' : 'CLEAN');
            badge.className = 'alias-badge ' + (aliased || atNyq ? 'aliased' : 'clean');

            /* stat boxes removed (audit P56) */

            /* readout lines for alias-eq-line, alias-foldstrip and alias-caption removed (P87): those elements are not on the page */

            // ---- main time-domain plot ----
            // Phone: a shorter plot so sliders, plot and readouts share one screen.
            var aliasPhone = window.matchMedia && window.matchMedia('(max-width: 480px)').matches;
            var S = sizeCanvas(cv, aliasPhone ? 240 : 340);
            var W = S.w, H = S.h;
            var padL = 46, padR = 14, padT = 14, padB = 34;
            var pw = W - padL - padR, ph = H - padT - padB;
            var X = function (tms) { return padL + (tms / TWIN) * pw; };
            var Y = function (v) { return padT + (1 - (v + 1.3) / 2.6) * ph; };
            ctx.clearRect(0, 0, W, H);
            ctx.font = '12px sans-serif';

            // grid
            ctx.strokeStyle = '#e8eaed';
            ctx.lineWidth = 1;
            [-1, 0, 1].forEach(function (v) {
                ctx.beginPath(); ctx.moveTo(padL, Y(v)); ctx.lineTo(W - padR, Y(v)); ctx.stroke();
            });
            ctx.fillStyle = '#5f6b6d';
            ctx.textAlign = 'center';
            for (var tm = 0; tm <= TWIN; tm += 5) {
                if (tm === TWIN) {
                    /* last tick: right-align so it never clips at the canvas edge */
                    ctx.textAlign = 'right';
                    ctx.fillText(tm + '\u00a0ms', X(tm) + 2, H - 12);
                    ctx.textAlign = 'center';
                } else {
                    ctx.fillText(tm + '\u00a0ms', X(tm), H - 12);
                }
            }
            ctx.textAlign = 'right';
            [-1, 0, 1].forEach(function (v) {
                ctx.fillText(v === 0 ? '0' : (v > 0 ? '+1' : '\u22121'), padL - 6, Y(v) + 4);
            });

            // true signal (gray)
            ctx.strokeStyle = '#bdc3c7';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            for (var px = 0; px <= pw; px += 2) {
                var t = (px / pw) * TWIN;
                var y = Math.sin(2 * Math.PI * fSig * t / 1000 + ph);
                if (px === 0) ctx.moveTo(padL + px, Y(y)); else ctx.lineTo(padL + px, Y(y));
            }
            ctx.stroke();

            // alias (red), only when it differs from the true signal
            if (aliased) {
                ctx.strokeStyle = '#e74c3c';
                ctx.lineWidth = 2.5;
                ctx.beginPath();
                for (var qx = 0; qx <= pw; qx += 2) {
                    var t2 = (qx / pw) * TWIN;
                    var y2 = Math.sin(2 * Math.PI * fFold * t2 / 1000 + ph);
                    if (qx === 0) ctx.moveTo(padL + qx, Y(y2)); else ctx.lineTo(padL + qx, Y(y2));
                }
                ctx.stroke();
            }

            // sample dots on the true signal
            var nMax = Math.floor(TWIN * fs / 1000);
            for (var n = 0; n <= nMax; n++) {
                var ts = n / fs * 1000;
                var ys = Math.sin(2 * Math.PI * fSig * ts / 1000 + ph);
                ctx.beginPath();
                ctx.arc(X(ts), Y(ys), 4, 0, 2 * Math.PI);
                ctx.fillStyle = '#2c3e50';
                ctx.fill();
                ctx.lineWidth = 1.5;
                ctx.strokeStyle = '#ffffff';
                ctx.stroke();
            }
            /* in-place key in the band above the +1 line */
            (function () {
                var ky = padT + 11, kx = padL + 4;
                ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'left';
                var t1 = 'true tone', t3 = 'alias';
                var keyW = 18 + ctx.measureText(t1).width + 24 + ctx.measureText('samples').width + 12
                    + (aliased ? ctx.measureText(t3).width + 41 : 0) + (atNyq ? ctx.measureText('all read 0').width : 0);
                // Narrow phones: marker 1 stands in for the alias swatch, and the key shifts left, so the last label is never clipped.
                var compact = aliased && keyW > W - 8;
                if (compact) keyW -= 19;
                kx = Math.max(4, Math.min(kx, W - keyW - 4));
                function sw(color, w) { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(kx, ky - 4); ctx.lineTo(kx + 14, ky - 4); ctx.stroke(); kx += 18; }
                function tx(color, t) { ctx.fillStyle = color; ctx.fillText(t, kx, ky); kx += ctx.measureText(t).width + 12; }
                sw('#bdc3c7', 2); tx('#5d6d7e', t1);
                ctx.beginPath(); ctx.arc(kx + 4, ky - 4, 4, 0, 2 * Math.PI); ctx.fillStyle = '#2c3e50'; ctx.fill(); kx += 12;
                tx('#2c3e50', 'samples');
                if (compact) { fw3Mark(ctx, 1, kx + 9, ky - 4); kx += 22; tx('#c0392b', t3); }
                else if (aliased) { sw('#e74c3c', 2.5); tx('#c0392b', t3); fw3Mark(ctx, 1, kx + 2, ky - 4); }
                if (atNyq) { tx('#c0392b', 'all read 0'); }
                ctx.lineWidth = 1;
            })();

        }

        sSig.addEventListener('input', function () { draw(); });
        sFs.addEventListener('input', function () { draw(); });
        if (typeof window !== 'undefined') window.addEventListener('resize', draw);
        draw();

        /* ---- Play: f steps 200, 400, 600, 800, 900 Hz, 2400 ms each, then reset ---- */
        var aPlayBtn = document.getElementById('alias-play');
        var aTimer = null;
        var aPreVal = null;
        function aStop(restore, hideMs) {
            if (aTimer) { clearTimeout(aTimer); aTimer = null; }
            aPlayBtn.textContent = 'Play';
            sSig.disabled = false;
            if (restore && aPreVal !== null) {
                sSig.value = aPreVal;
                draw();
                var badgeEl = document.getElementById('alias-badge');
                var note = document.createElement('span');
                note.className = 'alias-restore-note';
                note.textContent = ' (slider back to ' + aPreVal + '\u00a0Hz)';
                badgeEl.appendChild(note);
                setTimeout(function () { draw(); }, 2400);
            }
            aPreVal = null;
        }
        function aStart() {
            aPreVal = sSig.value;
            var aliasHowto = document.getElementById('alias-howto');
            playScrollEnsure(document.getElementById('alias-canvas'));
            sSig.disabled = true;
            aPlayBtn.textContent = 'Stop';
            var vals = [];
            vals = [200, 400, 600, 800, 900];
            var i = 0;
            function nextStep() {
                if (i >= vals.length) {
                    /* hold the final 900 Hz state a full step, then reset */
                    aTimer = setTimeout(function () { aStop(true, 2000); }, 2400);
                    return;
                }
                sSig.value = vals[i];
                draw();
                i++;
                aTimer = setTimeout(nextStep, 2400);
            }
            nextStep();
        }
        aPlayBtn.addEventListener('click', function () {
            if (aTimer) { aStop(true, 2000); } else { aStart(); }
        });
        /* ---- Reset: stop the sweep, signal and sample rate back to page defaults ---- */
        var aResetBtn = document.getElementById('alias-reset');
        aResetBtn.addEventListener('click', function () {
            aStop(false, 600); /* skip the mid-play slider restore: go to defaults */
            sSig.value = '600';
            sFs.value = '1000';
            draw();
        });

        // expose for verification
        if (typeof window !== 'undefined') {
            window.__aliasCheck = function (fSig, fs) {
                var fFold = foldFreq(fSig, fs);
                return { fold: fFold, alias: Math.abs(fFold), aliased: fSig > fs / 2 };
            };
        }
    })();
    