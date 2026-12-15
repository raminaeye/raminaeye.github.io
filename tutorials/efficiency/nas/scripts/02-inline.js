
   /* NAS search-race core. Pure functions, no DOM: the toy space and the three
      strategies below run identically in node for testing. */
   function nasMakeRng(seed) {
     var a = seed >>> 0;
     return function() {
       a |= 0;
       a = (a + 0x6D2B79F5) | 0;
       var t = Math.imul(a ^ (a >>> 15), 1 | a);
       t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
       return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
     };
   }

   /* Fixed 1-D toy space: 200 architectures, mostly mediocre, three good peaks.
      The seed is fixed so every page load sees the same space. */
   function nasBuildSpace(n, seed) {
     var rng = nasMakeRng(seed);
     var peaks = [[45, 0.92, 12], [130, 0.96, 8], [185, 0.88, 10]];
     var acc = new Array(n);
     for (var i = 0; i < n; i++) {
       var v = 0.55;
       for (var p = 0; p < peaks.length; p++) {
         var d = (i - peaks[p][0]) / peaks[p][2];
         v += (peaks[p][1] - 0.55) * Math.exp(-0.5 * d * d);
       }
       v += (rng() * 2 - 1) * 0.03;
       if (v < 0.40) v = 0.40;
       if (v > 0.99) v = 0.99;
       acc[i] = v;
     }
     return acc;
   }

   /* One strategy, one budget. Each evaluated architecture counts as one tried.
      Returns the evaluated indices and the running best-so-far accuracy. */
   function nasRunSearch(acc, strategy, budget, seed) {
     var n = acc.length;
     var rng = nasMakeRng(seed);
     var picks = [];
     var clamp = function(i) { return i < 0 ? 0 : (i >= n ? n - 1 : i); };
     var t, i;
     if (strategy === 'random') {
       for (t = 0; t < budget; t++) picks.push(Math.floor(rng() * n));
     } else if (strategy === 'evolution') {
       /* Tournament-style evolution with a population of 8: kill the worst,
          mutate the best by up to 15 positions, evaluate the child. */
       var pop = [];
       for (t = 0; t < Math.min(8, budget); t++) {
         var a0 = clamp(Math.floor(rng() * n));
         picks.push(a0); pop.push(a0);
       }
       for (t = pop.length; t < budget; t++) {
         pop.sort(function(x, y) { return acc[x] - acc[y]; });
         pop.shift();
         var cand = clamp(pop[pop.length - 1] + Math.floor((rng() * 2 - 1) * 15));
         picks.push(cand); pop.push(cand);
       }
     } else if (strategy === 'hill') {
       var cur = clamp(Math.floor(rng() * n));
       var steps = [-2, -1, 1, 2];
       for (t = 0; t < budget; t++) {
         var s = steps[Math.floor(rng() * steps.length)];
         var cand2 = clamp(cur + s);
         picks.push(cand2);
         if (acc[cand2] > acc[cur]) cur = cand2;
       }
     }
     var bestSoFar = [];
     var b = -Infinity;
     for (i = 0; i < picks.length; i++) {
       if (acc[picks[i]] > b) b = acc[picks[i]];
       bestSoFar.push(b);
     }
     return { picks: picks, best: bestSoFar };
   }
   