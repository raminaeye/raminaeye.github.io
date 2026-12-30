
  /* maskRatio: a 14 x 14 toy image. Random masking hides the patches with the lowest fixed random ranks
     (mulberry32, seed 309), so a higher ratio only adds holes. Grid masking keeps one patch in every four
     (even row and even column). A hidden patch is orange when at least 2 of its 4 side neighbors are
     visible (cells outside the image count as not visible) and teal otherwise. Averaged over 5000 seeds
     this generator gives orange shares of 97.4% (15%), 63.9% (50%), 23.3% (75%), 4.6% (90%); grid 57.1%. */
  (function () {
    var root = document.getElementById('maskRatio');
    if (!root) return;
    var NS = 'http://www.w3.org/2000/svg', N = 14, C = 16;
    var slider = document.getElementById('mrSlider'), val = document.getElementById('mrVal');
    var cellsG = document.getElementById('mrCells'), linesG = document.getElementById('mrLines'), sceneG = document.getElementById('mrScene');
    var barO = document.getElementById('mrBarO'), barT = document.getElementById('mrBarT'), bar = document.getElementById('mrBar');
    var modeBtns = root.querySelectorAll('button[data-mode]');
    function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
    var rnd = mulberry32(309), order = [], rank = new Array(N * N);
    for (var i = 0; i < N * N; i++) order.push([rnd(), i]);
    order.sort(function (x, y) { return x[0] - y[0]; });
    order.forEach(function (p, j) { rank[p[1]] = j; });
    sceneG.innerHTML =
      '<rect x="0" y="0" width="224" height="224" style="fill:#d6eaf8"/>' +
      '<circle cx="50" cy="48" r="24" style="fill:#f9e79f;stroke:#f4d03f;stroke-width:2px"/>' +
      '<path d="M0,170 C50,120 110,118 160,150 C190,168 210,160 224,150 L224,224 L0,224 Z" style="fill:#d5c79a"/>' +
      '<rect x="118" y="112" width="64" height="58" style="fill:#85929e"/>' +
      '<polygon points="110,114 150,80 190,114" style="fill:#34495e"/>' +
      '<rect x="140" y="138" width="18" height="32" style="fill:#4d5656"/>' +
      '<rect x="124" y="122" width="12" height="12" style="fill:#fdfefe"/>' +
      '<rect x="164" y="122" width="12" height="12" style="fill:#fdfefe"/>' +
      '<path d="M0,200 L224,200" style="stroke:#bfae7a;stroke-width:3px;fill:none"/>';
    var lines = '';
    for (var k = 1; k < N; k++) {
      lines += '<line x1="' + k * C + '" y1="0" x2="' + k * C + '" y2="224" style="stroke:#ffffff;stroke-width:.7px"/>';
      lines += '<line x1="0" y1="' + k * C + '" x2="224" y2="' + k * C + '" style="stroke:#ffffff;stroke-width:.7px"/>';
    }
    lines += '<rect x="0.5" y="0.5" width="223" height="223" style="fill:none;stroke:#2c3e50;stroke-width:1px"/>';
    linesG.innerHTML = lines;
    var rects = [];
    for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
      var e = document.createElementNS(NS, 'rect');
      e.setAttribute('x', c * C); e.setAttribute('y', r * C); e.setAttribute('width', C); e.setAttribute('height', C);
      cellsG.appendChild(e); rects.push(e);
    }
    var mode = 'random', ratio = 75, note = document.getElementById('mrNote');
    var svg = document.getElementById('mrSvg'), count = document.getElementById('mrCount'), live = document.getElementById('mrLive'), liveTimer = null;
    function visible(rr, cc, k) {
      if (rr < 0 || cc < 0 || rr >= N || cc >= N) return false;
      if (mode === 'grid') return rr % 2 === 0 && cc % 2 === 0;
      return rank[rr * N + cc] >= k;
    }
    function draw() {
      var k = Math.round(N * N * ratio / 100), orange = 0, hidden = 0;
      for (var rr = 0; rr < N; rr++) for (var cc = 0; cc < N; cc++) {
        var e = rects[rr * N + cc];
        if (visible(rr, cc, k)) { e.style.fill = 'none'; continue; }
        hidden++;
        var n = (visible(rr - 1, cc, k) ? 1 : 0) + (visible(rr + 1, cc, k) ? 1 : 0) + (visible(rr, cc - 1, k) ? 1 : 0) + (visible(rr, cc + 1, k) ? 1 : 0);
        if (n >= 2) { orange++; e.style.fill = '#e67e22'; } else { e.style.fill = '#148f77'; }
      }
      var share = hidden ? orange / hidden : 0;
      barO.style.width = (100 * share).toFixed(1) + '%';
      barT.style.width = (100 * (1 - share)).toFixed(1) + '%';
      var summary = hidden + ' hidden of ' + (N * N) + ': ' + orange + ' beside 2 or more visible, ' + (hidden - orange) + ' beside 0 or 1 visible.';
      bar.setAttribute('aria-label', 'Hidden patches split by kind. ' + summary);
      svg.setAttribute('aria-label', (mode === 'grid' ? 'Grid masking' : 'Random masking') + ' hides ' + ratio + ' percent of a 14 by 14 grid. ' + summary + ' Orange marks hidden patches beside 2 or more visible patches and teal marks hidden patches beside 0 or 1 visible patch.');
      count.textContent = summary;
      slider.setAttribute('aria-valuetext', ratio + ' percent hidden');
      val.textContent = ratio + '%';
      slider.value = ratio;
      slider.disabled = mode === 'grid';
      note.style.visibility = mode === 'grid' ? 'visible' : 'hidden';
      Array.prototype.forEach.call(modeBtns, function (b) {
        var on = b.getAttribute('data-mode') === mode;
        b.classList.toggle('active', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }
    function settle() { clearTimeout(liveTimer); liveTimer = setTimeout(function () { live.textContent = count.textContent; }, 600); }
    slider.addEventListener('input', function () { if (mode === 'grid') { slider.value = ratio; return; } ratio = +slider.value; draw(); settle(); });
    Array.prototype.forEach.call(modeBtns, function (b) {
      b.addEventListener('click', function () { mode = b.getAttribute('data-mode'); if (mode === 'grid') { ratio = 75; } draw(); settle(); });
    });
    draw();
    if (root) root.wtStep = function (ordinal) {
      var lo = +slider.min || 15, hi = +slider.max || lo, stepN = +slider.step || 1;
      mode = 'random';
      ratio = Math.min(hi, lo + Math.max(0, ordinal | 0) * stepN);
      slider.value = String(ratio);
      draw();
    };
  })();
  