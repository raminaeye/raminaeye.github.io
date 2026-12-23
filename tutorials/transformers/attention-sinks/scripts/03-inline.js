
tcWalk('asStep', [
  {hl: ['grow'], lines: [], text: 'A model trained with full attention keeps every key and value. The cache grows with the stream, and past the training length quality can fall.'},
  {hl: ['evict'], lines: [], text: 'Cut the cache to a window. Once the stream passes the window, the first token\'s key and value are evicted, and quality can collapse right then.'},
  {hl: ['evict', 'denom'], lines: [0, 1, 2], terms: ['sym-sink', 'sym-z'], text: 'The first tokens held a large part of every softmax denominator. Without it each remaining weight is divided by a smaller number and jumps.'},
  {hl: ['pin'], lines: [3, 4, 5], terms: ['sym-S', 'sym-R'], text: 'Pin the first few tokens, four of them, as attention sinks; the window rolls behind them.'},
  {hl: ['pos', 'pin'], lines: [6], terms: ['sym-pos'], text: 'Number positions inside the cache, not in the original text, so positions stay within the trained length when sinks plus window fit inside it.'},
  {hl: ['roll', 'pin', 'pos'], lines: [3, 4, 5, 6], text: 'The stream runs on: the sinks stay, the window rolls, and the cache never grows.'}
]);
