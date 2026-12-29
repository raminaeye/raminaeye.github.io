
/* Prereq and on-this-page toggles name the region they control. Runs
   after the shared chrome setup, which builds the toggle buttons. */
document.addEventListener('DOMContentLoaded', function(){
  var nav=document.querySelector('nav.prereq');
  if(nav){ nav.id=nav.id||'prereqNav';
    var b=nav.querySelector('button.chrome-toggle');
    if(b) b.setAttribute('aria-controls', nav.id); }
  var strip=document.querySelector('.tab-strip');
  if(strip){ strip.id=strip.id||'onThisPageStrip';
    var label=document.querySelector('button.chrome-toggle:not(nav.prereq button)');
    var btns=document.querySelectorAll('button.chrome-toggle');
    for(var i=0;i<btns.length;i++){
      if(!btns[i].closest('nav.prereq')) btns[i].setAttribute('aria-controls', strip.id);
    } }
});

/* Spectrum true plot: kept directions move the cutoff and recompute kept share. */
(function(){var s=document.getElementById('eigenKeep'),r=document.getElementById('eigenKeepRead');if(!s||!r)return;
var h=[120,100,80,62,44,28],tot=434;
function render(){var k=parseInt(s.value,10),kept=0;
h.forEach(function(v,i){var bar=document.getElementById('eigen-spec-bar-'+i);if(i<k)kept+=v;
if(bar)bar.style.opacity=i<k?'.75':'.15';});
var cut=document.getElementById('eigen-spec-cut');if(cut){var x=38+20*k;cut.setAttribute('x1',x);cut.setAttribute('x2',x);}
r.textContent=k+(k===1?' direction, ':' directions, ')+Math.round(100*kept/tot)+' percent of spread';}
s.addEventListener('input',render);render();})();
