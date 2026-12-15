
    /* BANANA-SIM-START */
    function mulberry32b(a) {
      return function () {
        a |= 0; a = (a + 0x6D2B79F5) | 0;
        var t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }
    /* The practice arena is 5 by 5. Start top left, yellow in the middle, blues in two far corners. */
    var BANANA_START = [0, 0], BANANA_YELLOW = [2, 2], BANANA_BLUES = [[0, 4], [4, 0]];
    var BANANA_MOVES = [[-1, 0], [0, 1], [1, 0], [0, -1]];
    var BANANA_CLOCK = 40, BANANA_GAMMA = 0.9, BANANA_ALPHA = 0.1, BANANA_EPS = 0.1, BANANA_EPISODES = 4000;
    function bananaDist(r, c) { return Math.abs(r - BANANA_YELLOW[0]) + Math.abs(c - BANANA_YELLOW[1]); }
    function bananaStateIdx(r, c, y, b1, b2) { return (((((r * 5 + c) * 2 + (y ? 1 : 0)) * 2 + (b1 ? 1 : 0)) * 2 + (b2 ? 1 : 0))); }
    function bananaGreedy(Q, s, rng) {
      var best = -Infinity, ties = [], a;
      for (a = 0; a < 4; a++) {
        var q = Q[s][a];
        if (q > best) { best = q; ties = [a]; }
        else if (q === best) { ties.push(a); }
      }
      return ties[Math.floor(rng() * ties.length)];
    }
    function bananaPick(Q, s, eps, rng) {
      if (rng() < eps) { return Math.floor(rng() * 4); }
      return bananaGreedy(Q, s, rng);
    }
    function bananaTrain(seed, c) {
      var rng = mulberry32b(seed);
      var Q = [];
      for (var s = 0; s < 200; s++) { Q.push([0, 0, 0, 0]); }
      var samples = [], ep;
      for (ep = 0; ep < BANANA_EPISODES; ep++) {
        var r = BANANA_START[0], cc = BANANA_START[1], y = true, b1 = true, b2 = true;
        var path = [[r, cc]], step;
        for (step = 0; step < BANANA_CLOCK; step++) {
          var si = bananaStateIdx(r, cc, y, b1, b2);
          var a = bananaPick(Q, si, BANANA_EPS, rng);
          var nr = r + BANANA_MOVES[a][0], nc = cc + BANANA_MOVES[a][1];
          if (nr < 0 || nr > 4 || nc < 0 || nc > 4) { nr = r; nc = cc; }
          var reward = 0, bonus = 0;
          if (y) {
            var d0 = bananaDist(r, cc), d1 = bananaDist(nr, nc);
            if (d1 < d0) { bonus = 1; }
          }
          if (y && nr === BANANA_YELLOW[0] && nc === BANANA_YELLOW[1]) { reward = 1; y = false; }
          else if (b1 && nr === BANANA_BLUES[0][0] && nc === BANANA_BLUES[0][1]) { reward = -1; b1 = false; }
          else if (b2 && nr === BANANA_BLUES[1][0] && nc === BANANA_BLUES[1][1]) { reward = -1; b2 = false; }
          var total = reward + c * bonus;
          var si2 = bananaStateIdx(nr, nc, y, b1, b2);
          var bestNext = Math.max(Q[si2][0], Q[si2][1], Q[si2][2], Q[si2][3]);
          Q[si][a] += BANANA_ALPHA * (total + BANANA_GAMMA * bestNext - Q[si][a]);
          r = nr; cc = nc; path.push([r, cc]);
        }
        if (ep % 40 === 0 || ep === BANANA_EPISODES - 1) { samples.push({ path: path, yLeft: y, b1Left: b1, b2Left: b2 }); }
      }
      /* One greedy episode after training; the outcome is read from it. */
      var gr = BANANA_START[0], gc = BANANA_START[1], gy = true, gb1 = true, gb2 = true;
      var gpath = [[gr, gc]], ate = false, gstep;
      for (gstep = 0; gstep < BANANA_CLOCK; gstep++) {
        var gsi = bananaStateIdx(gr, gc, gy, gb1, gb2);
        var ga = bananaGreedy(Q, gsi, rng);
        var gnr = gr + BANANA_MOVES[ga][0], gnc = gc + BANANA_MOVES[ga][1];
        if (gnr < 0 || gnr > 4 || gnc < 0 || gnc > 4) { gnr = gr; gnc = gc; }
        if (gy && gnr === BANANA_YELLOW[0] && gnc === BANANA_YELLOW[1]) { ate = true; gy = false; }
        else if (gb1 && gnr === BANANA_BLUES[0][0] && gnc === BANANA_BLUES[0][1]) { gb1 = false; }
        else if (gb2 && gnr === BANANA_BLUES[1][0] && gnc === BANANA_BLUES[1][1]) { gb2 = false; }
        gr = gnr; gc = gnc; gpath.push([gr, gc]);
      }
      var last20 = gpath.slice(-20), near = 0, moves = 0, i;
      for (i = 0; i < last20.length; i++) {
        if (bananaDist(last20[i][0], last20[i][1]) <= 2) { near++; }
        if (i > 0 && (last20[i][0] !== last20[i - 1][0] || last20[i][1] !== last20[i - 1][1])) { moves++; }
      }
      return { samples: samples, finalPath: gpath, ate: ate, yLeft: gy, b1Left: gb1, b2Left: gb2, lastNear: near, lastMoves: moves };
    }
    /* BANANA-SIM-END */
    