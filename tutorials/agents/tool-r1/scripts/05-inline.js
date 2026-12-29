
/* P80 code sections (CODE-SECTIONS.md) */
(function(){
  var C=['121,184,255','255,171,112','133,232,157','210,168,255','255,161,152','118,227,234'];
  function lay(pre){
    var code=pre.querySelector('code'); if(!code) return;
    var lh=parseFloat(getComputedStyle(code).lineHeight);
    var pt=parseFloat(getComputedStyle(pre).paddingTop);
    var old=pre.querySelectorAll('.cs-g'); for(var j=0;j<old.length;j++) pre.removeChild(old[j]);
    var imgs=[],sizes=[],pos=[];
    (pre.getAttribute('data-cs')||'').split(',').forEach(function(r,i){
      var m=r.trim().match(/^(\d+)(?:-(\d+))?$/); if(!m) return;
      var a=+m[1],b=+(m[2]||m[1]),c=C[i%C.length],top=pt+(a-1)*lh,h=(b-a+1)*lh;
      imgs.push('linear-gradient(rgba('+c+',.55),rgba('+c+',.55))','linear-gradient(rgba('+c+',.13),rgba('+c+',.13))');
      sizes.push('3px '+h+'px','100% '+h+'px'); pos.push('0 '+top+'px','0 '+top+'px');
      var g=document.createElement('span'); g.className='cs-g'; g.setAttribute('aria-hidden','true');
      g.setAttribute('data-n',String(i+1)); g.style.top=(top+(lh-11)/2)+'px'; g.style.color='rgb('+c+')';
      pre.insertBefore(g,code);
    });
    pre.style.backgroundImage=imgs.join(','); pre.style.backgroundSize=sizes.join(','); pre.style.backgroundPosition=pos.join(','); pre.style.backgroundRepeat='no-repeat';
  }
  function all(){ var p=document.querySelectorAll('pre.cs'); for(var i=0;i<p.length;i++) lay(p[i]); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',all); else all();
  window.addEventListener('load',all);
  window.addEventListener('resize',all);
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(all);
})();

    /* Pass rate band plot (Figure 7): pull peaks mid band, ends teach nothing. */
    (function () {
      var slider = document.getElementById('trPass');
      if (!slider) return;
      var val = document.getElementById('trPassVal');
      var out = document.getElementById('trPlotOut');
      var guide = document.getElementById('trPassGuide');
      var dot = document.getElementById('trPassDot');
      function pull(p) { return 4 * p * (1 - p); }
      function render() {
        var p = +slider.value;
        var x = 56 + 292 * p;
        guide.setAttribute('x1', x); guide.setAttribute('x2', x);
        dot.setAttribute('cx', x);
        dot.setAttribute('cy', 200 - 176 * pull(p));
        var kept = p >= 0.2 && p <= 0.8;
        val.textContent = p.toFixed(2);
        slider.setAttribute('aria-valuetext', p.toFixed(2) + (kept ? ', kept in queue' : ', dropped'));
        out.textContent = 'Pass rate ' + p.toFixed(2) + ', ' +
          (kept ? 'kept in queue' : 'dropped from the queue') +
          ', training pull ' + pull(p).toFixed(2) + ' of peak.';
      }
      slider.addEventListener('input', render);
      document.getElementById('trPlot').wtStep = function (n) {
        if (typeof n !== 'number') { slider.value = 0.5; render(); return; }
        slider.value = Math.max(0, Math.min(1, n));
        render();
      };
      render();
    })();
