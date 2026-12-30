
   (function () {
     "use strict";
     var FILTERS = [[-0.002588,0.179035,-0.275022,-0.24602,-0.128253,0.090108,-0.000296,0.271462,-0.023187],[0.086975,-0.103218,-0.067311,-0.321128,-0.223582,-0.137612,0.013293,0.134693,0.205744],[-0.205042,-0.10465,0.172888,0.316982,-0.004242,0.321675,-0.013758,0.093189,0.362263],[-0.311199,-0.211376,-0.085453,-0.132139,0.286182,-0.217826,-0.155129,-0.234529,-0.314024],[-0.173864,0.312275,0.175341,0.175033,0.031412,-0.159049,0.057226,-0.3108,-0.24046],[-0.129964,0.281966,0.266147,-0.079581,0.086914,0.303073,0.400466,0.216511,0.117483],[0.222572,-0.196437,0.063572,-0.257672,-0.229906,-0.171315,0.151688,0.134335,-0.197997],[0.151694,0.239641,-0.003188,0.067658,0.134688,0.248822,0.359177,-0.220995,-0.095848],[0.209716,0.362846,0.358711,0.372396,0.141331,-0.237551,0.072728,-0.172264,-0.287197],[0.314723,0.266588,-0.332767,0.081341,-0.046797,-0.057026,-0.136852,0.135882,-0.197603],[0.148951,0.191335,0.254483,0.144507,-0.320023,-0.213401,0.173759,0.068063,-0.265767],[-0.181159,0.325948,0.237357,-0.145628,-0.083919,-0.31776,-0.010913,-0.255143,-0.261026],[-0.018096,0.049762,-0.138278,0.200488,-0.200488,0.3045,0.232248,-0.27857,-0.080862],[0.014639,0.049158,0.081317,0.13171,0.019575,-0.163105,0.156964,-0.322731,-0.199802],[-0.084075,-0.159436,-0.102058,-0.273915,-0.066033,0.089029,-0.220046,-0.01221,0.254724],[0.026811,0.099035,0.053628,0.156979,0.336278,0.427085,0.296089,0.224787,0.072842],[-0.299326,-0.1571,0.225951,-0.003223,-0.166508,-0.259069,-0.312797,-0.282581,-0.072124],[0.192989,0.184091,-0.324162,0.216966,-0.258936,-0.07236,-0.128541,-0.061905,-0.06577],[-0.303447,-0.288241,-0.040611,0.00132,-0.145294,0.146779,-0.29485,-0.004564,0.323361],[-0.116974,0.345334,0.163835,-0.277163,0.259617,0.003845,-0.12351,0.310038,-0.235784],[0.070207,-0.027692,0.275339,0.135623,0.209061,0.158899,-0.051935,-0.039181,-0.2512],[0.202532,0.28354,0.243448,-0.226655,0.017317,-0.235686,-0.187711,-0.204057,0.101136],[-0.1987,-0.007313,0.013988,0.214761,-0.252103,-0.228876,-0.193646,0.233228,-0.119835],[0.324501,0.160097,0.069319,0.02682,-0.039863,0.061452,-0.070509,0.002933,0.049903],[-0.266891,-0.170611,0.287179,-0.275351,-0.016427,0.348193,0.118789,0.019144,-0.27234],[0.180363,-0.22938,-0.094138,-0.088162,-0.031194,0.017968,0.308047,0.072695,0.326284],[0.218273,-0.195645,0.162687,-0.215942,-0.115981,0.119071,0.135687,0.280887,-0.084663],[0.007794,0.177331,-0.319576,0.24539,-0.273765,0.00574,-0.057484,-0.178127,0.042498],[0.281002,-0.096513,-0.199054,-0.123425,-0.332523,0.148421,-0.161655,-0.22467,-0.193805],[0.251201,0.260543,0.333761,0.195094,-0.013526,-0.006437,0.161831,0.355747,0.1646],[-0.160411,-0.16005,-0.318047,0.0695,-0.189702,-0.299681,0.294127,-0.214854,-0.036203],[0.10398,0.020198,-0.215532,-0.249482,0.292026,0.08005,0.302767,-0.07858,0.131824]];
     var NBINS = 24;
     var W = [];
     FILTERS.forEach(function (f) { for (var i = 0; i < f.length; i++) W.push(f[i]); });
     function absMax(a) { var m = 0; for (var i = 0; i < a.length; i++) { var v = Math.abs(a[i]); if (v > m) m = v; } return m; }
     var maxAbs = absMax(W);
     /* Second-largest |w|: the scale when the outlier is excluded. */
     var secondMaxAbs = 0;
     for (var si = 0; si < W.length; si++) { var sav = Math.abs(W[si]); if (sav > secondMaxAbs && sav < maxAbs) secondMaxAbs = sav; }
     /* The axis and the histogram bins stay fixed in both states, so the
        original-weight bars do not change shape; only the quantization
        grid narrows when the outlier is excluded from the scale. */
     function curEdge() { return maxAbs; }
     var BITS4 = 4, LEVELS4 = 7; // fixed 4-bit symmetric: the unique width where excluding the outlier lowers MSE

     function quantize4(excludeOutlier) {
       var scale = (excludeOutlier ? secondMaxAbs : maxAbs) / LEVELS4;
       var q = new Array(W.length);
       var xhat = new Array(W.length);
       for (var i = 0; i < W.length; i++) {
         var v = Math.round(W[i] / scale);
         if (v > LEVELS4) v = LEVELS4;
         if (v < -LEVELS4) v = -LEVELS4;
         q[i] = v;
         xhat[i] = v * scale;
       }
       return { scale: scale, q: q, xhat: xhat };
     }
     function binOf(w) {
       var edge = curEdge();
       var nbins = NBINS;
       var b = Math.floor((w + edge) / (2 * edge) * nbins);
       if (b < 0) b = 0;
       if (b >= nbins) b = nbins - 1;
       return b;
     }
     function stats4(excludeOutlier) {
       var r = quantize4(excludeOutlier);
       var mse = 0;
       for (var k = 0; k < W.length; k++) { var d = W[k] - r.xhat[k]; mse += d * d; }
       mse /= W.length;
       return { scale: r.scale, mse: mse, xhat: r.xhat };
     }

     var defFilter = 15; // zero-based index 15 is filter 16 counted from 1; it holds the global max |w|

     var curFilter = defFilter;
     var excludeOutlier = false; // beat (b) of the Play sets this true
     var blinkOn = false;        // beat (a) of the Play sets this true
     var curStats = stats4(excludeOutlier);

     var canvas = document.getElementById('rfhCanvas');
     var blinkEl = document.getElementById('rfhBlink');
     var noteEl = document.getElementById('rfhNote');
          var filterSlider = { value: 15, disabled: false, addEventListener: function () {} };

     function fmtX(v) { return v.toFixed(3); }
     function fmtMSE(m) { if (!isFinite(m)) return 'n/a'; return m.toPrecision(3); }

     function niceStep(raw) {
       var mag = Math.pow(10, Math.floor(Math.log10(raw)));
       var n = raw / mag;
       if (n < 1.5) return mag;
       if (n < 3.5) return 2 * mag;
       if (n < 7.5) return 5 * mag;
       return 10 * mag;
     }

     function draw() {
       var dpr = window.devicePixelRatio || 1;
       var cssW = canvas.clientWidth, cssH = 300;
       if (!cssW) return;
       canvas.width = Math.round(cssW * dpr);
       canvas.height = Math.round(cssH * dpr);
       var ctx = canvas.getContext('2d');
       ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
       ctx.clearRect(0, 0, cssW, cssH);
       var FS = 12;
       ctx.font = FS + 'px sans-serif';

       /* Same 24 histogram bins in both states; the blue bars are the
          unchanged original weights, only the orange read-back moves. */
       var NBO = NBINS;
       var counts = new Array(NBO).fill(0);
       var qcounts = new Array(NBO).fill(0);
       for (var i = 0; i < W.length; i++) counts[binOf(W[i])]++;
       for (var j = 0; j < curStats.xhat.length; j++) qcounts[binOf(curStats.xhat[j])]++;
       var ymax = 0;
       for (var k = 0; k < NBO; k++) { if (counts[k] > ymax) ymax = counts[k]; if (qcounts[k] > ymax) ymax = qcounts[k]; }
       var step = niceStep(ymax / 4);
       var yTop = Math.ceil(ymax / step) * step;

       // measured left pad: widest y tick label, plus a lane for the rotated axis title
       var maxTickW = 0;
       for (var tm = 0; tm <= yTop + 1e-9; tm += step) {
         var twm = ctx.measureText(String(Math.round(tm))).width;
         if (twm > maxTickW) maxTickW = twm;
       }
       var padL = Math.ceil(maxTickW + FS * 2.6);
       var m = { l: padL, r: 14, t: 26, b: 42 };
       var pw = cssW - m.l - m.r, ph = cssH - m.t - m.b;
       var edge = curEdge();
       function X(v) { return m.l + (v + edge) / (2 * edge) * pw; }
       function Y(c) { return m.t + ph - c / yTop * ph; }

       // grid lines first; all text labels are drawn after the marks
       ctx.strokeStyle = '#e5e8ec';
       ctx.lineWidth = 1;
       for (var t = 0; t <= yTop + 1e-9; t += step) {
         var y = Y(t);
         ctx.beginPath(); ctx.moveTo(m.l, y); ctx.lineTo(m.l + pw, y); ctx.stroke();
       }
       // the quantization bin grid: faint vertical lines at each 4-bit level
       // boundary, so the coarser/finer relayout between beats is visible
       var sc = curStats.scale;
       ctx.strokeStyle = '#eef1f4';
       for (var lv = -LEVELS4; lv < LEVELS4; lv++) {
         var bx = X((lv + 0.5) * sc);
         if (bx < m.l || bx > m.l + pw) continue;
         ctx.beginPath(); ctx.moveTo(bx, m.t); ctx.lineTo(bx, m.t + ph); ctx.stroke();
       }

       var binw = pw / NBO;
       for (var b = 0; b < NBO; b++) {
         var x0 = m.l + b * binw;
         if (counts[b] > 0) {
           ctx.fillStyle = 'rgba(52, 152, 219, 0.75)';
           ctx.fillRect(x0 + 1, Y(counts[b]), binw - 2, m.t + ph - Y(counts[b]));
         }
       }
       // orange quantized overlay: a glowing ring OUTSIDE each blue bar
       ctx.save();
       ctx.strokeStyle = '#a04000';
       ctx.lineWidth = 2;
       ctx.shadowColor = 'rgba(230, 126, 34, 0.85)';
       ctx.shadowBlur = 3;
       for (var b2 = 0; b2 < NBO; b2++) {
         if (qcounts[b2] > 0) {
           var qx0 = m.l + b2 * binw;
           ctx.strokeRect(qx0 + 0.5, Y(qcounts[b2]) - 1.5, binw - 1, m.t + ph - Y(qcounts[b2]) + 2);
         }
       }
       ctx.restore();

       // persistent dashed marker at the global max weight, clipped to the plot rect
       var gxv = X(maxAbs) - 1;
       ctx.save();
       ctx.beginPath(); ctx.rect(m.l, m.t, pw, ph); ctx.clip();
       ctx.strokeStyle = '#c0392b';
       ctx.lineWidth = 1.5;
       ctx.setLineDash([5, 4]);
       ctx.beginPath(); ctx.moveTo(gxv, m.t); ctx.lineTo(gxv, m.t + ph); ctx.stroke();
       ctx.setLineDash([]);
       ctx.restore();

       var f = FILTERS[curFilter];
       ctx.fillStyle = '#c0392b';
       for (var fi = 0; fi < f.length; fi++) {
         var tx = X(f[fi]);
         ctx.beginPath();
         ctx.moveTo(tx, m.t + 2);
         ctx.lineTo(tx - 5, m.t - 8);
         ctx.lineTo(tx + 5, m.t - 8);
         ctx.closePath();
         ctx.fill();
       }

       // labels, drawn after all marks
       ctx.fillStyle = '#5d6d7e';
       ctx.textAlign = 'right';
       ctx.textBaseline = 'middle';
       for (var t2 = 0; t2 <= yTop + 1e-9; t2 += step) {
         ctx.fillText(String(Math.round(t2)), m.l - FS * 0.65, Y(t2));
       }
       ctx.textAlign = 'center';
       ctx.textBaseline = 'top';
       var xticks = [-edge, -edge / 2, 0, edge / 2, edge];
       for (var xi = 0; xi < xticks.length; xi++) {
         ctx.fillText(fmtX(xticks[xi]), X(xticks[xi]), m.t + ph + FS * 0.65);
       }
       ctx.fillText('weight value', m.l + pw / 2, m.t + ph + FS * 2.1);
       ctx.save();
       ctx.translate(m.l - FS * 0.65 - maxTickW - FS * 0.55, m.t + ph / 2);
       ctx.rotate(-Math.PI / 2);
       ctx.textAlign = 'center';
       ctx.textBaseline = 'alphabetic';
       ctx.fillText('count', 0, 0);
       ctx.restore();

       // outlier label: names the scale story; beat (b) flips it
       var glabel = excludeOutlier ? 'outlier excluded from the scale' : 'this weight sets the scale';
       ctx.fillStyle = '#c0392b';
       ctx.textAlign = 'right';
       ctx.textBaseline = 'alphabetic';
       var glabX = m.l + pw - 4;
       if (ctx.measureText(glabel).width <= pw - 12) {
         ctx.fillText(glabel, glabX, m.t - FS * 1.3);
       } else {
         ctx.fillText('outlier excluded', glabX, m.t - FS * 2.2);
         ctx.fillText('from the scale', glabX, m.t - FS * 1.1);
       }
       ctx.textAlign = 'left';
       ctx.textBaseline = 'alphabetic';

       // park the CSS blink dot on the outlier's dashed line, just above the plot
       if (blinkEl) {
         blinkEl.style.left = Math.round(X(maxAbs) - 8) + 'px';
         blinkEl.style.top = Math.round(m.t - 8) + 'px';
         if (blinkOn) blinkEl.classList.add('on'); else blinkEl.classList.remove('on');
       }
     }

    var rfhLiveTimer = null, rfhFirst = true;
    function refresh() {
      curStats = stats4(excludeOutlier);
      document.getElementById('rfhMse').textContent = fmtMSE(curStats.mse);
      var stateTxt = (excludeOutlier
        ? 'Largest weight excluded from the scale, the rest get finer quantization bins; the histogram bars stay the same'
        : 'Largest weight included, it sets the scale for the rest');
      canvas.setAttribute('aria-label',
        'Histogram of first-layer weights on a 4-bit grid. ' + stateTxt +
        '. The histogram bars stay the same in both states; only the quantization bins narrow.');
      if (typeof rfhPlaying !== 'undefined' && !rfhPlaying) {
        var pb = document.getElementById('rfhPlay');
        if (pb) pb.textContent = excludeOutlier ? 'Play: bring it back' : 'Play: drop the outlier';
      }
      draw();
      if (rfhFirst) { rfhFirst = false; return; }
      if (rfhLiveTimer) clearTimeout(rfhLiveTimer);
      rfhLiveTimer = setTimeout(function () {
        rfhLiveTimer = null;
        var live = document.getElementById('rfhLive');
        if (live && live.textContent !== stateTxt + '.')
          live.textContent = stateTxt + '.';
      }, 700);
    }


     filterSlider.value = curFilter;
     filterSlider.addEventListener('input', function () {
       curFilter = parseInt(filterSlider.value, 10);
       if (!isFinite(curFilter)) curFilter = defFilter;
       curFilter = Math.max(0, Math.min(FILTERS.length - 1, curFilter));
       excludeOutlier = false;
       blinkOn = false;
       noteEl.innerHTML = '';
       refresh();
     });

      function rfhSetBeat(beat) {
       if (beat === 0) {
         curFilter = defFilter;
         filterSlider.value = defFilter;
         excludeOutlier = false;
         blinkOn = true;
         noteEl.innerHTML = '';
       } else if (beat === 1) {
         excludeOutlier = true;
         blinkOn = false;
         noteEl.textContent = 'Without the outlier, the next largest weight sets the scale and the rest get finer quantization bins. The blue histogram bars stay the same.';
       } else {
         excludeOutlier = false;
         blinkOn = false;
         noteEl.innerHTML = 'With the outlier back, one weight sets the scale for the rest.';
       }
       reserveRfhNote();
       refresh();
     }
     function reserveRfhNote() {
       var prev = noteEl.innerHTML, max = 0, i;
       noteEl.style.minHeight = '';
       var samples = [
         '',
         'Without the outlier, the next largest weight sets the scale and the rest get finer quantization bins. The blue histogram bars stay the same.',
         'With the outlier back, one weight sets the scale for the rest.'
       ];
       for (i = 0; i < samples.length; i++) {
         noteEl.innerHTML = samples[i];
         max = Math.max(max, noteEl.getBoundingClientRect().height);
       }
       noteEl.innerHTML = prev;
       noteEl.style.minHeight = Math.ceil(max) + 'px';
     }
    var playBtn = document.getElementById('rfhPlay');
    var playTimer = null, rfhPlaying = false;
    function rfhPlayLabel() {
      /* the label names the next press: drop it, or bring it back */
      return excludeOutlier ? 'Play: bring it back' : 'Play: drop the outlier';
    }
    function rfhStopPlay() {
      rfhPlaying = false;
      if (playTimer) { clearTimeout(playTimer); playTimer = null; }
      playBtn.textContent = rfhPlayLabel();
    }
    function rfhAdvance() {
      /* beat 1 drops the outlier, beat 2 brings it back and stops */
      rfhSetBeat(excludeOutlier ? 2 : 1);
      if (!excludeOutlier) { playTimer = setTimeout(rfhStopPlay, 3000); return; }
      playTimer = setTimeout(rfhAdvance, 3000);
    }
    playBtn.addEventListener('click', function () {
      if (rfhPlaying) { rfhStopPlay(); return; } /* Pause holds the beat */
      if (window.matchMedia &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        rfhSetBeat(excludeOutlier ? 2 : 1); /* one beat per press, wrapping */
        return;
      }
      rfhPlaying = true;
      playBtn.textContent = 'Pause';
      rfhAdvance(); /* first press advances at once */
    });
    document.getElementById('rfhReset').addEventListener('click', function () {
      rfhStopPlay();
      curFilter = defFilter;
      filterSlider.value = defFilter;
      excludeOutlier = false;
      blinkOn = false;
      noteEl.innerHTML = '';
      refresh();
    });
    window.addEventListener('resize', draw);
     var rfhResizeT = null;
     window.addEventListener('resize', function () {
       clearTimeout(rfhResizeT);
       rfhResizeT = setTimeout(reserveRfhNote, 120);
     });

     window.__rfh = { quantize4: quantize4, stats4: stats4, binOf: binOf, W: W, FILTERS: FILTERS, defFilter: defFilter, NBINS: NBINS, secondMaxAbs: secondMaxAbs, maxAbs: maxAbs };
     /* Round 8: install the note reserve deterministically at init (it used to
        run lazily inside rfhSetBeat, so post-Reset the tool was 24.7px taller
        than fresh rest at 390px). Fresh rest, end-of-Play, and post-Reset now
        share the same height. */
     reserveRfhNote();
     refresh();
     var wtDemo = document.getElementById('fig-4');
     if (wtDemo) wtDemo.wtStep = function (ordinal) {
       if (typeof rfhStopPlay === 'function') rfhStopPlay();
       curFilter = Math.max(0, Math.min(FILTERS.length - 1, ordinal | 0));
       excludeOutlier = false;
       blinkOn = false;
       refresh();
     };
   })();

   