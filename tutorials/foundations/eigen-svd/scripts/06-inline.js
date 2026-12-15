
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
