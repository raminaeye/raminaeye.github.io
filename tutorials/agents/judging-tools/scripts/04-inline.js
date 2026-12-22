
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
    