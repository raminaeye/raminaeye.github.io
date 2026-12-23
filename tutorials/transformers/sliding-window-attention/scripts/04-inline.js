
tcWalk('swStep', [
  {hl: ['full'], lines: [], text: 'Full causal attention: the newest token reads itself and everything before it, and the cache keeps growing.'},
  {hl: ['band'], lines: [0, 1, 2, 3], terms: ['sym-w'], text: 'Apply the window: only itself and the last few tokens before it are read; everything older gets zero weight.'},
  {hl: ['layers', 'band'], lines: [4], terms: ['sym-kl', 'sym-w'], text: 'Stack layers: each layer steps back by the window minus one token, so the top token\'s reach spans several windows.'},
  {hl: ['ring'], lines: [5], terms: ['sym-w'], text: 'A model trained with a window keeps a rolling buffer: each new token overwrites the slot of the token one window older, which is the reuse the trained mask allows.'}
]);
