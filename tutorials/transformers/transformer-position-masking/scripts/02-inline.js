
  (function () {
    var root = document.getElementById('clockTool'); if (!root) return;
    var s = document.getElementById('clockPos');
    var hand = document.getElementById('clockHand'), marker = document.getElementById('clockMarker');
    var readout = document.getElementById('clockReadout'), pairLabel = document.getElementById('clockPairLabel');
    var pair = 'fast';
    var CX = 200, CY = 110, R = 70;
    var PTS = [[52.0,60.0],[74.1,76.5],[96.3,112.4],[118.4,138.8],[140.5,138.3],[162.7,119.8],[184.8,109.9],[206.9,127.6],[229.1,166.0],[251.2,197.7],[273.3,199.7],[295.5,174.0],[317.6,145.6],[339.7,139.7],[361.9,158.9],[384.0,181.3]];
    function draw() {
      var p = +s.value;
      var speed = pair === 'fast' ? 1 : Math.pow(10000, -14 / 16);
      var a = p * speed;
      hand.setAttribute('x2', (CX + R * Math.cos(a)).toFixed(1));
      hand.setAttribute('y2', (CY - R * Math.sin(a)).toFixed(1));
      marker.setAttribute('cx', PTS[p][0]);
      marker.setAttribute('cy', PTS[p][1]);
      pairLabel.textContent = pair === 'fast' ? 'first dims (fast)' : 'last dims (slow)';
      s.setAttribute('aria-valuetext', 'position ' + p);
      var sim = 0.4 + (214 - PTS[p][1]) / 154 * 0.6;
      if (pair === 'slow') {
        readout.textContent = 'Slow pair at position ' + p + ': this hand barely turns, so it stays near where it started. The marker below follows the Figure 3 curve for the whole encoding.';
      } else {
        readout.textContent = 'Fast pair at position ' + p + ': on the Figure 3 curve, the whole encoding ' +
          (sim >= 0.7 ? 'still points near position 0.' : 'points away from position 0.');
      }
    }
    s.addEventListener('input', draw);
    Array.prototype.forEach.call(root.querySelectorAll('button[data-pair]'), function (b) {
      b.addEventListener('click', function () {
        pair = b.getAttribute('data-pair');
        Array.prototype.forEach.call(root.querySelectorAll('button[data-pair]'), function (x) {
          x.classList.toggle('active', x === b); x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
        });
        draw();
      });
    });
    /* walkthrough stages: fast pair far out, slow pair at the same place, default fast pair */
    root.wtStep = function (ordinal) {
      var stages = [['fast', 15], ['slow', 15], ['fast', 5]];
      var st = stages[Math.max(0, Math.min(stages.length - 1, ordinal | 0))];
      pair = st[0]; s.value = String(st[1]);
      Array.prototype.forEach.call(root.querySelectorAll('button[data-pair]'), function (x) {
        x.classList.toggle('active', x.getAttribute('data-pair') === pair); x.setAttribute('aria-pressed', x.getAttribute('data-pair') === pair ? 'true' : 'false');
      });
      draw();
    };
    draw();
  })();
  