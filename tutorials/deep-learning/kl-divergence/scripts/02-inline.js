
   /* Tool K3 (kl/PLAN.md section 5): drag the student's bars, watch forward and reverse KL. */
   (function () {
     var svg = document.getElementById('klSvg');
     if (!svg) return;
     var NS = 'http://www.w3.org/2000/svg';
     var Y = [0.645, 0.194, 0.096, 0.065], NAMES = ['cat', 'dog', 'car', 'bird'];
     var REST = [0.94, 0.02, 0.02, 0.02], MIN = 0.01, AXMAX = 3.4;
     var FWD = 'var(--fig-blue)', REV = 'var(--fig-violet)', TEA = 'var(--fig-muted)', STU = 'var(--fig-amber)'; /* fig tokens: forward KL blue, reverse KL violet, teacher muted, student amber */
     var p = REST.slice(), drag = -1;
     var TOP = 22, BOT = 190, BH = BOT - TOP, CX = [70, 150, 230, 310], BW = 44;
     var LX0 = 84, LX1 = 350;
     function el(tag, attrs, txt) {
       var e = document.createElementNS(NS, tag);
       for (var k in attrs) e.setAttribute(k, attrs[k]);
       if (txt !== undefined) e.textContent = txt;
       svg.appendChild(e);
       return e;
     }
     function kl(a, b) { var s = 0; for (var i = 0; i < 4; i++) s += a[i] * Math.log(a[i] / b[i]); return s; }
     function terms(a, b) { var t = []; for (var i = 0; i < 4; i++) t.push(a[i] * Math.log(a[i] / b[i])); return t; }
     function argmaxPos(t) { var m = -1, v = 1e-6; for (var i = 0; i < 4; i++) if (t[i] > v) { v = t[i]; m = i; } return m; }
     function setBar(k, v) {
       v = Math.max(MIN, Math.min(1 - 3 * MIN, v));
       var free = [], i, j;
       for (i = 0; i < 4; i++) if (i !== k) free.push(i);
       var fixed = [];
       for (var it = 0; it < 4; it++) {
         var room = 1 - v - MIN * fixed.length, s = 0;
         for (j = 0; j < free.length; j++) s += p[free[j]];
         var low = [];
         for (j = 0; j < free.length; j++) {
           var nv = s > 0 ? p[free[j]] / s * room : room / free.length;
           if (nv < MIN) low.push(free[j]); else p[free[j]] = nv;
         }
         if (!low.length) break;
         for (j = 0; j < low.length; j++) { p[low[j]] = MIN; fixed.push(low[j]); free.splice(free.indexOf(low[j]), 1); }
         if (!free.length) break;
       }
       p[k] = v;
       var tot = 0; for (i = 0; i < 4; i++) tot += p[i];
       for (i = 0; i < 4; i++) p[i] /= tot;
     }
     function draw() {
       while (svg.firstChild) svg.removeChild(svg.firstChild);
       var f = kl(Y, p), r = kl(p, Y);
       var rf = argmaxPos(terms(Y, p)), rr = argmaxPos(terms(p, Y));
       for (var k = 0; k < 4; k++) {
         var cx = CX[k], h = BH * p[k], ht = BH * Y[k];
         el('rect', { x: cx - BW / 2, y: BOT - h, width: BW, height: h, rx: 3, style: 'fill:' + STU + ';fill-opacity:.85' });
         el('rect', { x: cx - BW / 2, y: BOT - h - 3, width: BW, height: 7, rx: 3, style: 'fill:var(--fig-ink)' }); /* drag handle strip, ink (page local) */
         el('line', { x1: cx - 9, y1: BOT - h + 0.5, x2: cx + 9, y2: BOT - h + 0.5, style: 'stroke:var(--fig-panel);stroke-width:1.5;stroke-linecap:round' });
         el('rect', { x: cx - BW / 2 - 4, y: BOT - ht, width: BW + 8, height: ht, style: 'fill:none;stroke:' + TEA + ';stroke-width:2;stroke-dasharray:5 3' });
         el('text', { x: cx, y: Math.min(BOT - h, BOT - ht) - 8, 'text-anchor': 'middle', style: 'font-size:15px;font-weight:400;fill:' + STU }, p[k].toFixed(2)); el('text', { x: cx, y: 212, 'text-anchor': 'middle', style: 'font-size:16px;font-weight:400;fill:var(--fig-ink)' }, NAMES[k]);
         if (k === rf) {
           el('rect', { x: cx - 30, y: 196, width: 60, height: 24, rx: 12, style: 'fill:none;stroke:' + FWD + ';stroke-width:2.5' });
           el('text', { x: cx - 12, y: 240, 'text-anchor': 'middle', style: 'font-size:16px;font-weight:400;fill:' + FWD }, '\u2460');
         }
         if (k === rr) {
           el('rect', { x: cx - 35, y: 192, width: 70, height: 32, rx: 16, style: 'fill:none;stroke:' + REV + ';stroke-width:2.5' });
           el('text', { x: cx + 12, y: 240, 'text-anchor': 'middle', style: 'font-size:16px;font-weight:400;fill:' + REV }, '\u2461');
         }
       }
       el('line', { x1: 24, y1: BOT, x2: 352, y2: BOT, style: 'stroke:var(--fig-muted);stroke-width:1.5' });
       var sc = (LX1 - LX0) / AXMAX;
       [['forward', f, FWD, 252], ['reverse', r, REV, 278]].forEach(function (b) {
         el('text', { x: LX0 - 6, y: b[3] + 13, 'text-anchor': 'end', style: 'font-size:16px;font-weight:400;fill:' + b[2] }, b[0]);
         el('rect', { x: LX0, y: b[3], width: Math.max(1, sc * Math.min(b[1], AXMAX)), height: 18, rx: 3, style: 'fill:' + b[2] }); el('text', { x: LX0 + sc * Math.min(b[1], AXMAX) + 6, y: b[3] + 14, style: 'font-size:15px;font-weight:400;fill:' + b[2] }, b[1].toFixed(2));
       });
       el('line', { x1: LX0, y1: 304, x2: LX1, y2: 304, style: 'stroke:var(--fig-muted);stroke-width:1.5' });
       for (var tk = 0; tk <= 3; tk++) {
         el('line', { x1: LX0 + sc * tk, y1: 304, x2: LX0 + sc * tk, y2: 310, style: 'stroke:var(--fig-muted);stroke-width:1.5' });
         el('text', { x: LX0 + sc * tk, y: 324, 'text-anchor': 'middle', style: 'font-size:16px;fill:var(--fig-muted)' }, String(tk));
       }
       el('text', { x: LX0 - 14, y: 324, 'text-anchor': 'end', style: 'font-size:16px;fill:var(--fig-muted)' }, 'nats');
       /* P87: one labelled outcome in words (which direction scores higher); the bars show both sizes */
       var rd = document.getElementById('klRead');
       rd.innerHTML = (f < 0.01 && r < 0.01) ? 'Both scores are near 0: the student matches the teacher.' :
         (f >= r ? '<span style="color:' + FWD + ';font-weight:400">Forward \\(\\operatorname{KL}(y \\parallel p)\\)</span> is the larger score.' :
                   '<span style="color:' + REV + ';font-weight:400">Reverse \\(\\operatorname{KL}(p \\parallel y)\\)</span> is the larger score.');
       if (window.siteMath) siteMath.typeset(rd);
     }
     function pt(e) {
       var m = svg.getScreenCTM();
       if (!m) return null;
       var q = svg.createSVGPoint(); q.x = e.clientX; q.y = e.clientY;
       return q.matrixTransform(m.inverse());
     }
     function colAt(x) { var best = 0; for (var k = 1; k < 4; k++) if (Math.abs(x - CX[k]) < Math.abs(x - CX[best])) best = k; return best; }
     function move(e) {
       if (drag < 0) return;
       var q = pt(e); if (!q) return;
       setBar(drag, (BOT - q.y) / BH);
       draw();
       e.preventDefault();
     }
     svg.addEventListener('pointerdown', function (e) {
       var q = pt(e); if (!q || q.y > BOT + 30) return;
       drag = colAt(q.x);
       if (svg.setPointerCapture) { try { svg.setPointerCapture(e.pointerId); } catch (err) {} }
       move(e);
     });
     svg.addEventListener('pointermove', move);
     ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { svg.addEventListener(n, function () { drag = -1; }); });
     document.getElementById('klReset').addEventListener('click', function () { p = REST.slice(); draw(); });
     draw();
   })();
   