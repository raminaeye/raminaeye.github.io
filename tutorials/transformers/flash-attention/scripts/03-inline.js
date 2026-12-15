
tcWalk('faStep', [
  {hl: ['hq', 'qb'], lines: [], text: 'One block of query rows is loaded from HBM into SRAM, where it stays for the whole loop.'},
  {hl: ['hk', 'hv', 'kv1'], lines: [0], terms: ['sym-s'], text: 'The first tile of keys and values comes in, and its scores are computed inside SRAM.'},
  {hl: ['gm', 'gl', 'go', 'kv1'], lines: [3, 4, 5, 6, 7, 9, 10, 11], terms: ['sym-m', 'sym-l', 'sym-ot'], text: 'Each row updates its running maximum, sum and output from that tile alone; the tile\'s scores can now be thrown away.'},
  {hl: ['kv2', 'gm', 'gl', 'go', 'resc'], lines: [6, 7, 8, 9, 10, 11], terms: ['sym-resc'], text: 'The next tile has a bigger score, so the maximum grows and the earlier sum and output are scaled down by the same factor before the new terms are added.'},
  {hl: ['go', 'gl', 'ho', 'tab'], lines: [12], terms: ['sym-o'], text: 'After the last tile, the output is divided by the sum once and written to HBM. The score table was never stored there.'},
  {hl: ['lse', 'par'], lines: [7, 10], terms: ['sym-m', 'sym-l'], text: 'Only the logsumexp, \\(m+\\log\\ell\\), is saved: one number per row from which the backward pass rebuilds the softmax weights. The next query block runs the same loop on its own, in parallel.'}
]);
