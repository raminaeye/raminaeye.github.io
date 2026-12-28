
    /* Figures 6 and 7: REINFORCE with a baseline b on the first token of the reply (Paris, The, London; Q 5, 4, 3).
       One moving plot each: Figure 6 is one run's bars, Figure 7 is where the runs end.
       The core between CORE-START and CORE-END is pasted from the plan script
       tool-depth-2026-11-05/plans/rl-policy-gradients/baseline_tool_sim.js and checked against it. */
    (function () {
// CORE-START
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function softmax(th){var m=Math.max.apply(null,th),e=th.map(function(x){return Math.exp(x-m);}),s=e.reduce(function(a,b){return a+b;},0);return e.map(function(x){return x/s;});}
var BT_Q=[5,4,3], BT_Z0=[0,-0.51,-0.92], BT_EP=60, BT_ALPHA=0.1, BT_RUNS=20, BT_SD=1, BT_H=7;
var BT_NAMES=['Paris','The','London'];
var BT_QW=['best score','middle score','lowest score'];
// One run: REINFORCE with a fixed baseline b. Same seed gives the same draws for every b,
// so moving b changes only the pushes, never the luck.
function btRun(seed,b){
  var rnd=mulberry32(seed),z=BT_Z0.slice(),hist=[{p:softmax(z),a:-1,G:0,A:0}];
  for(var e=0;e<BT_EP;e++){
    var p=softmax(z),u=rnd(),a=0,c=p[0];
    while(u>c&&a<2){a++;c+=p[a];}
    var n;do{var u1=rnd()||1e-12,u2=rnd();n=Math.sqrt(-2*Math.log(u1))*Math.cos(2*Math.PI*u2);}while(Math.abs(n)>3);
    var G=BT_Q[a]+BT_SD*n, A=G-b;
    for(var i=0;i<3;i++) z[i]+=BT_ALPHA*A*((i===a?1:0)-p[i]);
    hist.push({p:softmax(z),a:a,G:G,A:A});
  }
  return hist; // hist[k] = state after k replies; hist[k].a,G,A = the reply that produced it
}
function btAll(b){var r=[];for(var s=1;s<=BT_RUNS;s++)r.push(btRun(s,b));return r;}
// Readout for the highlighted run (seed BT_H) at reply k. U+2212 is the page's minus sign.
function btSigned(x){var s=Math.abs(x).toFixed(2);return (x<0&&s!=='0.00'?'\\u2212':'+')+s;}
function btReadout(h,k,b){
  if(k===0) return 'The starting chances, before any update';
  var s=h[k];
  return BT_NAMES[s.a]+' drawn, pushed '+(s.A>=0?'up':'down')+'.';
}
// CORE-END
        var NS = 'http://www.w3.org/2000/svg';
        var J = 4.3;
        function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
        /* --- Figure 6: one run's bars. The bars give each first token's
           chance after the picked reply, and the arrow shows the drawn
           token's push. One moving plot: the bars and the arrow move as
           the reply advances and as the baseline changes. --- */
        (function () {
        var svg = document.getElementById('rmpBarsSvg'), out = document.getElementById('rmpBarsOut');
        var kv = document.getElementById('rmpBKv');
        var bIn = document.getElementById('rmpBB'), kIn = document.getElementById('rmpBK');
        var jt = document.getElementById('rmpBJt');
        if (!svg || !bIn || !kIn) return;
        var BX = [40, 128, 216], BW = 44, TOP = 30, BASE = 120, BH = BASE - TOP, AY = 75;
        var runs = null, b = 0, k = 60;
        function el(n, a, txt, parent) { var e = document.createElementNS(NS, n); for (var q in a) e.setAttribute(q, a[q]); if (txt != null) e.textContent = txt; (parent || svg).appendChild(e); return e; }
        var bars = [], pcts = [], bgs = [], names = [], qws = [], arrowG;
        function build() {
            el('text', { x: 4, y: 16, style: 'font-size:15px;font-weight:700' }, 'chance of each first token');
            for (var i = 0; i < 3; i++) {
                bgs.push(el('rect', { 'class': 'rmp-bg', x: BX[i], y: TOP, width: BW, height: BH }));
                bars.push(el('rect', { id: 'rmpBars-bar-' + BT_NAMES[i].toLowerCase(), 'class': 'rmp-bar', x: BX[i], y: BASE, width: BW, height: 0 }));
                pcts.push(el('text', { 'class': 'rmp-pct', x: BX[i] + BW / 2, y: BASE - 5, 'text-anchor': 'middle', style: 'font-size:12px' }, ''));
                names.push(el('text', { x: BX[i] + BW / 2, y: 138, 'text-anchor': 'middle', style: 'font-size:12px;font-weight:700' }, BT_NAMES[i]));
                qws.push(el('text', { x: BX[i] + BW / 2, y: 156, 'text-anchor': 'middle', style: 'font-size:12px;fill:var(--fig-rose)' }, BT_QW[i]));
            }
            arrowG = el('g', { id: 'rmpBars-arrow' });
        }
        function drawArrow(st) {
            while (arrowG.firstChild) arrowG.removeChild(arrowG.firstChild);
            if (!st) return;
            /* The arrow is exactly A (5 units per point of A), in A's colour; the label carries the sign so a tiny A still reads. */
            var x = BX[st.a] + 56, L = 5 * Math.abs(st.A), up = btSigned(st.A).charAt(0) === '+', dir = up ? -1 : 1;
            var cls = up ? 'rmp-up' : 'rmp-dn', hd = Math.min(8, L), tip = AY + dir * L, neck = tip - dir * hd;
            el('line', { 'class': 'rmp-axis', x1: x - 8, x2: x + 8, y1: AY, y2: AY }, null, arrowG);
            if (L - hd > 0) el('rect', { 'class': cls, x: x - 2, y: Math.min(AY, neck).toFixed(1), width: 4, height: (L - hd).toFixed(1) }, null, arrowG);
            var al = el('text', { x: x + 10, y: AY + (up ? -3 : 14), style: 'font-size:12px;fill:var(--fig-violet)' }, null, arrowG);
            el('tspan', { 'class': 'mvar' }, 'A', al);
            el('tspan', null, up ? ' +' : ' \\u2212', al);
            if (hd > 0) el('polygon', { 'class': cls, points: x + ',' + tip.toFixed(1) + ' ' + (x - 6) + ',' + neck.toFixed(1) + ' ' + (x + 6) + ',' + neck.toFixed(1) }, null, arrowG);
        }
        function span(c, t) { return '<span style="color:' + c + '\">' + t + '</span>'; }
        /* Same text as btReadout, with A, G and b in their eq-card colours. */
        function readHTML(h, r, bb) {
            if (r === 0) return btReadout(h, 0, bb);
            var s = h[r], cA = 'var(--fig-violet)';
            return BT_NAMES[s.a] + ' drawn, ' + span(cA, '<var>A</var>') + ' pushes ' + (s.A >= 0 ? 'up' : 'down') + '.';
        }
        /* Recompute every run for the new b; same seeds at every b, so only the pushes change. */
        function setB() {
            runs = btAll(b);
            setK();
        }
        function setK() {
            var h = runs[BT_H - 1], st = h[k], hit = k > 0 ? st.a : -1;
            for (var i = 0; i < 3; i++) {
                var bh = st.p[i] * BH, inside = bh > 24;
                bars[i].setAttribute('y', (BASE - bh).toFixed(1)); bars[i].setAttribute('height', bh.toFixed(1));
                bars[i].setAttribute('class', 'rmp-bar' + (i === hit ? ' rmp-hit' : ''));
                pcts[i].textContent = i === 1 ? st.p[i].toFixed(2) : '';
                pcts[i].setAttribute('y', (inside ? BASE - bh + 17 : BASE - bh - 5).toFixed(1));
                pcts[i].setAttribute('class', 'rmp-pct' + (inside && i === hit ? ' rmp-in' : ''));
            }
            drawArrow(k > 0 ? st : null);
            if (kv) kv.textContent = k;
            out.innerHTML = readHTML(h, k, b);
        }
        /* The J tick sits under the slider track where the thumb centre is at b = 4.3; tapping it sets b there. */
        var THUMB = 16, jtk = jt.querySelector('.rmp-jtk'), jb = jt.querySelector('.rmp-jb');
        function placeJ() {
            var w = bIn.getBoundingClientRect().width; if (!w) return;
            var x = (bIn.getBoundingClientRect().left - jt.getBoundingClientRect().left) + THUMB / 2 + (J / 8) * (w - THUMB);
            jtk.style.left = x + 'px'; jb.style.left = x + 'px';
        }
        jb.addEventListener('click', function () { bIn.value = '4.3'; bIn.dispatchEvent(new Event('input', { bubbles: true })); });
        /* Play steps the reply slider from 0 to 60 on its own, one step every 3 seconds. This plot only. */
        var playBtn = document.getElementById('rmpBarsPlay'), playTimer = null;
        function stopPlay() { if (playTimer) { clearInterval(playTimer); playTimer = null; } if (playBtn) { playBtn.textContent = 'Play'; playBtn.classList.remove('playing'); } }
        if (playBtn) playBtn.addEventListener('click', function () {
            if (playTimer) { stopPlay(); return; }
            k = 0; kIn.value = '0'; setK();
            playBtn.textContent = 'Pause'; playBtn.classList.add('playing');
            playTimer = setInterval(function () {
                k++;
                if (k > BT_EP) { stopPlay(); return; }
                kIn.value = String(k); setK();
            }, 3000);
        });
        /* One step for the walkthrough player (plan section 40):
           advance the reply by one, exactly as one Play tick does,
           without starting the interval. At the end (k at 60, the
           rest state) restart from reply 0, so the narration starts
           the tool from the beginning. This plot only. */
        var demoEl = document.getElementById('rmPushBars');
        if (demoEl) demoEl.wtStep = function () {
            stopPlay();
            if (k >= BT_EP) { k = 0; kIn.value = '0'; setK(); }
            k++;
            if (k > BT_EP) { k = BT_EP; return; }
            kIn.value = String(k); setK();
        };
        /* Reserve the tallest readout at the current width so the tool height never jumps. */
        var LONG = null;
        function reserveOut() {
            if (!LONG) {
                var list = [];
                for (var i = 0; i <= 80; i++) { var bb = i / 10, h = btRun(BT_H, bb); for (var r = 0; r <= BT_EP; r++) list.push({ n: btReadout(h, r, bb).length, h: readHTML(h, r, bb) }); }
                list.sort(function (p, q) { return q.n - p.n; });
                LONG = list.slice(0, 6).map(function (o) { return o.h; });
            }
            var prev = out.innerHTML, max = 0;
            out.style.minHeight = '';
            LONG.forEach(function (t) { out.innerHTML = t; max = Math.max(max, Math.ceil(out.getBoundingClientRect().height)); });
            out.innerHTML = prev;
            out.style.minHeight = max + 'px';
        }
        bIn.addEventListener('input', function () { stopPlay(); b = Math.round(parseFloat(bIn.value) * 10) / 10; setB(); });
        kIn.addEventListener('input', function () { stopPlay(); k = parseInt(kIn.value, 10); setK(); });
        var rmpW = 0, rmpT = null;
        window.addEventListener('resize', function () {
            if (rmpT) clearTimeout(rmpT);
            rmpT = setTimeout(function () { if (window.innerWidth !== rmpW) { rmpW = window.innerWidth; reserveOut(); placeJ(); } }, 150);
        });
        build();
        b = Math.round(parseFloat(bIn.value) * 10) / 10; k = parseInt(kIn.value, 10);
        setB();
        rmpW = window.innerWidth; reserveOut(); placeJ();
        })();
        /* --- Figure 7: where the runs end. The spread of curves shows
           Paris's chance over many replies in many runs, one run in
           bold, and the bracket shows where the runs end. One moving
           plot: the ring moves along the bold curve as the reply
           advances, and the curves move as the baseline changes. --- */
        (function () {
        var svg = document.getElementById('rmpRunsSvg'), out = document.getElementById('rmpRunsOut');
        var kv = document.getElementById('rmpRKv');
        var bIn = document.getElementById('rmpRB'), kIn = document.getElementById('rmpRK');
        var jt = document.getElementById('rmpRJt');
        if (!svg || !bIn || !kIn) return;
        var PX0 = 36, PX1 = 253, PY1 = 192, PY0 = 312;
        var runs = null, b = 0, k = 60, lo = 1, hi = 0;
        function el(n, a, txt, parent) { var e = document.createElementNS(NS, n); for (var q in a) e.setAttribute(q, a[q]); if (txt != null) e.textContent = txt; (parent || svg).appendChild(e); return e; }
        function px(r) { return PX0 + (PX1 - PX0) * r / BT_EP; }
        function py(p) { return PY0 - (PY0 - PY1) * p; }
        var fan = [], one, cur, dot, brk;
        function build() {
            el('text', { x: 4, y: 177, style: 'font-size:15px;font-weight:700' }, 'Paris\u2019s chance, many runs');
            el('line', { 'class': 'rmp-grid', x1: PX0, x2: PX1, y1: py(0.5), y2: py(0.5) });
            el('path', { 'class': 'rmp-axis', d: 'M' + PX0 + ',' + PY1 + ' L' + PX0 + ',' + PY0 + ' L' + PX1 + ',' + PY0 });
            el('text', { x: 30, y: 197, 'text-anchor': 'end', style: 'font-size:14px' }, '1');
            el('text', { x: 30, y: 257, 'text-anchor': 'end', style: 'font-size:14px' }, '0.5');
            el('text', { x: 30, y: 317, 'text-anchor': 'end', style: 'font-size:14px' }, '0');
            el('text', { x: PX0, y: 332, 'text-anchor': 'middle', style: 'font-size:14px' }, '0');
            el('text', { x: (PX0 + PX1) / 2, y: 332, 'text-anchor': 'middle', style: 'font-size:15px;font-weight:700' }, 'reply');
            el('text', { x: PX1, y: 332, 'text-anchor': 'middle', style: 'font-size:14px' }, 'last');
            var fanG = el('g', { id: 'rmpRuns-fan' });
            for (var s = 0; s < BT_RUNS; s++) fan.push(el('polyline', { 'class': 'rmp-fan' }, null, fanG));
            one = el('polyline', { id: 'rmpRuns-bold', 'class': 'rmp-one' });
            cur = el('line', { 'class': 'rmp-cur', y1: PY1, y2: PY0 });
            dot = el('circle', { id: 'rmpRuns-ring', 'class': 'rmp-dot', r: 5 });
            brk = el('path', { id: 'rmpRuns-bracket', 'class': 'rmp-brk' });
        }
        function pts(h) { var a = []; for (var r = 0; r <= BT_EP; r++) a.push(px(r).toFixed(1) + ',' + py(h[r].p[0]).toFixed(1)); return a.join(' '); }
        /* Recompute every run for the new b; same seeds at every b, so only the pushes change. */
        function setB() {
            runs = btAll(b);
            lo = 1; hi = 0;
            for (var s = 0; s < BT_RUNS; s++) { fan[s].setAttribute('points', pts(runs[s])); var f = runs[s][BT_EP].p[0]; lo = Math.min(lo, f); hi = Math.max(hi, f); }
            var h = runs[BT_H - 1];
            one.setAttribute('points', pts(h));
            var y1 = py(hi), y0 = py(lo), ym = (y0 + y1) / 2;
            /* Keep the bracket readable when the runs agree: at least 10 units tall, caps 10 wide. */
            if (y0 - y1 < 10) { y1 = ym - 5; y0 = ym + 5; }
            brk.setAttribute('d', 'M281,' + y1.toFixed(1) + ' H289 M285,' + y1.toFixed(1) + ' V' + y0.toFixed(1) + ' M281,' + y0.toFixed(1) + ' H289');
            setK();
        }
        /* The ring marks the bold run's chance at the chosen reply; the
           readout says that chance and where the twenty runs end. */
        function readRunsHTML(h, r) {
            var x = h[r].p[0].toFixed(2);
            if (r === 0) return 'Before any update, the bold run has Paris at ' + x + '.';
            return 'After ' + r + ' replies, the bold run has Paris at ' + x + '; the twenty runs end between ' + lo.toFixed(2) + ' and ' + hi.toFixed(2) + '.';
        }
        function setK() {
            var h = runs[BT_H - 1], st = h[k];
            var x = px(k).toFixed(1);
            cur.setAttribute('x1', x); cur.setAttribute('x2', x);
            dot.setAttribute('cx', x); dot.setAttribute('cy', py(st.p[0]).toFixed(1));
            if (kv) kv.textContent = k;
            out.textContent = readRunsHTML(h, k);
        }
        /* The J tick sits under the slider track where the thumb centre is at b = 4.3; tapping it sets b there. */
        var THUMB = 16, jtk = jt.querySelector('.rmp-jtk'), jb = jt.querySelector('.rmp-jb');
        function placeJ() {
            var w = bIn.getBoundingClientRect().width; if (!w) return;
            var x = (bIn.getBoundingClientRect().left - jt.getBoundingClientRect().left) + THUMB / 2 + (J / 8) * (w - THUMB);
            jtk.style.left = x + 'px'; jb.style.left = x + 'px';
        }
        jb.addEventListener('click', function () { bIn.value = '4.3'; bIn.dispatchEvent(new Event('input', { bubbles: true })); });
        /* Play steps the reply slider from 0 to 60 on its own, one step every 3 seconds. This plot only. */
        var playBtn = document.getElementById('rmpRunsPlay'), playTimer = null;
        function stopPlay() { if (playTimer) { clearInterval(playTimer); playTimer = null; } if (playBtn) { playBtn.textContent = 'Play'; playBtn.classList.remove('playing'); } }
        if (playBtn) playBtn.addEventListener('click', function () {
            if (playTimer) { stopPlay(); return; }
            k = 0; kIn.value = '0'; setK();
            playBtn.textContent = 'Pause'; playBtn.classList.add('playing');
            playTimer = setInterval(function () {
                k++;
                if (k > BT_EP) { stopPlay(); return; }
                kIn.value = String(k); setK();
            }, 3000);
        });
        /* One step for the walkthrough player (plan section 40):
           advance the reply by one, exactly as one Play tick does,
           without starting the interval. At the end (k at 60, the
           rest state) restart from reply 0, so the narration starts
           the tool from the beginning. This plot only. */
        var demoEl = document.getElementById('rmPushRuns');
        if (demoEl) demoEl.wtStep = function () {
            stopPlay();
            if (k >= BT_EP) { k = 0; kIn.value = '0'; setK(); }
            k++;
            if (k > BT_EP) { k = BT_EP; return; }
            kIn.value = String(k); setK();
        };
        /* Reserve the tallest readout at the current width so the tool height never jumps. */
        var LONG = null;
        function reserveOut() {
            if (!LONG) {
                var list = [];
                for (var i = 0; i <= 80; i++) { var bb = i / 10, runs2 = btAll(bb), h2 = runs2[BT_H - 1]; for (var r = 0; r <= BT_EP; r++) { var lo2 = 1, hi2 = 0; for (var s2 = 0; s2 < BT_RUNS; s2++) { var f2 = runs2[s2][BT_EP].p[0]; lo2 = Math.min(lo2, f2); hi2 = Math.max(hi2, f2); } var savedLo = lo, savedHi = hi; lo = lo2; hi = hi2; list.push({ n: readRunsHTML(h2, r).length, h: readRunsHTML(h2, r) }); lo = savedLo; hi = savedHi; } }
                list.sort(function (p, q) { return q.n - p.n; });
                LONG = list.slice(0, 6).map(function (o) { return o.h; });
            }
            var prev = out.textContent, max = 0;
            out.style.minHeight = '';
            LONG.forEach(function (t) { out.textContent = t; max = Math.max(max, Math.ceil(out.getBoundingClientRect().height)); });
            out.textContent = prev;
            out.style.minHeight = max + 'px';
        }
        bIn.addEventListener('input', function () { stopPlay(); b = Math.round(parseFloat(bIn.value) * 10) / 10; setB(); });
        kIn.addEventListener('input', function () { stopPlay(); k = parseInt(kIn.value, 10); setK(); });
        var rmpW = 0, rmpT = null;
        window.addEventListener('resize', function () {
            if (rmpT) clearTimeout(rmpT);
            rmpT = setTimeout(function () { if (window.innerWidth !== rmpW) { rmpW = window.innerWidth; reserveOut(); placeJ(); } }, 150);
        });
        build();
        b = Math.round(parseFloat(bIn.value) * 10) / 10; k = parseInt(kIn.value, 10);
        setB();
        rmpW = window.innerWidth; reserveOut(); placeJ();
        })();
    })();
    