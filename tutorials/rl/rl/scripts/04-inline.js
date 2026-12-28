
    /* Discount bars: one bar per future step, height is the discount raised to that step. */
    (function () {
      var svg = document.getElementById('gammaSvg');
      var NS = 'http://www.w3.org/2000/svg';
      function draw(g) {
        var s = '';
        s += '<text x="170" y="18" text-anchor="middle" style="font-size:14px">how much the reward still counts</text>';
        s += '<line x1="10" y1="130" x2="330" y2="130" style="stroke:var(--fig-border);stroke-width:1px"/>';
        for (var i = 0; i < 12; i++) {
          var h = Math.max(2, Math.round(100 * Math.pow(g, i)));
          var x = 18 + i * 26;
          s += '<rect x="' + x + '" y="' + (130 - h) + '" width="18" height="' + h + '" rx="2" style="fill:var(--fig-violet)"/>';
        }
        s += '<text x="27" y="150" text-anchor="middle" style="font-size:12px">next step</text>';
        s += '<text x="322" y="150" text-anchor="end" style="font-size:12px">further ahead</text>';
        svg.innerHTML = s;
      }
      var btns = document.querySelectorAll('#rlGamma .qw-btn');
      btns.forEach(function (b) {
        b.addEventListener('click', function () {
          btns.forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
          b.setAttribute('aria-pressed', 'true');
          draw(parseFloat(b.getAttribute('data-g')));
        });
      });
      draw(0.8);
    })();
    