
    /* Search choice (Figure 2): pick the next search after the vague observation. */
    (function () {
      var deadBtn = document.getElementById('raDeadBtn');
      var sharpBtn = document.getElementById('raSharpBtn');
      var obs = document.getElementById('raToolObs');
      var out = document.getElementById('raToolOut');
      function setMode(sharp) {
        deadBtn.classList.toggle('active', sharp === false);
        sharpBtn.classList.toggle('active', sharp === true);
        deadBtn.setAttribute('aria-pressed', String(sharp === false));
        sharpBtn.setAttribute('aria-pressed', String(sharp === true));
        obs.style.borderColor = sharp ? '#0e6b59' : '#b8c4ce';
        obs.style.background = sharp ? '#eafaf1' : '#f4f6f8';
        if (sharp === false) {
          obs.textContent = 'High Plains refers to one of two distinct land regions';
          out.textContent = 'Same line back. The loop learned nothing new, and the next thought has nothing to work with.';
        } else if (sharp === true) {
          obs.textContent = 'The named page opens, and its first lines are about the United States region.';
          out.textContent = 'That page can answer the question. Step through the trace below to read the line it returns.';
        }
      }
      deadBtn.addEventListener('click', function () { setMode(false); });
      sharpBtn.addEventListener('click', function () { setMode(true); });
    })();
    