
(function(){
  var f=document.getElementById('fig5Fade'); if(!f) return;
  var sc=f.querySelector('.q-scroll');
  function upd(){
    var max=sc.scrollWidth-sc.clientWidth;
    sc.tabIndex = max>2 ? 0 : -1;
    f.classList.toggle('more-r', max>2 && sc.scrollLeft<max-2);
    f.classList.toggle('more-l', max>2 && sc.scrollLeft>2);
  }
  sc.addEventListener('scroll',upd,{passive:true});
  /* Home, End and the Page keys scroll this region, not the page;
     Left and Right step it sideways. */
  sc.addEventListener('keydown',function(e){
    var max=sc.scrollWidth-sc.clientWidth;
    if(max<=2) return;
    var to=null;
    if(e.key==='ArrowRight') to=sc.scrollLeft+40;
    else if(e.key==='ArrowLeft') to=sc.scrollLeft-40;
    else if(e.key==='PageDown') to=sc.scrollLeft+sc.clientWidth;
    else if(e.key==='PageUp') to=sc.scrollLeft-sc.clientWidth;
    else if(e.key==='Home') to=0;
    else if(e.key==='End') to=max;
    if(to===null) return;
    e.preventDefault();
    sc.scrollLeft=Math.max(0,Math.min(max,to));
  });
  window.addEventListener('resize',upd);
  var im=sc.querySelector('img'); if(im && !im.complete) im.addEventListener('load',upd);
  upd();
})();
