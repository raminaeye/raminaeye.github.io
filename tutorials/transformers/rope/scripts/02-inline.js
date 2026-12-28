
  (function () {
    var root = document.getElementById('ropeWalk'); if (!root) return;
    var out = document.getElementById('ropeOutcome');
    var prev = document.getElementById('ropePrev');
    var next = document.getElementById('ropeNext');
    var dots = Array.prototype.slice.call(root.querySelectorAll('.wt-stepdot'));
    var CX = 200, CY = 105, R = 66, START = 0, STEP = 40;
    /* Angles in degrees. Step 1 both at the start, step 2 query turned by
       position 1, step 3 key turned by position 3, step 4 gap shown. */
    var STATES = [
      { q: START, k: START, gap: false, text: 'Both arrows start pointing the same way, drawn a little apart so both show. This pair turns by the same amount for each step in position.' },
      { q: START + STEP, k: START, gap: false, text: 'The query arrow turns by one position step at this pair speed.' },
      { q: START + STEP, k: START + 3 * STEP, gap: false, text: 'The key arrow turns by three position steps at this pair speed.' },
      { q: START + STEP, k: START + 3 * STEP, gap: true, text: 'The angle between the arrows is set by the gap, at this pair speed.' }
    ];
    var cur = 0;
    function pt(a, r) { var t = a * Math.PI / 180; return [CX + r * Math.cos(t), CY - r * Math.sin(t)]; }
    function setArrow(lineId, labelId, angle, labelAngle, labelR, r) {
      var p = pt(angle, r || R), e = document.getElementById(lineId);
      e.setAttribute('x2', p[0].toFixed(1)); e.setAttribute('y2', p[1].toFixed(1));
      var lp = pt(labelAngle, labelR), l = document.getElementById(labelId);
      l.setAttribute('x', Math.max(128, Math.min(322, lp[0])).toFixed(1));
      l.setAttribute('y', Math.max(14, Math.min(196, lp[1] + 6)).toFixed(1));
    }
    function render(k) {
      var st = STATES[k];
      out.innerHTML = '<span class="wt-mk">' + (k + 1) + '</span> ' + st.text;
      dots.forEach(function (d, i) { d.classList.toggle('active', i === k); if (i === k) { d.setAttribute('aria-current', 'step'); } else { d.removeAttribute('aria-current'); } });
      prev.disabled = (k === 0);
      next.disabled = (k === dots.length - 1);
      if (k === 0) {
        /* Same direction and same length. Drawn a little apart so both arrows show. */
        setArrow('rwQ', 'rwQl', st.q + 7, st.q + 34, R + 38);
        setArrow('rwK', 'rwKl', st.k - 7, st.k - 34, R + 38);
      } else if (k === 1) {
        setArrow('rwQ', 'rwQl', st.q, st.q, R + 40);
        setArrow('rwK', 'rwKl', st.k, st.k - 20, R + 38);
      } else {
        setArrow('rwQ', 'rwQl', st.q, st.q, R + 40);
        setArrow('rwK', 'rwKl', st.k, st.k, R + 40);
      }
      var arc = document.getElementById('rwGap');
      var label = document.getElementById('rwGapLabel');
      if (st.gap) {
        var p0 = pt(st.q, 40), p1 = pt(st.k, 40);
        arc.setAttribute('d', 'M' + p0[0].toFixed(1) + ',' + p0[1].toFixed(1) + ' A40,40 0 0 0 ' + p1[0].toFixed(1) + ',' + p1[1].toFixed(1));
        label.textContent = 'gap of 2 positions';
      } else {
        arc.setAttribute('d', '');
        label.textContent = '';
      }
    }
    function go(k) { cur = Math.max(0, Math.min(dots.length - 1, k)); render(cur); }
    prev.addEventListener('click', function () { go(cur - 1); });
    next.addEventListener('click', function () { go(cur + 1); });
    dots.forEach(function (d) { d.addEventListener('click', function () { go(parseInt(d.getAttribute('data-s'), 10)); }); });
    /* TOOL-1: narration ordinal names the stage directly, idempotent. */
    root.wtStep = function (ordinal) { go(ordinal | 0); };
    render(0);
  })();
  