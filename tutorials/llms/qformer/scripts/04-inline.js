
  /* qfStages: stage 1 or stage 2 of BLIP-2 training; which blocks train, where gradients go, and the parameter bars. */
  (function () {
    var root = document.getElementById('qfStages');
    if (!root) return;
    var FULL = 12.2e9, W = 380;   /* both stages share one scale: the frozen models dwarf the Q-Former, so the bars show the split, not the counts */
    var ST = {
      1: { tr: 188e6, fr: 1.0e9, trLab: 'trainable, the Q-Former, 188M', frLab: 'frozen, the ViT-g, 1.0B',
           say: 'Stage 1 trains only the Q-Former, on image-caption pairs with three losses. The image encoder stays frozen.' },
      2: { tr: 188e6, fr: 12.0e9, trLab: 'trainable Q-Former + FC, 188M', frLab: 'frozen, ViT-g + FlanT5-XXL, 12.0B',
           say: 'Stage 2 sends gradients back through the frozen LLM into the FC layer and the Q-Former. Neither frozen model changes.' }
    };
    var tr = document.getElementById('qsTr'), fr = document.getElementById('qsFr');
    var trL = document.getElementById('qsTrLab'), frL = document.getElementById('qsFrLab');
    var out = document.getElementById('qsReadout'), btns = root.querySelectorAll('button[data-stage]');
    function show(s) {
      var m = ST[s];
      root.setAttribute('data-stage', String(s));
      tr.setAttribute('width', Math.max(3, W * m.tr / FULL).toFixed(1));
      fr.setAttribute('width', Math.max(3, W * m.fr / FULL).toFixed(1));
      trL.textContent = m.trLab; frL.textContent = m.frLab; out.textContent = m.say;
      Array.prototype.forEach.call(btns, function (b) {
        var on = +b.getAttribute('data-stage') === s;
        b.classList.toggle('active', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }
    Array.prototype.forEach.call(btns, function (b) {
      b.addEventListener('click', function () { show(+b.getAttribute('data-stage')); });
    });
    function reserve() {
      var max = 0; out.style.minHeight = '';
      Object.keys(ST).forEach(function (k) { out.textContent = ST[k].say; max = Math.max(max, out.getBoundingClientRect().height); });
      out.style.minHeight = Math.ceil(max) + 'px';
    }
    reserve(); window.addEventListener('resize', function () { var t = out.textContent; reserve(); out.textContent = t; });
    root.wtStep = function (ordinal) { show(Math.max(1,Math.min(2,(ordinal|0)+1))); };
    show(1);
  })();
  