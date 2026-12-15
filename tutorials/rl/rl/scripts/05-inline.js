
    /* FLOOR-SIM-START */
    function mulberry32(a) {
      return function () {
        a |= 0; a = (a + 0x6D2B79F5) | 0;
        var t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }
    /* The floor is 4 rows by 12 columns. Start bottom left, dock bottom right, ledge bottom row between them. */
    var FLOOR_MOVES = [[-1, 0], [0, 1], [1, 0], [0, -1]];
    function floorIsLedge(r, c) { return r === 3 && c >= 1 && c <= 10; }
    function floorGreedy(Q, r, c, rng) {
      var best = -Infinity, ties = [], a;
      for (a = 0; a < 4; a++) {
        var q = Q[r][c][a];
        if (q > best) { best = q; ties = [a]; }
        else if (q === best) { ties.push(a); }
      }
      return ties[Math.floor(rng() * ties.length)];
    }
    function floorPick(Q, r, c, eps, rng) {
      if (rng() < eps) { return Math.floor(rng() * 4); }
      return floorGreedy(Q, r, c, rng);
    }
    function floorStep(r, c, a) {
      var nr = r + FLOOR_MOVES[a][0], nc = c + FLOOR_MOVES[a][1];
      if (nr < 0 || nr > 3 || nc < 0 || nc > 11) { nr = r; nc = c; }
      if (floorIsLedge(nr, nc)) { return { r: 3, c: 0, reward: -100, fall: true, fallCell: [nr, nc], done: false }; }
      if (nr === 3 && nc === 11) { return { r: nr, c: nc, reward: -1, fall: false, done: true }; }
      return { r: nr, c: nc, reward: -1, fall: false, done: false };
    }
    function floorTrain(rng, epsOf, episodes) {
      var Q = [], r, c;
      for (r = 0; r < 4; r++) { Q.push([]); for (c = 0; c < 12; c++) { Q[r].push([0, 0, 0, 0]); } }
      var epsList = [], falls = 0, ep;
      for (ep = 0; ep < episodes; ep++) {
        var eps = epsOf(ep);
        var r0 = 3, c0 = 0, legs = [[[3, 0]]], fallCells = [], epFalls = 0, steps = 0, done = false;
        while (!done && steps < 2000) {
          var a = floorPick(Q, r0, c0, eps, rng);
          var s = floorStep(r0, c0, a);
          var bestNext = 0;
          if (!s.done) { bestNext = Math.max(Q[s.r][s.c][0], Q[s.r][s.c][1], Q[s.r][s.c][2], Q[s.r][s.c][3]); }
          Q[r0][c0][a] += 0.5 * (s.reward + bestNext - Q[r0][c0][a]);
          if (s.fall) { epFalls++; fallCells.push(s.fallCell); legs[legs.length - 1].push(s.fallCell); legs.push([[3, 0]]); }
          else { legs[legs.length - 1].push([s.r, s.c]); }
          r0 = s.r; c0 = s.c; steps++; done = s.done;
        }
        falls += epFalls;
        epsList.push({ legs: legs, fallCells: fallCells, falls: epFalls, steps: steps, done: done });
      }
      return { episodes: epsList, falls: falls };
    }
    function floorSettled(run) {
      var eps = run.episodes;
      if (eps.length < 3) { return false; }
      for (var i = eps.length - 3; i < eps.length; i++) {
        if (eps[i].steps !== 13 || eps[i].falls !== 0 || !eps[i].done) { return false; }
      }
      return true;
    }
    function floorRun(seed, epsFixed, episodes) {
      var fixed = floorTrain(mulberry32(seed), function () { return epsFixed; }, episodes);
      var shrink = floorTrain(mulberry32(seed), function (ep) { return Math.max(0.01, Math.pow(0.97, ep)); }, episodes);
      return { fixed: fixed, shrink: shrink, fixedSettled: floorSettled(fixed), shrinkSettled: floorSettled(shrink) };
    }
    /* FLOOR-SIM-END */
    