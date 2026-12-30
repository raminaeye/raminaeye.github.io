
    (function () {
        var KSIZE = 3, IMG = 12, PHOTO_CELL = 28, OUT_CELL = 30;
        var KERNELS = {
            vedge: [[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]],
            hedge: [[-1, -1, -1], [0, 0, 0], [1, 1, 1]],
            blur:  [[1/9, 1/9, 1/9], [1/9, 1/9, 1/9], [1/9, 1/9, 1/9]],
            sharp: [[0, -1, 0], [-1, 5, -1], [0, -1, 0]]
        };
        // Toy image: bright vertical bar at columns 4-6, diagonal edge top-right.
        // (Three columns wide so the 3×3 blur kernel sees a fully bright patch inside the bar.)
        var img = [];
        for (var r = 0; r < IMG; r++) { img.push([]); for (var c = 0; c < IMG; c++) img[r].push(0); }
        for (r = 0; r < IMG; r++) { img[r][4] = 1; img[r][5] = 1; img[r][6] = 1; }
        var diag = [[0, 11], [1, 10], [2, 9], [3, 8]];
        for (var dd = 0; dd < diag.length; dd++) img[diag[dd][0]][diag[dd][1]] = 1;

        var state = { k: 'vedge', step: 0, playing: false, timer: null, maxAbs: 1, stride: 2 };

        function $(id) { return document.getElementById(id); }
        function figC(n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); }
        function outSize() { return IMG - KSIZE + 1; }
        function fmt(v) {
            if (Math.abs(v) < 0.0049) v = 0;
            return v.toFixed(2);
        }
        function response(oi, oj) {
            var k = KERNELS[state.k], s = 0;
            for (var u = 0; u < KSIZE; u++)
                for (var v = 0; v < KSIZE; v++)
                    s += img[oi + u][oj + v] * k[u][v];
            return s;
        }
        function computeMaxAbs() {
            var n = outSize(), m = 0;
            for (var i = 0; i < n; i++)
                for (var j = 0; j < n; j++)
                    m = Math.max(m, Math.abs(response(i, j)));
            state.maxAbs = m > 1e-9 ? m : 1;
        }
        function actColor(v) {
            var a = Math.min(1, Math.abs(v) / state.maxAbs);
            if (a < 0.02) return figC('--fig-grid');
            var alpha = (0.15 + 0.85 * a).toFixed(2);
            return v >= 0
                ? 'rgba(41,128,185,' + alpha + ')'
                : 'rgba(192,57,43,' + alpha + ')';
        }

        var inCv = $('ksInputCv'), outCv = $('ksOutputCv');
        var readout = $('ksReadout');
        var outVals = [];      // visited responses, null until painted
        var photoBase = null;  // offscreen photographic render of the input

        function makeKsRng(seed) {
            return function () {
                seed = (seed * 1664525 + 1013904223) >>> 0;
                return seed / 4294967296;
            };
        }
        function sizeKsCanvas(cv, px) {
            var dpr = (typeof window !== 'undefined' && window.devicePixelRatio) ? window.devicePixelRatio : 1;
            cv.width = Math.round(px * dpr);
            cv.height = Math.round(px * dpr);
            cv.style.aspectRatio = '1 / 1';
            var ctx = cv.getContext('2d');
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            return { ctx: ctx, px: px };
        }
        function rrStroke(ctx, x, y, w, h, r) {
            ctx.beginPath();
            ctx.moveTo(x + r, y);
            ctx.arcTo(x + w, y, x + w, y + h, r);
            ctx.arcTo(x + w, y + h, x, y + h, r);
            ctx.arcTo(x, y + h, x, y, r);
            ctx.arcTo(x, y, x + w, y, r);
            ctx.closePath();
            ctx.stroke();
        }
        // Photographic render of the 12×12 data. The DATA is untouched
        // (bar = 1.0, background = 0.0, so every check value still holds);
        // only the display is dressed up: bilinear upscale for soft edges,
        // warm tone, seeded film grain, vignette. The math reads img[][].
        function buildPhotoBase() {
            var S = IMG * PHOTO_CELL;
            photoBase = document.createElement('canvas');
            photoBase.width = S; photoBase.height = S;
            var ctx = photoBase.getContext('2d');
            var off = document.createElement('canvas');
            off.width = IMG; off.height = IMG;
            var octx = off.getContext('2d');
            var idata = octx.createImageData(IMG, IMG);
            for (var i = 0; i < IMG; i++)
                for (var j = 0; j < IMG; j++) {
                    var v = img[i][j], k = (i * IMG + j) * 4;
                    idata.data[k]     = Math.round(16 + v * 224);
                    idata.data[k + 1] = Math.round(18 + v * 208);
                    idata.data[k + 2] = Math.round(26 + v * 188);
                    idata.data[k + 3] = 255;
                }
            octx.putImageData(idata, 0, 0);
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            ctx.drawImage(off, 0, 0, S, S);
            var rng = makeKsRng(1234567);
            for (var g = 0; g < 1400; g++) {
                var gx = Math.floor(rng() * S), gy = Math.floor(rng() * S);
                ctx.fillStyle = rng() < 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)';
                ctx.fillRect(gx, gy, 1.5, 1.5);
            }
            var vg = ctx.createRadialGradient(S / 2, S / 2, S * 0.35, S / 2, S / 2, S * 0.75);
            vg.addColorStop(0, 'rgba(0,0,0,0)');
            vg.addColorStop(1, 'rgba(0,0,0,0.38)');
            ctx.fillStyle = vg;
            ctx.fillRect(0, 0, S, S);
        }
        // Input photo + the sliding 3×3 kernel window as an outline box.
        function drawInput(oi, oj) {
            var S = IMG * PHOTO_CELL;
            var g = sizeKsCanvas(inCv, S), ctx = g.ctx;
            ctx.drawImage(photoBase, 0, 0, S, S);
            var x = oj * PHOTO_CELL, y = oi * PHOTO_CELL;
            var w = KSIZE * PHOTO_CELL;
            ctx.save();
            ctx.strokeStyle = '#f39c12';
            ctx.lineWidth = 3;
            ctx.shadowColor = 'rgba(243,156,18,0.85)';
            ctx.shadowBlur = 9;
            rrStroke(ctx, x + 2, y + 2, w - 4, w - 4, 6);
            ctx.restore();
            ctx.fillStyle = '#f39c12';
            // Label size in canvas units, raised when the canvas is drawn
            // narrow (phone side-by-side panels) so it renders at 11 px or more.
            var lfs = Math.max(12, Math.ceil(11.5 * S / (inCv.clientWidth || S)));
            ctx.font = lfs + 'px sans-serif';
            var ly = (y - 8 > lfs) ? y - 8 : y + lfs + 6;
            ctx.fillText('3×3', x + 6, ly);
        }
        function buildOutput(fill) {
            var n = outSize();
            outVals = [];
            for (var i = 0; i < n; i++)
                for (var j = 0; j < n; j++)
                    outVals.push(fill ? response(i, j) : null);
            drawOutput();
        }
        // Activation map: visited cells shaded by strength, strong
        // detections (|v| >= half the kernel max) get outline boxes.
        function drawOutput() {
            var n = outSize(), S = n * OUT_CELL;
            var g = sizeKsCanvas(outCv, S), ctx = g.ctx;
            ctx.fillStyle = figC('--fig-panel');
            ctx.fillRect(0, 0, S, S);
            for (var i = 0; i < n; i++)
                for (var j = 0; j < n; j++) {
                    var v = outVals[i * n + j];
                    var x = j * OUT_CELL, y = i * OUT_CELL;
                    if (v === null || v === undefined) {
                        ctx.fillStyle = figC('--fig-grid');
                        ctx.fillRect(x + 1, y + 1, OUT_CELL - 2, OUT_CELL - 2);
                        continue;
                    }
                    var a = Math.min(1, Math.abs(v) / state.maxAbs);
                    var base = Math.round(244 - a * 150);
                    ctx.fillStyle = v >= 0
                        ? 'rgb(' + Math.round(base * 0.72) + ',' + Math.round(base * 0.87) + ',' + base + ')'
                        : 'rgb(' + base + ',' + Math.round(base * 0.76) + ',' + Math.round(base * 0.72) + ')';
                    ctx.fillRect(x + 1, y + 1, OUT_CELL - 2, OUT_CELL - 2);
                    if (a >= 0.5) {
                        ctx.save();
                        ctx.globalAlpha = 0.45 + 0.55 * a;
                        ctx.strokeStyle = v >= 0 ? figC('--fig-blue') : figC('--fig-rose');
                        ctx.lineWidth = 2.5;
                        ctx.strokeRect(x + 3, y + 3, OUT_CELL - 6, OUT_CELL - 6);
                        ctx.restore();
                    }
                }
        }

        /* True plot: the real response along the middle row as the kernel
           slides across, with the positions the stride samples marked.
           A wide stride can step over the peak, so the strongest match
           never reaches the output map. */
        var STRIDE_WORDS = { 1: 'every position', 2: 'every other position', 3: 'every third position', 4: 'every fourth position' };
        function drawKsPlot() {
            var svg = $('ksResponse');
            if (!svg) return;
            var n = outSize(), row = Math.floor(n / 2), vals = [], peak = -Infinity, low = Infinity, pi = 0;
            for (var j = 0; j < n; j++) {
                var v = response(row, j);
                vals.push(v);
                if (v > peak) { peak = v; pi = j; }
                if (v < low) low = v;
            }
            var amp = Math.max(Math.abs(peak), Math.abs(low), 1e-9);
            function X(j) { return 46 + j * (268 / (n - 1)); }
            function Y(v) { return 58 - (v / amp) * 38; }
            var pts = vals.map(function (v, j) { return X(j).toFixed(1) + ',' + Y(v).toFixed(1); }).join(' ');
            var sampled = [], bestSampled = -Infinity;
            for (var sj = 0; sj < n; sj += state.stride) {
                sampled.push(sj);
                if (vals[sj] > bestSampled) bestSampled = vals[sj];
            }
            var h = '';
            h += '<line x1="34" y1="100" x2="34" y2="12" style="stroke:var(--fig-muted)" stroke-width="1.5"/>';
            h += '<polygon points="34,8 30,16 38,16" style="fill:var(--fig-muted)"/>';
            h += '<line x1="30" y1="100" x2="322" y2="100" style="stroke:var(--fig-muted)" stroke-width="1.5"/>';
            h += '<polygon points="330,100 322,96 322,104" style="fill:var(--fig-muted)"/>';
            h += '<line x1="34" y1="' + Y(0).toFixed(1) + '" x2="322" y2="' + Y(0).toFixed(1) + '" style="stroke:var(--fig-grid)" stroke-width="1" stroke-dasharray="4 4"/>';
            h += '<polyline points="' + pts + '" fill="none" style="stroke:var(--fig-blue)" stroke-width="2.5" stroke-linejoin="round"/>';
            h += '<circle cx="' + X(pi).toFixed(1) + '" cy="' + Y(peak).toFixed(1) + '" r="7" fill="none" style="stroke:var(--fig-teal)" stroke-width="2"/>';
            for (var d = 0; d < sampled.length; d++)
                h += '<circle class="ks-sampled" cx="' + X(sampled[d]).toFixed(1) + '" cy="' + Y(vals[sampled[d]]).toFixed(1) + '" r="4" style="fill:var(--fig-amber);stroke:var(--fig-bg)" stroke-width="1.5"/>';
            var peakX = Math.min(Math.max(X(pi), 52), 288);
            h += '<text x="' + (peakX > 240 ? peakX - 14 : peakX + 14).toFixed(1) + '" y="' + Math.max(Y(peak) - 14, 15).toFixed(1) + '" text-anchor="' + (peakX > 240 ? 'end' : 'start') + '" font-size="15" style="fill:var(--fig-teal)">peak</text>';
            h += '<text x="40" y="18" font-size="15" style="fill:var(--fig-blue)">response</text>';
            h += '<circle cx="232" cy="13" r="4" style="fill:var(--fig-amber)"/>';
            h += '<text x="242" y="18" font-size="15" style="fill:var(--fig-amber)">sampled</text>';
            h += '<text x="330" y="120" text-anchor="end" font-size="15" style="fill:var(--fig-muted)">slide position</text>';
            svg.innerHTML = h;
            var word = STRIDE_WORDS[state.stride];
            $('ksStrideWord').textContent = word;
            var sv = $('ksStrideVal'); if (sv) sv.textContent = '= ' + state.stride;
            $('ksStride').setAttribute('aria-valuetext', word);
            var strideSpan = '<span style="color:var(--fig-amber)">stride</span>';
            var peakSpan = '<span style="color:var(--fig-teal)">peak</span>';
            var read;
            if (peak - low < 1e-9)
                read = 'This kernel answers the same at every slide position along the middle row, so the ' + strideSpan + ' cannot skip a ' + peakSpan + '.';
            else if (bestSampled >= peak - 1e-9)
                read = 'With this ' + strideSpan + ', the sampled positions land on the ' + peakSpan + ', so the strongest match is kept.';
            else
                read = 'With this ' + strideSpan + ', the sampled positions step over the ' + peakSpan + ', so the strongest match is skipped and the best sampled response is weaker.';
            $('ksStrideRead').innerHTML = read;
        }
        function paintCell(oi, oj, v) {
            outVals[oi * outSize() + oj] = v;
            drawOutput();
        }
        function updateReadout(oi, oj) {
            var k = KERNELS[state.k], s = 0;
            for (var u = 0; u < KSIZE; u++)
                for (var v = 0; v < KSIZE; v++)
                    s += img[oi + u][oj + v] * k[u][v];
            readout.innerHTML = state.playing ? 'Sweeping the kernel over every position.' : bestText();
        }
        function bestPos() {
            var n = outSize(), k = KERNELS[state.k], best = -Infinity, bi = 0, bj = 0;
            for (var a = 0; a < n; a++) for (var c = 0; c < n; c++) {
                var s = 0;
                for (var u = 0; u < KSIZE; u++) for (var v = 0; v < KSIZE; v++) s += img[a + u][c + v] * k[u][v];
                if (s > best) { best = s; bi = a; bj = c; }
            }
            return { i: bi, j: bj, s: best };
        }
        function bestText() {
            var b = bestPos();
            return 'Best match (orange box) at row ' + b.i + ', column ' + b.j + ': match score <span style="color:var(--fig-blue)">' + fmt(b.s) + '</span>.';
        }
        function doStep() {
            var n = outSize();
            if (state.step >= n * n) { stopPlay(2000); return false; }
            var oi = Math.floor(state.step / n), oj = state.step % n;
            var v = response(oi, oj);
            paintCell(oi, oj, v);
            drawInput(oi, oj);
            updateReadout(oi, oj);
            state.step++;
            return true;
        }
        function stopPlay() {
            state.playing = false;
            if (state.timer) { clearTimeout(state.timer); state.timer = null; }
            $('ksPlay').textContent = 'Play';
            var n = outSize();
            if (state.step >= n * n) { var b = bestPos(); drawInput(b.i, b.j); readout.innerHTML = bestText(); }
            else readout.innerHTML = 'Paused partway through the sweep.';
        }
        function reset() {
            stopPlay(600);
            computeMaxAbs();
            /* Rest state is the finished map: the reader sees what the
               kernel produces before pressing anything. Play clears it
               and sweeps cell by cell. */
            buildOutput(true);
            state.step = outSize() * outSize();
            /* the window sits on the best match the readout names */
            var b = bestPos();
            drawInput(b.i, b.j);
            readout.innerHTML = bestText();
            drawKsPlot();
        }

        $('ksPlay').addEventListener('click', function () {
            if (state.playing) { stopPlay(2000); return; }
            if (window.cnnReduced && window.cnnReduced()) { reset(); return; }
            var n = outSize();
            if (state.step >= n * n) {
                state.step = 0;
                computeMaxAbs();
                buildOutput(false);
                drawInput(0, 0);
                updateReadout(0, 0);
            }
            state.playing = true;
            readout.innerHTML = 'Sweeping the kernel over every position.';
            $('ksPlay').textContent = 'Pause';
            playScrollEnsure(document.getElementById('ksToy'));
            /* first cells slow enough to follow the arithmetic, the rest of
               the first row brisker, then the map fills quickly */
            function ksDelay() {
                var s = state.step;
                if (s < 3) return 1400;
                if (s < outSize()) return 600;
                return 140;
            }
            function ksSchedule() {
                state.timer = setTimeout(function () {
                    if (doStep()) ksSchedule();
                    else stopPlay(2000);
                }, ksDelay());
            }
            ksSchedule();
        });
        $('ksReset').addEventListener('click', function () {
            for (var x = 0; x < kbtns.length; x++) kbtns[x].classList.toggle('ks-active', kbtns[x].getAttribute('data-k') === 'vedge');
            state.k = 'vedge';
            state.stride = 2;
            $('ksStride').value = 2;
            reset();
        });
        var kbtns = document.querySelectorAll('#ksToy .ks-kbtn');
        for (var b = 0; b < kbtns.length; b++) {
            kbtns[b].addEventListener('click', function () {
                for (var x = 0; x < kbtns.length; x++) kbtns[x].classList.remove('ks-active');
                this.classList.add('ks-active');
                state.k = this.getAttribute('data-k');
                reset();
            });
        }
        $('ksStride').addEventListener('input', function () { state.stride = parseInt(this.value, 10); drawKsPlot(); });
        document.getElementById('ksToy').wtStep = function (o) { var el = $('ksStride'); el.value = [1, 2, 3, 4][Math.max(0, Math.min(3, o | 0))]; el.dispatchEvent(new Event('input', { bubbles: true })); };
        window.addEventListener('site-theme-change', function () { drawOutput(); readout.innerHTML = bestText(); drawKsPlot(); });
        buildPhotoBase();
        reset();
    })();
    