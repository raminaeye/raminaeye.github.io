
/* Step size tool (adaptive-filters section 4, P86). LMS on a 2-tap echo path [0.6, 0.3]; far-end input is an AR(1)
   stand-in for a voice, z[i] = 0.5 z[i-1] + sqrt(0.75) g[i], unit power and neighbour correlation 0.5, scaled to power
   P in {0.5, 1, 2, 4} (tr R = 2P). 2,000 samples (125 ms at 16 kHz), seed 19 with DSP.rng / DSP.gauss (picked by
   build-t4b/seed_search.py: at power x1 every mu up to 0.445 settles and every mu from 0.45 blows up). Blow-up test:
   a tap not finite or over 1,000 in size. Settled: the taps stay within 0.01 of [0.6, 0.3] from sample N on.
   Every state is reproduced by build-t4b/tool_model.py (tool_model.out). Labels use a clear-zone search (T4a PM6), kept within 48 px of the mark they name (fix wave 3). */
(function () {
  var N = 2000, PATH = [0.6, 0.3], POW = [0.5, 1, 2, 4], MN = '\u2212';
  var fig = document.getElementById('afTool'); if (!fig) return;
  var sMu = document.getElementById('afMu'), sPw = document.getElementById('afPw'), cA = document.getElementById('afA'), cB = document.getElementById('afB');
  var rd = document.getElementById('afRead'), trk = document.getElementById('afTrk'), tick = document.getElementById('afTick'), row = document.getElementById('afMarkRow'), mark = document.getElementById('afMark');
  var r = DSP.rng(19), z = new Float64Array(N + 1), gg = new Float64Array(N + 1);
  for (var i = 0; i <= N; i++) gg[i] = DSP.gauss(r);
  z[0] = gg[0];
  for (i = 1; i <= N; i++) z[i] = 0.5 * z[i - 1] + Math.sqrt(0.75) * gg[i];
  function model(mu, P) {
    var a = Math.sqrt(P), w0 = 0, w1 = 0, W0 = [0], W1 = [0], div = null;
    for (var i = 1; i <= N; i++) {
      var x0 = a * z[i], x1 = a * z[i - 1], d = PATH[0] * x0 + PATH[1] * x1, e = d - (w0 * x0 + w1 * x1);
      w0 = w0 + 2 * mu * e * x0; w1 = w1 + 2 * mu * e * x1; W0.push(w0); W1.push(w1);
      if (!(isFinite(w0) && isFinite(w1)) || Math.max(Math.abs(w0), Math.abs(w1)) > 1e3) { div = i; break; }
    }
    var settle = null;
    if (div === null) {
      settle = 0;
      for (var n = W0.length - 1; n >= 0; n--) if (Math.max(Math.abs(W0[n] - PATH[0]), Math.abs(W1[n] - PATH[1])) > 0.01) { settle = n + 1 <= N ? n + 1 : null; break; }
    }
    var S = { mu: mu, P: P, div: div, settle: settle, W0: W0, W1: W1 };
    S.view = viewOf(S); S.db = dbOf(S);
    return S;
  }
  window.afToolModel = function (mu, P) { var s = model(mu, P); return { div: s.div, settle: s.settle, w: [s.W0[s.W0.length - 1], s.W1[s.W1.length - 1]], swing: s.view.swing, big: s.view.big, top: s.db.top }; };
  function excess(w0, w1, P) { var a = w0 - PATH[0], b = w1 - PATH[1]; return P * (a * a + a * b + b * b); }
  /* clear-zone label placement, as T4a fix wave 2 (PM6) */
  function segHit(q, x1, y1, x2, y2) {
    if (Math.max(x1, x2) < q[0] || Math.min(x1, x2) > q[2] || Math.max(y1, y2) < q[1] || Math.min(y1, y2) > q[3]) return false;
    if (x1 >= q[0] && x1 <= q[2] && y1 >= q[1] && y1 <= q[3]) return true;
    if (x2 >= q[0] && x2 <= q[2] && y2 >= q[1] && y2 <= q[3]) return true;
    var E = [[q[0], q[1], q[2], q[1]], [q[2], q[1], q[2], q[3]], [q[2], q[3], q[0], q[3]], [q[0], q[3], q[0], q[1]]];
    function cr(ax, ay, bx, by, cx, cy) { return (bx - ax) * (cy - ay) - (by - ay) * (cx - ax); }
    for (var k = 0; k < 4; k++) { var u = E[k], d1 = cr(x1, y1, x2, y2, u[0], u[1]), d2 = cr(x1, y1, x2, y2, u[2], u[3]), d3 = cr(u[0], u[1], u[2], u[3], x1, y1), d4 = cr(u[0], u[1], u[2], u[3], x2, y2); if (d1 * d2 <= 0 && d3 * d4 <= 0) return true; }
    return false;
  }
  function boxHits(q, obs) {
    for (var i = 0; i < obs.length; i++) { var o = obs[i];
      if (o.box) { if (!(q[2] < o.box[0] || q[0] > o.box[2] || q[3] < o.box[1] || q[1] > o.box[3])) return true; continue; }
      for (var j = 1; j < o.xs.length; j++) if (segHit(q, o.xs[j - 1], o.ys[j - 1], o.xs[j], o.ys[j])) return true; }
    return false;
  }
  function place(w, hh, lim, obs, score) {
    var best = null, bs = Infinity, P = 4;
    for (var y = lim[1]; y + hh <= lim[3]; y += 2) for (var x = lim[0]; x + w <= lim[2]; x += 3) {
      var sc = score(x, y); if (sc >= bs) continue;
      if (boxHits([x - P, y - P, x + w + P, y + hh + P], obs)) continue;
      bs = sc; best = [x, y];
    }
    return best;
  }
  function lw(g, s) { var c = g.ctx; c.font = 'bold ' + AUI.FONT; return c.measureText(s.replace(/<[^>]+>/g, '')).width * 1.04 + 2; }
  /* fix wave 3 (R2-M1, ruling 47, P42): the w-plane always keeps its usual linear window [-0.3, 1.5] x [-0.6, 1.2]
     around the bowl, and nothing is drawn outside it. When the taps swing past the frame, the parts of that early
     swing that cross the frame are drawn faint and thin, and the final approach (from the last time the path comes
     back in) is drawn bold; a small edge marker shows where the path leaves toward its farthest point, labelled with
     the size it reaches. A run that blows up is drawn the same way and ends at a red diverged mark where it leaves the
     frame for good. The dB window grows to the trace's highest level, up to the blow-up sample for a run that blows up,
     so its red dot sits at the sample the readout names (R2-m1). */
  var LIM = { a0: -0.3, a1: 1.5, b0: -0.6, b1: 1.2 }, SP = 1.8, LEV = [[0.447, 0.258], [0.775, 0.447], [1.122, 0.648]], CAP = 1e3, RED = '#c0392b', ORG = '#a3540f', NEAR = 0.75;
  function inRange(a, b) { return isFinite(a) && isFinite(b) && Math.max(Math.abs(a), Math.abs(b)) <= CAP; }
  function inLim(a, b) { return a >= LIM.a0 && a <= LIM.a1 && b >= LIM.b0 && b <= LIM.b1; }
  /* swing: a run that does not blow up leaves the usual window on the way; big: the largest tap size it reaches */
  function viewOf(S) {
    var big = 0, out = false;
    for (var i = 0; i < S.W0.length; i++) { var a = S.W0[i], b = S.W1[i]; if (!inRange(a, b)) continue;
      big = Math.max(big, Math.abs(a), Math.abs(b)); if (!inLim(a, b)) out = true; }
    return { swing: S.div === null && out, big: big };
  }
  /* the dB window: -60 up to the highest level the run reaches (for a run that blows up, up to its blow-up sample), at least 20 */
  function dbOf(S) {
    var mx = -Infinity, LV = [];
    for (var i = 0; i < S.W0.length; i++) { var lv = 10 * Math.log10(excess(S.W0[i], S.W1[i], S.P) + 1e-300); if (!isFinite(lv)) lv = 999; LV.push(lv); if (lv < 999) mx = Math.max(mx, lv); }
    return { LV: LV, top: Math.max(20, Math.ceil((mx + 1) / 10) * 10) };
  }
  function frameA(g) {
    var t = 30, b = 26 + (g.leg || 24), side = Math.min(g.h - t - b, g.w - 64), l = Math.max(44, Math.floor((g.w - side) / 2));
    return { l: l, t: t, r: l + side, b: t + side, X: function (v) { return l + (v - LIM.a0) / SP * side; }, Y: function (v) { return t + side - (v - LIM.b0) / SP * side; } };
  }
  /* one segment clipped to the frame (Liang-Barsky), in pixels; null when it misses the frame */
  function clipSeg(F, p, q) {
    var t0 = 0, t1 = 1, dx = q[0] - p[0], dy = q[1] - p[1], P = [-dx, dx, -dy, dy], Q = [p[0] - F.l, F.r - p[0], p[1] - F.t, F.b - p[1]];
    for (var k = 0; k < 4; k++) { if (P[k] === 0) { if (Q[k] < 0) return null; continue; } var t = Q[k] / P[k]; if (P[k] < 0) t0 = Math.max(t0, t); else t1 = Math.min(t1, t); }
    return t0 > t1 ? null : [p[0] + t0 * dx, p[1] + t0 * dy, p[0] + t1 * dx, p[1] + t1 * dy];
  }
  /* the path up to sample k: faint segments (the early swing, clipped to the frame), the bold stretch (the in-frame
     run that ends at the last in-frame sample; for a settling run that swung out, only from the last sample farther
     than NEAR = 0.75 from the target, about the start's distance), exit (where a run that blows up leaves for good) and edge (where the
     path leaves toward its farthest point, for a settling run that swings out) */
  function pathParts(S, k, F) {
    var n = Math.min(k, S.W0.length - 1), Pt = [[F.X(0), F.Y(0)]], ins = [true], i;
    for (i = 1; i <= n; i++) {
      var a = S.W0[i], b = S.W1[i];
      if (!isFinite(a)) a = S.W0[i - 1] * 1e6 || 1e6; if (!isFinite(b)) b = S.W1[i - 1] * 1e6 || 1e6;
      Pt.push([F.X(a), F.Y(b)]); ins.push(inRange(S.W0[i], S.W1[i]) && inLim(S.W0[i], S.W1[i]));
    }
    var lastIn = 0, j0 = 0, cs;
    for (i = n; i >= 0; i--) if (ins[i]) { lastIn = i; break; }
    for (i = lastIn; i > 0 && ins[i - 1]; i--); j0 = i;   /* the bold stretch is samples j0..lastIn */
    if (S.div === null && j0 > 0)   /* a settling run that swung out: its final approach starts at the last sample more than NEAR from the target, so the in-frame jumps of the swing stay faint too */
      for (i = lastIn; i > j0; i--) if (Math.hypot(S.W0[i] - PATH[0], S.W1[i] - PATH[1]) > NEAR) { j0 = i; break; }
    var faint = [], bx = [], by = [], exit = null, edge = null;
    for (i = 1; i < j0; i++) { cs = clipSeg(F, Pt[i - 1], Pt[i]); if (cs) faint.push(cs); }
    if (j0 > 0) { cs = clipSeg(F, Pt[j0 - 1], Pt[j0]); if (cs) { faint.push(cs); if (!ins[j0 - 1]) { bx.push(cs[2]); by.push(cs[3]); } } }
    for (i = j0; i <= lastIn; i++) { bx.push(Pt[i][0]); by.push(Pt[i][1]); }
    if (lastIn < n) { cs = clipSeg(F, Pt[lastIn], Pt[lastIn + 1]); if (cs) { exit = [cs[2], cs[3]]; bx.push(cs[2]); by.push(cs[3]); } }
    if (S.div === null && j0 > 0) {   /* the farthest sample, and the last in-frame sample before it */
      var far = 0, fb = -1;
      for (i = 1; i <= n; i++) { var m = Math.max(Math.abs(S.W0[i]), Math.abs(S.W1[i])); if (!ins[i] && m > fb) { fb = m; far = i; } }
      for (i = far - 1; i >= 0 && !ins[i]; i--);
      cs = clipSeg(F, Pt[i], Pt[i + 1]); if (cs) edge = { pt: [cs[2], cs[3]], from: Pt[i], size: fb };
    }
    return { faint: faint, xs: bx, ys: by, exit: exit, edge: edge };
  }
  function fmtTick(v) { return v < 0 ? MN + (-v).toLocaleString('en-US') : v.toLocaleString('en-US'); }
  function about(v) { return v >= 10 ? Math.round(+v.toPrecision(2)).toLocaleString('en-US') : v.toFixed(1); }
  function plotA(S, k) {
    var pw = cA.parentElement.clientWidth, leg = 4 + 20 * legRows(pw), g = AUI.setup(cA, Math.min(300, Math.max(200, pw - 64) + 56) + leg); g.leg = leg;
    var F = frameA(g), c = g.ctx, obs = [], lim = [F.l + 2, F.t + 2, F.r - 2, F.b - 2];
    c.fillStyle = '#fbfcfd'; c.fillRect(F.l, F.t, F.r - F.l, F.b - F.t); c.strokeStyle = '#d5dbe1'; c.lineWidth = 1; c.strokeRect(F.l, F.t, F.r - F.l, F.b - F.t);
    c.fillStyle = '#555'; c.font = 'bold ' + AUI.FONT; c.textAlign = 'left'; c.fillText('learning the speakerphone\u2019s echo path', Math.max(4, F.l - 40), 18); c.font = AUI.FONT;
    var u = [Math.SQRT1_2, -Math.SQRT1_2], v = [Math.SQRT1_2, Math.SQRT1_2];
    c.save(); c.beginPath(); c.rect(F.l, F.t, F.r - F.l, F.b - F.t); c.clip();
    LEV.forEach(function (L) {
      var xs = [], ys = [];
      for (var q = 0; q <= 72; q++) { var th = 2 * Math.PI * q / 72, a = PATH[0] + L[0] * Math.cos(th) * u[0] + L[1] * Math.sin(th) * v[0], b = PATH[1] + L[0] * Math.cos(th) * u[1] + L[1] * Math.sin(th) * v[1]; xs.push(F.X(a)); ys.push(F.Y(b)); }
      AUI.path(g, xs, ys, '#9dbbd2', 1.4); obs.push({ soft: 1, xs: xs, ys: ys });
    });
    c.restore();
    [0, 0.6, 1.2].forEach(function (t) { AUI.tick(g, F, F.X(t), fmtTick(t)); if (F.Y(t) >= F.t + 24) AUI.tick(g, F, F.Y(t), fmtTick(t), true); });
    AUI.label(g, '<var>w</var><sub>0</sub>', F.r, F.b + 18, '#555', 'right'); AUI.label(g, '<var>w</var><sub>1</sub>', F.l - 8, F.t + 14, '#555', 'right');
    var P = pathParts(S, k, F);
    c.save(); c.beginPath(); c.rect(F.l, F.t, F.r - F.l, F.b - F.t); c.clip();
    c.globalAlpha = 0.15; P.faint.forEach(function (s) { AUI.path(g, [s[0], s[2]], [s[1], s[3]], ORG, 1); obs.push({ soft: 1, xs: [s[0], s[2]], ys: [s[1], s[3]] }); }); c.globalAlpha = 1;
    AUI.path(g, P.xs, P.ys, ORG, 1.8);
    c.restore();
    obs.push({ xs: P.xs, ys: P.ys });
    c.fillStyle = '#2c3e50'; c.beginPath(); c.arc(F.X(0), F.Y(0), 4.5, 0, 2 * Math.PI); c.fill();
    var sx = F.X(PATH[0]), sy = F.Y(PATH[1]);
    c.fillStyle = '#0e6b59'; c.beginPath(); c.arc(sx, sy, 6, 0, 2 * Math.PI); c.fill(); obs.push({ box: [sx - 7, sy - 7, sx + 7, sy + 7] });
    obs.push({ box: [F.X(0) - 6, F.Y(0) - 6, F.X(0) + 6, F.Y(0) + 6] });
    var done = k >= S.W0.length - 1;
    g.marks = {};
    if (P.exit && done && S.div !== null) g.marks.div = divMark(g, P.exit, lim, obs);
    if (P.edge && done) g.marks.edge = edgeMark(g, P.edge, F, lim, obs);
    /* legend row under the plot */
    var x = 8, y = F.b + 44;
    legend().forEach(function (e) {
      var w = 16 + lw(g, e[1]);
      if (x > 8 && x + w > g.w - 4) { x = 8; y += 20; }
      if (e[0] === 'dot') { c.fillStyle = e[2]; c.beginPath(); c.arc(x + 5, y - 5, 5, 0, 2 * Math.PI); c.fill(); }
      else { c.strokeStyle = e[2]; c.lineWidth = 1.6; c.beginPath(); c.ellipse(x + 5, y - 5, 6, 3.5, -Math.PI / 4, 0, 2 * Math.PI); c.stroke(); }
      AUI.label(g, e[1], x + 14, y, e[0] === 'dot' ? e[2] : '#555', 'left', true); x += w + 14;
    });
    cA.__marks = g.marks; cA.__bold = { xs: P.xs, ys: P.ys }; cA.__frame = [F.l, F.t, F.r, F.b]; cA.__dots = [[F.X(0), F.Y(0)], [sx, sy]];
  }
  /* a label box next to a point: within R px of it and clear of every line, then clear of the bold line and dots only
     (the halo covers a faint line), then anywhere in the frame clear of those */
  function nearPlace(w, hh, lim, pt, obs, R) {
    var sc = function (qx, qy) { return Math.hypot(Math.max(qx - pt[0], 0, pt[0] - qx - w), Math.max(qy - pt[1], 0, pt[1] - qy - hh)); };
    var L = [Math.max(lim[0], pt[0] - R - w), Math.max(lim[1], pt[1] - R - hh), Math.min(lim[2], pt[0] + R + w), Math.min(lim[3], pt[1] + R + hh)];
    var hard = obs.filter(function (o) { return !o.soft; });
    return place(w, hh, L, obs, sc) || place(w, hh, L, hard, sc) || place(w, hh, lim, hard, sc);
  }
  /* the red diverged mark: a dot where the line stops, and the word inside the frame against it (R2-m2) */
  function divMark(g, pt, lim, obs) {
    var c = g.ctx, x = Math.max(lim[0] + 4, Math.min(lim[2] - 4, pt[0])), y = Math.max(lim[1] + 4, Math.min(lim[3] - 4, pt[1]));
    c.fillStyle = RED; c.beginPath(); c.arc(x, y, 5, 0, 2 * Math.PI); c.fill();
    var dw = lw(g, 'diverged'), o2 = obs.concat([{ box: [x - 6, y - 6, x + 6, y + 6] }]), pd = nearPlace(dw, 15, lim, [x, y], o2, 48);
    if (pd) AUI.label(g, 'diverged', pd[0], pd[1] + 12, RED, 'left', true);
    return { dot: [x, y], box: pd ? [pd[0], pd[1], pd[0] + dw, pd[1] + 15] : null };
  }
  /* where a settling run leaves the frame toward its farthest point: a small arrowhead on the edge, pointing out, and its size */
  function edgeMark(g, E, F, lim, obs) {
    var c = g.ctx, p = E.pt, dx = p[0] - E.from[0], dy = p[1] - E.from[1], L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
    var tx = Math.max(F.l + 1, Math.min(F.r - 1, p[0])), ty = Math.max(F.t + 1, Math.min(F.b - 1, p[1])), bx = tx - 9 * dx, by = ty - 9 * dy;
    c.fillStyle = '#7a3d0a'; c.beginPath(); c.moveTo(tx, ty); c.lineTo(bx - 5 * dy, by + 5 * dx); c.lineTo(bx + 5 * dy, by - 5 * dx); c.closePath(); c.fill();
    var box = [Math.min(tx, bx) - 6, Math.min(ty, by) - 6, Math.max(tx, bx) + 6, Math.max(ty, by) + 6], o2 = obs.concat([{ box: box }]);
    /* the label against the arrowhead: one line, then two lines, within 48 px and clear of every line, then clear of
       the bold line and dots only (its halo covers the faint swing); one line anywhere in the frame only as a last resort */
    var A = about(E.size), C = [['swings out to about ' + A + ' first'], ['swings out to', 'about ' + A + ' first']], ctr = [(tx + bx) / 2, (ty + by) / 2];
    var hard = o2.filter(function (o) { return !o.soft; }), pd = null, lines = null, w = 0, hh = 0;
    function fit(Ls, R, ob, L0) { var ww = Math.max.apply(null, Ls.map(function (t) { return lw(g, t); })), h2 = 15 + 17 * (Ls.length - 1);
      if (ww > lim[2] - lim[0]) return false;
      var sc = function (qx, qy) { return Math.hypot(Math.max(qx - ctr[0], 0, ctr[0] - qx - ww), Math.max(qy - ctr[1], 0, ctr[1] - qy - h2)); };
      var L = L0 || [Math.max(lim[0], ctr[0] - R - ww), Math.max(lim[1], ctr[1] - R - h2), Math.min(lim[2], ctr[0] + R + ww), Math.min(lim[3], ctr[1] + R + h2)];
      var p = place(ww, h2, L, ob, sc); if (p) { pd = p; lines = Ls; w = ww; hh = h2; } return !!p; }
    fit(C[0], 48, o2) || fit(C[1], 48, o2) || fit(C[0], 48, hard) || fit(C[1], 48, hard) || fit(C[0], 0, hard, lim) || fit(C[1], 0, hard, lim);
    if (pd) lines.forEach(function (t, q) { AUI.label(g, t, pd[0], pd[1] + 12 + 17 * q, '#7a3d0a', 'left', true); });
    return { tip: [tx, ty], arrow: box, box: pd ? [pd[0], pd[1], pd[0] + w, pd[1] + hh] : null, text: pd ? lines.join(' ') : null };
  }
  function legend() {
    return [['dot', 'true echo path', '#0e6b59'], ['dot', 'start', '#2c3e50'], ['ring', 'error bowl', '#9dbbd2']];
  }
  function legRows(w) {
    var m = document.createElement('canvas').getContext('2d'), x = 8, rows = 1; m.font = 'bold ' + AUI.FONT;
    legend().forEach(function (t) { var ww = 16 + m.measureText(t[1]).width * 1.04 + 2; if (x > 8 && x + ww > w - 4) { x = 8; rows++; } x += ww + 14; });
    return rows;
  }
  function plotB(S, k) {
    var D = S.db, top = D.top, g = AUI.setup(cB, 140), F = AUI.frame(g, { l: 44, r: 12, t: 26, b: 40 }, [0, Math.log10(N)], [-60, top]), c = g.ctx, LX = function (i) { return F.X(Math.log10(Math.max(1, i))); };
    AUI.axes(g, F, '', '');
    c.fillStyle = '#555'; c.textAlign = 'center'; c.fillText('sample number, log scale', (F.l + F.r) / 2, F.b + 34); c.textAlign = 'left';
    c.fillStyle = '#555'; c.font = 'bold ' + AUI.FONT; c.textAlign = 'left'; c.fillText('leftover echo, dB', F.l, F.t - 9); c.font = AUI.FONT;
    [1, 10, 100, 1000].forEach(function (t) { AUI.tick(g, F, LX(t), t.toLocaleString('en-US')); });
    for (var d = -60; d <= top; d += 30) AUI.tick(g, F, F.Y(d), d === 0 ? '0' : (d < 0 ? MN + (-d) : String(d)), true);
    var xs = [], ys = [], n = Math.min(k, S.W0.length - 1), LV = D.LV, last = 0, i;
    for (i = 0; i < LV.length; i++) if (LV[i] >= -60) last = i;
    /* the trace stops at the -60 dB floor once it stays under it; a brief dip under the floor is drawn along the floor.
       The top is the run's highest level, so the trace stays in the frame to its last sample (a blow-up sample that
       is not even finite is drawn at the top edge) */
    for (i = 0; i <= Math.min(n, last + 1); i++) { xs.push(LX(i)); ys.push(F.Y(Math.min(top, Math.max(-60, LV[i])))); }
    AUI.path(g, xs, ys, ORG, 1.8);
    cB.__marks = {}; cB.__frame = [F.l, F.t, F.r, F.b]; cB.__trace = { xs: xs, ys: ys }; cB.__divx = S.div !== null ? LX(S.div) : null;
    if (S.div !== null && n >= S.W0.length - 1 && xs.length) cB.__marks.div = divMark(g, [xs[xs.length - 1], ys[ys.length - 1]], [F.l + 2, F.t + 2, F.r - 2, F.b - 2], [{ xs: xs, ys: ys }]);
  }
  function fmtMu(m) { return m.toFixed(3); }
  function verdict(S) {
    var lim = 1 / (2 * S.P), side = S.mu < lim ? 'below' : (S.mu > lim ? 'above' : 'at');
    /* P87: one outcome in words (whether the taps settle or diverge); the mark is named in words */
    var m = 'The step sits ' + side + ' the mark <var>\\(1/\\operatorname{tr} R\\)</var>.';
    if (S.div !== null) return 'Diverged. ' + m;
    var sw = S.view.swing ? ' On the way a tap swings far outside the plot before it settles.' : '';
    if (S.settle !== null) return 'Settled on the true echo path.' + sw + ' ' + m;
    return 'Still learning at the end of the run.' + sw + ' ' + m;
  }
  /* the purple tick sits on the slider at mu = 1/tr R; the arrow under it points at it, and the words sit under the
     arrow, centred on it and kept inside the tool (two short lines when one line does not fit) */
  var arrow = document.getElementById('afArrow');
  function placeMark(P) {
    var lim = 1 / (2 * P), f = (lim * 200 - 1) / 199, W = trk.clientWidth, x = 8 + f * (W - 16);
    tick.style.left = x + 'px';
    var off = trk.getBoundingClientRect().left - row.getBoundingClientRect().left, rw = row.clientWidth, ax = off + x;
    arrow.style.left = (ax - arrow.offsetWidth / 2) + 'px';
    mark.innerHTML = '<var>\\(1/\\operatorname{tr} R\\)</var>, safe on average, not for every run';
    if (window.siteMath) siteMath.typeset(mark);
    if (mark.offsetWidth > rw) { mark.innerHTML = '<var>\\(1/\\operatorname{tr} R\\)</var>, safe on average,<br>not for every run'; if (window.siteMath) siteMath.typeset(mark); }
    var mw = mark.offsetWidth;
    mark.style.left = Math.max(0, Math.min(rw - mw, ax - mw / 2)) + 'px';
    row.style.minHeight = (mark.offsetTop + mark.offsetHeight + 2) + 'px';
  }
  var cur = null, raf = null;
  function render(k) { plotA(cur, k); plotB(cur, k); }
  function finish() { raf = null; render(N); rd.innerHTML = verdict(cur); if (window.siteMath) siteMath.typeset(rd); fig.setAttribute('data-done', '1'); }
  function update(animate) {
    var mu = (+sMu.value) / 200, P = POW[+sPw.value];
    placeMark(P);
    cur = model(mu, P);
    if (raf) cancelAnimationFrame(raf);
    if (!animate) { finish(); return; }
    fig.setAttribute('data-done', '0');
    var t0 = null, last = cur.W0.length - 1, DUR = Math.max(500, 1400 * last / N);
    function frameF(ts) {
      if (t0 === null) t0 = ts;
      var k = Math.round(last * Math.min(1, (ts - t0) / DUR));
      if (k >= last) { finish(); return; }
      render(k); rd.innerHTML = 'Learning\u2026';
      raf = requestAnimationFrame(frameF);
    }
    raf = requestAnimationFrame(frameF);
  }
  /* only a reader's own input replays the run; the page's readout-height sweep sends script events, which draw the result at once (fix wave 2, Nm11) */
  sMu.addEventListener('input', function (ev) { update(ev.isTrusted); });
  sPw.addEventListener('input', function (ev) { update(ev.isTrusted); });
  AUI.onResize(function () { placeMark(POW[+sPw.value]); if (!raf) render(N); });
  update(false);
})();
