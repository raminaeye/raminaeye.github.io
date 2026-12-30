
   (function () {
     var svg = document.getElementById('t4Svg');
     if (!svg) return;
     var NS = 'http://www.w3.org/2000/svg';
     var slider = document.getElementById('t4T'), tv = document.getElementById('t4TV');
     var t = 0;
     function el(tag, attrs, txt) {
       var n = document.createElementNS(NS, tag);
       for (var k in attrs) n.setAttribute(k, attrs[k]);
       if (txt != null) n.textContent = txt;
       svg.appendChild(n); return n;
     }
     function draw() {
       var api = window.ctcPostApi;
       if (!api) return;
       var c = api.compute('untrained');
       var SYMS = ['_', 'c', 'a', 't'];
       var share = [0, 0, 0, 0];
       for (var s = 0; s < api.EXT.length; s++) share[api.VIDX[api.EXT[s]]] += c.ga[t][s];
       while (svg.firstChild) svg.removeChild(svg.firstChild);
       var y0 = 204, ytop = 54, ymax = 0.6, x0 = 44, gw = 89;
       function Y(v) { return y0 - v / ymax * (y0 - ytop); }
       el('rect', { x: 52, y: 8, width: 16, height: 16, rx: 3, 'class': 't4-p' });
       el('text', { x: 74, y: 22, style: 'font-size:17px;fill:var(--sym-prob)' }, 'prediction p');
       el('rect', { x: 222, y: 8, width: 16, height: 16, rx: 3, 'class': 't4-g' });
       el('text', { x: 244, y: 22, style: 'font-size:17px' }, 'share');
       [0, 0.25, 0.5].forEach(function (v) {
         el('line', { x1: x0, y1: Y(v), x2: 396, y2: Y(v), 'class': v === 0 ? 'c-axis' : 't4-grid' });
         el('text', { x: x0 - 5, y: Y(v) + 6, 'text-anchor': 'end', 'class': 'c-sub', style: 'font-size:17px' }, v === 0 ? '0' : String(v));
       });
       for (var k = 0; k < 4; k++) {
         var gx = x0 + 8 + k * gw, p = c.probs[t][k], g = share[k];
         el('rect', { x: gx, y: Y(p).toFixed(1), width: 32, height: (y0 - Y(p)).toFixed(1), 'class': 't4-p' });
         var gh = Math.max(y0 - Y(g), g > 0 ? 1.5 : 0);
         if (gh > 0) el('rect', { x: gx + 38, y: (y0 - gh).toFixed(1), width: 32, height: gh.toFixed(1), 'class': 't4-g' });
         el('text', { x: gx + 35, y: y0 + 26, 'text-anchor': 'middle', 'class': SYMS[k] === '_' ? 'c-sub' : '', style: 'font-size:20px;font-weight:700' }, SYMS[k]);
         var ya = Y(p), yb = Y(g), ax = gx + 16;
         if (Math.abs(ya - yb) > 14) {
           var dir = yb < ya ? -1 : 1;
           el('line', { x1: ax, y1: ya.toFixed(1), x2: ax, y2: (yb - dir * 10).toFixed(1), 'class': 't4-ar' });
           el('polygon', { points: ax + ',' + yb.toFixed(1) + ' ' + (ax - 6) + ',' + (yb - dir * 11).toFixed(1) + ' ' + (ax + 6) + ',' + (yb - dir * 11).toFixed(1), 'class': 't4-arf' });
           el('text', { x: ax, y: (dir < 0 ? yb - 8 : ya - 8).toFixed(1), 'text-anchor': 'middle', 'class': 't4-red', style: 'font-size:17px;font-weight:700' }, dir < 0 ? 'up' : 'down');
         } else {
           el('text', { x: ax + 19, y: (Math.min(ya, yb) - 8).toFixed(1), 'text-anchor': 'middle', 'class': 'c-sub', style: 'font-size:17px' }, 'small');
         }
       }
       el('text', { x: 220, y: 256, 'text-anchor': 'middle', 'class': 'c-sub', style: 'font-size:17px' }, 'symbol k at frame t' + (t + 1) + ' of 8');
       svg.setAttribute('aria-label', 'Frame ' + (t + 1) + ': prediction and share for blank, c, a, t');
     }
     slider.addEventListener('input', function () { t = parseInt(slider.value, 10) - 1; tv.textContent = t + 1; slider.setAttribute('aria-valuetext', 'frame ' + (t + 1) + ' of 8'); draw(); });
     slider.setAttribute('aria-valuetext', 'frame 1 of 8');
     document.addEventListener('DOMContentLoaded', draw);
     if (document.readyState !== 'loading') setTimeout(draw, 0);
     var wtDemo = document.getElementById('t4Demo');
     if (wtDemo && slider) wtDemo.wtStep = function (ordinal) {
       var lo = +slider.min || 1, hi = +slider.max || lo;
       slider.value = String(Math.min(hi, lo + Math.max(0, ordinal | 0)));
       t = parseInt(slider.value, 10) - 1;
       if (tv) tv.textContent = t + 1;
       draw();
     };
   })();
   