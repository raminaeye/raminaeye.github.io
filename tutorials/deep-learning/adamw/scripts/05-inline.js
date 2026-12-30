
(function () {
  var svg = document.getElementById('dwSvg'); if (!svg) return;
  var K = window.OPK, sl = document.getElementById('dwLam'), sg = document.getElementById('dwGs'), rd = document.getElementById('dwRead');
  var st = {}, N = 400, X0 = 50, X1 = 332, Y0 = 30, Y1 = 230;
  function X(t) { return X0 + t / N * (X1 - X0); }
  function Y(w) { return Y1 - w * (Y1 - Y0); }
  function run() {
    var lam = 0.02 + 0.6 * parseFloat(sl.value), rA = Math.pow(10, parseFloat(sg.value)), sv = [rA * 0.6, 0.6];
    var l2 = [1, 1], aw = [1, 1], o = { l2: [[1], [1]], aw: [[1], [1]] };
    for (var t = 1; t <= N; t++) {
      for (var i = 0; i < 2; i++) {
        /* decay only. AdamW shrinks by the same fraction d; Adam + L2 divides the same pull by the weight's fixed size average */
        var d = 0.012 * lam;
        l2[i] = l2[i] * (1 - Math.min(0.5, d / sv[i]));
        aw[i] = aw[i] * (1 - d);
        o.l2[i].push(l2[i]); o.aw[i].push(aw[i]);
      }
    }
    return o;
  }
  var COL = ['var(--fig-blue)', 'var(--fig-amber)'];
  function draw(r, u) {
    var h = K.tx(4, 18, 'weight size', 15.5, 'start', 'var(--fig-muted)');
    h += K.ln(X0, Y1, X1, Y1, 'var(--fig-muted)', 1.5) + K.ln(X0, Y0, X0, Y1, 'var(--fig-muted)', 1.5);
    h += K.tx(X0 - 6, Y0 + 12, 'start', 15.5, 'end', 'var(--fig-muted)') + K.tx(X0 - 6, Y1, 'zero', 15.5, 'end', 'var(--fig-muted)');
    for (var i = 0; i < 2; i++) {
      var a = [], b = [];
      for (var t = 0; t <= u; t += 2) { a.push([X(t), Y(r.l2[i][t])]); b.push([X(t), Y(r.aw[i][t])]); }
      if (a.length > 1) { h += K.pl(a, COL[i], 2.6, '7 5'); h += K.pl(b, COL[i], i === 0 ? 4.5 : 2.4, null, i === 0 ? 0.5 : 1); }
    }
    h += K.tx(X1, 252, 'training steps', 15.5, 'end', 'var(--fig-muted)');
    h += K.ln(X0, 270, X0 + 22, 270, 'var(--fig-ink)', 2.4, '7 5') + K.tx(X0 + 26, 275, 'Adam + L2', 15.5, 'start', 'var(--fig-ink)');
    h += K.ln(X0 + 120, 270, X0 + 142, 270, 'var(--fig-ink)', 2.4) + K.tx(X0 + 146, 275, 'AdamW', 15.5, 'start', 'var(--fig-ink)');
    h += K.tx(X1, Y(r.l2[0][N]) - 8, 'A', 15.5, 'end', COL[0]) + K.tx(X1, Y(r.l2[1][N]) + 20, 'B', 15.5, 'end', COL[1]);
    svg.innerHTML = h;
  }
  var lamV = document.getElementById('dwLamVal'), gsV = document.getElementById('dwGsVal');
  function go() {
    var lv = parseFloat(sl.value), gv = parseFloat(sg.value);
    if (lamV) lamV.textContent = lv < 0.2 ? 'very weak' : lv < 0.45 ? 'weak' : lv < 0.75 ? 'medium' : 'strong';
    if (gsV) gsV.textContent = gv < 0.25 ? 'as small as B\u2019s' : gv < 1 ? 'larger than B\u2019s' : gv < 1.6 ? 'much larger' : 'far larger';
    var r = run(), same = Math.abs(r.l2[0][N] - r.l2[1][N]) < 0.05;
    /* words read off the end of each curve, so they always match the picture */
    function how(f, pl) { var w = f > 0.9 ? ['barely shrinks', 'barely shrink'] : f > 0.6 ? ['shrinks a little', 'shrink a little'] : f > 0.15 ? ['shrinks a lot', 'shrink a lot'] : ['nearly vanishes', 'nearly vanish']; return '<strong>' + w[pl ? 1 : 0] + '</strong>'; }
    rd.innerHTML = 'AdamW: A and B ' + how(r.aw[0][N], 1) + ', together. Adam + L2: ' + (same ? 'both ' + how(r.l2[0][N], 1) + ', as their gradients are alike.' : 'A ' + how(r.l2[0][N]) + ', B ' + how(r.l2[1][N]) + '.') + ' End sizes, AdamW A ' + r.aw[0][N].toFixed(2) + ' and B ' + r.aw[1][N].toFixed(2) + ', Adam + L2 A ' + r.l2[0][N].toFixed(2) + ' and B ' + r.l2[1][N].toFixed(2) + '.';
    sl.setAttribute('aria-valuetext', 'decay strength ' + lamV.textContent);
    sg.setAttribute('aria-valuetext', 'weight A gradients ' + gsV.textContent);
    window.OPANIM(st, N, 2000, function (u) { draw(r, u); });
  }
  document.getElementById('optDecayTool').wtStep = function (ordinal) { var v = [[0.1, 1.5], [0.5, 1.5], [0.5, 0]][Math.max(0, Math.min(2, ordinal || 0))]; sl.value = String(v[0]); sg.value = String(v[1]); go(); };
  sl.addEventListener('input', go); sg.addEventListener('input', go);
  go();
})();
