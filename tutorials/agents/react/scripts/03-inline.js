
    /* ReAct stepper (Figure 3): step the fixed trace one round at a time. */
    (function () {
      var STEPS = [
        {round: 0, out: 'The question goes in. Nothing is known yet.'},
        {round: 1, out: 'First search lands. The orogeny is mountain building in Colorado, but the eastern sector is not named.'},
        {round: 2, out: 'The lookup finds it. The eastern sector extends into the High Plains.'},
        {round: 3, out: 'The search comes back vague. High Plains names two regions, not one.'},
        {round: 4, out: 'The exact search lands. The High Plains rise from around 1,800 to 7,000 feet.'},
        {round: 5, out: 'The answer comes from the last observation. It is 1,800 to 7,000 feet.'}
      ];
      var cur = 0;
      var prev = document.getElementById('raPrev');
      var next = document.getElementById('raNext');
      var count = document.getElementById('raCount');
      var out = document.getElementById('raOut');
      var rounds = [1, 2, 3, 4, 5].map(function (n) { return document.getElementById('raR' + n); });
      function show(i) {
        cur = Math.max(0, Math.min(STEPS.length - 1, i));
        var st = STEPS[cur];
        rounds.forEach(function (r, k) {
          var lit = (k + 1) <= st.round;
          r.classList.toggle('eq-dim', false);
          r.classList.toggle('eq-hl', lit);
          r.classList.toggle('ra-hide', (k + 1) > st.round);
          r.classList.toggle('ra-past', (k + 1) < st.round);
          r.classList.toggle('ra-cur', (k + 1) === st.round);
        });
        out.textContent = st.out;
        count.textContent = 'Step ' + (cur + 1) + ' of ' + STEPS.length;
        prev.disabled = cur === 0;
        next.disabled = cur === STEPS.length - 1;
        if (prev.disabled && document.activeElement === prev) next.focus();
        else if (next.disabled && document.activeElement === next) prev.focus();
      }
      prev.addEventListener('click', function () { show(cur - 1); });
      next.addEventListener('click', function () { show(cur + 1); });
      show(0);
      document.getElementById('raWalk').wtStep = function (n) { if (typeof n === 'number') show(n); };
      document.addEventListener('sitemath:ready', function () { show(cur); });
    })();
    
(function(){var s=document.getElementById('raRounds');if(!s)return;
function cum(n,sparse){var hist=0,total=0;for(var k=1;k<=n;k++){hist+=60+((!sparse||k%3===1)?40:0);total+=hist;}return total;}
function X(n){return 56+(n-1)*(316/11);} function Y(v){return 196-v*(168/8000);}
function fmt(v){return v.toLocaleString('en-US');}
function show(){var n=+s.value,d=cum(n,false),sp=cum(n,true);
document.getElementById('raRoundsVal').textContent=n;
s.setAttribute('aria-valuetext',n+(n===1?' round':' rounds'));
var g=document.getElementById('raPlotGuide');g.setAttribute('x1',X(n));g.setAttribute('x2',X(n));
var a=document.getElementById('raPlotDenseDot');a.setAttribute('cx',X(n));a.setAttribute('cy',Y(d));
var b=document.getElementById('raPlotSparseDot');b.setAttribute('cx',X(n));b.setAttribute('cy',Y(sp));
document.getElementById('raPlotOut').textContent=n+(n===1?' round rereads ':' rounds reread ')+fmt(d)+' tokens with dense thoughts and '+fmt(sp)+' with sparse thoughts.';}
s.addEventListener('input',show);show();})();
