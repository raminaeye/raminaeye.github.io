
    /* Prompt toggle (Figure 3): standard prompt against chain of thought prompt. */
    (function () {
      var stdBtn = document.getElementById('cotStdBtn');
      var chainBtn = document.getElementById('cotChainBtn');
      var pStd = document.getElementById('cotPromptStd');
      var pChain = document.getElementById('cotPromptChain');
      var rStd = document.getElementById('cotReplyStd');
      var rChain = document.getElementById('cotReplyChain');
      var out = document.getElementById('cotToolOut');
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
          ? 'The examples show the steps, so the model writes steps first.'
          : 'The examples show answers only, so the model answers only.';
      }
      stdBtn.addEventListener('click', function () { setMode(false); });
      chainBtn.addEventListener('click', function () { setMode(true); });
      setMode(false);
    })();
    