
    (function() {
      var widths = [8, 64, 256];
      var heights = [14, 56, 120];
      var verdicts = [
        'Narrow and cheap, but the squeeze can underfit the task.',
        'Room to learn at a small cost.',
        'Roomier still, but it costs more to train and to serve.'
      ];
      var slider = document.getElementById('widthSlider');
      var bar = document.getElementById('bwBar');
      var statsEl = document.getElementById('widthStats');
      function update() {
        var i = parseInt(slider.value, 10);
        if (isNaN(i) || i < 0) i = 0;
        if (i > 2) i = 2;
        var h = heights[i];
        bar.setAttribute('height', h);
        bar.setAttribute('y', 95 - h / 2);
        statsEl.textContent = 'Bottleneck width ' + widths[i] + '. ' + verdicts[i];
        slider.setAttribute('aria-valuetext', 'width ' + widths[i]);
      }
      slider.addEventListener('input', update);
      /* walkthrough stages: narrowest stop, widest stop, default middle stop */
      document.getElementById('widthDemo').wtStep = function (ordinal) {
        var stages = [0, 2, 1];
        slider.value = String(stages[Math.max(0, Math.min(stages.length - 1, ordinal | 0))]);
        update();
      };
      update();
    })();
    