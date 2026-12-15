
(function(){
var steps=[
["<b>The task arrives.</b> Which city is the capital of Australia? The model does not trust its memory for the fact, so it does not answer yet.","The task is in. No search has run yet, and the model has not answered."],
["<b>The model reasons.</b> I need the capital city. I will search for it instead of guessing.","The thought picks the tool and the words to send it."],
["<b>The model calls a tool.</b> Search for the capital of Australia.","The call is a name plus its arguments. Nothing has been learned yet."],
["<b>The result comes back.</b> The page says Canberra is the capital, and Sydney is the largest city.","This observation is new evidence. It rules out the guess the model might have made."],
["<b>The model answers.</b> Canberra. It calls no more tools, so the loop stops.","Answering instead of calling a tool is how the loop ends."]
];
var i=0,prev=document.getElementById('aiPrev'),next=document.getElementById('aiNext'),
count=document.getElementById('aiCount'),stage=document.getElementById('aiStage'),out=document.getElementById('aiOut');
function show(){stage.innerHTML=steps[i][0];out.textContent=steps[i][1];
count.textContent='Step '+(i+1)+' of '+steps.length;
prev.disabled=i===0;next.disabled=i===steps.length-1;}
prev.addEventListener('click',function(){if(i>0){i--;show();}});
next.addEventListener('click',function(){if(i<steps.length-1){i++;show();}});
show();
document.getElementById('aiWalk').wtStep=function(n){if(typeof n==='number'){i=Math.max(0,Math.min(steps.length-1,n));show();}};
})();
