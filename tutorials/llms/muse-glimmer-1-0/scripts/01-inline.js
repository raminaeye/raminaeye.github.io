(function(){
var demo=document.getElementById('kvTool');var slider=document.getElementById('kvContext');var toggle=document.getElementById('kvWeightToggle');var svg=document.getElementById('kvToolSvg');var out=document.getElementById('kvToolOut');var evo=false;
function cacheGiB(t){return 1024*(39*Math.min(t,2048)+13*t)/1073741824;}
function xFor(t){return 44+(Math.log2(t)-10)/7*300;}
function yFor(v){return 220-(v/2)*196;}
function txt(x,y,s,anchor,fs){return '<text x="'+x+'" y="'+y+'" text-anchor="'+(anchor||'middle')+'" dominant-baseline="central" style="fill:var(--fig-ink);font-size:'+(fs||12.5)+'px;font-weight:400">'+s+'</text>';}
function render(announce){
var t=Math.pow(2,Number(slider.value));var cache=cacheGiB(t);
var weights=evo?19.7:16.8;var limit=evo?32:24;var wname=evo?'EvoPress':'Q4KM';
var pts='';for(var e=10;e<=17;e+=0.25){var tt=Math.pow(2,e);pts+=(e===10?'M':'L')+xFor(tt).toFixed(1)+' '+yFor(cacheGiB(tt)).toFixed(1)+' ';}
var barW=300*weights/36, limX=44+300*limit/36;
svg.innerHTML=
'<line x1="44" y1="220" x2="344" y2="220" style="stroke:var(--fig-border);stroke-width:1.6px"/>'
+'<line x1="44" y1="24" x2="44" y2="220" style="stroke:var(--fig-border);stroke-width:1.6px"/>'
+'<line x1="'+xFor(2048)+'" y1="24" x2="'+xFor(2048)+'" y2="220" style="stroke:var(--fig-amber);stroke-width:1.6px;stroke-dasharray:5 4"/>'
+'<path d="'+pts+'" fill="none" style="stroke:var(--fig-blue);stroke-width:2.4px"/>'
+'<circle cx="'+xFor(t)+'" cy="'+yFor(cache)+'" r="6" style="fill:var(--fig-rose-fill);stroke:var(--fig-rose);stroke-width:2px"/>'
+txt(194,14,'Cache GiB, log context')
+txt(36,220,'0','end',12)+txt(36,24,'2','end',12)
+txt(xFor(1024),236,'1K','middle',12)+txt(xFor(8192),236,'8K','middle',12)+txt(xFor(32768),236,'32K','middle',12)+txt(344,236,'131K','end',12)
+txt(xFor(2048)+8,64,'before window','start',12)
+txt(xFor(2048)+8,82,'52 KiB per token','start',12)
+txt(210,104,'after window','start',12)
+txt(210,122,'13 KiB per token','start',12)
+txt(344,34,'1.70 GiB at 131K','end',12)
+'<rect x="44" y="252" width="300" height="20" rx="4" style="fill:var(--fig-panel);stroke:var(--fig-border)"/>'
+'<rect x="44" y="252" width="'+barW.toFixed(1)+'" height="20" rx="4" style="fill:var(--fig-teal-fill);stroke:var(--fig-teal)"/>'
+'<line x1="'+limX.toFixed(1)+'" y1="246" x2="'+limX.toFixed(1)+'" y2="278" style="stroke:var(--fig-amber);stroke-width:2px"/>'
+txt(44+barW/2,262,wname+' '+weights.toFixed(1)+' GB','middle',12)
+txt(limX,290,limit+' GB limit','middle',12);
toggle.textContent='Weights '+wname+', tap '+(evo?'Q4KM':'EvoPress');document.getElementById('kvContextVal').textContent=t.toLocaleString();toggle.setAttribute('aria-pressed',evo?'true':'false');
out.setAttribute('aria-live',announce===false?'off':'polite');
var marg=t<=2048?52:13;
out.textContent='Context '+t.toLocaleString()+' tokens. Cache '+cache.toFixed(2)+' GiB in BF16, marginal '+marg+' KiB per token. Language weights '+weights.toFixed(1)+' GB with '+wname+' against a '+limit+' GB limit. Vision, drafter, and runtime are excluded.';
}
slider.addEventListener('input',function(){render(true);});
toggle.addEventListener('click',function(){evo=!evo;render(true);});
demo.wtStep=function(ordinal){var stages=[[10,false],[11,false],[17,false],[17,true]];var s=stages[Math.max(0,Math.min(3,ordinal|0))];slider.value=s[0];evo=s[1];render(false);};
render(true);
})();
