
tcWalk('gqaStep', [
  {hl: ['kv8', 'cfull'], lines: [0, 1], terms: ['sym-q', 'sym-k'], text: 'Multi-head attention. Every query head has its own key and value head, and in dense full attention each decode step reads the stored heads it attends to.'},
  {hl: ['br', 'kv8'], lines: [2], terms: ['sym-gam'], text: 'Group the query heads: consecutive heads form a group that will share one stored head.'},
  {hl: ['kv2', 'br'], lines: [4, 5], terms: ['sym-k', 'sym-ko'], text: 'Average each group\'s key heads into one, and its value heads into one.'},
  {hl: ['up', 'kv2'], lines: [4, 5], text: 'Train a little more so the model adapts to the shared heads, about 5% of the original steps in the reported setting.'},
  {hl: ['csmall', 'kv2'], lines: [3], terms: ['sym-g', 'sym-h'], text: 'Decode: each step reads only the shared heads, so the cache shrinks, and the reading time shrinks when bandwidth sets the pace.'}
]);
