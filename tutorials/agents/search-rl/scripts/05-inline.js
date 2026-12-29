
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

    /* Search budget plot (Figure 6): chance flattens, calls climb straight. */
    (function () {
      var slider = document.getElementById('srBudget');
      if (!slider) return;
      var val = document.getElementById('srBudgetVal');
      var out = document.getElementById('srPlotOut');
      var guide = document.getElementById('srBudgetGuide');
      var chanceDot = document.getElementById('srBudgetChanceDot');
      var costDot = document.getElementById('srBudgetCostDot');
      function chance(n) { return 1 - Math.pow(0.55, n); }
      function render() {
        var n = +slider.value;
        var x = 56 + 36.5 * n;
        guide.setAttribute('x1', x); guide.setAttribute('x2', x);
        chanceDot.setAttribute('cx', x);
        chanceDot.setAttribute('cy', 200 - 176 * chance(n));
        costDot.setAttribute('cx', x);
        costDot.setAttribute('cy', 200 - 22 * n);
        val.textContent = n;
        slider.setAttribute('aria-valuetext', n + (n === 1 ? ' search' : ' searches'));
        var gain = n === 0 ? 0 : chance(n) - chance(n - 1);
        out.textContent = n + (n === 1 ? ' search call' : ' search calls') +
          ', chance answer found ' + chance(n).toFixed(2) +
          (n === 0 ? ', no facts retrieved yet.' :
            ', the last search added ' + gain.toFixed(2) + ' of chance.');
      }
      slider.addEventListener('input', render);
      document.getElementById('srPlot').wtStep = function (n) {
        if (typeof n !== 'number') { slider.value = 2; render(); return; }
        slider.value = Math.max(0, Math.min(8, n));
        render();
      };
      render();
    })();
