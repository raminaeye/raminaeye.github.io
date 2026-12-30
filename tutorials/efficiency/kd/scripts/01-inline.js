
   (function () {
    var NS = 'http://www.w3.org/2000/svg';
    var svgRoot = document.getElementById('kdSvg');
    var svg = document.getElementById('kdSvgInner') || svgRoot;
    var out = document.getElementById('kdOutcome');
    var prev = document.getElementById('kdPrev');
    var next = document.getElementById('kdNext');
    var dots = Array.prototype.slice.call(document.querySelectorAll('#kdStep .kd-dot'));
    if (!svg || !out || !prev || !next) return;

    var teacherCols = ['#1f618d', '#1e8449', '#a04000', '#7d3c98'];
    var studentCols = ['#aed6f1', '#a9dfbf', '#fad7a0', '#d2b4de'];
    var INK = '#2c3e50', MUT = '#5d6d7e';
    var classes = ['cat', 'dog', 'car', 'bird'];
    var teacherF = [0.645, 0.194, 0.096, 0.065];
    /* one small update: part of the way from flat toward the blended target
       of the teacher's soft ranking and the true label */
    var stepF = [0.451, 0.204, 0.177, 0.168];
    var flatF = [0.25, 0.25, 0.25, 0.25];
    var TX0 = 50, TGW = 124, SX0 = 200, SGW = 124, YT = 72, YB = 180;

    // Font scale: keep every glyph at 12px or larger on screen, desktop and 390px.
    var FS = Math.max(12, Math.ceil(12 * 363 / ((svgRoot && svgRoot.clientWidth) || 363)));

    var titles = ["The teacher's soft targets", "The student's guess", "Two targets, one loss", "The student updates"];
    var outcomes = [
      "The teacher ranks cat first, then dog, car and bird: its whole ranking, not just the answer.",
      "The student starts flat at 25 percent on every class, missing the ranking completely.",
      "The loss mixes both targets: the soft ranking, weighted more, and the true label cat.",
      "One update pulls the student partway to the blend. Dog already beats car: the dark knowledge."
    ];
    var notes = [
      "teacher frozen: its bars never move",
      "student starts flat: the same height on every class",
      "dashed outline: true label cat",
      "dashed = flat start, arrows = one small update"
    ];

    function el(t, a) {
      var e = document.createElementNS(NS, t);
      for (var k in a) e.setAttribute(k, a[k]);
      return e;
    }
    function tx(x, y, s, size, anchor, fill, weight) {
      var t = el('text', { x: x, y: y, 'text-anchor': anchor || 'start', 'font-size': size, fill: fill || INK });
      if (weight) t.setAttribute('font-weight', weight);
      t.textContent = s;
      return t;
    }
    function bar(x, y, w, h, fill, opacity) {
      var r = el('rect', { x: x, y: y, width: w, height: Math.max(0.5, h), fill: fill });
      if (opacity != null) r.setAttribute('opacity', opacity);
      return r;
    }
    function arrow(x1, y1, x2, y2, color) {
      var g = el('g', {});
      g.appendChild(el('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, 'stroke-width': 2 }));
      var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy) || 1;
      var ux = dx / len, uy = dy / len, px = -uy, py = ux, s = 5;
      g.appendChild(el('polygon', {
        points: (x2 - ux * s + px * s * 0.8) + ',' + (y2 - uy * s + py * s * 0.8) + ' ' +
                (x2 - ux * s - px * s * 0.8) + ',' + (y2 - uy * s - py * s * 0.8) + ' ' +
                (x2 + ux * 2) + ',' + (y2 + uy * 2),
        fill: color
      }));
      return g;
    }
    function axis() {
      svg.appendChild(el('line', { x1: TX0, y1: YT, x2: TX0, y2: YB, stroke: '#bdc3c7', 'stroke-width': 1 }));
      var ticks = [['100%', YT], ['50%', (YT + YB) / 2], ['0', YB]];
      for (var i = 0; i < ticks.length; i++) {
        svg.appendChild(tx(44, ticks[i][1] + 4, ticks[i][0], FS, 'end', MUT));
      }
    }
    function group(x0, gw, fracs, cols, labels, dimmed, eqk, eqcolor) {
      var slotW = gw / 4, barW = 20, i;
      var g = null;
      if (eqk) {
        g = el('g', { 'data-eqk': eqk });
        if (eqcolor) g.setAttribute('style', 'color:' + eqcolor);
      }
      var put = function (node) { if (g) g.appendChild(node); else svg.appendChild(node); };
      for (i = 0; i < 4; i++) {
        var h = fracs[i] * (YB - YT);
        var x = x0 + i * slotW + (slotW - barW) / 2;
        put(bar(x, YB - h, barW, h, cols[i], dimmed ? 0.3 : 1));
        /* text stays outside the highlight group and at full strength;
           only the bar shapes dim */
        if (labels) svg.appendChild(tx(x + barW / 2, YB - h - 5 - (i % 2) * 15, labels[i], FS - 1, 'middle', INK));
        svg.appendChild(tx(x + barW / 2, YB + 18, classes[i], FS, 'middle', MUT));
      }
      if (g) svg.appendChild(g);
    }
        function syncEq(cardId, lines, terms){
          var card = document.getElementById(cardId);
          if(!card) return;
          lines = lines || []; terms = terms || [];
          var stepped = lines.length > 0;
          card.classList.toggle('eq-stepped', stepped);
          var ls = card.querySelectorAll('.eq-line');
          for(var i = 0; i < ls.length; i++)
            ls[i].classList.toggle('eq-active', !stepped || lines.indexOf(i) >= 0);
          var ws = card.querySelectorAll('.eq-why');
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
    var KDEQMAP = [
      { lines: [2], terms: ['kdStepEq-softShares-T-2'] },
      { lines: [2], terms: ['kdStepEq-softShares-T-2'] },
      { lines: [0, 1], terms: ['kdStepEq-hardLabel-alpha-1', 'kdStepEq-softTarget-alpha-2', 'kdStepEq-hardLabel-Lce-1', 'kdStepEq-softTarget-Lkl-1'] },
      { lines: [0, 1], terms: ['kdStepEq-hardLabel-alpha-1', 'kdStepEq-softTarget-alpha-2', 'kdStepEq-hardLabel-Lce-1', 'kdStepEq-softTarget-Lkl-1'] }
    ];
    function render(k) {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      svg.appendChild(tx(170, 18, titles[k], FS + 2, 'middle', INK, 700));
      axis();
      svg.appendChild(tx(112, 34, 'teacher (frozen)', FS + 1, 'middle', INK, 700));
      svg.appendChild(tx(262, 34, 'student', FS + 1, 'middle', INK, 700));
      var i;
      if (k === 0) {
        group(TX0, TGW, teacherF, teacherCols, ['64.5%','19.4%','9.6%','6.5%'], false, 'kdStepEq-softShares-T-2', '#9b59b6');
        group(SX0, SGW, flatF, studentCols, ['25%','25%','25%','25%'], true);
      } else if (k === 1) {
        group(TX0, TGW, teacherF, teacherCols, ['64.5%','19.4%','9.6%','6.5%'], true);
        group(SX0, SGW, flatF, studentCols, ['25%','25%','25%','25%'], false);
      } else if (k === 2) {
        group(TX0, TGW, teacherF, teacherCols, ['64.5%','19.4%','9.6%','6.5%'], false);
        /* student % labels left off here: they would sit on the dashed outline */
        group(SX0, SGW, flatF, studentCols, ['25%','25%','25%','25%'], false);
        svg.appendChild(tx(175, 56, 'soft ranking from the teacher', FS, 'middle', MUT));
        var softArrow = arrow(135, 65, 240, 65, '#1f618d');
        softArrow.setAttribute('data-eqk', 'kdStepEq-softTarget-Lkl-1');
        softArrow.setAttribute('style', 'color:#1f618d');
        svg.appendChild(softArrow);
        var ox = SX0 + (SGW / 4 - 20) / 2 - 6;
        svg.appendChild(el('rect', { x: ox, y: YT, width: 32, height: YB - YT, fill: 'none', stroke: '#7f8c8d', 'stroke-width': 2, 'stroke-dasharray': '6 4', 'data-eqk': 'kdStepEq-hardLabel-Lce-1', 'style': 'color:#7f8c8d' }));
      } else {
        group(TX0, TGW, teacherF, teacherCols, ['64.5%','19.4%','9.6%','6.5%'], true);
        group(SX0, SGW, stepF, studentCols, ['45.1%','20.4%','17.7%','16.8%'], false);
        var slotW = SGW / 4, base = YB - 0.25 * (YB - YT);
        for (i = 0; i < 4; i++) {
          var cx = SX0 + i * slotW + slotW / 2;
          var top = YB - stepF[i] * (YB - YT);
          var slotX = SX0 + i * slotW;
          svg.appendChild(el('line', { x1: slotX + 2, y1: base, x2: cx - 12, y2: base, stroke: MUT, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }));
          svg.appendChild(el('line', { x1: cx + 12, y1: base, x2: slotX + slotW - 2, y2: base, stroke: MUT, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }));
          var upArrow;
          if (top < base - 4) upArrow = arrow(cx, base - 7, cx, top + 7, INK);
          else upArrow = arrow(cx, base + 3, cx, top + 5, INK);
          upArrow.setAttribute('data-eqk', 'kdStepEq-softTarget-Lkl-1');
          upArrow.setAttribute('style', 'color:' + INK);
          svg.appendChild(upArrow);
        }
      }
      var m = KDEQMAP[k];
      syncEq('kdStepEq', m.lines, m.terms);
      var eqels = svg.querySelectorAll('[data-eqk]');
      for (var q = 0; q < eqels.length; q++) {
        eqels[q].classList.toggle('eq-hl',
          m.terms.indexOf(eqels[q].getAttribute('data-eqk')) >= 0);
      }
      svg.appendChild(tx(170, 218, notes[k], FS, 'middle', MUT));
      out.textContent = outcomes[k].replace(/ ([^ ]+)$/, "\u00a0$1");
      dots.forEach(function (d, i2) {
        d.classList.toggle('active', i2 === k);
        d.setAttribute('aria-pressed', i2 === k ? 'true' : 'false');
        if (i2 === k) d.setAttribute('aria-current', 'step');
        else d.removeAttribute('aria-current');
      });
      var active = document.activeElement;
      prev.disabled = (k === 0);
      next.disabled = (k === 3);
      if ((active === prev && prev.disabled) ||
          (active === next && next.disabled)) dots[k].focus();
    }
    var cur = 0, timers = [], playing = false, STEP = 3000;
    var playBtn = document.getElementById('kdPlay');
    var resetBtn = document.getElementById('kdReset');
    function go(k) { cur = Math.max(0, Math.min(3, k)); render(cur); }
    function stop() {
      timers.forEach(function (t) { clearTimeout(t); });
      timers = []; playing = false; playBtn.textContent = 'Play';
    }
    function play() {
      if (playing) { stop(); return; }
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        go(cur >= 3 ? 0 : cur + 1);
        return;
      }
      if (cur >= 3) go(0);
      playing = true; playBtn.textContent = 'Pause';
      function adv() {
        if (!playing) return;
        if (cur >= 3) { stop(); return; }
        go(cur + 1);
        if (cur >= 3) { stop(); return; }
        timers.push(setTimeout(adv, STEP));
      }
      timers.push(setTimeout(adv, STEP));
    }
    playBtn.addEventListener('click', play);
    resetBtn.addEventListener('click', function () { stop(); go(0); });
    prev.addEventListener('click', function () { stop(); go(cur - 1); });
    next.addEventListener('click', function () { stop(); go(cur + 1); });
    dots.forEach(function (d) {
      d.addEventListener('click', function () { stop(); go(parseInt(d.getAttribute('data-s'), 10)); });
    });
    render(0);
    /* KaTeX typesets after this script runs, so re-sync the highlight once
       the data-k keys exist (step 1 lights T; without this it stays dark). */
    document.addEventListener('sitemath:ready', function () { syncEq('kdStepEq', KDEQMAP[cur].lines, KDEQMAP[cur].terms); });
    var wtDemo = document.getElementById('kdStep');
    if (wtDemo) wtDemo.wtStep = function (ordinal) { stop(); go(ordinal | 0); };
  })();
