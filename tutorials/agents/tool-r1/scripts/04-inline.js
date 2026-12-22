
    /* JSON against code toggle (Figure 3): flip between the JSON chain and the code chain. */
    (function () {
      var JSON = 'With JSON calls, every later call retypes what the earlier call found, so the result is pasted in again at each step.';
      var CODE = 'With code calls, later calls read the variable, so the result is written once and reused.';
      var btnJson = document.getElementById('trJsonBtn');
      var btnCode = document.getElementById('trCodeBtn');
      var jsonChain = document.getElementById('trJsonChain');
      var codeChain = document.getElementById('trCodeChain');
      var out = document.getElementById('trToolOut');
      function show(code) {
        btnJson.setAttribute('aria-pressed', code ? 'false' : 'true');
        btnCode.setAttribute('aria-pressed', code ? 'true' : 'false');
        jsonChain.hidden = code;
        codeChain.hidden = !code;
        out.textContent = code ? CODE : JSON;
        out.className = 'tr-verdict' + (code ? ' tr-good' : ' tr-bad');
      }
      btnJson.addEventListener('click', function () { show(false); });
      btnCode.addEventListener('click', function () { show(true); });
      show(true);
      var WT = [false, true, true, true];
      document.getElementById('trTool').wtStep = function (n) {
        if (typeof n !== 'number') return;
        n = Math.max(0, Math.min(WT.length - 1, n));
        show(WT[n]);
      };
    })();
    