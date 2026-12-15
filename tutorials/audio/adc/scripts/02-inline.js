
/* P74 numbered markers (fix wave 3): canvas badge matching the SVG and caption badge */
function fw3Mark(c, n, x, y) { var T = c.getTransform(); if (!T.b && !T.c && T.a > 0 && T.d > 0) { var lo = -T.e / T.a + 10, hi = (c.canvas.width - T.e) / T.a - 10, tp = -T.f / T.d + 10, bt = (c.canvas.height - T.f) / T.d - 10; if (hi > lo) x = Math.min(Math.max(x, lo), hi); if (bt > tp) y = Math.min(Math.max(y, tp), bt); } c.save(); c.beginPath(); c.arc(x, y, 9, 0, 2 * Math.PI); c.fillStyle = '#2c3e50'; c.fill(); c.fillStyle = '#fff'; c.font = 'bold 12px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(n), x, y + 0.5); c.restore(); }
/* edge guard (fix wave 9): canvas text never runs past the canvas edge; a label that would cross it slides inward by the overflow, measured with measureText */
(function () { var P = CanvasRenderingContext2D.prototype;
 function g(F) { return function (t, x, y, m) { try { var T = this.getTransform(); if (!T.b && !T.c && T.a > 0) { var lo = -T.e / T.a + 1, hi = (this.canvas.width - T.e) / T.a - 1, w = this.measureText(String(t)).width, al = this.textAlign; if (m !== undefined && w > m) w = m; var l = (al === 'right' || al === 'end') ? x - w : al === 'center' ? x - w / 2 : x; if (w <= hi - lo) { if (l + w > hi) x -= l + w - hi; else if (l < lo) x += lo - l; } } } catch (e) {} return m === undefined ? F.call(this, t, x, y) : F.call(this, t, x, y, m); }; }
 P.fillText = g(P.fillText); P.strokeText = g(P.strokeText); })();
/* text contrast guard (fix wave 3, made a contrast rule in fix wave 6): canvas text under 4.5:1 on white is drawn in a darker shade of the same hue; lines and fills keep the series color; text in a dimmed panel is drawn at full opacity */
(function () { var P = CanvasRenderingContext2D.prototype, F = P.fillText, M = {};
 function lin(v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
 function lum(r, g, b) { return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b); }
 function ink(c) { if (typeof c !== 'string' || !/^#[0-9a-f]{6}$/i.test(c)) return c; c = c.toLowerCase(); if (M[c]) return M[c];
  var r = parseInt(c.substr(1, 2), 16), g = parseInt(c.substr(3, 2), 16), b = parseInt(c.substr(5, 2), 16), l = lum(r, g, b), k = 1;
  if (l > 0.7 || 1.05 / (l + 0.05) >= 4.5) return (M[c] = c);   /* light text sits on a dark badge; dark enough already */
  while (1.05 / (lum(r * k, g * k, b * k) + 0.05) < 4.6) k -= 0.02;
  return (M[c] = '#' + [r, g, b].map(function (v) { return ('0' + Math.round(v * k).toString(16)).slice(-2); }).join('')); }
 P.fillText = function () { var c = this.fillStyle, d = ink(c), a = this.globalAlpha; if (d !== c) this.fillStyle = d; if (a < 1) this.globalAlpha = 1; F.apply(this, arguments); this.fillStyle = c; this.globalAlpha = a; }; })();
