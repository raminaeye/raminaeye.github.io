
/* Stream D tool helpers */
var SD = (function(){
  var NS = 'http://www.w3.org/2000/svg';
  function el(tag, at, parent){ var e = document.createElementNS(NS, tag); for (var k in at) { if ((k==='fill'||k==='stroke'||k==='stop-color'||k==='color') && String(at[k]).indexOf('var(')===0) e.style.setProperty(k, at[k]); else e.setAttribute(k, at[k]); } if (parent) parent.appendChild(e); return e; }
  function txt(s, at, parent){ var e = el('text', at, parent); e.textContent = s; return e; }
  function clear(g){ while (g.firstChild) g.removeChild(g.firstChild); }
  function rng(a){ return function(){ a|=0; a=a+0x6D2B79F5|0; var t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
  function reduced(){ return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
  return {el:el, txt:txt, clear:clear, rng:rng, reduced:reduced};
})();
