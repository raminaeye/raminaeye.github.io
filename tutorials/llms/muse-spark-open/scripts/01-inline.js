(function(){
"use strict";
var NS="http://www.w3.org/2000/svg";
function el(name,attrs,parent){var e=document.createElementNS(NS,name);
  for(var k in attrs)e.setAttribute(k,attrs[k]);parent.appendChild(e);return e;}
function rect(parent,x,y,w,h,fill,stroke,rx){
  return el("rect",{x:x,y:y,width:w,height:h,rx:rx||3,
    style:"fill:"+fill+";stroke:"+(stroke||"none")+";stroke-width:1.2px"},parent);}
var demo=document.getElementById("kvTool");
var slider=document.getElementById("kvContext");
var val=document.getElementById("kvContextVal");
var cells=document.getElementById("kvCtxCells");
var brackets=document.getElementById("kvCtxBrackets");
var cacheLocal=document.getElementById("kvCacheLocal");
var cacheGlobal=document.getElementById("kvCacheGlobal");
var out=document.getElementById("kvToolOut");
var WINDOW=4; /* relative parts, the fixed local window */
var TRACK=218; /* one shared track width and scale for both cache bars */
var X0=20,X1=360,Y=32;
function render(ctx,announce){
  var n=ctx*2; /* drawn cells, two per relative part */
  var cellW=(X1-X0)/16;
  cells.innerHTML=""; brackets.innerHTML="";
  for(var k=0;k<16;k++){
    var filled=k<n;
    rect(cells,X0+k*cellW+1,Y,cellW-2,20,
      filled?"var(--fig-muted)":"var(--fig-panel)",
      filled?"none":"var(--fig-border)",3);
  }
  var localSeen=Math.min(WINDOW,ctx);
  var lx=X0+(n-localSeen*2)*cellW, gx=X0, rx=X0+n*cellW;
  el("path",{d:"M "+gx+" 30 L "+gx+" 24 L "+rx+" 24 L "+rx+" 30",
    style:"fill:none;stroke:var(--fig-violet);stroke-width:2px"},brackets);
  el("path",{d:"M "+lx+" 56 L "+lx+" 62 L "+rx+" 62 L "+rx+" 56",
    style:"fill:none;stroke:var(--fig-teal);stroke-width:2px"},brackets);
  var gt=el("text",{x:Math.max(54,Math.min(326,(gx+rx)/2)),y:18,"text-anchor":"middle",
    style:"fill:var(--fig-violet);font-size:12.5px;font-weight:400"},brackets);
  gt.textContent="global reach";
  var lt=el("text",{x:Math.max(54,Math.min(326,(lx+rx)/2)),y:78,"text-anchor":"middle",
    style:"fill:var(--fig-teal);font-size:12.5px;font-weight:400"},brackets);
  lt.textContent="local window";
  cacheLocal.setAttribute("width",String(TRACK*localSeen/8));
  cacheGlobal.setAttribute("width",String(TRACK*ctx/8));
  var perLayer=Math.round(100*localSeen/ctx);
  var share=Math.round(100*(46*localSeen+16*ctx)/(62*ctx));
  var part=function(v){return v+(v===1?" part":" parts");};
  val.textContent=part(ctx);
  out.setAttribute("aria-live",announce===false?"off":"polite");
  out.innerHTML="<span style='color:var(--fig-teal)'>Local layers</span> read the last "+part(localSeen)+
    ". <span style='color:var(--fig-violet)'>Global layers</span> read all "+part(ctx)+
    ", so the <span style='color:var(--fig-teal)'>local cache</span> bar is "+perLayer+
    " percent of the <span style='color:var(--fig-violet)'>global cache</span> bar. Across the repeating layers, "+
    "stored cache is about "+share+" percent of an all global stack at the same "+
    "<span style='color:var(--fig-violet)'>context length</span>.";
}
slider.addEventListener("input",function(){render(+slider.value,true);});
demo.wtStep=function(ordinal){
  var ctx=Math.max(1,Math.min(8,(ordinal|0)+1));
  slider.value=String(ctx); render(ctx,false);
};
render(+slider.value,true);
})();
