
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

/* Equation and figure dropdowns: one open at a time, click and keyboard.
   Buttons are native, so Enter and Space fire click. */
document.addEventListener('click', function (e) {
  var head = e.target.closest ? e.target.closest('.eq-drop-head,.fig-drop-head') : null;
  if (!head) return;
  var drop = head.closest('.eq-drop,.fig-drop');
  if (!drop) return;
  var wasOpen = drop.classList.contains('eq-open') || drop.classList.contains('fig-open');
  document.querySelectorAll('.eq-drop.eq-open,.fig-drop.fig-open,.fig-drop.eq-open').forEach(function (d) {
    d.classList.remove('eq-open'); d.classList.remove('fig-open');
    var h = d.querySelector('.eq-drop-head,.fig-drop-head');
    if (h) h.setAttribute('aria-expanded', 'false');
  });
  if (!wasOpen) {
    drop.classList.add(drop.classList.contains('fig-drop') ? 'fig-open' : 'eq-open');
    head.setAttribute('aria-expanded', 'true');
  }
});

/* Slider values for assistive tech: name, value and unit on every range. */
(function () {
  function upd(s) { if (s.getAttribute('data-custom-valuetext')) return;
    var name = s.getAttribute('aria-label') || s.id;
    var unit = s.getAttribute('data-unit') || '';
    s.setAttribute('aria-valuetext', name + ': ' + s.value + unit + ' (from ' + s.min + ' to ' + s.max + ')');
  }
  document.querySelectorAll('input[type="range"]').forEach(function (s) {
    upd(s); s.addEventListener('input', function () { upd(s); });
  });
})();
