(function(){
var demo=document.getElementById('kvTool');var slider=document.getElementById('kvContext');var toggle=document.getElementById('kvPrecisionToggle');var svg=document.getElementById('kvToolSvg');var out=document.getElementById('kvToolOut');var fp8=false;
function cacheGiB(t,q){var per=q?2048:4096;return per*(46*Math.min(t,2048)+16*t)/1073741824;}
function allGlobal(t,q){return (q?2048:4096)*62*t/1073741824;}
function xFor(t){return 48+(Math.log2(t)-9)/11*284;}
function yFor(v){return 236-(v/70)*200;}
function txt(x,y,s,anchor){return '<text x="'+x+'" y="'+y+'" text-anchor="'+(anchor||'middle')+'" dominant-baseline="central" style="fill:var(--fig-ink);font-size:12px;font-weight:400">'+s+'</text>';}
function curve(fn){var pts='';for(var e=9;e<=20;e+=0.25){var tt=Math.pow(2,e);var y=yFor(fn(tt));pts+=(e===9?'M':'L')+xFor(tt).toFixed(1)+' '+y.toFixed(1)+' ';}return pts;}
function clippedCurve(fn){var pts='',px=0,py=0;for(var e=9;e<=20;e+=0.1){var tt=Math.pow(2,e);var x=xFor(tt),y=yFor(fn(tt));if(y<=36){var f=(py-36)/(py-y);pts+='L'+(px+f*(x-px)).toFixed(1)+' 36 ';break;}pts+=(e===9?'M':'L')+x.toFixed(1)+' '+y.toFixed(1)+' ';px=x;py=y;}return pts;}
function render(announce){
var t=Math.pow(2,Number(slider.value));var cache=cacheGiB(t,fp8);
var marginal=t<=2048?(fp8?124:248):(fp8?32:64);
svg.innerHTML=
'<defs><marker id="spkv-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 1 1.5 L 9 5 L 1 8.5 z" style="fill:var(--fig-rose);stroke:none"/></marker></defs>'
+'<line x1="48" y1="236" x2="332" y2="236" style="stroke:var(--fig-border);stroke-width:1.6px"/>'
+'<line x1="48" y1="36" x2="48" y2="236" style="stroke:var(--fig-border);stroke-width:1.6px"/>'
+'<line x1="'+xFor(2048)+'" y1="36" x2="'+xFor(2048)+'" y2="236" style="stroke:var(--fig-amber);stroke-width:1.6px;stroke-dasharray:5 4"/>'
+'<path d="'+curve(function(tt){return cacheGiB(tt,fp8);})+'" fill="none" style="stroke:var(--fig-violet);stroke-width:2.4px"/>'
+'<path d="'+clippedCurve(function(tt){return allGlobal(tt,fp8);})+'" fill="none" marker-end="url(#spkv-arr)" style="stroke:var(--fig-rose);stroke-width:2px;stroke-dasharray:6 4"/>'
+'<circle cx="'+xFor(2048)+'" cy="'+yFor(cacheGiB(2048,fp8))+'" r="6" style="fill:var(--fig-panel);stroke:var(--fig-amber);stroke-width:2.4px"/>'
+'<circle cx="'+xFor(t)+'" cy="'+yFor(cache)+'" r="6" style="fill:var(--fig-rose-fill);stroke:var(--fig-rose);stroke-width:2px"/>'
+txt(190,18,'Cache GiB, log context')
+txt(40,236,'0','end')+txt(40,yFor(16),'16','end')+txt(40,yFor(32),'32','end')+txt(40,yFor(48),'48','end')+txt(40,yFor(64),'64','end')
+txt(xFor(512),254,'512')+txt(xFor(2048),254,'2048')+txt(xFor(32768),254,'32K')+txt(xFor(131072),254,'131K')+txt(332,254,'1M','end')
+txt(xFor(2048)+4,52,'bend at 2048','start')
+txt(262,76,'all global '+(fp8?'124':'248')+' GiB'+(fp8?' nominal':''),'end')
+txt(320,170,(fp8?'32':'64')+' KiB per token after bend','end')
+txt(56,190,'slope drops','start')
+'<line x1="'+xFor(2048)+'" y1="'+yFor(cacheGiB(2048,fp8))+'" x2="90" y2="198" style="stroke:var(--fig-amber);stroke-width:1.4px;stroke-dasharray:4 3"/>'
+'<line x1="'+xFor(t)+'" y1="'+yFor(cache)+'" x2="'+xFor(t)+'" y2="236" style="stroke:var(--fig-muted);stroke-width:1.2px;stroke-dasharray:3 4"/>'
+(t>131072?'':txt(xFor(t)+10,yFor(cache)-14,t.toLocaleString()+' tokens','start'))
+txt(190,282,'context tokens, log scale','middle');
toggle.textContent=fp8?'FP8 on, switch to BF16':'BF16 on, switch to FP8';toggle.setAttribute('aria-pressed',fp8?'true':'false');
out.setAttribute('aria-live',announce===false?'off':'polite');
out.textContent='Context '+t.toLocaleString()+' tokens. Cache '+cache.toFixed(2)+' GiB '+(fp8?'FP8 nominal':'BF16')+'. Marginal '+marginal+' KiB per token. All-global counterfactual at 1M is '+(fp8?'124 GiB nominal':'248 GiB')+'. Paging, fragmentation, and draft cache excluded.';
}
slider.addEventListener('input',function(){render(true);});
toggle.addEventListener('click',function(){fp8=!fp8;render(true);});
demo.wtStep=function(ordinal){var stages=[[9,false],[11,false],[17,false],[20,false],[20,true]];var s=stages[Math.max(0,Math.min(4,ordinal|0))];slider.value=s[0];fp8=s[1];render(false);};
render(true);
})();
