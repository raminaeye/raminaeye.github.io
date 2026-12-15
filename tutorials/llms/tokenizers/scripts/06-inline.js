
(function () {
  'use strict';
  var root = document.getElementById('tokFigSennrich');
  if (!root || !window.DC) return;
  var wide = DC.plotter({ x: { type: 'log', min: 1000, max: 10000000, px0: 80, px1: 560 }, y: { type: 'linear', min: 0, max: 600, px0: 210, px1: 30 } });
  var narrow = DC.plotter({ x: { type: 'log', min: 1000, max: 10000000, px0: 60, px1: 300 }, y: { type: 'linear', min: 0, max: 600, px0: 170, px1: 30 } });
  var series = {
    characters: [[1000, 585], [10000, 585], [100000, 585], [1000000, 585], [10000000, 585]],
    subwords: [[1000, 300], [10000, 200], [63000, 112], [100000, 108], [1000000, 104], [10000000, 102]],
    words: [[1000, 100], [10000, 100], [100000, 100], [1000000, 100], [10000000, 100]]
  };
  function valueAt(pts, v) {
    var lv = Math.log(v) / Math.log(10);
    for (var i = 0; i < pts.length - 1; i++) {
      var v1 = pts[i][0], y1 = pts[i][1], v2 = pts[i + 1][0], y2 = pts[i + 1][1];
      if (v >= v1 && v <= v2) {
        var f = (lv - Math.log(v1) / Math.log(10)) / (Math.log(v2) / Math.log(10) - Math.log(v1) / Math.log(10));
        return y1 + f * (y2 - y1);
      }
    }
    return pts[pts.length - 1][1];
  }
  function fmt(v) { return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function update(v) {
    [['wide', wide], ['narrow', narrow]].forEach(function (pair) {
      var slug = pair[0], pl = pair[1];
      var gx = pl.mapX(v);
      var guide = document.getElementById('fig3-' + slug + '-guide');
      if (guide) { guide.setAttribute('x1', gx); guide.setAttribute('x2', gx); }
      Object.keys(series).forEach(function (name) {
        var m = document.getElementById('fig3-' + slug + '-m-' + name);
        if (m) { m.setAttribute('cx', gx); m.setAttribute('cy', pl.mapY(valueAt(series[name], v))); }
      });
    });
  }
  var slider = document.getElementById('fig3-vocab');
  function onInput() {
    var logV = Math.round(parseFloat(slider.value));
    slider.value = String(logV);
    var v = Math.pow(10, logV);
    slider.setAttribute('aria-valuetext', fmt(v));
    var val = document.getElementById('fig3-vocab-val');
    if (val) val.textContent = fmt(v);
    var note = document.getElementById('fig3-vocab-note');
    var sec4 = ' The 1,000,000 and 10,000,000 settings run past the largest vocabulary in <span class="nw"><a class="xref" href="#models">Section 4, Current models and their encodings</a>,</span> 201,088.';
    var notes = {
      3: 'Smallest here, 1,000. The ringed green mark sits on the BPE subword curve at about 300, three times word length. Drag right and the mark slides down.' + sec4,
      4: 'The ringed green mark sits on the BPE subword curve at about 200, twice word length. A larger vocabulary still shortens the subword text from here.' + sec4,
      5: 'The ringed green mark sits on the BPE subword curve near 108, close to word length 100. Past here the curve is nearly flat, and past 60,000 the orange dotted part is a guess, not a measurement.' + sec4,
      6: 'The ringed green mark sits near 104 on the flat, guessed orange dotted part of the BPE subword curve. A larger vocabulary no longer shortens the subword text in any way that matters.' + sec4,
      7: 'Largest here, 10,000,000. The ringed green mark sits near 102, flat against word length 100 on the guessed orange dotted part of the BPE subword curve. Drag left to where the curve falls.' + sec4
    };
    if (note) note.innerHTML = notes[logV] || notes[4];
    update(v);
  }
  slider.addEventListener('input', onInput);
  slider.addEventListener('change', onInput);
  DC.bindSliderKeyboard(slider, [3, 4, 5, 6, 7]);
  DC.reveal(root);
  DC.bindKeys(root);
  update(10000);
})();
