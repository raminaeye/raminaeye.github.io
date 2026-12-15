
/* audio-series shared spectrogram palette v1 (2026-11-02). Copy byte-identical into each page with a spectrogram.
   Sequential map: viridis (matplotlib default since 2.0), 9 stops, linear interpolation.
   specColor(t): t in [0,1] (clamped; NaN -> 0) returns [r,g,b] 0..255.
   dbToUnit(db, floorDb): maps dB relative to the frame or image max (0 dB top) onto [0,1]; default floor -60 dB. */
var SPEC_STOPS = [[68,1,84],[71,45,123],[59,82,139],[44,114,142],[33,145,140],[40,174,128],[94,201,98],[173,220,48],[253,231,37]];
function specColor(t) {
  if (!(t > 0)) t = 0; if (t > 1) t = 1;
  var x = t * (SPEC_STOPS.length - 1), i = Math.min(Math.floor(x), SPEC_STOPS.length - 2), f = x - i, a = SPEC_STOPS[i], b = SPEC_STOPS[i + 1];
  return [Math.round(a[0] + f * (b[0] - a[0])), Math.round(a[1] + f * (b[1] - a[1])), Math.round(a[2] + f * (b[2] - a[2]))];
}
function dbToUnit(db, floorDb) {
  var fl = (floorDb === undefined) ? -60 : floorDb;
  if (!(db > fl)) return 0; return Math.min(1, (db - fl) / -fl);
}
/* drawSpecKey(canvas, floorDb): horizontal color key, left label floor dB, right label 0 dB. */
function drawSpecKey(cv, floorDb) {
  var fl = (floorDb === undefined) ? -60 : floorDb, ctx = cv.getContext("2d"), w = cv.width, h = cv.height, barH = Math.round(h * 0.45), x, c;
  ctx.clearRect(0, 0, w, h);
  for (x = 0; x < w; x++) { c = specColor(x / (w - 1)); ctx.fillStyle = "rgb(" + c[0] + "," + c[1] + "," + c[2] + ")"; ctx.fillRect(x, 0, 1, barH); }
  ctx.fillStyle = "#2c3e50"; ctx.font = Math.round(h * 0.42) + "px sans-serif"; ctx.textBaseline = "bottom";
  ctx.textAlign = "left"; ctx.fillText((fl < 0 ? "\u2212" + (-fl) : fl) + " dB", 0, h);
  ctx.textAlign = "center"; ctx.fillText("louder \u2192", w / 2, h);
  ctx.textAlign = "right"; ctx.fillText("0 dB", w, h);
}

