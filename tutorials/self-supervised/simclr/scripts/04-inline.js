
  (function() {
    /* SimCLR step-through on a toy bench. */
    var stages = [
      { n: '1', title: 'Two views from one image',
        bench: 'batch',
        text: 'Each image gets two random edits, giving two views of it. The two views of one image are a positive pair.' },
      { n: '2', title: 'One encoder, one head, shared everywhere',
        bench: 'towers',
        text: 'Every view goes through the same \\(f\\), giving \\(h\\), then the same \\(g\\), giving \\(z\\).' },
      { n: '3', title: 'Normalize, then compare every pair',
        bench: 'matrix',
        text: 'Each \\(z\\) has length 1, so a dot product is a <strong>cosine similarity</strong>.' },
      { n: '4', title: 'Pull positives, push the rest',
        bench: 'pullpush',
        text: 'The loss pulls each positive pair together and pushes every other pair apart.' },
      { n: '5', title: 'One gradient step moves the embeddings',
        bench: 'step',
        text: 'Each batch, one gradient step moves positives closer and negatives apart.' },
      { n: 'coda', title: 'Throw away \\(g\\), keep \\(f\\)',
        bench: 'coda',
        text: 'After training, \\(g\\) is dropped; you keep \\(f\\) and its \\(h\\) for downstream tasks, the later jobs such as classification that use the trained encoder.' }
    ];

    /* Toy bench: one canvas, redrawn per stage. */
    var canvas = document.getElementById('swBench');
    var ctx = canvas.getContext('2d');
    var dpr = window.devicePixelRatio || 1;
    var W = 480, H = 300;
    canvas.width = W * dpr; canvas.height = H * dpr;
    canvas.style.width = '100%'; canvas.style.maxWidth = W + 'px'; canvas.style.height = 'auto';

    function fs(){
      var cssW = canvas.clientWidth || W;
      var S = W / cssW;
      return { S: S, F: Math.max(1, Math.ceil(12 * S)), Fb: Math.max(1, Math.ceil(14 * S)) };
    }
    function rng32(a){
      return function(){
        a |= 0; a = a + 0x6D2B79F5 | 0;
        var t = Math.imul(a ^ a >>> 15, 1 | a);
        t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
      };
    }
    function arrow(x0, y0, x1, y1, color){
      ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      var a = Math.atan2(y1 - y0, x1 - x0);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x1 - 8 * Math.cos(a - 0.4), y1 - 8 * Math.sin(a - 0.4));
      ctx.lineTo(x1 - 8 * Math.cos(a + 0.4), y1 - 8 * Math.sin(a + 0.4));
      ctx.closePath(); ctx.fill();
    }
    function roundRect(x, y, w, h, r){
      r = r || 8;
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    }
    function paintBase(g, kind, x, y, s){
      var u = s / 100;
      if (kind === 'cat'){
        g.fillStyle = '#f5f0e6'; g.fillRect(x, y, s, s);
        g.fillStyle = '#f39c12';
        g.beginPath(); g.arc(x + 50 * u, y + 55 * u, 30 * u, 0, Math.PI * 2); g.fill();
        g.beginPath();
        g.moveTo(x + 28 * u, y + 38 * u); g.lineTo(x + 24 * u, y + 16 * u); g.lineTo(x + 44 * u, y + 30 * u);
        g.closePath(); g.fill();
        g.beginPath();
        g.moveTo(x + 72 * u, y + 38 * u); g.lineTo(x + 76 * u, y + 16 * u); g.lineTo(x + 56 * u, y + 30 * u);
        g.closePath(); g.fill();
        g.fillStyle = '#2c3e50';
        g.beginPath(); g.arc(x + 40 * u, y + 50 * u, 4 * u, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.arc(x + 60 * u, y + 50 * u, 4 * u, 0, Math.PI * 2); g.fill();
      } else if (kind === 'dog'){
        g.fillStyle = '#eaf2f8'; g.fillRect(x, y, s, s);
        g.fillStyle = '#8d6e63';
        g.beginPath(); g.arc(x + 50 * u, y + 55 * u, 30 * u, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#5d4037';
        g.beginPath(); g.ellipse(x + 24 * u, y + 55 * u, 9 * u, 18 * u, 0.3, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.ellipse(x + 76 * u, y + 55 * u, 9 * u, 18 * u, -0.3, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#d7ccc8';
        g.beginPath(); g.ellipse(x + 50 * u, y + 68 * u, 14 * u, 10 * u, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#2c3e50';
        g.beginPath(); g.arc(x + 40 * u, y + 48 * u, 4 * u, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.arc(x + 60 * u, y + 48 * u, 4 * u, 0, Math.PI * 2); g.fill();
      } else if (kind === 'car'){
        g.fillStyle = '#e8f8f5'; g.fillRect(x, y, s, s);
        g.fillStyle = '#e74c3c';
        g.fillRect(x + 15 * u, y + 55 * u, 70 * u, 20 * u);
        g.fillRect(x + 28 * u, y + 38 * u, 44 * u, 20 * u);
        g.fillStyle = '#aed6f1';
        g.fillRect(x + 34 * u, y + 42 * u, 32 * u, 12 * u);
        g.fillStyle = '#2c3e50';
        g.beginPath(); g.arc(x + 30 * u, y + 78 * u, 9 * u, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.arc(x + 70 * u, y + 78 * u, 9 * u, 0, Math.PI * 2); g.fill();
      } else {
        g.fillStyle = '#fef9e7'; g.fillRect(x, y, s, s);
        g.fillStyle = '#7d4f2c';
        g.fillRect(x + 45 * u, y + 60 * u, 10 * u, 28 * u);
        g.fillStyle = '#27ae60';
        g.beginPath(); g.arc(x + 50 * u, y + 42 * u, 26 * u, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#2ecc71';
        g.beginPath(); g.arc(x + 38 * u, y + 34 * u, 14 * u, 0, Math.PI * 2); g.fill();
      }
    }
    function drawScene(kind, x, y, s, r){
      ctx.save();
      ctx.beginPath(); ctx.rect(x, y, s, s); ctx.clip();
      var z = 1.25 + r() * 0.25;
      var ox = (r() - 0.5) * s * 0.5, oy = (r() - 0.5) * s * 0.5;
      ctx.translate(x + s / 2 + ox, y + s / 2 + oy);
      ctx.scale(z, z);
      ctx.translate(-s / 2, -s / 2);
      paintBase(ctx, kind, 0, 0, s);
      var tints = ['rgba(255,120,40,0.18)', 'rgba(40,120,255,0.18)', 'rgba(120,255,120,0.15)', 'rgba(255,255,80,0.15)'];
      ctx.fillStyle = tints[Math.floor(r() * tints.length)];
      ctx.fillRect(0, 0, s, s);
      ctx.restore();
      ctx.strokeStyle = '#bdc3c7'; ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, y + 0.5, s - 1, s - 1);
    }

    var sceneKinds = ['cat', 'dog', 'car', 'tree'];

    function drawBatch(){
      var f = fs();
      ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
      var cols = [60, 180, 300, 420];
      for (var i = 0; i < 4; i++){
        var cx = cols[i];
        drawScene(sceneKinds[i], cx - 38, 12, 76, rng32(100 + i * 7));
        ctx.fillStyle = '#2c3e50'; ctx.font = f.F + 'px sans-serif';
        ctx.fillText(sceneKinds[i], cx, 104);
        /* arrows start outside the label, so the label never sits on them */
        var hw = ctx.measureText(sceneKinds[i]).width / 2;
        var ax = Math.max(20, hw + 6);
        drawScene(sceneKinds[i], cx - 54, 118, 50, rng32(200 + i * 13));
        drawScene(sceneKinds[i], cx + 4, 118, 50, rng32(300 + i * 17));
        /* view numbers match the matrix rows in step 3: image i gives v(i) and v(i+4) */
        ctx.fillStyle = '#2c3e50';
        ctx.fillText('v' + (i + 1), cx - 29, 186);
        ctx.fillText('v' + (i + 5), cx + 29, 186);
        arrow(cx - ax, 88, cx - Math.max(29, ax + 6), 118, '#95a5a6');
        arrow(cx + ax, 88, cx + Math.max(29, ax + 6), 118, '#95a5a6');
      }
      ctx.fillStyle = '#2c3e50'; ctx.font = 'bold ' + f.Fb + 'px sans-serif';
      ctx.fillText('one batch, two views each', W / 2, 226);
      ctx.fillStyle = '#7f8c8d'; ctx.font = f.F + 'px sans-serif';
      var cap = 'the views are crops and jitters of the image above them';
      if (ctx.measureText(cap).width <= W - 12) {
        ctx.fillText(cap, W / 2, 250);
      } else {
        /* narrow screens: two lines instead of running off both edges */
        ctx.fillText('the views are crops and jitters', W / 2, 250);
        ctx.fillText('of the image above them', W / 2, 250 + Math.round(f.F * 1.25));
      }
    }

    function drawTowers(){
      var f = fs();
      ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
      drawScene('cat', 28, 36, 58, rng32(11));
      drawScene('cat', 28, 206, 58, rng32(22));
      ctx.fillStyle = '#2c3e50'; ctx.font = f.F + 'px sans-serif';
      ctx.fillText('view 1', 57, 110);
      ctx.fillText('view 2', 57, 280);
      ctx.fillStyle = '#dbeafe'; ctx.strokeStyle = '#2980b9'; ctx.lineWidth = 2;
      roundRect(140, 96, 96, 108); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#2c3e50'; ctx.font = 'bold ' + f.Fb + 'px sans-serif';
      vText(ctx, '{f}', 188, 148);
      ctx.font = f.F + 'px sans-serif'; ctx.fillStyle = '#7f8c8d';
      ctx.fillText('encoder', 188, 168);
      ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = '#d97706';
      roundRect(286, 96, 96, 108); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#2c3e50'; ctx.font = 'bold ' + f.Fb + 'px sans-serif';
      vText(ctx, '{g}', 334, 148);
      ctx.font = f.F + 'px sans-serif'; ctx.fillStyle = '#7f8c8d';
      ctx.fillText('head', 334, 168);
      arrow(86, 65, 136, 118, '#2980b9');
      arrow(86, 235, 136, 182, '#2980b9');
      arrow(236, 150, 282, 150, '#2c3e50');
      ctx.fillStyle = '#2c3e50'; ctx.font = 'bold ' + f.Fb + 'px sans-serif';
      vText(ctx, '{h}', 259, 140);
      ctx.fillStyle = '#2980b9';
      ctx.beginPath(); ctx.arc(436, 128, 9, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(454, 158, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2c3e50'; ctx.font = f.F + 'px sans-serif';
      vText(ctx, '{z} pair', 445, 190);
      arrow(382, 150, 424, 134, '#2c3e50');
      /* Right of the view 2 thumbnail, never on it. */
      ctx.fillStyle = '#7f8c8d'; ctx.textAlign = 'left';
      vText(ctx, 'one {f} and one {g},', 110, 240);
      ctx.fillText('shared by both views', 110, 262);
      ctx.textAlign = 'center';
    }

    var simMat = null;
    function getSimMat(){
      if (simMat) return simMat;
      var r = rng32(42), m = [], i, j;
      for (i = 0; i < 8; i++){
        m[i] = [];
        for (j = 0; j < 8; j++){
          if (i === j){ m[i][j] = -1; continue; }
          var pos = (i < 4 && j === i + 4) || (i >= 4 && j === i - 4);
          m[i][j] = pos ? 0.82 + r() * 0.13 : r() * 0.45;
        }
      }
      simMat = m; return m;
    }
    function drawMatrix(){
      var f = fs(), m = getSimMat();
      var n = 8, narrow = f.F > 15, cell = narrow ? 22 : 24, ox = narrow ? 156 : 150, oy = narrow ? 30 : 28;
      var i, j;
      ctx.textBaseline = 'middle';
      for (i = 0; i < n; i++){
        for (j = 0; j < n; j++){
          var x = ox + j * cell, y = oy + i * cell;
          if (m[i][j] < 0){
            ctx.fillStyle = '#2c3e50'; ctx.fillRect(x, y, cell, cell);
            ctx.strokeStyle = '#ecf0f1'; ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.moveTo(x + 7, y + 7); ctx.lineTo(x + cell - 7, y + cell - 7); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(x + cell - 7, y + 7); ctx.lineTo(x + 7, y + cell - 7); ctx.stroke();
          } else {
            var b = Math.round(235 - m[i][j] * 160);
            ctx.fillStyle = 'rgb(' + b + ',' + Math.min(255, b + 10) + ',255)';
            ctx.fillRect(x, y, cell, cell);
            var pos = (i < 4 && j === i + 4) || (i >= 4 && j === i - 4);
            if (pos){
              ctx.strokeStyle = '#27ae60'; ctx.lineWidth = 2.5;
              ctx.strokeRect(x + 2, y + 2, cell - 4, cell - 4);
            }
          }
        }
      }
      ctx.strokeStyle = '#e74c3c'; ctx.lineWidth = 3;
      ctx.strokeRect(ox - 4, oy - 4, n * cell + 8, cell + 8);
      ctx.fillStyle = '#2c3e50'; ctx.font = f.F + 'px sans-serif'; ctx.textAlign = 'center';
      for (var k = 0; k < n; k++){
        /* columns: digits only when 'v8' would not fit its cell */
        ctx.fillText((narrow ? '' : 'v') + (k + 1), ox + k * cell + cell / 2, oy - (narrow ? 15 : 12));
        ctx.textAlign = 'right';
        ctx.fillText('v' + (k + 1), ox - 9, oy + k * cell + cell / 2);
        ctx.textAlign = 'center';
      }
      if (narrow) { ctx.textAlign = 'right'; ctx.fillText('v', ox - 6, oy - 15); ctx.textAlign = 'center'; }
      var ly2 = oy + n * cell + Math.max(26, Math.round(f.F * 1.3));
      var gap2 = Math.max(24, Math.round(f.F * 1.9));
      ctx.fillText('bright = similar, green ring = positive pair', W / 2, ly2);
      var pre = 'dark = masked self, red outline = ';
      var lab = 'view 1\'s row';
      var wPre = ctx.measureText(pre).width, wLab = ctx.measureText(lab).width;
      var x0 = W / 2 - (wPre + wLab) / 2;
      ctx.textAlign = 'left';
      ctx.fillText(pre, x0, ly2 + gap2);
      ctx.fillText(lab, x0 + wPre, ly2 + gap2);
      ctx.strokeStyle = '#e74c3c'; ctx.lineWidth = 2.5;
      ctx.strokeRect(x0 + wPre - 5, ly2 + gap2 - f.F * 0.8, wLab + 10, f.F * 1.6);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
    }

    function diskAngles(moved){
      /* 8 views; v1/v5 are the twin pair. moved=true: after one gradient step. */
      var deg = Math.PI / 180;
      var a = [-120, 20, 95, 165, -40, 60, 135, 205];
      if (moved){
        /* twins (views 1 and 5) close in from 80 degrees apart to 16; every
           other view moves away from them (toward the far side of the circle) */
        a = [-88, 34, 99, 154, -72, 74, 126, 188];
      }
      return a.map(function(d){ return d * deg; });
    }
    function drawPullPush(moved){
      var f = fs();
      var narrow = f.S > 1.25;
      var cx = narrow ? 118 : 170, cy = 150, R = narrow ? 88 : 96;
      ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
      ctx.strokeStyle = '#bdc3c7'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
      var before = diskAngles(false), after = diskAngles(true);
      var i, x, y;
      if (moved){
        for (i = 0; i < 8; i++){
          x = cx + R * Math.cos(before[i]); y = cy + R * Math.sin(before[i]);
          ctx.strokeStyle = '#bdc3c7'; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.stroke();
          var x2 = cx + R * Math.cos(after[i]), y2 = cy + R * Math.sin(after[i]);
          if (i === 0 || i === 4){
            /* the twins' moves are the point of this step: bold blue arcs */
            ctx.strokeStyle = '#2980b9'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.stroke();
            ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(cx, cy, R + 16, before[i], after[i], after[i] < before[i]); ctx.stroke();
            var ea = after[i], dir = after[i] > before[i] ? 1 : -1;
            var hx = cx + (R + 16) * Math.cos(ea), hy = cy + (R + 16) * Math.sin(ea);
            var tx = -Math.sin(ea) * dir, ty = Math.cos(ea) * dir;
            ctx.fillStyle = '#2980b9'; ctx.beginPath();
            ctx.moveTo(hx + tx * 9, hy + ty * 9);
            ctx.lineTo(hx - tx * 2 + Math.cos(ea) * 6, hy - ty * 2 + Math.sin(ea) * 6);
            ctx.lineTo(hx - tx * 2 - Math.cos(ea) * 6, hy - ty * 2 - Math.sin(ea) * 6);
            ctx.closePath(); ctx.fill();
          } else {
            arrow(x, y, x2, y2, '#7f8c8d');
          }
        }
      }
      var angs = moved ? after : before;
      for (i = 0; i < 8; i++){
        x = cx + R * Math.cos(angs[i]); y = cy + R * Math.sin(angs[i]);
        ctx.fillStyle = (i === 0 || i === 4) ? '#2980b9' : '#95a5a6';
        ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.fill();
      }
      if (!moved){
        var t1x = cx + R * Math.cos(angs[0]), t1y = cy + R * Math.sin(angs[0]);
        var t2x = cx + R * Math.cos(angs[4]), t2y = cy + R * Math.sin(angs[4]);
        ctx.strokeStyle = '#27ae60'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(t1x, t1y); ctx.lineTo(t2x, t2y); ctx.stroke();
        arrow(t1x, t1y, (t1x + t2x) / 2, (t1y + t2y) / 2, '#27ae60');
        arrow(t2x, t2y, (t1x + t2x) / 2, (t1y + t2y) / 2, '#27ae60');
        var px = [1, 3, 6];
        for (var p = 0; p < px.length; p++){
          var sx = cx + R * Math.cos(angs[px[p]]), sy = cy + R * Math.sin(angs[px[p]]);
          var ex = cx + (R + 26) * Math.cos(angs[px[p]]), ey = cy + (R + 26) * Math.sin(angs[px[p]]);
          arrow(sx, sy, ex, ey, '#c0392b');
        }
      }
      ctx.textAlign = 'left'; ctx.fillStyle = '#2c3e50'; ctx.font = f.F + 'px sans-serif';
      var lx = narrow ? 238 : 300, ly = narrow ? 40 : 60;
      var rows = !moved
        ? (narrow
          ? [['#27ae60', 'pull the positive'], ['#27ae60', 'pair together'], null,
             ['#c0392b', 'push every other'], ['#c0392b', 'pair apart'], null,
             ['#2471a3', 'blue dots are'], ['#2471a3', 'two views of'], ['#2471a3', 'the same image'], null,
             ['#7f8c8d', 'gray dots are'], ['#7f8c8d', 'the other views']]
          : [['#27ae60', 'pull the positive pair together'], null,
             ['#c0392b', 'push every other pair apart'], null,
             ['#2471a3', 'blue dots are two views,'], ['#2471a3', 'of the same image'],
             ['#7f8c8d', 'gray dots are the other views']])
        : (narrow
          ? [['#2c3e50', 'one gradient step'], null,
             ['#7f8c8d', 'hollow dots show'], ['#7f8c8d', 'where views were,'],
             ['#7f8c8d', 'solid dots show'], ['#7f8c8d', 'where they moved'], null,
             ['#7f8c8d', 'positives closer,'], ['#7f8c8d', 'negatives farther']]
          : [['#2c3e50', 'one gradient step'], null,
             ['#7f8c8d', 'hollow dots show'], ['#7f8c8d', 'where views were,'],
             ['#7f8c8d', 'solid dots show'], ['#7f8c8d', 'where they moved'], null,
             ['#7f8c8d', 'positives closer,'], ['#7f8c8d', 'negatives farther']]);
      var lh = Math.round(f.F * 1.3), yy = ly;
      rows.forEach(function(r){
        if (r){ ctx.fillStyle = r[0]; ctx.fillText(r[1], lx, yy); yy += lh; }
        else yy += Math.round(lh * 0.5);
      });
      ctx.textAlign = 'center';
    }

    function drawCoda(){
      var f = fs();
      ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
      drawScene('cat', 24, 112, 58, rng32(11));
      ctx.fillStyle = '#2c3e50'; ctx.font = f.F + 'px sans-serif';
      ctx.fillText('a view', 53, 188);
      ctx.fillStyle = '#dbeafe'; ctx.strokeStyle = '#2980b9'; ctx.lineWidth = 2;
      roundRect(124, 102, 92, 78); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#2c3e50'; ctx.font = 'bold ' + f.Fb + 'px sans-serif';
      vText(ctx, '{f}', 170, 140);
      ctx.font = f.F + 'px sans-serif'; ctx.fillStyle = '#7f8c8d';
      ctx.fillText('kept', 170, 160);
      arrow(82, 141, 120, 141, '#2980b9');
      ctx.fillStyle = '#eaf7ea'; ctx.strokeStyle = '#27ae60';
      /* The green box grows to fit its label: at phone widths the canvas
         font scales up in canvas units, and the fixed 150px box let the
         bold label spill past both edges. Desktop keeps the 150px box. */
      ctx.font = 'bold ' + f.Fb + 'px sans-serif';
      /* Phone widths: the label goes on two lines so the box keeps clear of f
         and the f-to-tasks arrow stays visible. */
      var dtOne = Math.ceil(ctx.measureText('later tasks').width) + 28;
      var dtTwo = dtOne > W - 262 - 10;
      var dtBoxW = dtTwo ? Math.max(120, Math.ceil(ctx.measureText('later').width) + 24) : Math.max(150, dtOne);
      var dtBoxX = Math.min(262, W - dtBoxW - 10);
      var dtCx = dtBoxX + dtBoxW / 2;
      roundRect(dtBoxX, dtTwo ? 92 : 102, dtBoxW, dtTwo ? 98 : 78); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#2c3e50';
      if (dtTwo){ ctx.fillText('later', dtCx, 122); ctx.fillText('tasks', dtCx, 122 + Math.round(f.Fb * 1.1)); }
      else ctx.fillText('later tasks', dtCx, 140);
      ctx.font = f.F + 'px sans-serif'; ctx.fillStyle = '#7f8c8d';
      vText(ctx, 'use {f} and {h}', dtCx, dtTwo ? 122 + Math.round(f.Fb * 1.1) + Math.round(f.F * 1.3) : 160);
      arrow(216, 141, dtBoxX - 4, 141, '#27ae60');
      ctx.fillStyle = '#f1f2f4'; ctx.strokeStyle = '#9ca3af'; ctx.lineWidth = 2;
      /* The g box grows to fit 'discarded' at phone widths (canvas font scales up). */
      ctx.font = f.F + 'px sans-serif';
      var gW = Math.max(92, Math.ceil(ctx.measureText('discarded').width) + 16);
      roundRect(170 - gW / 2, 212, gW, 64); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#616a6b'; ctx.font = 'bold ' + f.Fb + 'px sans-serif';
      vText(ctx, '{g}', 170, 236);
      ctx.fillStyle = '#c0392b'; ctx.font = f.F + 'px sans-serif';
      ctx.fillText('discarded', 170, 236 + Math.max(22, Math.round(f.F * 1.25)));
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = '#9ca3af'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(170, 180); ctx.lineTo(170, 208); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#7f8c8d';
      vText(ctx, '{g} was needed only for the loss', W / 2, H - Math.max(4, Math.round(f.F * 0.3)));
    }

    function drawBench(which){
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      if (which === 'batch') drawBatch();
      else if (which === 'towers') drawTowers();
      else if (which === 'matrix') drawMatrix();
      else if (which === 'pullpush') drawPullPush(false);
      else if (which === 'step') drawPullPush(true);
      else if (which === 'coda') drawCoda();
    }

    /* Chrome: Prev / Next / dots / Play / Reset. */
    var cur = 0, timer = null;
    var dotsWrap = document.createElement('span');
    var dots = [];
    stages.forEach(function(st, i){
      var d = document.createElement('button');
      d.type = 'button';
      d.className = 'sw-dot';
      d.textContent = st.n === 'coda' ? '6' : st.n;
      d.setAttribute('aria-label', 'Step ' + (i + 1) + '. ' + st.title.replace(/<[^>]+>/g, '').replace(/\\\(|\\\)/g, ''));
      d.addEventListener('click', function(){ stop(); go(i); });
      dots.push(d);
    });
    var stageLabel = document.getElementById('swStageLabel');
    var stageText = document.getElementById('swStageText');
    var playBtn = document.getElementById('swPlay');

        function syncEq(cardId, lines, terms){
          var card = document.getElementById(cardId);
          if(!card) return;
          lines = lines || []; terms = terms || [];
          var stepped = lines.length > 0;
          /* The card sits after the demo and stays fully readable while
             stepping; only the named terms light up. */
          card.classList.remove('eq-stepped');
          var ls = card.querySelectorAll('.eq-line');
          for(var i = 0; i < ls.length; i++)
            ls[i].classList.add('eq-active');
          var ws = card.querySelectorAll('.eq-why, .eq-why-part');
          for(var i = 0; i < ws.length; i++)
            ws[i].classList.add('eq-active');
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
          for(var j = 0; j < ts.length; j++){
            var kd = ts[j].querySelector('[data-k]');
            var kk = kd ? kd.getAttribute('data-k') : ts[j].getAttribute('data-k');
            /* Scope the highlight to the term's own line: a key that also
               appears on a hidden line (e.g. p on lines 1 and 2) must not
               light there when the step names only the other line. A term
               outside any .eq-line keeps the old key-only behaviour. */
            var ln = ts[j].closest('.eq-line');
            var li = ln ? parseInt(ln.getAttribute('data-eqline'), 10) : -1;
            ts[j].classList.toggle('eqt-active',
              terms.indexOf(kk) >= 0 && (li < 0 || !stepped || lines.indexOf(li) >= 0));
          }
        }
    var SW_EQ = [
      {lines:[0,1,2,3], terms:[]},
      {lines:[0,1,2,3], terms:[]},
      {lines:[0], terms:['s','sim']},
      {lines:[1], terms:['p','num','den']},
      {lines:[2,3], terms:['ell','L']},
      {lines:[0,1,2,3], terms:[]}
    ];

    var swPrevBtn = document.getElementById('swPrev');
    var swNextBtn = document.getElementById('swNext');
    function go(i){
      cur = Math.max(0, Math.min(stages.length - 1, i));
      swPrevBtn.disabled = (cur === 0);
      swPrevBtn.style.opacity = (cur === 0) ? '0.45' : '';
      swNextBtn.disabled = (cur === stages.length - 1);
      swNextBtn.style.opacity = (cur === stages.length - 1) ? '0.45' : '';
      if (swNextBtn.disabled && document.activeElement === swNextBtn) swPrevBtn.focus();
      if (swPrevBtn.disabled && document.activeElement === swPrevBtn) swNextBtn.focus();
      var st = stages[cur];
      drawBench(st.bench);
      stageLabel.innerHTML = 'Step ' + (cur + 1) + ' of ' + stages.length + '. ' + st.title;
      canvas.setAttribute('aria-label', 'SimCLR walkthrough diagram. Step ' + (cur + 1) + ' of ' + stages.length + '. ' + st.title.replace(/<[^>]+>/g, '').replace(/\\\(|\\\)/g, ''));
      stageText.innerHTML = st.text;
      if (window.siteMath) { siteMath.typeset(stageLabel); siteMath.typeset(stageText); }
      dots.forEach(function(d, j){ d.setAttribute('aria-current', j === cur ? 'true' : 'false'); });
      var m = SW_EQ[cur];
      syncEq('sslNtxentEqStatic', m.lines, m.terms);
    }
    function stop(){
      if (timer){ clearInterval(timer); timer = null; }
      playBtn.textContent = 'Play';
    }
    document.getElementById('swPrev').addEventListener('click', function(){ stop(); go(cur - 1); });
    document.getElementById('swNext').addEventListener('click', function(){ stop(); go(cur + 1); });
    playBtn.addEventListener('click', function(){
      if (timer){ stop(); return; }
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches){ go(stages.length - 1); return; }
      if (cur >= stages.length - 1) go(0);
      playBtn.textContent = 'Pause';
      timer = setInterval(function(){
        if (cur >= stages.length - 1){ stop(); return; }
        go(cur + 1);
      }, 2200);
    });
    document.getElementById('swReset').addEventListener('click', function(){ stop(); go(0); });
    /* Scroll-stability: the Play/Pause label swap must not move Reset. */
    (function(){
      var prev = playBtn.textContent, max = 0;
      ['Play', 'Pause'].forEach(function(t){
        playBtn.textContent = t;
        max = Math.max(max, playBtn.getBoundingClientRect().width);
      });
      playBtn.textContent = prev;
      playBtn.style.minWidth = Math.ceil(max) + 'px';
    })();
    /* No reserved blank height: the demo is one phone screen tall and
       its height follows the stage text it shows. */
    var swDemo = document.getElementById('simclrWalk');
    function reserveWalk(){ drawBench(stages[cur].bench); }
    var rzT = null, rzW = window.innerWidth;
    window.addEventListener('resize', function(){
      if (rzT) clearTimeout(rzT);
      rzT = setTimeout(function(){ if (window.innerWidth !== rzW){ rzW = window.innerWidth; reserveWalk(); } else drawBench(stages[cur].bench); }, 150);
    });
    go(0);
    reserveWalk();
    window.addEventListener('load', reserveWalk);
    if (swDemo) swDemo.wtStep = function (ordinal) { stop(); go(ordinal | 0); };
  })();
  