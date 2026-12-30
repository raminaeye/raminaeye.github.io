
    /* Argument flipper (Figure 4): flip player_count between 6 and 5. The
       flipped argument is highlighted in place, the call is marked right or
       wrong, and the judge score bar moves and changes color. No numbers shown. */
    (function () {
      var right = true;
      var arg = document.getElementById('jtArg');
      var box = document.getElementById('jtCallBox');
      var mark = document.getElementById('jtMark');
      var bar = document.getElementById('jtToolBar');
      var verdict = document.getElementById('jtVerdict');
      var flip = document.getElementById('jtFlip');
      function show() {
        flip.setAttribute('aria-pressed', right ? 'false' : 'true');
        if (right) {
          arg.textContent = '6';
          arg.className = 'jt-arg jt-arg-right';
          box.classList.remove('jt-wrongbox');
          mark.textContent = 'Right call';
          mark.className = 'jt-mark jt-mark-right';
          bar.style.width = '85%';
          bar.className = 'jt-bar-fill jt-green';
          verdict.textContent = 'The judge scores this call high. Every argument matches the request.';
        } else {
          arg.textContent = '5';
          arg.className = 'jt-arg jt-arg-wrong';
          box.classList.add('jt-wrongbox');
          mark.textContent = 'Wrong call';
          mark.className = 'jt-mark jt-mark-wrong';
          bar.style.width = '25%';
          bar.className = 'jt-bar-fill jt-red';
          verdict.textContent = 'One wrong value and the judge drops the call. The rest of the call is perfect, and it does not save it.';
        }
      }
      flip.addEventListener('click', function () { right = !right; show(); });
      show();
      var WT = [true, false, false, false, false, true];
      document.getElementById('jtTool').wtStep = function (n) {
        if (typeof n !== 'number') return;
        n = Math.max(0, Math.min(WT.length - 1, n));
        right = WT[n];
        show();
      };
    })();
    
(function(){var s=document.getElementById('jtGapSlider');if(!s)return;
function X(g){return 200+g*38;} function Y(v){return 186-v*150;}
function show(){var g=+s.value/10,p=1/(1+Math.exp(-g)),pull=p*(1-p);
document.getElementById('jtGapVal').textContent=g.toFixed(1);
s.setAttribute('aria-valuetext','gap '+g.toFixed(1));
var gd=document.getElementById('jtPlotGuide');gd.setAttribute('x1',X(g));gd.setAttribute('x2',X(g));
var a=document.getElementById('jtPlotSigDot');a.setAttribute('cx',X(g));a.setAttribute('cy',Y(p));
var b=document.getElementById('jtPlotPullDot');b.setAttribute('cx',X(g));b.setAttribute('cy',Y(4*pull));
document.getElementById('jtPlotOut').textContent='Gap '+g.toFixed(1)+': the right call wins with chance '+p.toFixed(2)+', and the training pull is '+pull.toFixed(2)+', strongest at even odds.';}
s.addEventListener('input',show);show();})();
