(function(){
var demo=document.getElementById('kvTool');var slider=document.getElementById('kvContext');var toggle=document.getElementById('kvPrecisionToggle');var svg=document.getElementById('kvToolSvg');var out=document.getElementById('kvToolOut');var quantized=false;
function bytes(t,perGlobal){return 1024*39*Math.min(t,2048)+perGlobal*13*t;}
function gib(b){return b/1073741824;}
function xFor(t){return 44+(Math.log2(t)-9)/11*300;}
function yFor(v){return 232-(v/14)*196;}
function txt(x,y,s,anchor){return '<text x="'+x+'" y="'+y+'" text-anchor="'+(anchor||'middle')+'" dominant-baseline="central" style="fill:var(--fig-ink);font-size:12px;font-weight:400">'+s+'</text>';}
function curve(per){var pts='';for(var e=9;e<=20;e+=0.25){var tt=Math.pow(2,e);pts+=(e===9?'M':'L')+xFor(tt).toFixed(1)+' '+yFor(gib(bytes(tt,per))).toFixed(1)+' ';}return pts;}
function render(announce){
var t=Math.pow(2,Number(slider.value));
var bf=gib(bytes(t,1024)), floor=gib(bytes(t,256));
var estNv=gib(bytes(t,256)+ (3.73-3.33)*1073741824*(t/1048576));var estInt=gib(bytes(t,256)+ (4.10-3.33)*1073741824*(t/1048576));
svg.innerHTML=
'<line x1="44" y1="232" x2="344" y2="232" style="stroke:var(--fig-border);stroke-width:1.6px"/>'
+'<line x1="44" y1="36" x2="44" y2="232" style="stroke:var(--fig-border);stroke-width:1.6px"/>'
+'<line x1="'+xFor(2048)+'" y1="36" x2="'+xFor(2048)+'" y2="232" style="stroke:var(--fig-amber);stroke-width:1.6px;stroke-dasharray:5 4"/>'
+'<path d="'+curve(1024)+'" fill="none" style="stroke:var(--fig-violet);stroke-width:2.4px"/>'
+'<path d="'+curve(256)+'" fill="none" style="stroke:var(--fig-rose);stroke-width:2.2px;stroke-dasharray:6 4"/>'
+'<circle cx="'+xFor(t)+'" cy="'+yFor(quantized?floor:bf)+'" r="6" style="fill:var(--fig-rose-fill);stroke:var(--fig-rose);stroke-width:2px"/>'
+txt(194,18,'Cache GiB, log context')
+txt(36,232,'0','end')+txt(36,36,'14','end')
+txt(xFor(512),250,'512')+txt(xFor(2048),250,'2048')+txt(xFor(32768),250,'32K')+txt(344,250,'1M','end')
+txt(xFor(2048)+4,52,'windows fill','start')
+txt(300,64,'BF16 13.08 GiB','end')
+txt(300,196,'4-bit floor 3.33 GiB','end');
toggle.textContent=quantized?'4-bit on, switch to BF16':'BF16 on, switch to 4-bit';
toggle.setAttribute('aria-pressed',quantized?'true':'false');
out.setAttribute('aria-live',announce===false?'off':'polite');
out.textContent='Context '+t.toLocaleString()+' tokens. BF16 total '+bf.toFixed(2)+' GiB. Nominal 4-bit codes only floor '+floor.toFixed(2)+' GiB. NVFP4 scale estimate about '+estNv.toFixed(2)+' GiB, INT4 scale estimate about '+estInt.toFixed(2)+' GiB, both labeled estimate. Weights, drafter, vision runtime, and buffers excluded.';
}
slider.addEventListener('input',function(){render(true);});
toggle.addEventListener('click',function(){quantized=!quantized;render(true);});
demo.wtStep=function(ordinal){var stages=[[9,false],[11,false],[20,false],[20,true]];var s=stages[Math.max(0,Math.min(3,ordinal|0))];slider.value=s[0];quantized=s[1];render(false);};
render(true);
})();
