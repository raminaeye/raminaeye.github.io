
  (function() {
    /* Toy: one picture, two views with FIXED edit directions per view, scaled by
       the strength s. Fixed directions (no reseeding per strength) make both
       readouts move one way as s grows: pixel agreement falls, scene shared falls
       later. Edits: crop (size and position), color jitter, blur, as in SimCLR. */
    var S = 96, DS = 192;
    var vo = document.getElementById('augOrig'), v1 = document.getElementById('augV1'), v2 = document.getElementById('augV2');
    [vo, v1, v2].forEach(function(cv){
      cv.width = DS; cv.height = DS;
      cv.style.width = '100%'; cv.style.maxWidth = '120px'; cv.style.height = 'auto';
    });
    var base = document.createElement('canvas'); base.width = S; base.height = S;
    (function(){
      var b = base.getContext('2d');
      b.fillStyle = '#e0f2fe'; b.fillRect(0, 0, S, S);
      b.fillStyle = '#fbbf24'; b.beginPath(); b.arc(20, 20, 12, 0, Math.PI*2); b.fill();
      b.fillStyle = '#16a34a'; b.beginPath(); b.moveTo(4, 92); b.lineTo(44, 40); b.lineTo(84, 92); b.closePath(); b.fill();
      b.fillStyle = '#ffffff'; b.beginPath(); b.moveTo(44, 40); b.lineTo(36, 51); b.lineTo(52, 51); b.closePath(); b.fill();
      /* hot-air balloon: envelope, basket, ropes */
      b.fillStyle = '#ef4444'; b.beginPath(); b.ellipse(74, 24, 13, 16, 0, 0, Math.PI*2); b.fill();
      b.fillStyle = '#fde68a'; b.fillRect(70, 12, 8, 24);
      b.strokeStyle = '#7c2d12'; b.lineWidth = 1.2;
      b.beginPath(); b.moveTo(65, 36); b.lineTo(71, 46); b.moveTo(83, 36); b.lineTo(77, 46); b.stroke();
      b.fillStyle = '#92400e'; b.fillRect(70, 45, 8, 7);
    })();
    var U1 = [0.05, 0.10], U2 = [0.95, 0.85];
    var J1 = [1, -0.6, 0.3, 1], J2 = [-0.8, 0.7, -0.5, -1]; /* r, g, b gains, brightness sign */
    function crop(s, u){ var cs = S * (1 - 0.45 * s); return { x: u[0] * (S - cs), y: u[1] * (S - cs), w: cs }; }
    /* Two reused offscreen canvases, one per view, so a sweep allocates nothing. */
    var POOL = [0, 1].map(function(){ var c = document.createElement('canvas'); c.width = S; c.height = S; return { c: c, x: c.getContext('2d', { willReadFrequently: true }) }; });
    function makeView(s, u, J){
      var slot = POOL[u === U1 ? 0 : 1], c = slot.c;
      var x = slot.x, r = crop(s, u);
      x.clearRect(0, 0, S, S);
      x.filter = s > 0.001 ? 'blur(' + (1.6 * s).toFixed(2) + 'px)' : 'none';
      x.drawImage(base, r.x, r.y, r.w, r.w, 0, 0, S, S);
      x.filter = 'none';
      if (s > 0.001){
        var id = x.getImageData(0, 0, S, S), d = id.data;
        var gr = 1 + 0.45 * s * J[0], gg = 1 + 0.45 * s * J[1], gb = 1 + 0.45 * s * J[2], br = 35 * s * J[3];
        for (var i = 0; i < d.length; i += 4){
          d[i]   = Math.max(0, Math.min(255, d[i]   * gr + br));
          d[i+1] = Math.max(0, Math.min(255, d[i+1] * gg + br));
          d[i+2] = Math.max(0, Math.min(255, d[i+2] * gb + br));
        }
        x.putImageData(id, 0, 0);
      }
      return c;
    }
    /* Pixel agreement: cosine similarity of the two views' color values, each
       centered on the clean picture's mean color. */
    var mean = (function(){
      var d = base.getContext('2d').getImageData(0, 0, S, S).data, m = [0, 0, 0];
      for (var i = 0; i < d.length; i += 4){ m[0] += d[i]; m[1] += d[i+1]; m[2] += d[i+2]; }
      return m.map(function(v){ return v / (S * S); });
    })();
    function pixAgree(c1, c2){
      var d1 = POOL[0].x.getImageData(0, 0, S, S).data;
      var d2 = POOL[1].x.getImageData(0, 0, S, S).data;
      var dot = 0, n1 = 0, n2 = 0;
      for (var i = 0; i < d1.length; i += 4){
        for (var k = 0; k < 3; k++){
          var a = d1[i+k] - mean[k], b = d2[i+k] - mean[k];
          dot += a * b; n1 += a * a; n2 += b * b;
        }
      }
      return (n1 && n2) ? dot / Math.sqrt(n1 * n2) : 1;
    }
    function sceneShared(s){
      var a = crop(s, U1), b = crop(s, U2);
      var ox = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x));
      var oy = Math.max(0, Math.min(a.y + a.w, b.y + b.w) - Math.max(a.y, b.y));
      return ox * oy / (a.w * a.w);
    }
    var slider = document.getElementById('augS');
    var valLab = document.getElementById('augSVal');
    var stats = document.getElementById('augStats');
    var AUG_NOTES = ['<strong style="color:#616a6b">Too weak.</strong> <span style="color:#616a6b">The pixels match</span>, so matching pixels is enough.',
      '<strong style="color:#117a65">Useful.</strong> The pixels differ but the <span style="color:#117a65">scene</span> is the same, so only content can match.',
      '<strong style="color:#c0392b">Too strong.</strong> Little <span style="color:#117a65">scene</span> is shared; the two views barely show the same thing.'];
    function zoneFrom(pix, ov){ return pix >= 0.8 ? 0 : (ov >= 0.35 ? 1 : 2); }
    function zoneAt(v){ var q = v / 100, a = makeView(q, U1, J1), b = makeView(q, U2, J2); return zoneFrom(Math.max(0, pixAgree(a, b)), sceneShared(q)); }
    function reserveH(el, list){ if (el.__rw === el.clientWidth) return; el.__rw = el.clientWidth; var keep = el.innerHTML, mx = 0; el.style.minHeight = ''; el.style.boxSizing = 'border-box'; list.forEach(function(t){ el.innerHTML = t; mx = Math.max(mx, el.getBoundingClientRect().height); }); el.innerHTML = keep; el.style.minHeight = Math.ceil(mx) + 'px'; }

    var live = document.getElementById('augLive');
    var liveTimer = null, liveMsg = '', liveReady = false, lastZone = 1, playing = false, announcedZone = null;
    var AUG_WORDS = ['too weak', 'useful', 'too strong'];
    var AUG_PLAIN = ['Too weak. The pixels match, so matching pixels is enough.',
      'Useful. The pixels differ but the scene is the same, so only content can match.',
      'Too strong. Little scene is shared; the two views barely show the same thing.'];
    function announceNow(){
      if (liveTimer){ clearTimeout(liveTimer); liveTimer = null; }
      if (live && live.textContent !== liveMsg) live.textContent = liveMsg;
    }
    function scheduleLive(){
      if (!liveReady) return;
      if (liveTimer) clearTimeout(liveTimer);
      liveTimer = setTimeout(announceNow, 600);
    }
    var pixBar = document.getElementById('augPixBar');
    var ovBar = document.getElementById('augOvBar');
    function draw(){
      var s = parseInt(slider.value, 10) / 100;
      valLab.textContent = slider.value;
      var c1 = makeView(s, U1, J1), c2 = makeView(s, U2, J2);
      v1.getContext('2d').drawImage(c1, 0, 0, DS, DS);
      v2.getContext('2d').drawImage(c2, 0, 0, DS, DS);
      var o = vo.getContext('2d'), k = DS / S;
      o.drawImage(base, 0, 0, DS, DS);
      [[crop(s, U1), '#b9570f'], [crop(s, U2), '#1f618d']].forEach(function(q){
        o.strokeStyle = q[1]; o.lineWidth = 5;
        o.strokeRect(q[0].x * k + 2.5, q[0].y * k + 2.5, q[0].w * k - 5, q[0].w * k - 5);
      });
      var pix = Math.max(0, pixAgree(c1, c2)), ov = sceneShared(s);
      pixBar.style.width = (pix * 100).toFixed(1) + '%';
      ovBar.style.width = (ov * 100).toFixed(1) + '%';
      document.getElementById('augPixVal').textContent = 'pixels agree ' + (pix * 100).toFixed(1) + '%';
      document.getElementById('augOvVal').textContent = 'scene shared ' + (ov * 100).toFixed(1) + '%'; 
      /* The verdict reads the two measured bars, so text and bars always agree.
         The visible readout updates at once. During Play the separate polite
         live region updates in the same state; a drag or slider move keeps
         its mutations debounced until the state settles. */
      reserveH(stats, AUG_NOTES);
      lastZone = zoneFrom(pix, ov);
      stats.innerHTML = AUG_NOTES[lastZone];
      var v = parseInt(slider.value, 10);
      slider.setAttribute('aria-valuetext', v + ' percent, ' + AUG_WORDS[lastZone]);
      vo.setAttribute('aria-label', 'Original picture with two crop boxes at ' + v + ' percent augmentation strength, ' + AUG_WORDS[lastZone]);
      v1.setAttribute('aria-label', 'View 1 after its edits at ' + v + ' percent augmentation strength, ' + AUG_WORDS[lastZone]);
      v2.setAttribute('aria-label', 'View 2 after its edits at ' + v + ' percent augmentation strength, ' + AUG_WORDS[lastZone]);
      liveMsg = 'Augmentation strength ' + v + ' percent. ' + AUG_PLAIN[lastZone];
      if (playing){ if (lastZone !== announcedZone){ announcedZone = lastZone; announceNow(); } } else scheduleLive();
    }
    var playBtn = document.getElementById('augPlay');
    (function () {
      var prev = playBtn.textContent, max = 0;
      ['Play', 'Pause'].forEach(function (t) {
        playBtn.textContent = t;
        max = Math.max(max, playBtn.getBoundingClientRect().width);
      });
      playBtn.textContent = prev;
      playBtn.style.minWidth = Math.ceil(max) + 'px';
    })();
    var timer = null;
    function stop(){ playing = false; if (timer){ clearTimeout(timer); timer = null; } playBtn.textContent = 'Play'; }
    slider.addEventListener('input', function(){ stop(); draw(); });
    slider.addEventListener('change', function(){ announceNow(); });
    playBtn.addEventListener('click', function(){
      if (timer){ stop(); announceNow(); return; }
      var stops = [0, 15, 30, 45, 55, 70, 85, 100];
      var curV = parseInt(slider.value, 10);
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches){
        slider.value = 100; draw(); announceNow(); return;
      }
      /* Play resumes from the current strength and steps through fixed
         stops, holding each text-bearing state 2200 ms. From the end it
         starts again at 0, the same restart the walkthrough Play makes.
         The polite live region announces only when the verdict changes. */
      var next = stops.filter(function(s){ return s > curV; });
      next = next.length ? [curV].concat(next) : stops.slice();
      playing = true; announcedZone = null;
      playBtn.textContent = 'Pause';
      var demo = playBtn.closest('.demo');
      if (demo) playScrollEnsure(demo);
      var idx = 0;
      function step(){
        slider.value = next[idx]; draw();
        idx += 1;
        if (idx >= next.length){ playing = false; timer = null; playBtn.textContent = 'Play'; announceNow(); return; }
        timer = setTimeout(step, 2200);
      }
      step();
    });
    document.getElementById('augReset').addEventListener('click', function(){
      stop(); slider.value = 30; draw(); announceNow();
    });
    draw();
    liveReady = true;
    var wtDemo = document.getElementById('augDemo');
    if (wtDemo && slider) wtDemo.wtStep = function (ordinal) {
      stop();
      var lo = +slider.min || 0, hi = +slider.max || lo, stepN = +slider.step || 1;
      slider.value = String(Math.min(hi, lo + Math.max(0, ordinal | 0) * stepN));
      draw();
    };
  })();
  