
(function(){
  var fig=document.getElementById('normAlpha'); if(!fig) return;
  var T={"0": {"s": [2.0, 2.0], "act": [32.0, 1.0], "w": [1.0, 1.0], "la": 8, "lw": 256}, "0.25": {"s": [4.757, 2.0], "act": [13.454, 1.0], "w": [2.378, 1.0], "la": 19, "lw": 108}, "0.5": {"s": [11.314, 2.0], "act": [5.657, 1.0], "w": [5.657, 1.0], "la": 45, "lw": 45}, "0.75": {"s": [26.909, 2.0], "act": [2.378, 1.0], "w": [13.454, 1.0], "la": 108, "lw": 19}, "1": {"s": [64.0, 2.0], "act": [1.0, 1.0], "w": [32.0, 1.0], "la": 256, "lw": 8}}, KEYS=['0','0.25','0.5','0.75','1'];
  function X(v){ return 130+(Math.log(v)/Math.LN2+2)*26.25; }
  function q(c){ return fig.querySelector(c); }
  var sl=q('#ncSlider'), read=q('.nc-read'), svg=q('svg'), cap=q('.nc-cap'), val=q('#ncAlphaVal'), live=q('#ncLive'), liveTimer=null;
  function fmt(v){ return v>=10? String(Math.round(v)) : (Math.round(v*10)/10).toString(); }
  function bar(cls,vcls,v){ var w=Math.max(2,X(v)-130), b=q(cls), t=q(vcls);
    b.setAttribute('width',w.toFixed(1)); b.style.width=w.toFixed(1)+'px';
    t.textContent=fmt(v); t.setAttribute('text-anchor','end');
    t.setAttribute('x',(130+w-4).toFixed(1)); }
  function draw(){ var i=+sl.value, d=T[KEYS[i]], a=KEYS[i];
    bar('.nc-a1','.nc-va1',d.act[0]); bar('.nc-a2','.nc-va2',d.act[1]);
    bar('.nc-w1','.nc-vw1',d.w[0]); bar('.nc-w2','.nc-vw2',d.w[1]);
    var ga=q('.nc-ga'), gw=q('.nc-gw'), wa=(360*d.la/256).toFixed(1), ww=(360*d.lw/256).toFixed(1);
    ga.setAttribute('width',wa); ga.style.width=wa+'px';
    gw.setAttribute('width',ww); gw.style.width=ww+'px';
    var msg='Alpha '+a+'. Activation channel 2 gets '+d.la+' of 256 levels. Weight row 2 gets '+d.lw+' of 256 levels.';
    read.textContent=msg;
    var dirMsg='Alpha '+a+'. '+(d.la===d.lw?'The smaller activation channel and weight row get equal shares of the levels.':d.la>d.lw?'The smaller activation channel gets more levels than the smaller weight row.':'The smaller weight row gets more levels than the smaller activation channel.');
    if(liveTimer) clearTimeout(liveTimer);
    liveTimer=setTimeout(function(){ liveTimer=null; if(live && live.textContent!==dirMsg) live.textContent=dirMsg; },700);
    val.textContent=a;
    sl.setAttribute('aria-valuetext','alpha '+a+', '+(d.la===d.lw?'equal shares of the levels for the smaller channels':d.la>d.lw?'more levels for the smaller activation channel':'more levels for the smaller weight row'));
    svg.setAttribute('aria-label','At alpha '+a+', '+(d.la===d.lw?'the smaller activation channel and weight row get equal shares of the levels':d.la>d.lw?'the smaller activation channel gets more levels than the smaller weight row':'the smaller weight row gets more levels than the smaller activation channel'));
    cap.textContent='At alpha '+a+' '+(d.la===d.lw?'the two smaller channels get equal shares of the levels.':d.la>d.lw?'the smaller activation channel gets the larger share of the levels.':'the smaller weight row gets the larger share of the levels.');
  }
  sl.addEventListener('input',draw);
  if(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) fig.classList.add('nm-still');
  draw();
  var wtDemo = fig.classList.contains('demo') ? fig : fig.querySelector('.demo');
  if (wtDemo && sl) wtDemo.wtStep = function (ordinal) {
    var lo = +sl.min || 0, hi = +sl.max || lo, stepN = +sl.step || 1;
    sl.value = String(Math.min(hi, lo + Math.max(0, ordinal | 0) * stepN));
    draw();
  };
})();
