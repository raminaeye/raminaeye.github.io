
(function () {
  var out = document.getElementById('ptOutcome');
  var step = 0;
  var dots = document.querySelectorAll('#probeTrain .pt-dot');
  var prev = document.getElementById('ptPrev'), next = document.getElementById('ptNext');
  /* Persistent scene: model stack + tap + probe classifier + accuracy readout,
     always drawn; each step highlights one region. The accuracy readout stays
     an empty gray placeholder until the final step. */
    function syncEq(cardId, lines, terms){
        var card = document.getElementById(cardId);
        if(!card) return;
        lines = lines || []; terms = terms || [];
        var stepped = lines.length > 0;
        card.classList.toggle('eq-stepped', stepped);
        var ls = card.querySelectorAll('.eq-line');
        for(var i = 0; i < ls.length; i++)
          ls[i].classList.toggle('eq-active', !stepped || lines.indexOf(i) >= 0);
        var ws = card.querySelectorAll('.eq-why, .eq-why-part');
        for(var i = 0; i < ws.length; i++){
          var ln = parseInt(ws[i].getAttribute('data-eqline'), 10);
          ws[i].classList.toggle('eq-active', stepped && lines.indexOf(ln) >= 0);
        }
        var items = card.querySelectorAll('.eq-item');
        for(var i = 0; i < items.length; i++){
          var show = !stepped;
          if(stepped){
            var dt = items[i].getAttribute('data-terms');
            var dl = items[i].getAttribute('data-lines');
            if(dt){
              var itemTerms = dt.split(',');
              show = terms.some(function(t){ return itemTerms.indexOf(t) >= 0; });
            } else if(dl){
              var itemLines = dl.split(',').map(function(x){ return parseInt(x, 10); });
              show = lines.some(function(l){ return itemLines.indexOf(l) >= 0; });
            } else { show = true; }
          }
          items[i].classList.toggle('eq-active', show);
        }
        var ts = card.querySelectorAll('.eqt');
          for(var j = 0; j < ts.length; j++)
        {
          /* KaTeX puts htmlData on an inner span, so read the key there */
          var kEl = ts[j].hasAttribute('data-k') ? ts[j] : ts[j].querySelector('[data-k]');
          ts[j].classList.toggle('eqt-active',
            !!kEl && terms.indexOf(kEl.getAttribute('data-k')) >= 0);
        }
      }
  var PT_EQ = [
    {lines:[-1], terms:[]},
    {lines:[0], terms:['s','w','a','b']},
    {lines:[-1], terms:[]},
    {lines:[-1], terms:[]}
  ];
  var PT_REGIONS = ['ptTap', 'ptProbe', 'ptChips', 'ptReadout'];
  var PT_TERMS = { a:['ptA'], w:['ptW'], b:['ptB'], s:['ptS1','ptS2'] };
  /* Fresh-prompt chips: before the test step a chip is neutral, gray fill,
     gray type word, no verdict. The colors and the correct/wrong words are
     the test's results, so they arrive with step 3 and stay for step 4. */
  var chipRects = document.querySelectorAll('#ptChips rect');
  var chipTypes = document.querySelectorAll('#ptChips text.pt-type');
  var chipVerdicts = document.querySelectorAll('#ptChips text.pt-verd');
  (function () {
    var i;
    for (i = 0; i < chipRects.length; i++) {
      chipRects[i].dataset.origFill = chipRects[i].style.fill;
      chipRects[i].dataset.origStroke = chipRects[i].style.stroke;
    }
    for (i = 0; i < chipTypes.length; i++) chipTypes[i].dataset.origFill = chipTypes[i].style.fill;
    for (i = 0; i < chipVerdicts.length; i++) chipVerdicts[i].dataset.origText = chipVerdicts[i].textContent;
  })();
  function renderChips(tested) {
    var i;
    for (i = 0; i < chipRects.length; i++) {
      chipRects[i].style.fill = tested ? chipRects[i].dataset.origFill : 'var(--fig-panel)';
      chipRects[i].style.stroke = tested ? chipRects[i].dataset.origStroke : 'var(--fig-border)';
    }
    for (i = 0; i < chipTypes.length; i++)
      chipTypes[i].style.fill = tested ? chipTypes[i].dataset.origFill : 'var(--fig-muted)';
    for (i = 0; i < chipVerdicts.length; i++)
      chipVerdicts[i].textContent = tested ? chipVerdicts[i].dataset.origText : '';
  }
  var texts = [
    'Step 1 of 4: the tap copies each position\'s numbers out of the tapped block. Every prompt becomes lists of numbers the probe can read.',
    'Step 2 of 4: the probe learns one direction (weights plus a bias) that scores attack-like numbers high and benign numbers low.',
    'Step 3 of 4: test on fresh prompts it never studied for. Each prompt gets a score against the learned direction.',
    'Step 4 of 4: the probe is deliberately too simple to learn anything on its own. That accuracy is not the probe being smart; it is a measurement of what the tapped block already knew.'
  ];
  function render() {
    out.textContent = texts[step];
    for (var i = 0; i < dots.length; i++) { dots[i].classList.toggle('active', i === step); dots[i].setAttribute('aria-pressed', i === step ? 'true' : 'false'); }
    prev.disabled = (step === 0);
    next.disabled = (step === 3);
    for (var r = 0; r < PT_REGIONS.length; r++)
      document.getElementById(PT_REGIONS[r]).classList.toggle('eq-dim', r !== step);
    renderChips(step >= 2);
    var m = PT_EQ[step];
    syncEq('probeTrainEq', m.lines, m.terms);
    document.getElementById('probeTrainEq').style.display = (step === 1) ? '' : 'none';
    for (var k in PT_TERMS) {
      var on = m.terms.indexOf(k) >= 0;
      for (var e = 0; e < PT_TERMS[k].length; e++)
        document.getElementById(PT_TERMS[k][e]).classList.toggle('eq-hl', on);
    }
    var box = document.getElementById('ptReadBox'), rt = document.getElementById('ptReadText');
    if (step === 3) {
      box.style.fill = 'var(--fig-teal-fill)';
      box.style.stroke = 'var(--fig-teal)';
      box.style.strokeDasharray = 'none';
      rt.textContent = 'what the tapped block already knew';
    } else {
      box.style.fill = 'var(--fig-panel)';
      box.style.stroke = 'var(--fig-border)';
      box.style.strokeDasharray = '7 5';
      rt.textContent = '';
    }
  }
  for (var j = 0; j < dots.length; j++) {
    (function (k) { dots[k].addEventListener('click', function () { step = k; render(); }); })(j);
  }
  prev.addEventListener('click', function () { if (step > 0) { step--; render(); } });
  next.addEventListener('click', function () { if (step < 3) { step++; render(); } });
  var demo=document.getElementById('probeTrain'); if(demo) demo.wtStep=function(o){step=Math.max(0,Math.min(3,o|0));render();};
  render();
})();
