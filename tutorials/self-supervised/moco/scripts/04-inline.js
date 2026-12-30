
  (function() {
    /* Queue freshness: each dot stands for 8 batches of keys. The window
       starts at Batch 192 with the 8 oldest dots 192 batches old and each
       dot to their right 8 batches younger, down to the newest at 0. Step
       adds 64 batches: the 8 oldest dots leave, the rest age by 64, and 8
       new dots aged 56 down to 0 join at the right, filling the queue at
       Batch 256 with neighbours 8 batches apart and the oldest at 248.
       Drift is age in batches times (1 minus m). Fresh while drift is
       under 0.2, fading from 0.2 to under 0.99, stale at 0.99 and above.
       Once full the counts settle, so Step disables there. */
    var N = 32;
    function startAges(){
      var a = [];
      for (var i = 0; i < N; i++) a.push(i < 8 ? 192 : 192 - (i - 7) * 8);
      return a;
    }
    var ages = startAges();
    var batch = 192;
    var slider = document.getElementById('mfM');
    var strip = document.getElementById('mfStrip');
    var readout = document.getElementById('mfReadout');
    var counter = document.getElementById('mfBatch');
    var mVal = document.getElementById('mfMVal');
    var FRESH_TXT = 'The queue is fresh: every queued key still agrees with the keys the current key encoder would make.';
    var FADING_TXT = 'The oldest keys are fading: they were made by an older key encoder, but none is stale yet.';
    var SOME_STALE_TXT = 'Some keys are stale: they no longer agree with the keys the current key encoder would make, so those comparisons push against the wrong targets.';
    var STALE_TXT = 'Most keys are stale: the queue no longer agrees with the keys the current key encoder would make, so the loss pushes against the wrong targets.';
    var q = document.createElement('span');
    q.className = 'mf-dot mf-query';
    q.setAttribute('title', 'query');
    strip.appendChild(q);
    var dots = [];
    for (var i = 0; i < N; i++){
      var d = document.createElement('span');
      d.className = 'mf-dot';
      strip.appendChild(d);
      dots.push(d);
    }
    function band(drift){ return drift < 0.2 ? 'fresh' : (drift < 0.99 ? 'fading' : 'stale'); }
    function render(){
      var m = parseFloat(slider.value);
      var stale = 0, faded = 0, fresh = 0;
      for (var i = 0; i < N; i++){
        var b = band(ages[i] * (1 - m));
        if (b === 'stale') stale++;
        else if (b === 'fading') faded++;
        else fresh++;
        dots[i].className = 'mf-dot' + (b === 'fading' ? ' mf-fading' : (b === 'stale' ? ' mf-stale' : ''));
      }
      var mTxt = m.toFixed(3);
      mVal.textContent = mTxt;
      slider.setAttribute('aria-valuetext', 'm equals ' + mTxt);
      strip.setAttribute('aria-label',
        'Queue window at Batch ' + batch + ' with m ' + mTxt +
        '. One query dot and 32 key dots, newest on the right: ' +
        fresh + ' fresh, ' + faded + ' fading, ' + stale + ' stale.');
      var txt = 'Batch ' + batch + ', m ' + mTxt + '. ' +
        fresh + ' fresh, ' + faded + ' fading, ' + stale + ' stale. ' +
        (stale > N / 2 ? STALE_TXT :
          (stale > 0 ? SOME_STALE_TXT :
            (faded > 0 ? FADING_TXT : FRESH_TXT)));
      if (readout.textContent !== txt) readout.textContent = txt;
      counter.textContent = 'Batch ' + batch;
    }
    var stepBtn = document.getElementById('mfStep');
    var resetBtn = document.getElementById('mfReset');
    stepBtn.addEventListener('click', function(){
      ages = ages.slice(8).map(function(a){ return a + 64; });
      for (var i = 0; i < 8; i++) ages.push(56 - i * 8);
      batch = 256;
      stepBtn.disabled = true;
      stepBtn.style.opacity = '0.45';
      render();
      resetBtn.focus();
    });
    resetBtn.addEventListener('click', function(){
      ages = startAges();
      batch = 192;
      stepBtn.disabled = false;
      stepBtn.style.opacity = '';
      render();
    });
    slider.addEventListener('input', render);
    render();
    var wtDemo = document.getElementById('mocoFresh');
    if (wtDemo && slider) wtDemo.wtStep = function (ordinal) {
      var lo = +slider.min || 0.9, hi = +slider.max || lo, stepN = +slider.step || 0.001;
      slider.value = String(Math.min(hi, lo + Math.max(0, ordinal | 0) * stepN));
      render();
    };
  })();
  