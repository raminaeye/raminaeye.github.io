
siteWalk('recipe-walk', { n: 4, read: ['① the slice\u2019s mean', '② its spread', '③ center and divide', '④ learned scale and shift'] });
(function () {
  var root = document.getElementById('normAxes'); if (!root) return;
  var NS = 'http://www.w3.org/2000/svg';
  var NI = 4, NC = 6, NP = 9, G = 3;
  var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  function gauss() { var u = rnd() || 1e-9, v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  var raw = [], i, c, p;
  for (i = 0; i < NI; i++) { raw.push([]); for (c = 0; c < NC; c++) { raw[i].push([]); for (p = 0; p < NP; p++) {
    var v = 0.5 * gauss() + (c === 1 ? 1.6 : 0) + (i === 2 ? 0.5 : 0) + (c === 4 ? -0.6 : 0); raw[i][c].push(v * (i === 3 ? 1.6 : 1));
  } } }
  var mode = 'BN', norm = true, cur = null, anim = null;
  var READ = { BN: 'BatchNorm: one channel across all four images. Needs the batch.',
    LN: 'LayerNorm: one image, all its channels and pixels. No batch needed.',
    IN: 'InstanceNorm: one image, one channel. No batch needed.',
    GN: 'GroupNorm: one image, one group of channels. No batch needed.',
    RMS: 'RMSNorm: LayerNorm\u2019s slice, not centered, so bright stays bright.' };
  function key(m, i, c) { return m === 'BN' ? 'c' + c : (m === 'LN' || m === 'RMS') ? 'i' + i : m === 'IN' ? 'i' + i + 'c' + c : 'i' + i + 'g' + Math.floor(c / (NC / G)); }
  function target(m) {
    var groups = {}, out = [];
    for (i = 0; i < NI; i++) for (c = 0; c < NC; c++) { var k = key(m, i, c); (groups[k] = groups[k] || []).push([i, c]); }
    for (i = 0; i < NI; i++) { out.push([]); for (c = 0; c < NC; c++) out[i].push(raw[i][c].slice()); }
    Object.keys(groups).forEach(function (k) {
      var vals = []; groups[k].forEach(function (ic) { vals = vals.concat(raw[ic[0]][ic[1]]); });
      var mu = 0; vals.forEach(function (x) { mu += x; }); mu /= vals.length;
      var s2 = 0, ms = 0; vals.forEach(function (x) { s2 += (x - mu) * (x - mu); ms += x * x; }); s2 /= vals.length; ms /= vals.length;
      groups[k].forEach(function (ic) { for (p = 0; p < NP; p++) {
        var x = raw[ic[0]][ic[1]][p]; out[ic[0]][ic[1]][p] = m === 'RMS' ? x / Math.sqrt(ms + 1e-5) : (x - mu) / Math.sqrt(s2 + 1e-5);
      } });
    });
    return out;
  }
  function col(v) {
    var t = Math.max(-1, Math.min(1, v / 2.2));
    var accent = t < 0 ? 'var(--fig-blue)' : 'var(--fig-amber)';
    var pct = Math.round(Math.abs(t) * 100);
    return 'color-mix(in srgb, ' + accent + ' ' + pct + '%, var(--fig-panel))';
  }
  /* layout: 2 x 2 image panels; each panel: 6 channel rows of 9 cells */
  var PW = 157.5, cw = 17.5, ch = 17.5, px0 = [27.5, 215], py0 = [32.5, 157.5];
  var gC = root.querySelector('.na2-cells'), gO = root.querySelector('.na2-out'), rects = [];
  function panelXY(i) { return [px0[i % 2], py0[Math.floor(i / 2)]]; }
  for (i = 0; i < NI; i++) {
    var xy = panelXY(i);
    var t = document.createElementNS(NS, 'text'); t.setAttribute('x', xy[0] + PW / 2); t.setAttribute('y', xy[1] - 9); t.setAttribute('dominant-baseline', 'central'); t.setAttribute('text-anchor', 'middle'); t.setAttribute('class', 'na2-lab'); t.textContent = 'image ' + (i + 1); gC.appendChild(t);
    rects.push([]);
    for (c = 0; c < NC; c++) { rects[i].push([]); for (p = 0; p < NP; p++) {
      var r = document.createElementNS(NS, 'rect'); r.setAttribute('x', xy[0] + p * cw); r.setAttribute('y', xy[1] + c * ch); r.setAttribute('width', cw - 1); r.setAttribute('height', ch - 1); r.setAttribute('class', 'na2-cell');
      gC.appendChild(r); rects[i][c].push(r);
    } }
  }
  function outline() {
    while (gO.firstChild) gO.removeChild(gO.firstChild);
    function box(x, y, w, h, em) { var r = document.createElementNS(NS, 'rect'); r.setAttribute('x', x - 1); r.setAttribute('y', y - 1); r.setAttribute('width', w + 1); r.setAttribute('height', h + 1); r.setAttribute('class', em ? 'na2-em' : 'na2-sl'); gO.appendChild(r); }
    var ems = [];
    for (i = 0; i < NI; i++) { var xy = panelXY(i);
      if (mode === 'LN' || mode === 'RMS') { box(xy[0], xy[1], NP * cw - 1, NC * ch - 1, false); if (i === 0) ems.push([xy[0], xy[1], NP * cw - 1, NC * ch - 1]); }
      else if (mode === 'GN') { for (var g = 0; g < G; g++) { var gh = (NC / G) * ch; box(xy[0], xy[1] + g * gh, NP * cw - 1, gh - 1, false); if (i === 0 && g === 0) ems.push([xy[0], xy[1], NP * cw - 1, gh - 1]); } }
      else { for (c = 0; c < NC; c++) { box(xy[0], xy[1] + c * ch, NP * cw - 1, ch - 1, false); if (c === 1 && (mode === 'BN' || i === 0)) ems.push([xy[0], xy[1] + c * ch, NP * cw - 1, ch - 1]); } }
    }
    ems.forEach(function (e) { box(e[0], e[1], e[2], e[3], true); });
  }
  function paint(vals) { for (i = 0; i < NI; i++) for (c = 0; c < NC; c++) for (p = 0; p < NP; p++) rects[i][c][p].style.fill = col(vals[i][c][p]); }
  function reduced() { return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
  function go(animate) {
    var to = norm ? target(mode) : raw, from = cur || to;
    outline(); root.querySelector('.na2-read').textContent = READ[mode] + (norm ? '' : ' (raw values shown)');
    if (anim) cancelAnimationFrame(anim);
    if (!animate || reduced()) { cur = to; paint(cur); return; }
    var t0 = null;
    function frame(ts) { if (t0 === null) t0 = ts; var f = Math.min(1, (ts - t0) / 800), e = f * (2 - f), mix = [];
      for (i = 0; i < NI; i++) { mix.push([]); for (c = 0; c < NC; c++) { mix[i].push([]); for (p = 0; p < NP; p++) mix[i][c].push(from[i][c][p] + (to[i][c][p] - from[i][c][p]) * e); } }
      paint(mix); if (f < 1) anim = requestAnimationFrame(frame); else { cur = to; anim = null; } }
    anim = requestAnimationFrame(frame);
  }
  var btns = [].slice.call(root.querySelectorAll('[data-m]'));
  btns.forEach(function (b) { b.addEventListener('click', function () { mode = b.getAttribute('data-m'); btns.forEach(function (o) { o.classList.toggle('active', o === b); o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); }); go(true); }); });
  var tg = root.querySelector('.na-toggle');
  tg.addEventListener('click', function () { norm = !norm; tg.classList.toggle('active', norm); tg.setAttribute('aria-pressed', norm ? 'true' : 'false'); go(true); });
  var demo = document.getElementById('normAxesTool');
  if (demo) demo.wtStep = function (o) { mode = ['BN', 'LN', 'RMS'][Math.max(0, Math.min(2, o | 0))]; norm = true; btns.forEach(function (b) { var on = b.getAttribute('data-m') === mode; b.classList.toggle('active', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }); tg.classList.add('active'); tg.setAttribute('aria-pressed', 'true'); go(false); };
  go(false);
})();
(function () {
  var fig = document.getElementById('normDist'); if (!fig) return;
  var sl = fig.querySelector('#normDrift'), rd = fig.querySelector('.normDist-read'), val = fig.querySelector('#normDriftVal');
  var pin = fig.querySelector('.nd-in'), pout = fig.querySelector('.nd-out');
  var din = fig.querySelector('.nd-in-dot'), dout = fig.querySelector('.nd-out-dot');
  function X(v) { return 210 + v * 39.5; }
  function curve(mu, sd) { var d = '';
    for (var i = 0; i <= 80; i++) { var v = -4 + i * 0.10625;
      var y = 248 - 175 * Math.exp(-(v - mu) * (v - mu) / (2 * sd * sd)) / sd;
      d += (i ? 'L' : 'M') + X(v).toFixed(1) + ' ' + Math.max(48, y).toFixed(1) + ' '; }
    return d; }
  function draw() { var t = +sl.value / 100, mu = -0.1 + 2.1 * t, sd = 0.75 + 0.95 * t;
    pin.setAttribute('d', curve(mu, sd)); pout.setAttribute('d', curve(0, 1));
    din.setAttribute('cx', X(mu)); din.setAttribute('cy', Math.max(48, 248 - 175 / sd));
    dout.setAttribute('cy', 73);
    if (val) val.textContent = '= ' + sl.value + '%';
    sl.setAttribute('aria-valuetext', 'input drift ' + sl.value + ' percent, ' + (t < 0.25 ? 'input already near zero' : t < 0.7 ? 'center drifted right and spread widened' : 'center far right and spread wide'));
    rd.textContent = (t < 0.25 ? 'The input is already near zero, so normalization barely moves it.' :
      t < 0.7 ? 'The input center has drifted right of zero and its spread has widened.' :
      'The input has drifted far right and spread wide.') +
      ' Input center ' + mu.toFixed(1) + ', spread ' + sd.toFixed(1) + '; normalized center 0, spread 1.';
  }
  sl.addEventListener('input', draw);
  var demo = document.getElementById('normDistTool');
  if (demo) demo.wtStep = function (o) { sl.value = [10, 55, 95][Math.max(0, Math.min(2, o | 0))]; draw(); };
  draw();
})();
