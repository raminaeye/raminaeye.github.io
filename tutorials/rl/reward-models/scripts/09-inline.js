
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
    pre.style.backgroundImage=imgs.join(','); pre.style.backgroundSize=sizes.join(',');
    pre.style.backgroundPosition=pos.join(','); pre.style.backgroundRepeat='no-repeat';
  }
  function all(){ var p=document.querySelectorAll('pre.cs'); for(var i=0;i<p.length;i++) lay(p[i]); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',all); else all();
  window.addEventListener('load',all);
  window.addEventListener('resize',all);
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(all);
})();

/* Figure 2: the score gap slider moves both score bars and the marker on
   the Bradley-Terry win chance curve. Story score is half the gap, dates
   score is minus half the gap, and the chance the story is preferred is
   the sigmoid of the gap, 1 / (1 + exp(-gap)). */
(function () {
  var slider = document.getElementById('rmFig2Gap');
  if (!slider) return;
  function bar(id, v) {
    var el = document.getElementById(id);
    var zero = 352, end = zero + v * 52;
    el.setAttribute('x', Math.min(zero, end).toFixed(1));
    el.setAttribute('width', Math.max(Math.abs(end - zero), 1).toFixed(1));
  }
  function signed(v) { return (v >= 0 ? '+' : '') + v.toFixed(2); }
  function draw() {
    var g = +slider.value;
    var story = g / 2, dates = -g / 2;
    var chance = 1 / (1 + Math.exp(-g));
    bar('rmFig2-story-bar', story);
    bar('rmFig2-dates-bar', dates);
    var cx = 190 + (g + 3) / 6 * 310, cy = 300 - chance * 130;
    var dot = document.getElementById('rmFig2-dot');
    dot.setAttribute('cx', cx.toFixed(1));
    dot.setAttribute('cy', cy.toFixed(1));
    var gx = document.getElementById('rmFig2-guide-x');
    gx.setAttribute('x1', cx.toFixed(1)); gx.setAttribute('x2', cx.toFixed(1));
    gx.setAttribute('y1', cy.toFixed(1));
    var gy = document.getElementById('rmFig2-guide-y');
    gy.setAttribute('x2', cx.toFixed(1));
    gy.setAttribute('y1', cy.toFixed(1)); gy.setAttribute('y2', cy.toFixed(1));
    document.getElementById('rmFig2GapVal').textContent = g.toFixed(2);
    document.getElementById('rmFig2Readout').textContent =
      'Score gap ' + g.toFixed(2) + ', story score ' + signed(story) +
      ', dates score ' + signed(dates) + ', chance the story is preferred ' +
      Math.round(chance * 100) + '%. Illustrative units.';
  }
  slider.addEventListener('input', draw);
  draw();
})();
