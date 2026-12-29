
  (function () {
    var root = document.getElementById('ropeShift'); if (!root) return;
    var CX = 200, CY = 138, R = 96, STEP = 40, K0 = 0;  /* both arrows start pointing the same way, as in the walkthrough */
    var s = document.getElementById('ropeS');
    var mode = 'both', cur = null, raf = null;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function target() {
      var k = +s.value, m = 1 + (mode === 'both' ? k : 0), n = 3 + k;
      return { q: m * STEP, k: K0 + n * STEP };
    }
    function pt(a, r) { var t = a * Math.PI / 180; return [CX + r * Math.cos(t), CY - r * Math.sin(t)]; }
    function setLine(id, a, r) { var p = pt(a, r), e = document.getElementById(id); e.setAttribute('x2', p[0].toFixed(1)); e.setAttribute('y2', p[1].toFixed(1)); }
    function draw(st) {
      var dd = Math.abs((((st.k - st.q) % 360) + 540) % 360 - 180); setLine('rsQ', dd < 1 ? st.q + 5 : st.q, R - 16); setLine('rsK', st.k, R - 16);
      /* labels sit outside the ring; when the arrows are close, spread the labels to at least 44 degrees apart */
      var aq = st.q, ak = st.k, g = (((ak - aq) % 360) + 540) % 360 - 180;
      if (Math.abs(g) < 44) { var mid = aq + g / 2, h = (g >= 0 ? 22 : -22); aq = mid - h; ak = mid + h; }
      function lr(a, w) { return R + 34 + w * Math.abs(Math.cos(a * Math.PI / 180)); }
      var lq = pt(aq, lr(aq, 30)), lk = pt(ak, lr(ak, 20));
      var ql = document.getElementById('rsQl'), kl = document.getElementById('rsKl');
      ql.setAttribute('x', Math.max(38, Math.min(362, lq[0])).toFixed(1)); ql.setAttribute('y', Math.max(24, Math.min(282, lq[1] + 6)).toFixed(1));
      kl.setAttribute('x', Math.max(30, Math.min(370, lk[0])).toFixed(1)); kl.setAttribute('y', Math.max(24, Math.min(282, lk[1] + 6)).toFixed(1));
      var d = (((st.k - st.q) % 360) + 540) % 360 - 180, r = 42;  /* the smaller angle from query to key */
      var p0 = pt(st.q, r), p1 = pt(st.q + d, r);
      document.getElementById('rsArc').setAttribute('d', Math.abs(d) < 0.5 ? '' : 'M' + p0[0].toFixed(1) + ',' + p0[1].toFixed(1) + ' A' + r + ',' + r + ' 0 0 ' + (d > 0 ? 0 : 1) + ' ' + p1[0].toFixed(1) + ',' + p1[1].toFixed(1));
      var sc = Math.cos(d * Math.PI / 180), bar = document.getElementById('rsBar');
      bar.setAttribute('x', (sc >= 0 ? 220 : 220 + 160 * sc).toFixed(1));
      bar.setAttribute('width', (160 * Math.abs(sc)).toFixed(1));
      bar.style.fill = sc >= 0 ? '#117a65' : '#c0392b';
    }
    function go() {
      var k0 = +s.value;
      document.getElementById('ropeSVal').textContent = k0;
      s.setAttribute('aria-valuetext', 'shift ' + k0 + (k0 === 1 ? ' position' : ' positions'));
      var pos = document.getElementById('ropePos');
      if (k0 === 0) {
        pos.textContent = 'Shift amount 0. Nothing has shifted yet, so the gap, the angle between the arrows, and the bar are as they started.';
      } else if (mode === 'both') {
        pos.textContent = 'Both tokens moved together by the same amount. Compared with shift amount 0, the gap, the angle between the arrows, and the bar are unchanged.';
      } else if (k0 === 9) {
        pos.textContent = 'Only the key moved, by 9 positions, one full turn for this pair. Compared with shift amount 0, the arrows and the bar are back where they were, even though the gap grew.';
      } else if (k0 === 12) {
        pos.textContent = 'Only the key moved, so the gap grew. Compared with shift amount 0, the angle and bar changed. The drawing is the same as at shift amount 3, one full turn earlier.';
      } else {
        pos.textContent = 'Only the key moved, so the gap grew. Compared with shift amount 0, the angle between the arrows changed and the bar moved with it.';
      }
      var tg = target();
      if (!cur || reduce) { cur = tg; draw(cur); return; }
      ['q', 'k'].forEach(function (key) {
        while (tg[key] - cur[key] > 180) tg[key] -= 360;
        while (tg[key] - cur[key] < -180) tg[key] += 360;
      });
      var from = { q: cur.q, k: cur.k }, t0 = null;
      if (raf) cancelAnimationFrame(raf);
      function frame(ts) {
        if (t0 === null) t0 = ts;
        var u = Math.min(1, (ts - t0) / 450), e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
        cur = { q: from.q + (tg.q - from.q) * e, k: from.k + (tg.k - from.k) * e };
        draw(cur);
        if (u < 1) raf = requestAnimationFrame(frame); else raf = null;
      }
      raf = requestAnimationFrame(frame);
    }
    setLine('rsGq', -12, R - 16); setLine('rsGk', 12, R - 16);
    s.addEventListener('input', go);
    Array.prototype.forEach.call(root.querySelectorAll('button[data-rm]'), function (b) {
      b.addEventListener('click', function () {
        mode = b.getAttribute('data-rm');
        Array.prototype.forEach.call(root.querySelectorAll('button[data-rm]'), function (x) {
          var on = x === b; x.classList.toggle('active', on); x.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        go();
      });
    });
    /* TOOL-1: narration stages, both tokens hold the angle, only the key
       grows the gap, nine steps of gap turn one full circle. Idempotent:
       set mode and slider outright, cancel any animation, draw at once. */
    root.wtStep = function (ordinal) {
      var stages = [{ mode: 'both', s: 3 }, { mode: 'key', s: 3 }, { mode: 'key', s: 9 }];
      var st = stages[Math.max(0, Math.min(stages.length - 1, ordinal | 0))];
      mode = st.mode; s.value = String(st.s);
      Array.prototype.forEach.call(root.querySelectorAll('button[data-rm]'), function (x) {
        var on = x.getAttribute('data-rm') === mode;
        x.classList.toggle('active', on); x.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      if (raf) cancelAnimationFrame(raf); raf = null; cur = null;
      go();
    };
    go();
  })();
  