
(function(){
var demo=document.getElementById('kvTool');var slider=document.getElementById('kvContext');var toggle=document.getElementById('kvWeightToggle');var svg=document.getElementById('kvToolSvg');var out=document.getElementById('kvToolOut');var quantized=false;
function cacheGiB(t){return 1024*(39*Math.min(t,2048)+13*t)/1073741824;}
function xFor(t){return 44+(Math.log2(t)-9)/8*336;}
function yFor(v){return 214-(v/1.85)*168;}
function render(announce){
var t=Math.pow(2,Number(slider.value));var cache=cacheGiB(t);var weights=quantized?19.65:55.7;var wbar=Math.min(336,weights*5);var wcol=quantized?'var(--fig-teal)':'var(--fig-rose)';var wfill=quantized?'var(--fig-teal-fill)':'var(--fig-rose-fill)';var pts='';
for(var e=9;e<=17;e+=0.25){var tt=Math.pow(2,e);pts+=(e===9?'M':'L')+xFor(tt).toFixed(1)+' '+yFor(cacheGiB(tt)).toFixed(1)+' ';}
svg.innerHTML='<rect x="44" y="228" width="'+wbar+'" height="10" rx="5" style="fill:'+wfill+';stroke:'+wcol+'"/><text x="44" y="252" style="fill:var(--fig-muted);font-size:11px;font-weight:400">language weights bar</text>'+'<rect x="1" y="1" width="418" height="258" rx="14" style="fill:var(--fig-bg);stroke:var(--fig-border);stroke-width:1.2px"/><line x1="44" y1="214" x2="380" y2="214" style="stroke:var(--fig-border);stroke-width:1.6px"/><line x1="44" y1="46" x2="44" y2="214" style="stroke:var(--fig-border);stroke-width:1.6px"/><path d="'+pts+'" fill="none" style="stroke:var(--fig-blue);stroke-width:2.4px"/><line x1="'+xFor(2048)+'" y1="46" x2="'+xFor(2048)+'" y2="214" style="stroke:var(--fig-amber);stroke-width:1.6px;stroke-dasharray:5 4"/><circle cx="'+xFor(t)+'" cy="'+yFor(cache)+'" r="6" style="fill:var(--fig-rose-fill);stroke:var(--fig-rose);stroke-width:2px"/><text x="210" y="28" text-anchor="middle" style="fill:var(--fig-ink);font-size:12px;font-weight:400">KV cache GiB, log context</text><text x="'+xFor(2048)+'" y="234" text-anchor="middle" style="fill:var(--fig-muted);font-size:11px;font-weight:400">2048</text><text x="380" y="234" text-anchor="middle" style="fill:var(--fig-muted);font-size:11px;font-weight:400">131072</text>';
toggle.textContent=quantized?'Weights EvoPress PTQ':'Weights BF16';toggle.setAttribute('aria-pressed',quantized?'true':'false');
out.setAttribute('aria-live',announce===false?'off':'polite');
out.textContent='Context '+t.toLocaleString()+' tokens, doubling each slider step. Cache '+cache.toFixed(2)+' GiB. Language weights '+weights.toFixed(2)+' GB as source states. Vision encoder, drafter, and runtime are excluded, so fit needs headroom beyond these two numbers.';
}
slider.addEventListener('input',function(){render(true);});
toggle.addEventListener('click',function(){quantized=!quantized;render(true);});
demo.wtStep=function(ordinal){var stages=[[9,false],[11,false],[17,false],[17,true]];var s=stages[Math.max(0,Math.min(3,ordinal|0))];slider.value=s[0];quantized=s[1];render(false);};
render(true);
})();
