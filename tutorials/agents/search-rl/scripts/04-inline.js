
    /* Masking toggle (Figure 4): flip masking on and off over one rollout. */
    (function () {
      var ON = 'With masking on, the loss trains on the model\u2019s words only, so the model learns when to search, not how to write passages.';
      var OFF = 'With masking off, the loss trains on the passages too, so the model learns to write retrieved text as if it were its own.';
      var btnOn = document.getElementById('srMaskOn');
      var btnOff = document.getElementById('srMaskOff');
      var out = document.getElementById('srToolOut');
      var segs = Array.prototype.slice.call(document.querySelectorAll('#srSegs .sr-seg'));
      function show(masked) {
        btnOn.setAttribute('aria-pressed', masked ? 'true' : 'false');
        btnOff.setAttribute('aria-pressed', masked ? 'false' : 'true');
        segs.forEach(function (s) {
          if (s.getAttribute('data-kind') !== 'ret') return;
          var pill = s.querySelector('.sr-pill');
          s.classList.toggle('sr-unmasked', !masked);
          if (pill) pill.textContent = masked ? 'masked out of the loss' : 'in the loss';
        });
        out.textContent = masked ? ON : OFF;
        out.className = 'sr-verdict' + (masked ? ' sr-good' : ' sr-bad');
      }
      btnOn.addEventListener('click', function () { show(true); });
      btnOff.addEventListener('click', function () { show(false); });
      show(true);
      var WT = [true, false];
      document.getElementById('srTool').wtStep = function (n) {
        if (typeof n !== 'number') return;
        n = Math.max(0, Math.min(WT.length - 1, n));
        show(WT[n]);
      };
    })();
    