
  /* Tool: which checks the model learns. A hidden policy holds the shares
     of four answer kinds (right with tags, right without, wrong with tags,
     wrong without). One run is forty updates: each update draws a group of
     answers from the shares, rewards come from the toggled checks, group
     advantages are computed as in GRPO Card 1, and the shares move a small
     step in the direction of the advantages. A stacked strip shows the
     shares over the run. The sim is the plan's S-R1c: mulberry32 draws,
     softmax over the four kinds, start 0.05 / 0.10 / 0.15 / 0.70, step
     0.15, population standard deviation plus a small constant. Seeds
     cycle 0 to 7.
     Fixwave 2026-11-18 (LLMs package 3): the sixteen answer cards are
     cut. At rest they read as a table of symbols, a grid of "tags check,
     right check" text, while the strip below sat nearly empty. The strip
     is the tool now. At rest it shows the whole run at once, so the
     picture is on screen before anything is pressed: green taking over
     with both checks on, orange with format only, blue with accuracy
     only, flat grey with neither. Play replays the same run update by
     update from the start, Step advances one update, a toggle flips to
     the new run's whole picture at once, and Reset draws a fresh run.
     The readout always states the outcome the strip shows for the
     toggled checks. The old end-state line, "Every answer got the same
     reward, so nothing is pushed", is gone: it fired on the last
     update alone and contradicted a strip that had moved a long way. */
  (function () {
    var strip = document.getElementById('r1StripSvg');
    var readout = document.getElementById('r1Readout');
    var playBtn = document.getElementById('r1ToolPlay');
    var pauseBtn = document.getElementById('r1ToolPause');
    var stepBtn = document.getElementById('r1ToolStep');
    var resetBtn = document.getElementById('r1ToolReset');
    var fmtBtns = Array.prototype.slice.call(document.querySelectorAll('#r1Tool [data-fmt]'));
    var accBtns = Array.prototype.slice.call(document.querySelectorAll('#r1Tool [data-acc]'));
    var SVGNS = 'http://www.w3.org/2000/svg';
    var RIGHT = [1, 1, 0, 0], TAG = [1, 0, 1, 0], START = [0.05, 0.10, 0.15, 0.70];
    function themeColors(){var cs=getComputedStyle(document.documentElement);return ['--fig-teal','--fig-blue','--fig-amber','--fig-muted'].map(function(v){return cs.getPropertyValue(v).trim()||'#888';});}
    var STRONG = themeColors();
    /* The sim, verbatim from the plan's S-R1c (sims_js.js). */
    function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
    function adv(r){const n=r.length,m=r.reduce((a,b)=>a+b,0)/n;const sd=Math.sqrt(r.reduce((a,b)=>a+(b-m)**2,0)/n);return r.map(x=>(x-m)/(sd+1e-6));}
    function sm(s){const mx=Math.max(...s);const p=s.map(x=>Math.exp(x-mx));const z=p.reduce((a,b)=>a+b,0);return p.map(x=>x/z);}
    function runLive(seed, fmt, acc) {
      var rnd = mulberry32(seed), s = START.map(Math.log), trace = [];
      for (var u = 0; u < 40; u++) {
        var p = sm(s), idx = [];
        for (var i = 0; i < 16; i++) { var v = rnd(), c = 0, k = 0; for (; k < 3; k++) { c += p[k]; if (v < c) break; } idx.push(k); }
        var A = adv(idx.map(function (i) { return fmt * TAG[i] + acc * RIGHT[i]; }));
        var g = [0, 0, 0, 0];
        idx.forEach(function (ii, j) { for (var kk = 0; kk < 4; kk++) g[kk] += A[j] * ((kk === ii ? 1 : 0) - p[kk]); });
        s = s.map(function (x, kk) { return x + 0.15 * g[kk] / 16 * 4; });
        trace.push({ idx: idx, A: A, rewards: idx.map(function (i) { return fmt * TAG[i] + acc * RIGHT[i]; }), shares: sm(s) });
      }
      return trace;
    }
    var fmt = true, acc = true, seedIdx = 0, u = 0, trace = [];
    var timer = null, playing = false, paused = false;
    var TICK = 1000;
    /* The strip: forty columns, four stacked segments each, built once. */
    var stripCols = [];
    var kindGroups = ['r1tool-right-tags', 'r1tool-right-no-tags', 'r1tool-wrong-tags', 'r1tool-wrong-no-tags'].map(function (id) {
      var grp = document.getElementById(id); if (!grp) { grp = document.createElementNS(SVGNS, 'g'); grp.setAttribute('id', id); strip.appendChild(grp); } return grp;
    });
    for (var g = 0; g < 40; g++) {
      var col = [];
      for (var k = 0; k < 4; k++) {
        var r = document.createElementNS(SVGNS, 'rect');
        r.setAttribute('x', 70 + g * 13.5); r.setAttribute('width', 11.5);
        r.setAttribute('y', 224); r.setAttribute('height', 0);
        r.setAttribute('fill', STRONG[k]);
        kindGroups[k].appendChild(r);
        col.push(r);
      }
      stripCols.push(col);
    }
    var gBase = document.getElementById('r1tool-baseline'); if (!gBase) { gBase = document.createElementNS(SVGNS, 'g'); gBase.setAttribute('id', 'r1tool-baseline'); strip.appendChild(gBase); }
    var base = document.createElementNS(SVGNS, 'line');
    base.setAttribute('x1', 70); base.setAttribute('y1', 224);
    base.setAttribute('x2', 610); base.setAttribute('y2', 224);
    base.setAttribute('style', 'stroke:var(--fig-muted);stroke-width:1.5px');
    gBase.appendChild(base);
    function regen() {
      trace = runLive(seedIdx, fmt ? 1 : 0, acc ? 1 : 0);
      u = 0;
    }
    function claim() {
      if (!fmt && !acc) return 'With no reward, nothing is learned.';
      /* Fix wave 2026-11-11: these two were swapped. !fmt means accuracy-only,
         !acc means format-only; each state now reads its own outcome. */
      if (!fmt) return 'With only the accuracy check, right answers rise; untagged right answers start out more common, so the same push grows them faster and tagged answers lose share.';
      if (!acc) return 'With only the format check, tagged answers rise, and most of them are wrong.';
      return 'With both checks, right and tagged answers rise together.';
    }
    /* u is the number of updates shown. At rest u is 40, so the whole run
       is on screen. Play and Step count up from 0 on the same trace, so
       the replay builds the very picture the rest state showed. */
    function render() {
      var shown = Math.min(u, 40);
      for (var gg = 0; gg < 40; gg++) {
        var top = 224;
        if (gg < shown) {
          var sh = trace[gg].shares;
          for (var kk = 3; kk >= 0; kk--) {
            var h = sh[kk] * 180;
            stripCols[gg][kk].setAttribute('y', (top - h).toFixed(1));
            stripCols[gg][kk].setAttribute('height', h.toFixed(1));
            top -= h;
          }
        } else {
          for (var kk2 = 0; kk2 < 4; kk2++) {
            stripCols[gg][kk2].setAttribute('y', 224);
            stripCols[gg][kk2].setAttribute('height', 0);
          }
        }
      }
      readout.textContent = claim();
    }
    function stop() {
      if (timer) { clearInterval(timer); timer = null; }
      playing = false; paused = false;
      playBtn.textContent = 'Play'; playBtn.classList.remove('playing');
      pauseBtn.disabled = true;
      render();
    }
    function tick() {
      if (!playing) return;
      if (u >= 40) { stop(); return; }
      u += 1;
      render();
      if (u >= 40) stop();
    }
    function startRun() {
      playing = true; paused = false;
      playBtn.textContent = 'Stop'; playBtn.classList.add('playing');
      pauseBtn.disabled = false;
      try { playScrollEnsure(document.getElementById('r1Tool')); } catch (e) {}
      timer = setInterval(tick, TICK);
    }
    playBtn.addEventListener('click', function () {
      if (playing) { stop(); return; }
      if (paused) {
        playing = true; paused = false;
        playBtn.textContent = 'Stop'; playBtn.classList.add('playing');
        pauseBtn.disabled = false;
        timer = setInterval(tick, TICK);
        return;
      }
      if (u >= 40) { u = 0; render(); }
      startRun();
    });
    pauseBtn.addEventListener('click', function () {
      if (!playing) return;
      if (timer) { clearInterval(timer); timer = null; }
      playing = false; paused = true;
      playBtn.textContent = 'Play'; playBtn.classList.remove('playing');
      pauseBtn.disabled = true;
    });
    stepBtn.addEventListener('click', function () {
      stop();
      if (u >= 40) { u = 0; }
      u += 1;
      render();
    });
    /* Fix wave 2026-11-11: Reset restarts the run in the toggle state the
       reader chose; it no longer snaps both checks back to On. Fixwave
       2026-11-18: Reset draws a fresh run and shows its whole picture at
       rest instead of auto-playing it. */
    function resetRun() {
      stop();
      seedIdx = (seedIdx + 1) % 8;
      regen();
      u = 40;
      render();
    }
    resetBtn.addEventListener('click', resetRun);
    fmtBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        stop();
        fmt = b.getAttribute('data-fmt') === 'on';
        fmtBtns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        regen();
        u = 40;
        render();
      });
    });
    accBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        stop();
        acc = b.getAttribute('data-acc') === 'on';
        accBtns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        regen();
        u = 40;
        render();
      });
    });
    /* Rest state: both checks on, seed 0. The whole run is drawn at once,
       so the strip reads as a picture before anything is pressed. */
    var demo=document.getElementById('r1Tool');
    if(demo) demo.wtStep=function(o){stop();var s=[[true,true],[false,true],[true,false],[false,false]][Math.max(0,Math.min(3,o|0))];fmt=s[0];acc=s[1];fmtBtns.forEach(function(x){x.setAttribute('aria-pressed',x.getAttribute('data-fmt')===(fmt?'on':'off')?'true':'false');});accBtns.forEach(function(x){x.setAttribute('aria-pressed',x.getAttribute('data-acc')===(acc?'on':'off')?'true':'false');});regen();u=40;render();};
    new MutationObserver(function(){STRONG=themeColors();stripCols.forEach(function(col){col.forEach(function(r,k){r.setAttribute('fill',STRONG[k]);});});render();}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
    regen();
    u = 40;
    render();
  })();
  