
   /* Gamma toy: the rings from the lift picture. One slider, one insight:
      gamma sets how far each point's influence reaches. Small gamma draws one
      smooth boundary around the whole inner ring; large gamma lets each point
      influence only its close neighbors, and the boundary bends around single points.
      The boundary is a real model, refit live at every stop: kernel ridge
      regression with an RBF kernel and a bias term, solved exactly on the
      20 training points. */
   (function () {
  function tok(n){ var v=getComputedStyle(document.documentElement).getPropertyValue(n).trim(); return v||'#888888'; }
  function tokA(n,a){ var v=tok(n), m=/^#([0-9a-f]{6})$/i.exec(v); if(!m) return v; var x=parseInt(m[1],16); return 'rgba('+((x>>16)&255)+','+((x>>8)&255)+','+(x&255)+','+a+')'; }
     var canvas = document.getElementById('kernelCanvas');
     var slider = document.getElementById('gSlider');

     if (!canvas || !canvas.getContext || !slider) return;
     var ctx = canvas.getContext('2d');
     var W = canvas.width, H = canvas.height;

     function mulberry32(a) {
       return function () {
         a |= 0; a = (a + 0x6D2B79F5) | 0;
         var t = Math.imul(a ^ (a >>> 15), 1 | a);
         t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
         return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
       };
     }
     /* Same seeded rings as the walkthrough: 8 inner (class +1),
        12 outer (class -1). */
     var RINGS = (function () {
       var r = mulberry32(20261011), out = [], i, a, rad;
       for (i = 0; i < 8; i++) {
         a = i * 2 * Math.PI / 8;
         rad = 0.8 + (r() - 0.5) * 0.24;
         out.push({ x: rad * Math.cos(a), y: rad * Math.sin(a), cls: 1 });
       }
       for (i = 0; i < 12; i++) {
         a = i * 2 * Math.PI / 12;
         rad = 2.2 + (r() - 0.5) * 0.24;
         out.push({ x: rad * Math.cos(a), y: rad * Math.sin(a), cls: -1 });
       }
       return out;
     })();
     var NP = RINGS.length;

     /* Gaussian elimination with partial pivoting. */
     function solve(A, b) {
       var n = A.length, M = [], k, j, p;
       for (k = 0; k < n; k++) M.push(A[k].concat([b[k]]));
       for (k = 0; k < n; k++) {
         p = k;
         for (j = k + 1; j < n; j++) if (Math.abs(M[j][k]) > Math.abs(M[p][k])) p = j;
         var t = M[k]; M[k] = M[p]; M[p] = t;
         for (j = k + 1; j < n; j++) {
           var f = M[j][k] / M[k][k];
           for (p = k; p <= n; p++) M[j][p] -= f * M[k][p];
         }
       }
       var x = new Array(n);
       for (k = n - 1; k >= 0; k--) {
         var s = M[k][n];
         for (j = k + 1; j < n; j++) s -= M[k][j] * x[j];
         x[k] = s / M[k][k];
       }
       return x;
     }

     /* Kernel ridge with bias: [K + lam*I, 1; 1', 0] [alpha; b] = [y; 0].
        Exact solve on 20 points, so refitting per slider stop is instant. */
     var LAM = 0.5;
     var alpha = [], bias = 0;
     function fit(g) {
       var n = NP, A = [], b = [], i, j, dx, dy;
       for (i = 0; i < n; i++) {
         A.push([]);
         for (j = 0; j < n; j++) {
           dx = RINGS[i].x - RINGS[j].x; dy = RINGS[i].y - RINGS[j].y;
           A[i].push(Math.exp(-g * (dx * dx + dy * dy)) + (i === j ? LAM : 0));
         }
         A[i].push(1);
         b.push(RINGS[i].cls);
       }
       A.push([]);
       for (j = 0; j < n; j++) A[n].push(1);
       A[n].push(0);
       b.push(0);
       var s = solve(A, b);
       alpha = s.slice(0, n);
       bias = s[n];
     }
     function fval(x, y, g) {
       var f = bias, k, dx, dy;
       for (k = 0; k < NP; k++) {
         dx = x - RINGS[k].x; dy = y - RINGS[k].y;
         f += alpha[k] * Math.exp(-g * (dx * dx + dy * dy));
       }
       return f;
     }

     var SC = 1, V = null, gamma = 1;
     function measure() {
       var cssW = canvas.clientWidth || W;
       SC = W / cssW;
     }
     function px(x) { return V.padL + (x + 3) / 6 * V.side; }
     function py(y) { return V.padT + (3 - y) / 6 * V.side; }

     /* Marching squares over a GxG grid: fill the f > 0 region, then stroke
        the zero contour. Fill polygons are built per cell from the positive
        corners plus edge crossings, ordered around their centroid. */
     var G = 110;
     function draw() {
       measure();
       fit(gamma);
       /* square plot, centered */
       var side = Math.min(W - 2 * Math.round(12 * SC), H - 2 * Math.round(12 * SC));
       var padL = Math.round((W - side) / 2), padT = Math.round((H - side) / 2);
       V = { padL: padL, padT: padT, side: side };
       ctx.clearRect(0, 0, W, H);
       ctx.strokeStyle = tok('--fig-grid');
       ctx.lineWidth = Math.max(1, Math.round(SC));
       ctx.strokeRect(padL, padT, side, side);

       var vals = [], i, j;
       for (j = 0; j <= G; j++) {
         vals.push([]);
         var gy = -3 + 6 * j / G;
         for (i = 0; i <= G; i++) vals[j].push(fval(-3 + 6 * i / G, gy, gamma));
       }

       var fillP = new Path2D(), lineP = new Path2D();
       for (j = 0; j < G; j++) {
         for (i = 0; i < G; i++) {
           var v00 = vals[j][i], v10 = vals[j][i + 1],
               v11 = vals[j + 1][i + 1], v01 = vals[j + 1][i];
           var X0 = px(-3 + 6 * i / G), X1 = px(-3 + 6 * (i + 1) / G);
           var Y0 = py(-3 + 6 * j / G), Y1 = py(-3 + 6 * (j + 1) / G);
           var corners = [[X0, Y0, v00], [X1, Y0, v10], [X1, Y1, v11], [X0, Y1, v01]];
           var cross = [], e, c, t;
           var edges = [[0, 1], [1, 2], [2, 3], [3, 0]];
           for (e = 0; e < 4; e++) {
             var A = corners[edges[e][0]], B = corners[edges[e][1]];
             if ((A[2] > 0) !== (B[2] > 0)) {
               t = A[2] / (A[2] - B[2]);
               cross.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]);
             }
           }
           if (cross.length >= 2) {
             var poly = [];
             for (c = 0; c < 4; c++) if (corners[c][2] > 0) poly.push([corners[c][0], corners[c][1]]);
             for (c = 0; c < cross.length; c++) poly.push(cross[c]);
             if (poly.length >= 3) {
               var cx = 0, cy = 0, p;
               for (p = 0; p < poly.length; p++) { cx += poly[p][0]; cy += poly[p][1]; }
               cx /= poly.length; cy /= poly.length;
               poly.sort(function (p1, p2) {
                 return Math.atan2(p1[1] - cy, p1[0] - cx) - Math.atan2(p2[1] - cy, p2[0] - cx);
               });
               fillP.moveTo(poly[0][0], poly[0][1]);
               for (p = 1; p < poly.length; p++) fillP.lineTo(poly[p][0], poly[p][1]);
               fillP.closePath();
             }
             lineP.moveTo(cross[0][0], cross[0][1]);
             lineP.lineTo(cross[1][0], cross[1][1]);
             if (cross.length >= 4) {
               lineP.moveTo(cross[2][0], cross[2][1]);
               lineP.lineTo(cross[3][0], cross[3][1]);
             }
           } else if (v00 > 0 && v10 > 0 && v11 > 0 && v01 > 0) {
             fillP.rect(X0, Math.min(Y0, Y1), X1 - X0, Math.abs(Y1 - Y0));
           }
         }
       }
       ctx.fillStyle = tokA('--fig-teal',0.18);
       ctx.fill(fillP);
       ctx.strokeStyle = tok('--fig-ink');
       ctx.lineWidth = Math.max(2, Math.round(2.4 * SC));
       ctx.stroke(lineP);

       var k2, p, x, y, r = Math.max(2, Math.round(3.2 * SC));
       for (k2 = 0; k2 < NP; k2++) {
         p = RINGS[k2];
         x = px(p.x); y = py(p.y);
         ctx.beginPath();
         if (p.cls === 1) { ctx.arc(x, y, r, 0, 2 * Math.PI); }
         else { ctx.rect(x - r, y - r, 2 * r, 2 * r); }
         ctx.fillStyle = p.cls === 1 ? tok('--fig-teal') : tok('--fig-rose');
         ctx.fill();
         ctx.strokeStyle = tok('--fig-bg');
         ctx.lineWidth = Math.max(1, Math.round(1.2 * SC));
         ctx.stroke();
       }
     }

     function fmtG(g) {
       if (g >= 10) return String(Math.round(g));
       var t = g >= 1 ? g.toFixed(2) : g.toFixed(3);
       return t.replace(/0+$/, '').replace(/\.$/, '');
     }

     /* Slider: log gamma from 0.01 (underfit) to 64. Drags collapse through
        rAF so the refit runs once per frame, like the C dial above. */
     var LOGMIN = Math.log10(0.05), LOGSPAN = Math.log10(64) - LOGMIN;
     var pendingG = null, rafId = null;
     function gammaText() {
       var correct = 0, i;
       fit(gamma);
       for (i = 0; i < NP; i++) if ((fval(RINGS[i].x, RINGS[i].y, gamma) > 0) === (RINGS[i].cls > 0)) correct++;
       var shape = gamma < 0.3 ? 'each point reaches far, so the boundary is one large smooth region around the inner ring'
         : (gamma <= 3 ? 'the boundary draws one ring around the inner class'
         : 'each point reaches only its neighbors, so the called inner region breaks into small islands around single points');
       return 'Gamma ' + fmtG(gamma) + '. At this reach ' + shape + '. Training points called correctly ' + correct + ' of 20.';
     }
     function showGamma() {
       var txt = gammaText(), kst = document.getElementById('kernelStats');
       if (kst) kst.textContent = txt;
       var gv = document.getElementById('gVal'); if (gv) gv.textContent = fmtG(gamma);
       slider.setAttribute('aria-valuetext', txt);
       canvas.setAttribute('aria-label', 'Kernel gamma tool on twenty ring points, eight inner and twelve outer. ' + txt);
       draw();
     }
     function applyPending() {
       rafId = null;
       if (pendingG === null) return;
       gamma = pendingG; pendingG = null;
       showGamma();
     }
     slider.addEventListener('input', function () {
       var v = parseFloat(slider.value);
       if (!isFinite(v)) v = 168;
       v = Math.min(400, Math.max(0, v));
       pendingG = Math.pow(10, LOGMIN + LOGSPAN * v / 400);
       if (rafId === null && typeof requestAnimationFrame === 'function') {
         rafId = requestAnimationFrame(applyPending);
       } else if (rafId === null) {
         applyPending();
       }
     });
     if (typeof window !== 'undefined' && window.addEventListener) {
       window.addEventListener('resize', draw);
     }

     /* Narration stages, idempotent: 0 low gamma, 1 rest, 2 high, 3 max. */
     var kernelDemoEl = document.getElementById('kernelDemo');
     if (kernelDemoEl) kernelDemoEl.wtStep = function (ordinal) {
       var stops = [0, 168, 300, 400];
       var v = stops[Math.max(0, Math.min(stops.length - 1, Math.round(ordinal)))];
       slider.value = String(v);
       gamma = Math.pow(10, LOGMIN + LOGSPAN * v / 400);
       showGamma();
     };

     gamma = Math.pow(10, LOGMIN + LOGSPAN * 168 / 400);
     showGamma();
  if (window.MutationObserver) new MutationObserver(function(){ draw(); }).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});

   })();
   
