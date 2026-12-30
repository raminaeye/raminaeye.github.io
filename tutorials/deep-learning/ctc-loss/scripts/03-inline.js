
   (function () {
     var svg = document.getElementById('cntSvg');
     if (!svg) return;
     var slider = document.getElementById('cntT'), tv = document.getElementById('cntTV');
     var btns = document.querySelectorAll('#cntDemo .cnt-words button');
     var word = 'cat', T = 6, NS = 'http://www.w3.org/2000/svg';
     /* number of valid paths: the forward recursion with every probability set to 1 */
     function count(w, TT) {
       var e = ['_'];
       w.split('').forEach(function (ch) { e.push(ch, '_'); });
       var S = e.length, a = [], t, s;
       for (s = 0; s < S; s++) a.push(s < 2 ? 1 : 0);
       for (t = 1; t < TT; t++) {
         var b = [];
         for (s = 0; s < S; s++) {
           var v = a[s] + (s >= 1 ? a[s - 1] : 0) + (s >= 2 && e[s] !== e[s - 2] ? a[s - 2] : 0);
           b.push(v);
         }
         a = b;
       }
       return a[S - 1] + a[S - 2];
     }
     function el(tag, attrs, txt) {
       var n = document.createElementNS(NS, tag);
       for (var k in attrs) n.setAttribute(k, attrs[k]);
       if (txt != null) n.textContent = txt;
       svg.appendChild(n); return n;
     }
     function draw() {
       while (svg.firstChild) svg.removeChild(svg.firstChild);
       var counts = [], mx = 0, i;
       for (i = 1; i <= 12; i++) { counts.push(count(word, i)); if (counts[i - 1] > mx) mx = counts[i - 1]; }
       var x0 = 34, x1 = 354, y0 = 196, y1 = 34, bw = (x1 - x0) / 12;
       el('text', { x: 4, y: 18, 'class': 'c-sub', style: 'font-size:16px' }, 'paths that collapse to "' + word + '"');
       el('line', { x1: x0, y1: y0, x2: x1, y2: y0, 'class': 'c-axis' });
       el('line', { x1: x0, y1: y0, x2: x0, y2: y1, 'class': 'c-axis' });
       el('text', { x: x0 - 4, y: y0 + 5, 'text-anchor': 'end', 'class': 'c-sub', style: 'font-size:15px' }, '0');
       for (i = 0; i < 12; i++) {
         var c = counts[i], h = c / mx * (y0 - y1);
         var cx = x0 + bw * i + bw / 2, on = (i + 1 === T);
         if (c > 0) el('rect', { x: (cx - bw * 0.36).toFixed(1), y: (y0 - Math.max(h, 4)).toFixed(1), width: (bw * 0.72).toFixed(1), height: Math.max(h, 4).toFixed(1), rx: 2, 'class': 'c-bar' + (on ? ' c-on' : '') });
         el('text', { x: cx.toFixed(1), y: y0 + 18, 'text-anchor': 'middle', 'class': on ? '' : 'c-sub', style: 'font-size:15px;' + (on ? 'font-weight:700' : '') }, String(i + 1));
         if (on) {
           var lab = c > 0 ? (c === mx ? c.toLocaleString('en-US') : '') : 'too few frames';
           var ly = c > 0 ? (y0 - Math.max(h, 4) - 6) : (y0 - 10);
           var anchor = 'middle', lx = cx;
           if (cx < x0 + 50) { anchor = 'start'; lx = cx - bw * 0.36; }
           if (cx > x1 - 50) { anchor = 'end'; lx = cx + bw * 0.36; }
           el('text', { x: lx.toFixed(1), y: Math.max(ly, 32).toFixed(1), 'text-anchor': anchor, 'class': c > 0 ? '' : 'c-red', style: 'font-size:16px;font-weight:700' }, lab);
         }
       }
       el('text', { x: (x0 + x1) / 2, y: 230, 'text-anchor': 'middle', 'class': 'c-sub', style: 'font-size:15px' }, 'frames T');
       el('line', { x1: x0 - 4, y1: y1, x2: x0, y2: y1, 'class': 'c-axis' });
       el('text', { x: x0 + 6, y: y1 + 5, 'class': 'c-sub', style: 'font-size:15px' }, mx.toLocaleString('en-US'));
       svg.setAttribute('aria-label', 'Bar chart of paths that collapse to ' + word + ' by frame count');
       slider.setAttribute('aria-valuetext', T + (T === 1 ? ' frame' : ' frames') + '; ' + counts[T - 1].toLocaleString('en-US') + ' paths collapse to ' + word);
     }
     slider.addEventListener('input', function () { T = parseInt(slider.value, 10); tv.textContent = T; draw(); });
     Array.prototype.forEach.call(btns, function (b) {
       b.addEventListener('click', function () {
         word = b.getAttribute('data-w');
         Array.prototype.forEach.call(btns, function (o) { o.classList.toggle('active', o === b); o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
         draw();
       });
     });
     draw();
   
  var wtDemo = document.getElementById('cntDemo');
  if (wtDemo && slider) wtDemo.wtStep = function (ordinal) {
    var lo = +slider.min || 0, hi = +slider.max || lo, step = +slider.step || 1;
    slider.value = String(Math.min(hi, lo + Math.max(0, ordinal | 0) * step));
    slider.dispatchEvent(new Event('input', { bubbles: true }));
    draw();
  };
})();
   