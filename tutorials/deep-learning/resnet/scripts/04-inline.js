
siteWalk('resWalk', { n: 5, eq: [[], [], [], [0], []], read: [
  'The block input <var>\\(x\\)</var> goes two ways: into the layers and onto the shortcut.',
  'The first 3&#215;3 conv, then BatchNorm and ReLU.',
  'The second 3&#215;3 conv and BatchNorm; together the two layers compute the change <var>\\(\\mathcal{F}(x)\\)</var>.',
  'The shortcut adds <var>\\(x\\)</var> back: the output is the change plus the input.',
  'ReLU after the addition gives the block output <var>\\(y\\)</var>.'] });
