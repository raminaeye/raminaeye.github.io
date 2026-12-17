
  function makeWalk(cfg) {
    var root = document.getElementById(cfg.id);
    if (!root) return;
    var cur = 0, timer = 0;
    var prev = document.getElementById(cfg.id + 'Prev'), next = document.getElementById(cfg.id + 'Next');
    var reset = document.getElementById(cfg.id + 'Reset'), play = document.getElementById(cfg.id + 'Play');
    var lbl = document.getElementById(cfg.id + 'Lbl'), read = document.getElementById(cfg.id + 'Read');
    var card = document.getElementById(cfg.card);
    var slider = cfg.slider ? document.getElementById(cfg.slider) : null;
    var sliderV = cfg.sliderV ? document.getElementById(cfg.sliderV) : null;
    var modeBtns = root.querySelectorAll('[data-step]');
    function stop() {
      if (timer) { clearInterval(timer); timer = 0; }
      if (play) { play.textContent = 'Play'; play.setAttribute('aria-pressed', 'false'); }
    }
    function show(i) {
      cur = Math.max(0, Math.min(cfg.steps.length - 1, i));
      lbl.textContent = 'Step ' + (cur + 1) + ' of ' + cfg.steps.length;
      read.textContent = cfg.steps[cur].read;
      cfg.groups.forEach(function (g, gi) {
        var el = document.getElementById(g);
        if (el) el.classList.toggle('wt-dim', gi !== cur);
      });
      if (card) {
        var nodes = card.querySelectorAll('[data-eqline]');
        Array.prototype.forEach.call(nodes, function (n) {
          n.classList.toggle('eq-active', +n.getAttribute('data-eqline') === cur);
        });
      }
      if (slider) slider.value = String(cur + 1);
      if (sliderV) sliderV.textContent = cfg.steps[cur].label;
      Array.prototype.forEach.call(modeBtns, function (b) {
        var on = +b.getAttribute('data-step') - 1 === cur;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      if (prev) prev.disabled = cur === 0;
      if (next) next.disabled = cur === cfg.steps.length - 1;
    }
    if (prev) prev.addEventListener('click', function () { stop(); show(cur - 1); });
    if (next) next.addEventListener('click', function () { stop(); show(cur + 1); });
    if (reset) reset.addEventListener('click', function () { stop(); show(0); });
    if (play) play.addEventListener('click', function () {
      if (timer) { stop(); return; }
      if (cur === cfg.steps.length - 1) show(0);
      play.textContent = 'Stop'; play.setAttribute('aria-pressed', 'true');
      timer = setInterval(function () {
        if (cur >= cfg.steps.length - 1) { stop(); return; }
        show(cur + 1);
      }, 2200);
    });
    if (slider) slider.addEventListener('input', function () { stop(); show(+slider.value - 1); });
    Array.prototype.forEach.call(modeBtns, function (b) {
      b.addEventListener('click', function () { stop(); show(+b.getAttribute('data-step') - 1); });
    });
    if (root) root.wtStep = function (ordinal) { stop(); show(ordinal); };
    show(0);
  }
  makeWalk({
    id: 'qfWalk', card: 'qfWalkCard',
    groups: ['qfWtIn', 'qfWtCross', 'qfWtFfn', 'qfWtOut'],
    steps: [
      { read: 'Queries and text enter together.' },
      { read: 'Only the query rows read the image.' },
      { read: 'Each side passes through its own FFN.' },
      { read: 'Out: Z, 32 by 768.' }
    ]
  });
  