
    /* Prompt toggle (Figure 3): standard prompt against chain of thought prompt. */
    (function () {
      var stdBtn = document.getElementById('cotStdBtn');
      var chainBtn = document.getElementById('cotChainBtn');
      var pStd = document.getElementById('cotPromptStd');
      var pChain = document.getElementById('cotPromptChain');
      var rStd = document.getElementById('cotReplyStd');
      var rChain = document.getElementById('cotReplyChain');
      var out = document.getElementById('cotToolOut');
      function rest() {
        pStd.hidden = true;
        pChain.hidden = true;
        rStd.hidden = true;
        rChain.hidden = true;
        stdBtn.classList.remove('active');
        chainBtn.classList.remove('active');
        stdBtn.setAttribute('aria-pressed', 'false');
        chainBtn.setAttribute('aria-pressed', 'false');
        out.textContent = 'Pick a prompt shape.';
      }
      function setMode(chain) {
        pStd.hidden = chain;
        pChain.hidden = !chain;
        rStd.hidden = chain;
        rChain.hidden = !chain;
        stdBtn.classList.toggle('active', !chain);
        chainBtn.classList.toggle('active', chain);
        stdBtn.setAttribute('aria-pressed', String(!chain));
        chainBtn.setAttribute('aria-pressed', String(chain));
        out.innerHTML = chain
          ? 'In this example reply, the steps come first.'
          : 'In this example reply, the answer comes alone.';
      }
      stdBtn.addEventListener('click', function () { setMode(false); });
      chainBtn.addEventListener('click', function () { setMode(true); });
      rest();
      document.getElementById('cotTool').wtStep = function (n) {
        if (typeof n !== 'number') { rest(); return; }
        setMode(n >= 1);
      };
    })();
    