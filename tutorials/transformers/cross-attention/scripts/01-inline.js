
  /* twoStreams (P86 rev2): drag the French query through a toy 2-D key space; the softmax weights over the five English keys and the weighted sum of their values recompute live. */
  (function () {
    var root = document.getElementById('twoStreams');
    if (!root) return;
    var NS = 'http://www.w3.org/2000/svg';
    /* xa-const-start */ var XA = {"EN": ["the", "black", "cat", "is", "sleeping"], "FR": ["le", "chat", "noir", "dort"], "KEY_DEG": [162, 90, 18, 306, 234], "KN": 2.0, "QMAX": 2.0, "DK": 2, "PRESET": {"le": [165, 1.7], "chat": [25, 1.8], "noir": [95, 1.9], "dort": [249, 1.8]}, "V": [[0.9, 0.1, 0.1, 0.3], [0.1, 0.9, 0.3, 0.1], [0.3, 0.1, 0.9, 0.5], [0.5, 0.3, 0.1, 0.1], [0.1, 0.3, 0.5, 0.9]], "SNAP": 0.3, "STEP_DEG": 4, "STEP_LEN": 0.1, "PG_LEN": 0.5, "ARROW_MIN": 30, "GROUP_TOL": 1e-12, "VCH_PAD": 3, "CX": 200, "CY": 194, "S": 48, "R_HANDLE": 16, "R_HIT": 116, "COLX": [40, 118, 196, 274, 352], "BAR_TOP": 372, "BAR_H": 80, "BAR_W": 32, "VAL_TOP": 508, "VAL_W": 16, "VAL_H": 22, "OUT_TOP": 566, "OUT_W": 36, "OUT_H": 30, "OUT_GAP": 2, "OUT_X0": 125.0, "GRAB_PX": 22, "SLOP_PX": 3}; /* xa-const-end */
    /* xa-pure-start */
    var RAD = Math.PI / 180;
    var K = XA.KEY_DEG.map(function (a) { return [XA.KN * Math.cos(a * RAD), XA.KN * Math.sin(a * RAD)]; });
    function qpol(deg, r) { return [r * Math.cos(deg * RAD), r * Math.sin(deg * RAD)]; }
    function weights(q) {
      var s = K.map(function (k) { return (k[0] * q[0] + k[1] * q[1]) / Math.sqrt(XA.DK); });
      var m = Math.max.apply(null, s);
      var e = s.map(function (x) { return Math.exp(x - m); });
      var z = 0; for (var i = 0; i < e.length; i++) z += e[i];
      return e.map(function (x) { return x / z; });
    }
    function output(w) {
      var o = [];
      for (var c = 0; c < 4; c++) { var t = 0; for (var j = 0; j < w.length; j++) t += w[j] * XA.V[j][c]; o.push(t); }
      return o;
    }
    /* percent shares, used only to find the top word: largest remainder, sum 100, equal weights stay equal (sim pcts) */
    function pcts(w) {
      var n = w.length, fl = [], rem = [], g = [], left = 100, i, k, m;
      for (i = 0; i < n; i++) { fl.push(Math.floor(w[i] * 100)); rem.push(w[i] * 100 - fl[i]); left -= fl[i]; }
      for (i = 0; i < n; i++) { g.push(i); for (k = 0; k < i; k++) { if (Math.abs(w[k] - w[i]) <= XA.GROUP_TOL) { g[i] = k; break; } } }
      var best = -1, bestSum = -1;
      for (var pass = 0; pass < 2 && best < 0; pass++) {
        for (m = 0; m < (1 << n); m++) {
          var c = 0, sm = 0, ok = true;
          for (i = 0; i < n; i++) { if ((m >> i) & 1) { c++; sm += rem[i]; } }
          if (c !== left) continue;
          if (pass === 0) { for (i = 0; i < n; i++) { if (((m >> i) & 1) !== ((m >> g[i]) & 1)) { ok = false; break; } } }
          if (ok && sm > bestSum + 1e-12) { best = m; bestSum = sm; }
        }
      }
      var out = [];
      for (i = 0; i < n; i++) out.push(fl[i] + ((best >> i) & 1));
      return out;
    }
    function topSet(p) {
      var m = Math.max.apply(null, p), t = [];
      for (var i = 0; i < p.length; i++) if (p[i] >= m - 1e-12) t.push(i);
      return t;
    }
    function joinWords(a) { return a.length === 1 ? a[0] : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
    function readout(name, q) {
      if (q[0] === 0 && q[1] === 0) return 'at the centre every word gets an equal share';
      var w = weights(q), p = pcts(w), T = topSet(w);
      if (T.length === 1) return (name ? 'the ' + name + ' preset' : 'this query') + ' puts most on ' + XA.EN[T[0]] + ', ' + p[T[0]] + ' percent';
      return joinWords(T.map(function (k) { return XA.EN[k]; })) + ' share most, ' + p[T[0]] + ' percent each';
    }
    /* keys on the handle: returns [angle, length], or null for a key the tool does not handle */
    function keyStep(ang, len, k) {
      if (k === 'ArrowLeft' || k === 'ArrowRight') {
        if (len === 0) len = XA.SNAP;
        ang += (k === 'ArrowLeft' ? 1 : -1) * XA.STEP_DEG;
      } else if (k === 'ArrowUp') len = len === 0 ? XA.SNAP : Math.min(XA.QMAX, len + XA.STEP_LEN);
      else if (k === 'ArrowDown') len = len - XA.STEP_LEN < XA.SNAP - 1e-9 ? 0 : len - XA.STEP_LEN;
      else if (k === 'PageUp') len = Math.min(XA.QMAX, Math.max(XA.SNAP, len + XA.PG_LEN));
      else if (k === 'PageDown') len = len - XA.PG_LEN < XA.SNAP - 1e-9 ? 0 : len - XA.PG_LEN;
      else if (k === 'Home') len = 0;
      else if (k === 'End') len = XA.QMAX;
      else if (k === ' ' || k === 'Spacebar') return [ang, len];
      else return null;
      ang = ((ang % 360) + 360) % 360;
      len = Math.round(len * 1e9) / 1e9;
      if (len === 0) len = 0;
      return [ang, len];
    }
    /* xa-pure-end */
    var svg = document.getElementById('xaSvg'), out = document.getElementById('tsReadout');
    var handle = document.getElementById('xaHandle'), hit = document.getElementById('xaHit');
    var gKeys = document.getElementById('xaKeys'), gQ = document.getElementById('xaQry');
    var gHeads = document.getElementById('xaKeyHeads');
    var gChip = document.getElementById('xaChip'), gBars = document.getElementById('xaBars');
    var gVals = document.getElementById('xaVals'), gOut = document.getElementById('xaOut');
    var btns = Array.prototype.slice.call(root.querySelectorAll('button[data-fr]'));
    function el(tag, attrs, text) {
      var e = document.createElementNS(NS, tag);
      for (var k in attrs) e.setAttribute(k, attrs[k]);
      if (text !== undefined) e.textContent = text;
      return e;
    }
    function f1(x) { return (Math.round(x * 100) / 100).toString(); }
    var CX = XA.CX, CY = XA.CY, S = XA.S;
    /* static parts, built once */
    /* key shafts under the handle; their heads in a layer above it, so the handle never hides a head */
    XA.KEY_DEG.forEach(function (a) {
      var R = S * XA.KN - 8, c = Math.cos(a * RAD), s = -Math.sin(a * RAD);
      gKeys.appendChild(el('line', { x1: CX, y1: CY, x2: f1(CX + R * c), y2: f1(CY + R * s),
        style: 'stroke:var(--fig-amber);stroke-width:2.5px' }));
      var bx = CX + (R - 2) * c, by = CY + (R - 2) * s, tx = CX + (R + 8) * c, ty = CY + (R + 8) * s;
      gHeads.appendChild(el('path', { d: 'M' + f1(tx) + ',' + f1(ty) + ' L' + f1(bx - 5 * s) + ',' + f1(by + 5 * c) +
        ' L' + f1(bx + 5 * s) + ',' + f1(by - 5 * c) + ' z', 'class': 'xa-head',
        style: 'fill:var(--fig-amber);stroke:var(--fig-panel);stroke-width:1px;stroke-linejoin:round' }));
    });
    var qLine = el('line', { x1: CX, y1: CY, x2: CX, y2: CY, 'marker-end': 'url(#xaQ)',
      style: 'stroke:var(--fig-violet);stroke-width:3.5px;stroke-linecap:round' });
    gQ.appendChild(qLine);
    /* white direction stub inside the handle, for lengths too short for the violet arrow */
    var stub = el('line', { x1: CX, y1: CY, x2: CX, y2: CY, 'marker-end': 'url(#xaW)',
      style: 'stroke:var(--fig-panel);stroke-width:2.5px;stroke-linecap:round;pointer-events:none;display:none' });
    svg.appendChild(stub);
    var chips = XA.EN.map(function () {
      var c = el('rect', { x: 0, y: 0, width: 0, height: 0, rx: 4, style: 'fill:var(--fig-teal-fill);display:none' });
      gChip.appendChild(c); return c;
    });
    var barFill = [], barPct = [];
    XA.COLX.forEach(function (x) {
      gBars.appendChild(el('rect', { x: x - XA.BAR_W / 2, y: XA.BAR_TOP, width: XA.BAR_W, height: XA.BAR_H, style: 'fill:var(--fig-panel)' }));
      var b = el('rect', { x: x - XA.BAR_W / 2, y: XA.BAR_TOP + XA.BAR_H, width: XA.BAR_W, height: 0, style: 'fill:var(--fig-teal)' });
      var p = el('text', { x: x, y: XA.BAR_TOP + XA.BAR_H + 20, 'text-anchor': 'middle', 'class': 'xa-b', style: 'fill:var(--fig-teal)' }, '');
      gBars.appendChild(b); gBars.appendChild(p); barFill.push(b); barPct.push(p);
    });
    /* value rows: the same chip frames the top word's row; a card-coloured underlay keeps the cell shading true */
    var P = XA.VCH_PAD;
    var vchips = XA.COLX.map(function (x, j) {
      var c = el('rect', { x: x - 33.5 - P, y: XA.VAL_TOP - P, width: 67 + 2 * P, height: XA.VAL_H + 2 * P, rx: 4,
        style: 'fill:var(--fig-teal-fill);display:none' });
      gVals.appendChild(c);
      gVals.appendChild(el('rect', { x: x - 33.5, y: XA.VAL_TOP, width: 67, height: XA.VAL_H, style: 'fill:var(--fig-bg)' }));
      XA.V[j].forEach(function (v, c2) {
        gVals.appendChild(el('rect', { x: x - 33.5 + c2 * (XA.VAL_W + 1), y: XA.VAL_TOP, width: XA.VAL_W, height: XA.VAL_H,
          style: 'fill:var(--fig-teal);fill-opacity:' + v + ';stroke:var(--fig-border);stroke-width:1px' }));
        gVals.appendChild(el('text', { x: x - 33.5 + c2 * (XA.VAL_W + 1) + XA.VAL_W / 2, y: XA.VAL_TOP + XA.VAL_H / 2 + 3.5,
          'text-anchor': 'middle', style: 'font-size:11.5px;font-weight:400;fill:var(--fig-ink);stroke:var(--fig-bg);stroke-width:1.2px;paint-order:stroke' },
          v.toFixed(2).slice(1)));
      });
      return c;
    });
    var outCells = [0, 1, 2, 3].map(function (c) {
      var r = el('rect', { x: XA.OUT_X0 + c * (XA.OUT_W + XA.OUT_GAP), y: XA.OUT_TOP, width: XA.OUT_W, height: XA.OUT_H,
        style: 'fill:var(--fig-teal);fill-opacity:0.5;stroke:var(--fig-border);stroke-width:1px' });
      gOut.appendChild(r); return r;
    });
    var outNums = [0, 1, 2, 3].map(function (c) {
      var t = el('text', { x: XA.OUT_X0 + c * (XA.OUT_W + XA.OUT_GAP) + XA.OUT_W / 2, y: XA.OUT_TOP + XA.OUT_H / 2 + 3.5,
        'text-anchor': 'middle', style: 'font-size:11.5px;font-weight:400;fill:var(--fig-ink);stroke:var(--fig-bg);stroke-width:1.2px;paint-order:stroke' }, '');
      gOut.appendChild(t); return t;
    });
    /* state: stored angle (degrees) and length; a preset name while one is active */
    var ang = XA.PRESET.chat[0], len = XA.PRESET.chat[1], active = 'chat';
    function stateQ() { return len > 0 ? qpol(ang, len) : [0, 0]; }
    function strongWord(k) { return '<span style="color:var(--fig-amber)">' + XA.EN[k] + '</span>'; }
    function draw() {
      var q = stateQ(), w = weights(q), o = output(w), centre = len === 0;
      var p = pcts(w), T = centre ? [] : topSet(w);
      var L = S * len, ux = Math.cos(ang * RAD), uy = -Math.sin(ang * RAD);
      var hx = CX + S * q[0], hy = CY - S * q[1];
      handle.setAttribute('cx', f1(hx)); handle.setAttribute('cy', f1(hy));
      handle.classList.toggle('xa-ring', L > XA.ARROW_MIN);
      if (L > XA.ARROW_MIN) {
        var e = L - 24;
        qLine.setAttribute('x2', f1(CX + e * ux)); qLine.setAttribute('y2', f1(CY + e * uy));
        qLine.style.display = '';
      } else { qLine.style.display = 'none'; }
      if (L > 0 && L <= XA.ARROW_MIN) {
        stub.setAttribute('x1', f1(hx - 6 * ux)); stub.setAttribute('y1', f1(hy - 6 * uy));
        stub.setAttribute('x2', f1(hx + 2 * ux)); stub.setAttribute('y2', f1(hy + 2 * uy));
        stub.style.display = '';
      } else { stub.style.display = 'none'; }
      w.forEach(function (x, k) {
        var h = XA.BAR_H * x;
        barFill[k].setAttribute('y', f1(XA.BAR_TOP + XA.BAR_H - h)); barFill[k].setAttribute('height', f1(h));
        barPct[k].textContent = p[k] + '%';
      });
      o.forEach(function (x, c) { outCells[c].style.fillOpacity = x.toFixed(3); outNums[c].textContent = x.toFixed(2); });
      XA.EN.forEach(function (word, k) {
        var on = T.indexOf(k) >= 0, bb = null;
        if (on) {
          try { bb = document.getElementById('xa-w_' + word).getBBox(); } catch (err) { bb = null; }
        }
        if (on && bb && bb.width > 0) {
          chips[k].setAttribute('x', f1(bb.x - 4)); chips[k].setAttribute('y', f1(bb.y - 4));
          chips[k].setAttribute('width', f1(bb.width + 8)); chips[k].setAttribute('height', f1(bb.height + 8));
          chips[k].style.display = '';
        } else { chips[k].style.display = 'none'; }
        vchips[k].style.display = on ? '' : 'none';
      });
      btns.forEach(function (b) {
        var on = b.getAttribute('data-fr') === active;
        b.classList.toggle('active', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      if (centre) out.innerHTML = 'at the centre every word gets an equal share, 20 percent each, query length 0';
      else if (T.length === 1) out.innerHTML = (active ? 'the ' + active + ' preset' : 'this query') + ' puts most on ' + strongWord(T[0]) + ', ' + p[T[0]] + ' percent, query length ' + len.toFixed(2);
      else out.innerHTML = joinWords(T.map(strongWord)) + ' share most, ' + p[T[0]] + ' percent each, query length ' + len.toFixed(2);
      handle.setAttribute('aria-valuenow', String(Math.round(ang)));
      handle.setAttribute('aria-valuetext', (centre ? 'at the centre every word gets an equal share, 20 percent each' : readout(active, q)) +
        ', angle ' + Math.round(ang) + ' degrees, length ' + len.toFixed(2));
    }
    var raf = 0;
    function schedule() { if (!raf) raf = requestAnimationFrame(function () { raf = 0; draw(); }); }
    /* pointer: a press on the handle (44 px target) grabs it with its offset and changes nothing until the
       pointer really moves; a press anywhere else in the hit disc jumps the tip there and follows */
    var drag = null;
    function svgPt(ev) {
      var m = svg.getScreenCTM(); if (!m) return null;
      var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY;
      return p.matrixTransform(m.inverse());
    }
    function setTip(ux, uy) {
      var x = (ux - CX) / S, y = (CY - uy) / S, r = Math.sqrt(x * x + y * y);
      if (r > XA.QMAX) r = XA.QMAX;
      if (r < XA.SNAP) r = 0;
      if (r > 0) ang = Math.atan2(y, x) / RAD;
      len = r; active = null;
    }
    function down(ev) {
      if (ev.button !== undefined && ev.button > 0) return;
      ev.preventDefault();
      var u = svgPt(ev), m = svg.getScreenCTM(); if (!u || !m) return;
      var sc = Math.sqrt(m.a * m.a + m.b * m.b), q = stateQ();
      var hx = CX + S * q[0], hy = CY - S * q[1];
      var dpx = Math.sqrt((u.x - hx) * (u.x - hx) + (u.y - hy) * (u.y - hy)) * sc;
      var grab = dpx <= Math.max(XA.GRAB_PX, XA.R_HANDLE * sc);
      drag = { id: ev.pointerId, ox: grab ? hx - u.x : 0, oy: grab ? hy - u.y : 0,
               sx: ev.clientX, sy: ev.clientY, moved: !grab };
      try { svg.setPointerCapture(ev.pointerId); } catch (err) {}
      try { handle.focus({ preventScroll: true }); } catch (err) {}
      if (!grab) { setTip(u.x, u.y); schedule(); }
    }
    hit.addEventListener('pointerdown', down);
    handle.addEventListener('pointerdown', down);
    /* touch-action on SVG shapes is not honoured by every browser; block the pan only where a drag starts */
    function noPan(ev) { if (ev.cancelable) ev.preventDefault(); }
    hit.addEventListener('touchstart', noPan, { passive: false });
    handle.addEventListener('touchstart', noPan, { passive: false });
    svg.addEventListener('pointermove', function (ev) {
      if (!drag || ev.pointerId !== drag.id) return;
      if (!drag.moved) {
        var dx = ev.clientX - drag.sx, dy = ev.clientY - drag.sy;
        if (dx * dx + dy * dy < XA.SLOP_PX * XA.SLOP_PX) return;
        drag.moved = true;
      }
      var u = svgPt(ev); if (!u) return;
      setTip(u.x + drag.ox, u.y + drag.oy); schedule();
    });
    function up(ev) {
      if (!drag || ev.pointerId !== drag.id) return;
      drag = null;
      try { svg.releasePointerCapture(ev.pointerId); } catch (err) {}
    }
    svg.addEventListener('pointerup', up);
    svg.addEventListener('pointercancel', up);
    /* keyboard on the handle: every handled key, Space included, keeps the page still */
    handle.addEventListener('keydown', function (ev) {
      var r = keyStep(ang, len, ev.key);
      if (!r) return;
      ev.preventDefault();
      if (ev.key === ' ' || ev.key === 'Spacebar') return;
      ang = r[0]; len = r[1]; active = null; draw();
    });
    /* presets: the same knob, set to a French word's query */
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        var f = b.getAttribute('data-fr');
        ang = XA.PRESET[f][0]; len = XA.PRESET[f][1]; active = f; draw();
      });
    });
    /* walkthrough stages: the French presets in narration order, then the centre */
    root.wtStep = function (ordinal) {
      var stages = ['noir', 'chat', 'le', 'dort', null];
      var f = stages[Math.max(0, Math.min(stages.length - 1, ordinal | 0))];
      if (f) { ang = XA.PRESET[f][0]; len = XA.PRESET[f][1]; active = f; }
      else { len = 0; active = null; }
      draw();
    };
    draw();
  })();
  