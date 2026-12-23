
tcWalk('kvStep', [
  {hl: ['prompt'], lines: [], text: 'Prefill: the whole prompt runs through in one causal pass and fills the cache with its keys and values.'},
  {hl: ['new', 'qkv'], lines: [], text: 'A new token arrives. Only its own query, key and value are computed.'},
  {hl: ['append', 'qkv'], lines: [], text: 'In the first layer, its key and value are appended to that layer\'s cache; nothing already stored is touched. Its query is not stored: no later step needs it.'},
  {hl: ['layers', 'append'], lines: [], text: 'Repeat that append and score layer by layer. Each layer output becomes the next layer input, so each layer forms its own key and value before appending them to its own cache.'},
  {hl: ['score', 'append', 'prompt'], lines: [0], terms: ['sym-d', 'sym-t'], text: 'In each layer, the one query is scored against every stored key in that layer: one row of scores, not a table.'},
  {hl: ['out'], lines: [0], text: 'The scores become weights that average the stored values; the output continues through the rest of the stack and a vocabulary head scores the next token, as in the <a href="decoding.html">generate loop</a>.'},
  {hl: ['ghost'], lines: [1], terms: ['sym-t'], text: 'Without the cache, every earlier row would be recomputed at this step, the whole table again.'}
]);
