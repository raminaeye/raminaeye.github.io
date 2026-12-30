
    (function () {
        'use strict';
        function $(id) { return document.getElementById(id); }
        function figC(n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); }
        // --- Stage data, computed once in page JS. Convolutions and pools are
        // real; the kernels and final weights are fixed values. ---
        var NS = 28;
        var digit = new Float64Array(NS * NS);
        function brush(x, y, r) {
            for (var dy = -r; dy <= r; dy++) {
                for (var dx = -r; dx <= r; dx++) {
                    if (dx * dx + dy * dy > r * r + 0.5) continue;
                    var cx = Math.round(x + dx), cy = Math.round(y + dy);
                    if (cx < 0 || cx >= NS || cy < 0 || cy >= NS) continue;
                    digit[cy * NS + cx] = 1;
                }
            }
        }
        function strokeLine(x0, y0, x1, y1, r) {
            var len = Math.ceil(Math.hypot(x1 - x0, y1 - y0)) * 2;
            for (var s = 0; s <= len; s++) brush(x0 + (x1 - x0) * s / len, y0 + (y1 - y0) * s / len, r);
        }
        // Stylized 7: top bar, then the diagonal leg with a slight kink.
        strokeLine(6.5, 5, 21.5, 5, 2);
        strokeLine(21.5, 5, 15, 14, 2);
        strokeLine(15, 14, 10.5, 24, 2);
        // One soft box-blur pass so it reads like ink, not pixels.
        (function () {
            var src = digit.slice();
            for (var y = 0; y < NS; y++) for (var x = 0; x < NS; x++) {
                var sum = 0, n = 0;
                for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
                    var xx = x + dx, yy = y + dy;
                    if (xx < 0 || xx >= NS || yy < 0 || yy >= NS) continue;
                    sum += src[yy * NS + xx]; n++;
                }
                digit[y * NS + x] = sum / n;
            }
        })();
        function mulberry(seed) {
            return function () {
                seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
                var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
                t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
                return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
            };
        }
        function convValid(inp, inW, inH, inC, kernels, kOut, kSize) {
            var oW = inW - kSize + 1, oH = inH - kSize + 1, out = [];
            for (var m = 0; m < kOut; m++) {
                var map = new Float64Array(oW * oH), K = kernels[m];
                for (var oy = 0; oy < oH; oy++) for (var ox = 0; ox < oW; ox++) {
                    var s = 0;
                    for (var c = 0; c < inC; c++) {
                        var base = c * kSize * kSize;
                        for (var ky = 0; ky < kSize; ky++) for (var kx = 0; kx < kSize; kx++)
                            s += inp[c][(oy + ky) * inW + (ox + kx)] * K[base + ky * kSize + kx];
                    }
                    map[oy * oW + ox] = s > 0 ? s : 0; // ReLU
                }
                out.push(map);
            }
            return { maps: out, w: oW, h: oH };
        }
        function maxpool(inp, inW, inH, inC, size) {
            var oW = Math.floor(inW / size), oH = Math.floor(inH / size), out = [];
            for (var c = 0; c < inC; c++) {
                var map = new Float64Array(oW * oH);
                for (var oy = 0; oy < oH; oy++) for (var ox = 0; ox < oW; ox++) {
                    var mv = -Infinity;
                    for (var ky = 0; ky < size; ky++) for (var kx = 0; kx < size; kx++) {
                        var v = inp[c][(oy * size + ky) * inW + (ox * size + kx)];
                        if (v > mv) mv = v;
                    }
                    map[oy * oW + ox] = mv;
                }
                out.push(map);
            }
            return { maps: out, w: oW, h: oH };
        }
        function edgeK(fn) {
            var K = new Float64Array(25);
            for (var r = 0; r < 5; r++) for (var c = 0; c < 5; c++) K[r * 5 + c] = fn(r, c);
            return K;
        }
        var K1 = [
            edgeK(function (r, c) { return c - 2; }),
            edgeK(function (r, c) { return r - 2; }),
            edgeK(function (r, c) { return r === c ? 1 : -0.25; }),
            edgeK(function (r, c) { return r + c === 4 ? 1 : -0.25; }),
            edgeK(function (r, c) { return (r > 0 && r < 4 && c > 0 && c < 4) ? 1 : -0.5; }),
            edgeK(function () { return 1 / 25; })
        ];
        var rng = mulberry(20261011);
        var K2 = [];
        for (var m = 0; m < 16; m++) {
            var K = new Float64Array(5 * 5 * 6);
            for (var i = 0; i < K.length; i++) K[i] = rng() * 2 - 1;
            K2.push(K);
        }
        var s1 = { maps: [digit], w: 28, h: 28 };
        var s2 = convValid(s1.maps, 28, 28, 1, K1, 6, 5);
        var s3 = maxpool(s2.maps, s2.w, s2.h, 6, 2);
        var s4 = convValid(s3.maps, s3.w, s3.h, 6, K2, 16, 5);
        var s5 = maxpool(s4.maps, s4.w, s4.h, 16, 2);
        // Fixed 10×256 weights, built so 7 wins.
        var feat = [];
        for (var f = 0; f < 16; f++) for (var p = 0; p < 16; p++) feat.push(s5.maps[f][p]);
        var raw7 = 0, q;
        for (q = 0; q < feat.length; q++) raw7 += feat[q];
        var others = [], maxOther = 0;
        for (var d = 0; d < 10; d++) {
            if (d === 7) continue;
            var t = 0;
            for (var q2 = 0; q2 < feat.length; q2++) t += rng() * feat[q2];
            others.push({ d: d, t: t });
            if (t > maxOther) maxOther = t;
        }
        var scores = [];
        var sc = maxOther > 0 ? (0.55 * raw7 / maxOther) : 0;
        for (var o = 0; o < others.length; o++) scores[others[o].d] = others[o].t * sc;
        scores[7] = raw7;
        var STAGES = [
            { title: 'Stage 1 of 6: Input', size: 'H × W, C maps', label: 'A handwritten 7. Everything the network knows starts here.' },
            { title: 'Stage 2 of 6: Conv + ReLU', size: 'H1 × W1, C1 maps', label: 'Each kernel responds to its pattern: strokes show dark, flat areas stay blank. ReLU sets the negatives to zero.' },
            { title: 'Stage 3 of 6: Pool', size: 'H2 × W2', label: 'A max pool keeps the largest value in each square, and each side shrinks by the pool window.' },
            { title: 'Stage 4 of 6: Conv + ReLU', size: 'H3 × W3, C2 maps', label: 'Each kernel reads all the incoming maps at once and combines them: corners, crossings, longer strokes.' },
            { title: 'Stage 5 of 6: Pool', size: 'H4 × W4', label: 'Pool again, so each remaining cell summarizes a larger part of the digit.' },
            { title: 'Stage 6 of 6: Classify', size: 'D scores', label: 'A fully connected layer turns the flattened maps into one score per digit class; the 7 scores highest.' }
        ];
        var stageMaps = [s1, s2, s3, s4, s5, null];
        var stageCols = [1, 3, 3, 4, 4, 0];
        var cv = $('walkCv'), H = 470;
        var state = { stage: 0, playing: false, timer: null };
        var dots = [];
        function sizeCanvas() {
            var w = cv.clientWidth || 640;
            H = w <= 430 ? 300 : 470;
            var dpr = (typeof window !== 'undefined' && window.devicePixelRatio) ? window.devicePixelRatio : 1;
            cv.width = Math.max(1, Math.round(w * dpr));
            cv.height = Math.max(1, Math.round(H * dpr));
            var ctx = cv.getContext('2d');
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            return { ctx: ctx, w: w };
        }
        function gray(v) {
            var u = Math.min(1, Math.max(0, v));
            var s = document.documentElement.getAttribute('data-theme') === 'dark'
                ? Math.round(28 + u * 210)
                : Math.round(245 - u * 228);
            return 'rgb(' + s + ',' + s + ',' + Math.min(255, s + 6) + ')';
        }
        function drawGridMaps(g, maps, mapW, mapH, cols, ph) {
            var ctx = g.ctx, w = g.w, gap = 12, pad = 10;
            var rows = Math.ceil(maps.length / cols);
            var cell = Math.floor(Math.min(
                (w - 2 * pad - (cols - 1) * gap) / (cols * mapW),
                (ph - 2 * pad - (rows - 1) * gap) / (rows * mapH)
            ));
            if (cell < 2) cell = 2;
            var gridW = cols * mapW * cell + (cols - 1) * gap;
            var gridH = rows * mapH * cell + (rows - 1) * gap;
            var x0 = (w - gridW) / 2, y0 = (ph - gridH) / 2;
            var mx = 1e-9;
            for (var m = 0; m < maps.length; m++)
                for (var i = 0; i < maps[m].length; i++)
                    if (maps[m][i] > mx) mx = maps[m][i];
            ctx.fillStyle = figC('--fig-panel');
            ctx.fillRect(0, 0, w, ph);
            for (var m2 = 0; m2 < maps.length; m2++) {
                var gx = x0 + (m2 % cols) * (mapW * cell + gap);
                var gy = y0 + Math.floor(m2 / cols) * (mapH * cell + gap);
                for (var yy = 0; yy < mapH; yy++) {
                    for (var xx = 0; xx < mapW; xx++) {
                        ctx.fillStyle = gray(maps[m2][yy * mapW + xx] / mx);
                        ctx.fillRect(gx + xx * cell, gy + yy * cell, cell, cell);
                    }
                }
                ctx.strokeStyle = figC('--fig-border'); ctx.lineWidth = 1;
                ctx.strokeRect(gx + 0.5, gy + 0.5, mapW * cell - 1, mapH * cell - 1);
            }
        }
        function drawBars(g, ph) {
            var ctx = g.ctx, w = g.w;
            ctx.fillStyle = figC('--fig-panel');
            ctx.fillRect(0, 0, w, ph);
            var maxS = 1e-9, d;
            for (d = 0; d < 10; d++) if (scores[d] > maxS) maxS = scores[d];
            var top = 14, rowH = Math.min(30, (ph - top - 10) / 10);
            var labW = 26, barX = labW + 8, trackW = w - barX - 46;
            ctx.font = '12px sans-serif';
            for (d = 0; d < 10; d++) {
                var y = top + d * rowH;
                ctx.fillStyle = figC('--fig-ink');
                ctx.textAlign = 'right';
                ctx.fillText(String(d), labW, y + rowH / 2 + 4);
                var bw = Math.max(3, scores[d] / maxS * trackW);
                ctx.fillStyle = d === 7 ? figC('--fig-blue') : '#85c1e9';
                ctx.fillRect(barX, y + 3, bw, rowH - 6);
                ctx.fillStyle = figC('--fig-ink');
                ctx.textAlign = 'left';
                ctx.fillText((100 * scores[d] / maxS).toFixed(0), barX + bw + 6, y + rowH / 2 + 4);
            }
        }
        var SHORT = ['Input', 'Conv+ReLU', 'Pool', 'Conv+ReLU', 'Pool', 'Classify'];
        var thumbs = null;
        function buildThumbs() {
            thumbs = [];
            for (var s = 0; s < 6; s++) {
                var c = document.createElement('canvas');
                c.width = 640; c.height = 360;
                var g2 = { ctx: c.getContext('2d'), w: 640 };
                if (s < 5) {
                    var sm0 = stageMaps[s];
                    drawGridMaps(g2, sm0.maps, sm0.w, sm0.h, stageCols[s], 360);
                } else {
                    drawBars(g2, 360);
                }
                thumbs.push(c);
            }
        }
        /* Step map: S1 the input size line only; S2 the conv and ReLU lines plus the first size line; S3 to S6 one size line each (S4 also the conv lines). */
        var EQMAP = [
            { lines: [0], terms: ['x'] },
            { lines: [1, 2, 3], terms: ['y', 'k', 'relu'] },
            { lines: [4], terms: ['y'] },
            { lines: [1, 2, 5], terms: ['sum', 'k', 'relu'] },
            { lines: [6], terms: ['y'] },
            { lines: [7], terms: ['y'] }
        ];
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
          /* Height split: only the active stage equation dropdowns stand in
             the card, heads included. A dropdown the reader or the marker
             opens stays visible through its eq-open class in page.css. */
          card.querySelectorAll('.eq-drop').forEach(function (el2) {
            var on = false;
            el2.querySelectorAll('[data-eqline]').forEach(function (el3) {
              if (lines.indexOf(parseInt(el3.getAttribute('data-eqline'), 10)) !== -1) on = true;
            });
            el2.classList.toggle('eq-step-on', on);
          });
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
          for(var j = 0; j < ts.length; j++) {
            var dk = ts[j].querySelector('[data-k]');
            var k = ts[j].getAttribute('data-k') || (dk && dk.getAttribute('data-k'));
            ts[j].classList.toggle('eqt-active', terms.indexOf(k) >= 0);
          }
        }
        function render() {
            var g = sizeCanvas(), st = state.stage;
            $('walkStageTitle').textContent = STAGES[st].title;
            $('walkStageLabel').textContent = STAGES[st].label;
            $('walkStageSize').innerHTML = STAGES[st].size.split(', ').map(function (part) {
                var col = /^([A-Z]\d? × [A-Z]\d?|\d+×\d+)$/.test(part) ? 'var(--fig-teal)' : /maps?$/.test(part) ? 'var(--fig-amber)' : 'var(--fig-ink)';
                return '<span style="color:' + col + '">' + part + '</span>';
            }).join(', ');
            for (var i = 0; i < dots.length; i++) dots[i].classList.toggle('walk-dot-on', i === st);
            $('walkPrev').disabled = (st === 0);
            $('walkNext').disabled = (st === 5);
            syncEq('lenetWalkEq', EQMAP[st].lines, EQMAP[st].terms);
            if (!thumbs) buildThumbs();
            var ctx = g.ctx, w = g.w;
            ctx.fillStyle = figC('--fig-panel');
            ctx.fillRect(0, 0, w, H);
            /* Persistent 6-stage strip: all stages visible every step. */
            var pad = 10, gap = 8;
            var tw = (w - 2 * pad - 5 * gap) / 6, th = tw * 360 / 640, ty = 8;
            var showNames = tw >= 80;
            for (var k = 0; k < 6; k++) {
                var tx = pad + k * (tw + gap);
                ctx.globalAlpha = (k === st) ? 1 : 0.45;
                ctx.drawImage(thumbs[k], tx, ty, tw, th);
                ctx.globalAlpha = 1;
                if (k === st) {
                    ctx.strokeStyle = figC('--fig-blue'); ctx.lineWidth = 3;
                    ctx.strokeRect(tx - 1.5, ty - 1.5, tw + 3, th + 3);
                } else {
                    ctx.strokeStyle = figC('--fig-border'); ctx.lineWidth = 1;
                    ctx.strokeRect(tx + 0.5, ty + 0.5, tw - 1, th - 1);
                }
                if (showNames) {
                    ctx.fillStyle = (k === st) ? figC('--fig-ink') : figC('--fig-muted');
                    ctx.font = '11px sans-serif';
                    ctx.textAlign = 'center';
                    ctx.fillText(SHORT[k], tx + tw / 2, ty + th + 15);
                }
            }
            /* Active stage, full-size, highlighted. */
            var ay = ty + th + (showNames ? 26 : 14), ah = H - ay - 8;
            ctx.save();
            ctx.beginPath();
            ctx.rect(0, ay, w, ah);
            ctx.clip();
            ctx.translate(0, ay);
            var gg = { ctx: ctx, w: w };
            if (st < 5) {
                var sm = stageMaps[st];
                drawGridMaps(gg, sm.maps, sm.w, sm.h, stageCols[st], ah);
            } else {
                drawBars(gg, ah);
            }
            ctx.restore();
            ctx.strokeStyle = figC('--fig-blue'); ctx.lineWidth = 2.5;
            ctx.strokeRect(1.5, ay + 1.5, w - 3, ah - 3);
        }
        function stopPlay() {
            state.playing = false;
            if (state.timer) { clearTimeout(state.timer); state.timer = null; }
            $('walkPlay').textContent = 'Play';
        }
        function gotoStage(n) {
            stopPlay();
            state.stage = Math.max(0, Math.min(5, n));
            render();
        }
        $('walkPrev').addEventListener('click', function () { gotoStage(state.stage - 1); });
        $('walkNext').addEventListener('click', function () { gotoStage(state.stage + 1); });
        $('walkPlay').addEventListener('click', function () {
            if (state.playing) { stopPlay(); return; }
            if (window.cnnReduced && window.cnnReduced()) { gotoStage(5); return; }
            if (state.stage >= 5) state.stage = 0;
            state.playing = true;
            $('walkPlay').textContent = 'Pause';
            playScrollEnsure(document.getElementById('lenetWalkToy'));
            function step() {
                state.timer = setTimeout(function () {
                    if (state.stage >= 5) { stopPlay(); return; }
                    state.stage++;
                    render();
                    if (state.playing) step();
                }, 3000);
            }
            step();
        });
        $('walkReset').addEventListener('click', function () { gotoStage(0); });
        document.getElementById('lenetWalkToy').wtStep = function (o) { gotoStage(o | 0); };
        var dotEls = document.querySelectorAll('#lenetWalkToy .walk-dot');
        for (var b = 0; b < dotEls.length; b++) {
            (function (btn) {
                btn.addEventListener('click', function () { gotoStage(parseInt(btn.getAttribute('data-s'), 10)); });
                dots.push(btn);
            })(dotEls[b]);
        }
        if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('resize', render); window.addEventListener('site-theme-change', function () { thumbs = null; render(); });
        document.addEventListener('sitemath:ready', render);
        document.addEventListener('DOMContentLoaded', render);
        render();
    })();
    