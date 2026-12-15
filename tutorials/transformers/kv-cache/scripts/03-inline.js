
tcWalk('kvStep', [
  {hl: ['prompt'], lines: [], text: 'Prefill: the whole prompt runs through in one causal pass and fills the cache with its keys and values.'},
  {hl: ['new', 'qkv'], lines: [], text: 'A new token arrives. Only its own query, key and value are computed.'},
  {hl: ['append', 'qkv'], lines: [], text: 'Its key and value are appended to the cache; nothing already stored is touched. Its query is not stored: no later step needs it.'},
  {hl: ['layers', 'append'], lines: [], text: 'This happens in every layer: the new token\'s input to each layer gives that layer\'s own key and value, appended to that layer\'s own cache.'},
  {hl: ['score', 'append', 'prompt'], lines: [0], terms: ['sym-d', 'sym-t'], text: 'The one query is scored against every stored key: one row of scores, not a table.'},
  {hl: ['out'], lines: [0], text: 'The scores become weights that average the stored values; the output picks the next token, as in the <a href="decoding.html">generate loop</a>.'},
  {hl: ['ghost'], lines: [1], terms: ['sym-t'], text: 'Without the cache, every earlier row would be recomputed at this step, the whole table again.'}
]);
