
/* Shared SVG string helpers for the optimizer tools (2026-11-05). */
window.OPK = (function () {
  function n(v) { return (Math.round(v * 10) / 10).toString(); }
  return {
    n: n,
    ln: function (x1, y1, x2, y2, c, w, d) { return '<line x1="' + n(x1) + '" y1="' + n(y1) + '" x2="' + n(x2) + '" y2="' + n(y2) + '" style="stroke:' + c + ';stroke-width:' + (w || 1.5) + 'px' + (d ? ';stroke-dasharray:' + d : '') + '"/>'; },
    pl: function (pts, c, w, d, op, clip) { return '<polyline points="' + pts.map(function (p) { return n(p[0]) + ',' + n(p[1]); }).join(' ') + '" style="fill:none;stroke:' + c + ';stroke-width:' + (w || 2.5) + 'px;stroke-linecap:round;stroke-linejoin:round' + (d ? ';stroke-dasharray:' + d : '') + (op != null ? ';opacity:' + op : '') + '"' + (clip ? ' clip-path="url(#' + clip + ')"' : '') + '/>'; },
    ar: function (pts, c, op) { return '<polygon points="' + pts.map(function (p) { return n(p[0]) + ',' + n(p[1]); }).join(' ') + '" style="fill:' + c + ';fill-opacity:' + (op == null ? 0.2 : op) + ';stroke:none"/>'; },
    /* baseline text never below 15.5 viewBox px: tool svgs render 270 px wide at 360, so 12 px or more (fix wave 1, review B2 minor 20) */
    tx: function (x, y, s, sz, anc, c, b) { return '<text class="mtd-halo" x="' + n(x) + '" y="' + n(y) + '" text-anchor="' + (anc || 'start') + '" style="font-size:' + Math.max(sz || 15, 15.5) + 'px;fill:' + (c || 'var(--fig-ink)') + (b ? ';font-weight:700' : '') + '">' + s + '</text>'; },
    rc: function (x, y, w, h, f, s) { return '<rect x="' + n(x) + '" y="' + n(y) + '" width="' + n(Math.max(w, 0)) + '" height="' + n(Math.max(h, 0)) + '" style="fill:' + f + ';stroke:' + (s || 'none') + ';stroke-width:1px"/>'; },
    ci: function (x, y, r, f) { return '<circle cx="' + n(x) + '" cy="' + n(y) + '" r="' + r + '" style="fill:' + f + ';stroke:var(--fig-bg);stroke-width:1.5px"/>'; },
    mk: function (x, y, k) { return '<circle cx="' + n(x) + '" cy="' + n(y) + '" r="10" style="fill:var(--fig-ink);stroke:var(--fig-bg);stroke-width:2px"/><text x="' + n(x) + '" y="' + n(y + 5.5) + '" text-anchor="middle" style="font-size:15.5px;font-weight:700;fill:var(--fig-bg)">' + k + '</text>'; },
    ell: function (X, Y, c, clip) { var pts = []; for (var i = 0; i <= 120; i++) { var t = 2 * Math.PI * i / 120; pts.push([X(Math.sqrt(c / 5) * Math.cos(t)), Y(Math.sqrt(c / 0.2) * Math.sin(t))]); } return this.pl(pts, 'var(--fig-grid)', 1.2, null, null, clip); },
    /* edge marker: an arrowhead at (x, y), the point where a path leaves the frame, pointing away from (px, py) */
    edge: function (x, y, px, py, c) { var a = Math.atan2(y - py, x - px), ca = Math.cos(a), sa = Math.sin(a), bx = x - 14 * ca, by = y - 14 * sa; return '<polygon points="' + n(x) + ',' + n(y) + ' ' + n(bx - 8 * sa) + ',' + n(by + 8 * ca) + ' ' + n(bx + 8 * sa) + ',' + n(by - 8 * ca) + '" style="fill:' + c + ';stroke:var(--fig-bg);stroke-width:1px"/>'; },
    seg: function (box, val) { Array.prototype.forEach.call(box.querySelectorAll('button'), function (b) { var on = b.getAttribute('data-v') === String(val); b.classList.toggle('active', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }); }
  };
})();
