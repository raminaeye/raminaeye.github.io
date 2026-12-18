(function(){
var demo=document.getElementById('loop-tool-demo');
var EX={
 seen:{toks:["B","manager","A","A","office","Paris","office of B manager?"],answer:"Paris",manager:"A",
  state:"<strong>manager is A</strong>, office still missing",
  choices:["manager of B again","office of A","office of B"],right:1,
  steps:[["toolEq-attn","Gather. The query now asks for the office of A, so attention pulls from A office Paris.",[3,4,5]],
         ["toolEq-state","Residual add. The gathered office joins the state without erasing manager is A.",[3,4,5]],
         ["toolEq-ffn","Transform. The feed-forward writes the answer feature, office is Paris.",[5]],
         ["toolEq-mid","Residual add. The next state now holds manager is A and office is Paris.",[5]]]},
 unseen:{toks:["D","manager","C","C","office","Rome","office of D manager?"],answer:"Rome",manager:"C",
  state:"<strong>manager is C</strong>, office still missing",
  choices:["manager of D again","office of C","office of D"],right:1,
  steps:[["toolEq-attn","Gather. The query now asks for the office of C, so attention pulls from C office Rome.",[3,4,5]],
         ["toolEq-state","Residual add. The gathered office joins the state without erasing manager is C.",[3,4,5]],
         ["toolEq-ffn","Transform. The feed-forward writes the answer feature, office is Rome.",[5]],
         ["toolEq-mid","Residual add. The next state now holds manager is C and office is Rome.",[5]]]}};
var mode="unseen",step=0,picked=false;
function $(id){return document.getElementById(id);}
function render(){
 var e=EX[mode];
 $("loop-tool-tokens").innerHTML=e.toks.map(function(t,i){return '<span class="tool-tok'+(i===e.toks.length-1?" q":"")+'" data-i="'+i+'">'+t+"</span>";}).join("");
 $("loop-tool-state").innerHTML=e.state;
 $("loop-tool-choices").innerHTML=e.choices.map(function(c,i){return '<button type="button" aria-pressed="false" data-c="'+i+'">'+c+"</button>";}).join("");
 Array.prototype.forEach.call(document.querySelectorAll("#loop-tool-choices button"),function(b){b.onclick=function(){pick(+b.getAttribute("data-c"),true);};});
 step=0;picked=false;$("loop-tool-step").disabled=true;$("loop-tool-step").textContent="Pick first";
 $("loop-tool-statelab").textContent="Workspace state entering pass 2";
 $("loop-tool-takeaway").hidden=true;
 Array.prototype.forEach.call(document.querySelectorAll(".tool-eq [data-k]"),function(s){s.classList.remove("on");});
 $("loop-tool-steptext").textContent="Pick a prediction first. Then step through the pass.";
 document.querySelector("#loop-tool-demo .tool-q").textContent="What does the block look for next?";
 $("loop-tool-sub").textContent="Pass 1 ran. Predict the pass 2 query.";
 $("loop-tool-seen").classList.toggle("sel",mode==="seen");
 $("loop-tool-unseen").classList.toggle("sel",mode==="unseen");
 $("loop-tool-seen").setAttribute("aria-pressed",mode==="seen"?"true":"false");
 $("loop-tool-unseen").setAttribute("aria-pressed",mode==="unseen"?"true":"false");
}
function pick(i,focusIt){
 if(picked)return;picked=true;var e=EX[mode];
 document.querySelector("#loop-tool-demo .tool-q").textContent="Your prediction, kept below";
 Array.prototype.forEach.call(document.querySelectorAll("#loop-tool-choices button"),function(b,j){
  if(j===i){b.classList.add("wrong");b.textContent=e.choices[j]+", your pick";b.setAttribute("aria-label",e.choices[j]+", your pick");}
  b.setAttribute("aria-pressed",j===i?"true":"false");b.disabled=true;});
 $("loop-tool-steptext").textContent="Prediction kept. Step through the pass and watch what the block gathers.";
 $("loop-tool-step").disabled=false;$("loop-tool-step").textContent="Step";
 $("loop-tool-sub").textContent="Prediction kept. Step through pass 2.";
 if(focusIt)$("loop-tool-step").focus();
}
function advance(focusIt){
 var e=EX[mode];if(step>=e.steps.length)return;
 var term=e.steps[step][0],text=e.steps[step][1],hot=e.steps[step][2];
 Array.prototype.forEach.call(document.querySelectorAll(".tool-eq [data-k]"),function(s){s.classList.toggle("on",s.getAttribute("data-k")===term);});
 Array.prototype.forEach.call(document.querySelectorAll(".tool-tok"),function(t){t.classList.toggle("hot",hot.indexOf(+t.getAttribute("data-i"))>=0);});
 $("loop-tool-steptext").textContent=text;step++;
 if(step===1){$("loop-tool-state").innerHTML="<strong>manager is "+e.manager+"</strong>, office gathering";$("loop-tool-statelab").textContent="Workspace state during pass 2";}
 if(step===2){$("loop-tool-state").innerHTML="<strong>manager is "+e.manager+"</strong>, office gathered, kept";}
 if(step===3){$("loop-tool-state").innerHTML="<strong>manager is "+e.manager+", office is "+e.answer+"</strong>, writing";}
 if(step>=4){$("loop-tool-state").innerHTML="<strong>manager is "+e.manager+", office is "+e.answer+"</strong>";$("loop-tool-statelab").textContent="Workspace state after pass 2";}
 if(step>=e.steps.length){Array.prototype.forEach.call(document.querySelectorAll("#loop-tool-choices button"),function(b,j){if(j===e.right){b.classList.add("right");b.textContent=e.choices[j]+", correct";b.setAttribute("aria-label",e.choices[j]+", correct");}});$("loop-tool-step").disabled=true;$("loop-tool-step").textContent="Done";$("loop-tool-takeaway").hidden=false;$("loop-tool-sub").textContent="Pass 2 ran. Same block, new job.";if(focusIt)$("loop-tool-reset").focus();}
}
$("loop-tool-step").onclick=function(){advance(true);};
$("loop-tool-reset").onclick=function(){mode="unseen";render();};
$("loop-tool-seen").onclick=function(){mode="seen";render();};
$("loop-tool-unseen").onclick=function(){mode="unseen";render();};
demo.wtStep=function(ordinal){
 if(typeof ordinal!=="number"||!isFinite(ordinal)||ordinal%1!==0)return;
 var n=Math.max(0,Math.min(5,ordinal));
 mode="unseen";render();
 if(n===0)return;
 pick(EX[mode].right,false);
 for(var i=1;i<n;i++)advance();
};
render();
})();
(function(){
var box=document.getElementById('s1-predict');if(!box)return;
var fb=document.getElementById('s1-predict-feedback');var done=false;
Array.prototype.forEach.call(box.querySelectorAll('button[data-p]'),function(b){
 b.onclick=function(){if(done)return;done=true;var i=+b.getAttribute('data-p');
  Array.prototype.forEach.call(box.querySelectorAll('button[data-p]'),function(x,j){
   x.disabled=true;x.setAttribute('aria-pressed',j===i?'true':'false');
   if(j===i){x.classList.add(j===1?'right':'wrong');x.textContent=x.textContent+', your pick';}});
  fb.hidden=false;
  fb.textContent=(i===1?'Correct. ':'That pick is wrong. ')+'Ones 3 plus 6 is 9, so no carry forms. Pass 2 needs tens alone, and the state is what tells it so.';
  fb.focus();
 };});
})();
