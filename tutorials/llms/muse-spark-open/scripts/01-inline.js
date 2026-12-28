
(function(){
var demo=document.getElementById('kvTool');var slider=document.getElementById('kvContext');var toggle=document.getElementById('kvPrecisionToggle');var svg=document.getElementById('kvToolSvg');var out=document.getElementById('kvToolOut');var fp8=false;
function cacheGiB(t,q){var per=q?2048:4096;return per*(46*Math.min(t,2048)+16*t)/1073741824;}
function xFor(t){return 44+(Math.log2(t)-9)/11*336;}
function yFor(v){return 214-(v/70)*168;}
function path(q){var pts='';for(var e=9;e<=20;e+=0.25){var tt=Math.pow(2,e);pts+=(e===9?'M':'L')+xFor(tt).toFixed(1)+' '+yFor(cacheGiB(tt,q)).toFixed(1)+' ';}return pts;}
function render(announce){
var t=Math.pow(2,Number(slider.value));var cache=cacheGiB(t,fp8);var marginal=t<=2048?(fp8?'124':'248'):(fp8?'32':'64');
svg.innerHTML='<rect x="1" y="1" width="418" height="258" rx="14" style="fill:var(--fig-bg);stroke:var(--fig-border);stroke-width:1.2px"/><line x1="44" y1="214" x2="380" y2="214" style="stroke:var(--fig-border);stroke-width:1.6px"/><line x1="44" y1="46" x2="44" y2="214" style="stroke:var(--fig-border);stroke-width:1.6px"/><path d="'+path(false)+'" fill="none" style="stroke:var(--fig-blue);stroke-width:'+(fp8?'1.6':'2.6')+'px;opacity:'+(fp8?'0.45':'1')+'"/><path d="'+path(true)+'" fill="none" style="stroke:var(--fig-teal);stroke-width:'+(fp8?'2.6':'1.6')+'px;opacity:'+(fp8?'1':'0.45')+'"/><line x1="'+xFor(2048)+'" y1="46" x2="'+xFor(2048)+'" y2="214" style="stroke:var(--fig-amber);stroke-width:1.6px;stroke-dasharray:5 4"/><circle cx="'+xFor(t)+'" cy="'+yFor(cache)+'" r="6" style="fill:var(--fig-rose-fill);stroke:var(--fig-rose);stroke-width:2px"/><text x="210" y="28" text-anchor="middle" style="fill:var(--fig-ink);font-size:12px;font-weight:400">KV cache GiB by context</text><text x="'+xFor(2048)+'" y="234" text-anchor="middle" style="fill:var(--fig-muted);font-size:11px;font-weight:400">2048</text><text x="380" y="234" text-anchor="middle" style="fill:var(--fig-muted);font-size:11px;font-weight:400">1048576</text><text x="330" y="62" text-anchor="middle" style="fill:var(--fig-blue);font-size:11px;font-weight:400">BF16</text><text x="330" y="190" text-anchor="middle" style="fill:var(--fig-teal);font-size:11px;font-weight:400">FP8</text>';
toggle.textContent=fp8?'KV FP8 nominal':'KV BF16';toggle.setAttribute('aria-pressed',fp8?'true':'false');
out.setAttribute('aria-live',announce===false?'off':'polite');
out.textContent='Context '+t.toLocaleString()+' tokens. Cache '+cache.toFixed(2)+' GiB. Marginal cost '+marginal+' KiB per added token. Nominal payload before scale overhead, weights, and runtime.';
}
slider.addEventListener('input',function(){render(true);});
toggle.addEventListener('click',function(){fp8=!fp8;render(true);});
demo.wtStep=function(ordinal){var stages=[[9,false],[11,false],[17,false],[20,false],[20,true]];var s=stages[Math.max(0,Math.min(4,ordinal|0))];slider.value=s[0];fp8=s[1];render(false);};
render(true);
})();
