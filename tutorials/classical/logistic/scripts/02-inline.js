
    /* Shared post data and weights (deterministic): ten illustrative posts and an
       illustrative fit (build-sw2/tools/numbers_posts.py), read by both tools. */
    window.lrShared = (function () {
      function sigmoid(z) {
        if (z >= 0) { var e = Math.exp(-z); return 1 / (1 + e); }
        var e2 = Math.exp(z); return e2 / (1 + e2);
      }
      /* class colours come from the page's marker classes .post-w and .post-h */
      function cssColour(cls) {
        var sp = document.createElement('span'); sp.className = cls; sp.style.display = 'none';
        document.body.appendChild(sp); var col = getComputedStyle(sp).color; document.body.removeChild(sp);
        return col;
      }
      var NAMES = ['comp.windows.x', 'rec.sport.hockey'];
      var CLASSCOL = [cssColour('post-w'), cssColour('post-h')];
      var CLASSMARK = ['post-w', 'post-h'];
      /* x1 = window or widget count, x2 = game or team count; class 1 = hockey; post 1 is the worked post */
      var PX = [0, 0, 1, 1, 2, 0, 1, 1, 2, 2];
      var PY = [1, 2, 2, 3, 2, 0, 1, 0, 1, 0];
      var PC = [1, 1, 1, 1, 1, 0, 0, 0, 0, 0];
      var c, i;
      var x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      for (i = 0; i < PX.length; i++) {
        if (PX[i] < x0) x0 = PX[i]; if (PX[i] > x1) x1 = PX[i];
        if (PY[i] < y0) y0 = PY[i]; if (PY[i] > y1) y1 = PY[i];
      }
      var xpad = 0.5, ypad = 0.5;
      x0 -= xpad; x1 += xpad; y0 -= ypad; y1 += ypad;
      var M = PX.length;
      /* Illustrative fit for hockey (class 1); class 0 is its mirror. */
      var WB = [[2.514, -2.842, 0.613], [-2.514, 2.842, -0.613]];
      function logit(t) { return Math.log(t / (1 - t)); }
      /* boundary line segment for explicit weights, clipped to the plot */
      function fenceSeg(w1, w2, b, t) {
        /* the line w1*x + w2*y + bb = 0 clipped to the plot box: collect its
           crossings with all four edges (a line that leaves through the top
           or bottom on one side only is still drawn) */
        var bb = b - logit(t);
        var pts = [], e = 1e-9;
        function add(px, py) {
          if (px >= x0 - e && px <= x1 + e && py >= y0 - e && py <= y1 + e) {
            for (var q = 0; q < pts.length; q++)
              if (Math.abs(pts[q][0] - px) < 1e-7 && Math.abs(pts[q][1] - py) < 1e-7) return;
            pts.push([px, py]);
          }
        }
        if (Math.abs(w2) > 1e-9) { add(x0, -(w1 * x0 + bb) / w2); add(x1, -(w1 * x1 + bb) / w2); }
        if (Math.abs(w1) > 1e-9) { add(-(w2 * y0 + bb) / w1, y0); add(-(w2 * y1 + bb) / w1, y1); }
        return pts.length >= 2 ? [pts[0], pts[pts.length - 1]] : null;
      }
      function boundarySeg(cc, t) {
        return fenceSeg(WB[cc][0], WB[cc][1], WB[cc][2], t);
      }
      return {
        PX: PX, PY: PY, PC: PC, WB: WB, NAMES: NAMES, CLASSCOL: CLASSCOL, CLASSMARK: CLASSMARK,
        sigmoid: sigmoid, boundarySeg: boundarySeg, fenceSeg: fenceSeg,
        bounds: { x0: x0, x1: x1, y0: y0, y1: y1 }
      };
    })();
    