
    /* Task shape picker (Figure 8): pick a task and the marker lands on the
       pattern its shape calls for. At rest the copy task sits on chaining.
       No numbers shown. */
    (function () {
      var X = [20, 80, 140, 200, 260, 320, 380];
      var TASKS = {
        single: {
          stop: 0,
          pattern: 'A single call',
          verdict: 'One well-prompted call with the passage fetched into the prompt handles it. No pattern is needed.'
        },
        chain: {
          stop: 1,
          pattern: 'Prompt chaining',
          verdict: 'The task breaks into fixed steps in a known order, so each call does one easy job.'
        },
        route: {
          stop: 2,
          pattern: 'Routing',
          verdict: 'The tickets fall into distinct types, so each type gets its own follow-up.'
        },
        parallel: {
          stop: 3,
          pattern: 'Parallelization, sectioning',
          verdict: 'Different checks run side by side on the same code, and their flags combine into one verdict.'
        },
        orch: {
          stop: 4,
          pattern: 'Orchestrator-workers',
          verdict: 'The files a fix touches cannot be known ahead of time, so the orchestrator decides the subtasks.'
        },
        eval: {
          stop: 5,
          pattern: 'Evaluator-optimizer',
          verdict: 'A translation can be judged against clear criteria, and each round of feedback improves it.'
        },
        agent: {
          stop: 6,
          pattern: 'An agent',
          verdict: 'The steps cannot be predicted and the path cannot be hardcoded, so the model directs its own work.'
        }
      };
      var PICKS = {
        single: document.getElementById('baPickSingle'),
        chain: document.getElementById('baPickChain'),
        route: document.getElementById('baPickRoute'),
        parallel: document.getElementById('baPickParallel'),
        orch: document.getElementById('baPickOrch'),
        eval: document.getElementById('baPickEval'),
        agent: document.getElementById('baPickAgent')
      };
      var current = 'chain';
      var marker = document.getElementById('baMarker');
      var pattern = document.getElementById('baPattern');
      var lineSvg = document.getElementById('baLineSvg');
      var verdict = document.getElementById('baVerdict');
      var labs = Array.prototype.slice.call(document.querySelectorAll('#baLineSvg .ba-lab'));
      var stops = Array.prototype.slice.call(document.querySelectorAll('#baLineSvg .ba-stop'));
      function show() {
        var t = TASKS[current];
        Object.keys(PICKS).forEach(function (k) {
          var on = k === current;
          PICKS[k].classList.toggle('ba-pick-on', on);
          PICKS[k].setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        marker.style.transform = 'translate(' + (X[t.stop] - 80) + 'px, 0)';
        pattern.textContent = t.pattern;
        lineSvg.setAttribute('aria-label', 'The workflow to agent line. The marker sits on ' + t.pattern + ', for the task ' + PICKS[current].textContent.trim().toLowerCase() + '.');
        verdict.textContent = t.verdict;
        labs.forEach(function (el) {
          var on = parseInt(el.getAttribute('data-stop'), 10) === t.stop;
          el.style.fontWeight = '400';
          el.style.fill = on ? 'var(--fig-blue)' : 'var(--fig-ink)';
        });
        stops.forEach(function (el) {
          var on = parseInt(el.getAttribute('data-stop'), 10) === t.stop;
          el.setAttribute('r', on ? '7' : '5');
        });
      }
      Object.keys(PICKS).forEach(function (k) {
        PICKS[k].addEventListener('click', function () {
          current = k;
          show();
        });
      });
      show();
      var WT = ['chain', 'single', 'chain', 'route', 'parallel', 'orch', 'eval', 'agent', 'agent', 'agent', 'agent', 'agent'];
      document.getElementById('baTool').wtStep = function (n) {
        if (typeof n !== 'number') return;
        n = Math.max(0, Math.min(WT.length - 1, n));
        current = WT[n];
        show();
      };
    })();
    
(function(){var s=document.getElementById('baWorkers');if(!s)return;
var xs=[92,144,196,248,300,352];
function Y(v){return 216-v*(188/16);}
function show(){var n=+s.value,wait=2+12/n,cost=n+1;
document.getElementById('baWorkersVal').textContent=n;
s.setAttribute('aria-valuetext',n+(n===1?' worker':' workers'));
var g=document.getElementById('baPlotGuide');g.setAttribute('x1',xs[n-1]);g.setAttribute('x2',xs[n-1]);
var d=document.getElementById('baPlotWaitDot');d.setAttribute('cx',xs[n-1]);d.setAttribute('cy',Y(wait));
var c=document.getElementById('baPlotCostDot');c.setAttribute('cx',xs[n-1]);c.setAttribute('cy',Y(cost));
var bars=document.querySelectorAll('.ba-wait-bar');
for(var i=0;i<bars.length;i++)bars[i].style.opacity=(+bars[i].getAttribute('data-n')===n)?'1':'0.45';
document.getElementById('baPlotOut').textContent=n+(n===1?' worker waits ':' workers wait ')+wait.toFixed(1)+' time units and spend '+cost+' calls, against 14.0 time units one by one.';}
s.addEventListener('input',show);show();})();
