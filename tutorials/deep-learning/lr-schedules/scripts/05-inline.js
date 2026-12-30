
(function () {
  var svg = document.getElementById('slSvg'); if (!svg) return;
  var K = window.OPK, seg = document.getElementById('slFam'), pk = document.getElementById('slPeak'), rd = document.getElementById('slRead');
  var fam = 'wcos', st = {}, N = 300, X0 = 45, X1 = 375;
  function rate(u, P) {
    if (fam === 'const') return P;
    if (fam === 'step') return P * (u < 0.4 ? 1 : (u < 0.75 ? 0.3 : 0.08));
    if (fam === 'cos') return P * (0.04 + 0.48 * (1 + Math.cos(Math.PI * u)));
    if (fam === 'sgdr') { var T0 = 1 / 7, c0 = 0, Ti = T0, uu = Math.min(u, 0.9999); while (uu >= c0 + Ti) { c0 += Ti; Ti *= 2; } return P * (0.04 + 0.48 * (1 + Math.cos(Math.PI * (uu - c0) / Ti))); }
    if (fam === 'wcos') return u < 0.08 ? P * u / 0.08 : P * (0.04 + 0.48 * (1 + Math.cos(Math.PI * (u - 0.08) / 0.92)));
    return u < 0.3 ? P * (0.08 + 0.92 * 0.5 * (1 - Math.cos(Math.PI * u / 0.3))) : P * (0.01 + 0.99 * 0.5 * (1 + Math.cos(Math.PI * (u - 0.3) / 0.7)));
  }
  function run() {
    var P = 0.3 + 0.7 * parseFloat(pk.value), S = 0, spike = 0, o = { r: [], m: [], w: [] }, spiked = false;
    for (var t = 0; t <= N; t++) {
      var u = t / N, a = rate(u, P);
      S += a / N * 6;
      /* a spike only when the rate is already high in the very first steps (no warmup ramp) */
      if (u < 0.03 && a > 0.75) { spike = Math.max(spike, (a - 0.75) * 3.2 * Math.exp(-u * 30) * (u > 0.004 ? 1 : 0)); if (spike > 0.05) spiked = true; }
      spike *= 0.97;
      var mean = 0.18 + 0.72 * Math.exp(-S) + spike;
      o.r.push(a); o.m.push(Math.min(1.25, mean)); o.w.push(0.14 * a);
    }
    o.spiked = spiked; o.endW = o.w[N]; o.endM = o.m[N];
    return o;
  }
  function draw(o, u) {
    var h = '<rect x="1" y="1" width="398" height="348" rx="14" style="fill:var(--fig-bg);stroke:var(--fig-border);stroke-width:1.2px"/>'
      + '<rect x="35" y="30" width="350" height="102.5" rx="10" style="fill:var(--fig-panel);stroke:var(--fig-border);stroke-width:1.2px"/>'
      + '<rect x="35" y="160" width="350" height="147.5" rx="10" style="fill:var(--fig-panel);stroke:var(--fig-border);stroke-width:1.2px"/>';
    h += K.tx(20, 22.5, 'learning rate', 15, 'start', 'var(--fig-muted)');
    function X(t) { return X0 + t / N * (X1 - X0); }
    function YR(a) { return 122.5 - a * 77.5; }
    function YL(l) { return 297.5 - Math.min(1.25, l) / 1.25 * 122.5; }
    h += K.ln(X0, 122.5, X1, 122.5, 'var(--fig-muted)', 1.5) + K.ln(X0, 40, X0, 122.5, 'var(--fig-muted)', 1.5);
    var p = []; for (var t = 0; t <= u; t++) p.push([X(t), YR(o.r[t])]);
    if (p.length > 1) h += K.pl(p, 'var(--fig-violet)', 3);
    h += K.tx(20, 152.5, 'training loss', 15, 'start', 'var(--fig-muted)');
    h += K.ln(X0, 297.5, X1, 297.5, 'var(--fig-muted)', 1.5) + K.ln(X0, 170, X0, 297.5, 'var(--fig-muted)', 1.5);
    var top = [], bot = [], mid = [];
    for (var t = 0; t <= u; t += 2) { top.push([X(t), YL(o.m[t] + o.w[t])]); bot.push([X(t), YL(Math.max(0, o.m[t] - o.w[t]))]); mid.push([X(t), YL(o.m[t])]); }
    if (mid.length > 1) { h += K.ar(top.concat(bot.reverse()), 'var(--fig-blue)', 0.18) + K.pl(mid, 'var(--fig-blue)', 2.6); }
    h += K.tx(X1, 322.5, 'training steps', 15, 'end', 'var(--fig-muted)');
    svg.innerHTML = h;
  }
  var pkV = document.getElementById('slPeakVal');
  function go() {
    K.seg(seg, fam);
    var pv = parseFloat(pk.value); var pkWord = pv < 0.3 ? 'low' : pv < 0.7 ? 'medium' : 'high'; if (pkV) pkV.textContent = pkWord + ' (' + Math.round(pv * 100) + '% of the way up)'; pk.setAttribute('aria-valuetext', 'peak rate ' + pkWord + ', ' + Math.round(pv * 100) + ' percent of the way from low to high');
    var o = run(), narrow = o.endW < 0.14 * 0.12;
    rd.innerHTML = 'It ends at loss ' + o.endM.toFixed(2) + ' with a noise band about plus or minus ' + o.endW.toFixed(3) + ' of loss. Ends in the narrowest noise band: <strong>' + (narrow ? 'yes' : 'no') + '</strong>.' + (o.spiked ? ' Early spike: <strong>yes</strong>, a high rate early.' : '') + (fam === 'sgdr' ? ' Each restart widens the band again.' : '');
    window.OPANIM(st, N, 2000, function (u) { draw(o, u); });
  }
  Array.prototype.forEach.call(seg.querySelectorAll('button'), function (b) { b.addEventListener('click', function () { fam = b.getAttribute('data-v'); go(); }); });
  pk.addEventListener('input', go);
  var fams = ['const', 'step', 'cos', 'wcos', 'sgdr', 'one'];
  document.getElementById('optScheduleLab').wtStep = function (ordinal) { fam = fams[Math.max(0, Math.min(fams.length - 1, ordinal | 0))]; go(); };
  go();
})();
