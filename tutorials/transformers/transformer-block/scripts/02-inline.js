
  (function () {
    /* lnPlace rev2: numbers from plans/transformer-block/ln_tool_sim.json (toy encoder stacks at initialization, averaged over 128 random untrained stacks). */
    var root = document.getElementById('lnPlace'); if (!root) return;
    /* ln-const-start */ var LN = {"NMIN":6,"NMAX":24,"REST":6,"RMAX":1.198,"POST":[1.0,1.0582,1.0942,1.1141,1.124,1.1322,1.1247,1.1207,1.1247,1.1311,1.1328,1.1348,1.1479,1.1233,1.1516,1.1361,1.1307,1.1042,1.1227],"PRE":[0.392,0.3801,0.3643,0.3531,0.3431,0.3246,0.3166,0.3067,0.297,0.2902,0.2802,0.274,0.2659,0.2564,0.2517,0.2465,0.2399,0.2332,0.2314],"STREAM":[0.9991,1.2038,1.4158,1.6334,1.8527,2.0622,2.2535,2.453,2.6464,2.8393,3.0273,3.2056,3.3682,3.5247,3.6845,3.8337,3.9695,4.1029,4.2536,4.397,4.5257,4.6543,4.7752,4.9065,5.0155]}; /* ln-const-end */
    var NS = 'http://www.w3.org/2000/svg', svg = document.getElementById('lnSvg'), range = document.getElementById('lnN');
    var lab = document.getElementById('lnNLab'), stat = document.getElementById('lnStat');
    var btns = Array.prototype.slice.call(root.querySelectorAll('.demo-buttons button'));
    var G = { x0: [34, 234], bar: 154, lnY: 86, lnH: 30, redY: 126, redH: 24, top: 164, bottom: 476, pitch: 26 };
    var SMAX = LN.STREAM[LN.NMAX] * 1.04, X1 = G.bar / SMAX;   /* X1: bar length at the input's size (RMS 1) */
    function el(tag, at, parent, txt) {
      var e = document.createElementNS(NS, tag);
      for (var k in at) e.setAttribute(k, at[k]);
      if (txt !== undefined) e.textContent = txt;
      parent.appendChild(e); return e;
    }
    function marker(x, y, d) {
      var g = el('g', {}, svg);
      el('circle', { cx: x, cy: y, r: 12, style: 'fill:var(--fig-ink)' }, g);
      el('text', { x: x, y: y + 6, 'text-anchor': 'middle', style: 'fill:var(--fig-bg);font-weight:400' }, g, d);
      return g;
    }
    /* static parts */
    el('text', { id: 'lnPostTitle', x: 100, y: 22, 'text-anchor': 'middle', style: 'font-weight:400' }, svg, 'Post-LN (original)');
    el('text', { id: 'lnPreTitle', x: 300, y: 22, 'text-anchor': 'middle', style: 'font-weight:400' }, svg, 'Pre-LN');
    var sep = el('line', { x1: 200, y1: 86, x2: 200, y2: 480, style: 'stroke:var(--fig-border);stroke-width:1.5px' }, svg);
    el('text', { x: 8, y: 52, style: 'fill:var(--fig-rose)' }, svg, 'top bar, size of the gradient reaching');
    var r2 = el('text', { x: 8, y: 76, style: 'fill:var(--fig-rose)' }, svg);
    el('tspan', { style: 'font-style:italic' }, r2, 'W');
    el('tspan', { dy: 5, style: 'font-size:11px' }, r2, '2');
    el('tspan', { dy: -5 }, r2, ' in the top block\u2019s FFN');
    var red = [];
    for (var c = 0; c < 2; c++) {
      el('rect', { x: G.x0[c], y: G.redY, width: G.bar, height: G.redH, rx: 4, style: 'fill:var(--fig-panel)' }, svg);
      red.push(el('rect', { id: c === 0 ? 'lnPostGradientBar' : 'lnPreGradientBar', x: G.x0[c], y: G.redY, width: 0, height: G.redH, rx: 4, style: 'fill:var(--fig-rose)' }, svg));
    }
    /* Pre-LN: one final LayerNorm above the top block, so the gradient passes it before reaching block N.
       Post-LN: no top box; a violet tick on every row is the LN after each add. */
    el('rect', { id: 'lnPreFinalNorm', x: G.x0[1], y: G.lnY, width: G.bar, height: G.lnH, rx: 6, style: 'fill:var(--fig-violet-fill);stroke:var(--fig-violet);stroke-width:1.2px' }, svg);
    el('rect', { x: G.x0[0] + G.bar - 18, y: G.lnY + 9, width: 5, height: 14, rx: 1, style: 'fill:var(--fig-violet)' }, svg);
    el('text', { x: G.x0[0] + G.bar - 22, y: G.lnY + 21, 'text-anchor': 'end', style: 'font-weight:400' }, svg, 'LN after each add');
    el('text', { x: G.x0[1] + G.bar / 2, y: G.lnY + 21, 'text-anchor': 'middle', style: 'font-weight:400' }, svg, 'final LayerNorm');
    var rows = el('g', { id: 'lnStreamRows' }, svg), ref = el('g', { id: 'lnInputRef' }, svg);
    var bl = el('text', { x: 8, y: 506, style: 'fill:var(--fig-blue)' }, svg, 'stacked bars, size (RMS) of the stream ');
    el('tspan', { style: 'font-style:italic' }, bl, 'x');
    var leg = [bl, el('text', { x: 8, y: 530 }, svg, 'leaving each block, block 1 lowest'),
      el('text', { x: 8, y: 554 }, svg, 'dashed line, the size of the input'),
      el('text', { x: 8, y: 578, style: 'fill:var(--fig-muted);font-weight:400' }, svg, 'Toy stacks at the start of training')];
    var mk1 = marker(217, 0, '1');           /* beside the Pre-LN blue stream bars, at the top row (moved in draw) */
    marker(217, G.redY + G.redH / 2, '2');   /* the Pre-LN rose bar */
    marker(17, G.redY + G.redH / 2, '3');    /* the Post-LN rose bar */
    function draw() {
      var N = +range.value, k = N - LN.NMIN;
      var post = LN.POST[k], pre = LN.PRE[k], ratio = post / pre;
      red[0].setAttribute('width', (G.bar * post / LN.RMAX).toFixed(1));
      red[1].setAttribute('width', (G.bar * pre / LN.RMAX).toFixed(1));
      while (rows.firstChild) rows.removeChild(rows.firstChild);
      while (ref.firstChild) ref.removeChild(ref.firstChild);
      var p = Math.min(G.pitch, (G.bottom - G.top) / N), bh = Math.min(16, p - 5);
      for (var i = 0; i < N; i++) {          /* i = 0 is block N, drawn at the top */
        var y = G.top + i * p, b = N - i;      /* block number */
        for (var c = 0; c < 2; c++) {
          el('rect', { x: G.x0[c], y: y.toFixed(1), width: G.bar, height: (p - 2).toFixed(1), rx: 3, style: 'fill:var(--fig-panel);stroke:var(--fig-border);stroke-width:1px' }, rows);
          var s = c === 0 ? 1 : LN.STREAM[b];
          el('rect', { x: G.x0[c], y: (y + (p - 2 - bh) / 2).toFixed(1), width: (G.bar * s / SMAX).toFixed(1), height: bh.toFixed(1), rx: 2, style: 'fill:var(--fig-blue)' }, rows);
        }
        el('rect', { x: G.x0[0] + G.bar - 5, y: (y + (p - 2 - bh) / 2).toFixed(1), width: 3, height: bh.toFixed(1), style: 'fill:var(--fig-violet)' }, rows);   /* Post-LN: LN after the add */
      }
      mk1.setAttribute('transform', 'translate(0,' + (G.top + (p - 2) / 2).toFixed(1) + ')');
      var base = G.top + N * p;   /* the SVG ends just below the stack and its legend */
      for (var c2 = 0; c2 < 2; c2++) {
        var xr = (G.x0[c2] + X1).toFixed(1);
        el('line', { x1: xr, y1: G.top - 4, x2: xr, y2: (base + 2).toFixed(1), style: 'stroke:var(--fig-ink);stroke-width:2px;stroke-dasharray:4 3' }, ref);
      }
      var r1 = (Math.floor(ratio * 10 + 0.5) / 10).toFixed(1);
      sep.setAttribute('y2', base.toFixed(1));   /* starts at y 86, the top of the red bars, below the red legend it would otherwise cross */
      leg.forEach(function (t, j) { t.setAttribute('y', (base + 30 + 24 * j).toFixed(1)); });
      svg.setAttribute('viewBox', '0 0 400 ' + (base + 30 + 72 + 8).toFixed(0));
      lab.innerHTML = '<var>\\(N\\)</var> blocks';
      if (window.siteMath) siteMath.typeset(lab);
      stat.textContent = 'At ' + N + ' blocks, Post-LN\'s top gradient is about ' + r1 + ' times Pre-LN\'s in this toy.';
      range.setAttribute('aria-valuetext', N + ' blocks');
      btns.forEach(function (bt) {
        var on = +bt.getAttribute('data-n') === N;
        bt.classList.toggle('active', on); bt.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }
    range.addEventListener('input', draw);
    range.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Spacebar') e.preventDefault(); });   /* Space must not scroll the page; arrows keep their native steps */
    btns.forEach(function (bt) { bt.addEventListener('click', function () { range.value = bt.getAttribute('data-n'); draw(); }); });
    /* Walkthrough try units, in narration order: drag to the deep extreme,
       then the deepest preset (BERT-large, same depth, its button active
       via draw), then back to the rest depth. No animation to stop. */
    root.wtStep = function (ordinal) {
      var stages = [LN.NMAX, LN.NMAX, LN.REST];
      range.value = stages[Math.max(0, Math.min(stages.length - 1, ordinal | 0))];
      draw();
    };
    range.value = LN.REST;   /* rest state on every load, including back/forward restores */
    draw();
  })();
  