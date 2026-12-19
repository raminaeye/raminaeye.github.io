
  /* maskSwitch: one button per objective; the grid cells and the block arrows read the same mask. */
  (function () {
    var root = document.getElementById('maskSwitch');
    if (!root) return;
    var NQ = 4, NT = 4, N = NQ + NT, C = 27, X0 = 88, Y0 = 104;
    var NS = 'http://www.w3.org/2000/svg';
    var g = document.getElementById('msCells');
    var labels = ['q1', 'q2', 'q3', 'q4', 't1', 't2', 't3', 't4'];
    var cells = [];
    function el(tag, attrs, text) {
      var e = document.createElementNS(NS, tag);
      for (var k in attrs) e.setAttribute(k, attrs[k]);
      if (text) e.textContent = text;
      return e;
    }
    for (var j = 0; j < N; j++) {
      g.appendChild(el('text', { x: X0 + j * C + C / 2, y: 94, 'text-anchor': 'middle', 'class': 'ms-tok' }, labels[j]));
      g.appendChild(el('text', { x: X0 - 8, y: Y0 + j * C + C / 2 + 7, 'text-anchor': 'end', 'class': 'ms-tok' }, labels[j]));
    }
    for (var i = 0; i < N; i++) {
      cells.push([]);
      for (var k2 = 0; k2 < N; k2++) {
        var r = el('rect', { x: X0 + k2 * C, y: Y0 + i * C, width: C, height: C, 'class': 'ms-cell block' });
        g.appendChild(r);
        cells[i].push(r);
      }
    }
    g.appendChild(el('line', { x1: X0 + NQ * C, y1: Y0 - 4, x2: X0 + NQ * C, y2: Y0 + N * C + 4, 'class': 'ms-sep' }));
    g.appendChild(el('line', { x1: X0 - 4, y1: Y0 + NQ * C, x2: X0 + N * C + 4, y2: Y0 + NQ * C, 'class': 'ms-sep' }));

    /* allowed(i, j): may row i (the one looking) see column j? */
    var MODES = {
      contrast: {
        allowed: function (i, j) { return (i < NQ) === (j < NQ); },
        qt: false, tq: false, tt: ['text sees', 'text'],
        say: 'Queries and text stay apart, so each side builds its own summary to compare.'
      },
      gen: {
        allowed: function (i, j) { return i < NQ ? j < NQ : (j < NQ || j <= i); },
        qt: true, tq: false, tt: ['text sees', 'earlier text'],
        say: 'Text sees queries and earlier text, so the queries must carry everything the caption needs from the image.'
      },
      match: {
        allowed: function () { return true; },
        qt: true, tq: true, tt: ['text sees', 'text'],
        say: 'Everything sees everything, so each query can check the caption against the image.'
      }
    };
    var qt = document.getElementById('msQT'), tq = document.getElementById('msTQ');
    var ttLab = document.getElementById('msTTlab'), out = document.getElementById('msReadout');
    var btns = root.querySelectorAll('.demo-buttons button');
    function show(mode) {
      var m = MODES[mode];
      for (var i = 0; i < N; i++) for (var j = 0; j < N; j++) {
        var a = m.allowed(i, j);
        cells[i][j].setAttribute('class', 'ms-cell ' + (a ? 'allow' : 'block'));
      }
      qt.classList.toggle('on', m.qt);
      tq.classList.toggle('on', m.tq);
      var qtt = qt.querySelectorAll('text'), tqt = tq.querySelectorAll('text');
      qtt[0].textContent = m.qt ? 'text sees' : 'text cannot';
      qtt[1].textContent = m.qt ? 'queries' : 'see queries';
      tqt[0].textContent = m.tq ? 'queries' : 'queries cannot';
      tqt[1].textContent = m.tq ? 'see text' : 'see text';
      var ttl = ttLab.querySelectorAll('tspan'); ttl[0].textContent = m.tt[0]; ttl[1].textContent = m.tt[1];
      out.textContent = m.say;
      Array.prototype.forEach.call(btns, function (b) {
        var on = b.getAttribute('data-mode') === mode;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }
    Array.prototype.forEach.call(btns, function (b) {
      b.addEventListener('click', function () { show(b.getAttribute('data-mode')); });
    });
    function reserve() {
      var max = 0; out.style.minHeight = '';
      Object.keys(MODES).forEach(function (k) { out.textContent = MODES[k].say; max = Math.max(max, out.getBoundingClientRect().height); });
      out.style.minHeight = Math.ceil(max) + 'px';
    }
    reserve(); window.addEventListener('resize', function () { var t = out.textContent; reserve(); out.textContent = t; });
    root.wtStep = function (ordinal) { show(['contrast','gen','match'][Math.max(0,Math.min(2,ordinal|0))]); };
    show('contrast');
  })();
  