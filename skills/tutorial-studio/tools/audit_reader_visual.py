#!/usr/bin/env python3
"""Reader visual audit. Catches what rule checks missed (reader seeds
16079 blank giant panel, 16080 unfolded empty space, lines through
labels, heading cut by top bar, 2026-12-29).

Unlike audit_rendered_390.py (390px only, overflow/dropdown rules),
this renders full viewport at folded 390 and unfolded 718/820/906,
scrolls like a reader, and fails on:
  BLANK_PANEL        tall visible figure/tool/panel with no ink
  SPARSE_GIANT       panel taller than 60% of viewport, near no ink
  NARROW_UNFOLDED    tall tool using under 62% of the content column
                     at unfolded width, empty space both sides
  TEXT_LINE_CROSS    svg line segment drawn through a text label
  TEXT_OVERLAP       svg labels overlapping each other
  TOPBAR_COVERS      heading scrolled to top sits under fixed bar
Exit 1 on any finding, 2 on UNTESTED (browser/load failure).
Usage: audit_reader_visual.py --repo DIR --out DIR slug [slug...]
       audit_reader_visual.py --repo DIR --out DIR --census N
"""
import argparse, json, sys, threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

VIEWPORTS = [(390, 844), (718, 1000), (820, 1180), (906, 1100)]

PROBE_JS = r"""
() => {
  const vw = innerWidth, vh = innerHeight;
  const vis = el => { const cs = getComputedStyle(el), r = el.getBoundingClientRect();
    return cs.display !== 'none' && cs.visibility !== 'hidden' && +cs.opacity > 0.05
      && r.width > 0 && r.height > 0; };
  const label = el => (el.tagName.toLowerCase() + (el.id ? '#'+el.id : '') +
    (el.className && el.className.baseVal !== undefined ? '.'+el.className.baseVal.split(' ')[0]
      : el.className ? '.'+String(el.className).split(' ')[0] : '')).slice(0, 60);
  const nearText = el => (el.innerText || el.textContent || '').trim().replace(/\s+/g,' ').slice(0, 60);
  const findings = []; const tall = [];
  // content column width from prose
  let colW = 0;
  for (const p of document.querySelectorAll('main p, article p, p')) {
    const r = p.getBoundingClientRect();
    if (vis(p) && r.width >= 260 && r.width <= vw) colW = Math.max(colW, r.width);
  }
  if (!colW) colW = vw;
  // ---- blank / sparse giant / narrow unfolded ----
  const cand = document.querySelectorAll(
    'figure, canvas, svg, [class*="tool"], [class*="demo"], [class*="panel"], [class*="chart"], [class*="plot"]');
  const seenRect = [];
  for (const el of cand) {
    if (!vis(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 200 || r.height < 340) continue;
    const key = [r.left, r.top + scrollY, r.width, r.height].map(Math.round).join(',');
    if (seenRect.some(k => { const a = k.split(',').map(Number);
      return Math.abs(a[0]-r.left)<8 && Math.abs(a[1]-(r.top+scrollY))<8
        && Math.abs(a[2]-r.width)<16 && Math.abs(a[3]-r.height)<16; })) continue;
    seenRect.push(key); tall.push({el:label(el), x:Math.round(r.left), y:Math.round(r.top+scrollY), w:Math.round(r.width), h:Math.round(r.height), near:nearText(el)});
    const textLen = nearText(el).length;
    const shapes = el.querySelectorAll ? el.querySelectorAll('path,line,circle,rect,polyline,polygon,text,image').length : 0;
    const imgs = el.querySelectorAll ? el.querySelectorAll('img').length : 0;
    let canvasInk = -1;
    const cv = el.tagName === 'CANVAS' ? el : (el.querySelector ? el.querySelector('canvas') : null);
    if (cv && cv.width > 0) {
      try { const ctx = cv.getContext('2d');
        const d = ctx.getImageData(0, 0, cv.width, cv.height).data;
        const bg = [d[0], d[1], d[2]]; let ink = 0, tot = 0;
        for (let i = 0; i < d.length; i += 16 * 4) { tot++;
          if (Math.abs(d[i]-bg[0]) + Math.abs(d[i+1]-bg[1]) + Math.abs(d[i+2]-bg[2]) > 36) ink++; }
        canvasInk = tot ? ink / tot : 0;
      } catch (e) { canvasInk = -1; }
    }
    // svg ink coverage: sum shape bbox areas over element area
    let coverage = -1;
    const svg = el.tagName === 'svg' ? el : (el.querySelector ? el.querySelector('svg') : null);
    if (svg) { let area = 0;
      for (const s of svg.querySelectorAll('path,line,circle,rect,polyline,polygon,text')) {
        try { const b = s.getBoundingClientRect(); area += Math.min(b.width*b.height, r.width*r.height); } catch(e) {} }
      coverage = area / Math.max(1, r.width * r.height);
    }
    const blank = textLen < 30 && shapes < 4 && imgs === 0 && (canvasInk < 0.002);
    const sparse = r.height > 0.6 * vh && textLen < 120 && imgs === 0 &&
      (canvasInk >= 0 ? canvasInk < 0.01 : (coverage >= 0 && coverage < 0.03 && shapes < 12));
    if (blank) findings.push({kind:'BLANK_PANEL', el:label(el), w:Math.round(r.width),
      h:Math.round(r.height), y:Math.round(r.top+scrollY), textLen, shapes, canvasInk:+canvasInk.toFixed(4), near:nearText(el)});
    else if (sparse) findings.push({kind:'SPARSE_GIANT', el:label(el), w:Math.round(r.width),
      h:Math.round(r.height), y:Math.round(r.top+scrollY), textLen, shapes,
      canvasInk:+canvasInk.toFixed(4), coverage:+coverage.toFixed(3), near:nearText(el)});
    if (r.height > 0.75 * vh)
      findings.push({kind:'TALL_PANEL', el:label(el), w:Math.round(r.width),
        h:Math.round(r.height), y:Math.round(r.top+scrollY),
        vhShare:+(r.height/vh).toFixed(2), near:nearText(el)});
    if (vw >= 700 && r.height >= 350 && r.width < 0.62 * colW && r.width > 200) {
      const leftGap = r.left - (vw - colW) / 2, rightGap = (vw + colW) / 2 - r.right;
      if (leftGap > 70 && rightGap > 70)
        findings.push({kind:'NARROW_UNFOLDED', el:label(el), w:Math.round(r.width),
          h:Math.round(r.height), y:Math.round(r.top+scrollY), colW:Math.round(colW),
          share:+(r.width/colW).toFixed(2), near:nearText(el)});
    }
  }
  for (const im of document.images) { const r = im.getBoundingClientRect();
    if (vis(im) && r.height >= 200 && im.complete && im.naturalWidth === 0)
      findings.push({kind:'BROKEN_IMAGE_TALL', el:label(im), w:Math.round(r.width), h:Math.round(r.height), y:Math.round(r.top+scrollY), src:(im.src||'').slice(-60)}); }
  // ---- svg text crossed by lines, text overlap ----
  const segRect = (x1,y1,x2,y2,rc) => {
    // sample segment, true if interior points inside shrunk rect
    let inside = 0;
    for (let t = 0.08; t <= 0.92; t += 0.04) {
      const x = x1 + (x2-x1)*t, y = y1 + (y2-y1)*t;
      if (x > rc.left+2 && x < rc.right-2 && y > rc.top+2 && y < rc.bottom-2) inside++;
    }
    return inside >= 3;
  };
  for (const svg of document.querySelectorAll('svg')) {
    if (!vis(svg)) continue;
    const texts = [...svg.querySelectorAll('text')].filter(t => vis(t) && t.textContent.trim())
      .map(t => ({t, r: t.getBoundingClientRect(), s: t.textContent.trim().slice(0,40)}))
      .filter(o => o.r.width > 4 && o.r.height > 4);
    const segs = [];
    for (const ln of svg.querySelectorAll('line')) {
      const a = ln.getBoundingClientRect(); if (!a.width && !a.height) continue;
      const p1 = ln.getPointAtLength ? null : null;
      // endpoints in client coords via CTM
      try { const m = ln.getScreenCTM(); if (!m) continue;
        const pt = (x,y) => { const p = svg.createSVGPoint(); p.x=x; p.y=y; const q=p.matrixTransform(m); return [q.x,q.y]; };
        segs.push([...pt(+ln.getAttribute('x1'),+ln.getAttribute('y1')),
                   ...pt(+ln.getAttribute('x2'),+ln.getAttribute('y2'))]);
      } catch(e) {}
    }
    for (const pl of svg.querySelectorAll('polyline,polygon')) {
      try { const m = pl.getScreenCTM(); if (!m) continue;
        const pts = (pl.getAttribute('points')||'').trim().split(/[\s,]+/).map(Number);
        const pt = (x,y) => { const p = svg.createSVGPoint(); p.x=x; p.y=y; const q=p.matrixTransform(m); return [q.x,q.y]; };
        for (let i = 0; i + 3 < pts.length; i += 2)
          segs.push([...pt(pts[i],pts[i+1]), ...pt(pts[i+2],pts[i+3])]);
      } catch(e) {}
    }
    for (const pa of svg.querySelectorAll('path')) {
      try { const m = pa.getScreenCTM(); if (!m) continue;
        const d = pa.getAttribute('d') || '';
        const toks = d.match(/[MLHVCSQTAZmlhvcsqtaz]|-?\d*\.?\d+(?:e[-+]?\d+)?/g) || [];
        let cmd = '', cx = 0, cy = 0, nums = [];
        const pt = (x,y) => { const q = svg.createSVGPoint(); q.x=x; q.y=y;
          const r2 = q.matrixTransform(m); return [r2.x, r2.y]; };
        const flush = () => {
          if ((cmd==='M'||cmd==='L') && nums.length>=2) {
            for (let i=0;i+1<nums.length;i+=2) {
              const nx=nums[i], ny=nums[i+1];
              if (cmd==='L' || i>0) segs.push([...pt(cx,cy), ...pt(nx,ny)]);
              cx=nx; cy=ny; }
          } else if ((cmd==='m'||cmd==='l') && nums.length>=2) {
            for (let i=0;i+1<nums.length;i+=2) {
              const nx=cx+nums[i], ny=cy+nums[i+1];
              if (cmd==='l' || i>0) segs.push([...pt(cx,cy), ...pt(nx,ny)]);
              cx=nx; cy=ny; }
          } else if (cmd==='H' && nums.length) { segs.push([...pt(cx,cy), ...pt(nums[0],cy)]); cx=nums[0]; }
          else if (cmd==='V' && nums.length) { segs.push([...pt(cx,cy), ...pt(cx,nums[0])]); cy=nums[0]; }
          nums = []; };
        for (const t of toks) { if (/^[A-Za-z]$/.test(t)) { flush(); cmd=t; } else nums.push(+t); }
        flush();
      } catch(e) {}
    }
    for (const o of texts) {
      let crosses = 0;
      for (const s of segs) {
        const len = Math.hypot(s[2]-s[0], s[3]-s[1]);
        if (len < Math.max(24, o.r.width * 0.5)) continue;
        const endIn = (x,y) => x > o.r.left-6 && x < o.r.left+2 || x < o.r.right+6 && x > o.r.right-2 ? (y > o.r.top-6 && y < o.r.bottom+6) : false;
        if (endIn(s[0],s[1]) || endIn(s[2],s[3])) continue; // leader ending at label
        if (segRect(s[0],s[1],s[2],s[3],o.r)) crosses++;
      }
      if (crosses >= 2) findings.push({kind:'TEXT_LINE_CROSS', el:'svg text', text:o.s,
        crosses, y:Math.round(o.r.top+scrollY)});
    }
    for (let i = 0; i < texts.length; i++) for (let j = i+1; j < texts.length; j++) {
      const a = texts[i].r, b = texts[j].r;
      const ox = Math.max(0, Math.min(a.right,b.right)-Math.max(a.left,b.left));
      const oy = Math.max(0, Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top));
      const smaller = Math.min(a.width*a.height, b.width*b.height);
      if (smaller > 0 && ox*oy > 0.3*smaller)
        findings.push({kind:'TEXT_OVERLAP', el:'svg text', text:texts[i].s+' / '+texts[j].s,
          y:Math.round(a.top+scrollY)});
    }
  }
  return {vw, vh, colW: Math.round(colW), findings, tall: tall.slice(0,40)};
}
"""

TOPBAR_JS = r"""
() => {
  const vw = innerWidth;
  const bars = [...document.querySelectorAll('header, nav, [class*="topbar"], [class*="top-bar"], [class*="navbar"]')]
    .filter(el => { const cs = getComputedStyle(el), r = el.getBoundingClientRect();
      return (cs.position === 'fixed' || cs.position === 'sticky') && r.top <= 4
        && r.height >= 28 && r.height <= 180 && r.width > 0.5 * vw
        && cs.display !== 'none' && cs.visibility !== 'hidden'; });
  if (!bars.length) return {bars: 0, findings: []};
  const barBottom = Math.max(...bars.map(b => b.getBoundingClientRect().bottom));
  const findings = []; const tall = [];
  const heads = [...document.querySelectorAll('h1,h2,h3')].filter(h => {
    const r = h.getBoundingClientRect(); return r.width > 0 && h.textContent.trim(); }).slice(0, 14);
  for (const h of heads) {
    h.scrollIntoView({block: 'start', behavior: 'instant'});
    const r = h.getBoundingClientRect();
    if (r.top < barBottom - 4 && r.bottom > 0)
      findings.push({kind:'TOPBAR_COVERS', text:h.textContent.trim().slice(0,60),
        headTop:Math.round(r.top), barBottom:Math.round(barBottom)});
    if (findings.length >= 6) break;
  }
  scrollTo(0, 0);
  return {bars: bars.length, barBottom: Math.round(barBottom), findings};
}
"""

def slug_dirs(repo: Path):
    out = {}
    for man in repo.glob("tutorials/*/*/manifest.json"):
        out[man.parent.name] = man.parent
    return out

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--repo", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--census", type=int, default=0, help="also audit N catalog pages at 390+820")
    ap.add_argument("--widths", default="390,718,820,906")
    ap.add_argument("slugs", nargs="*")
    args = ap.parse_args()
    repo, out = Path(args.repo).resolve(), Path(args.out).resolve()
    out.mkdir(parents=True, exist_ok=True)
    sys.path.insert(0, str(repo / "skills/tutorial-studio/tools"))
    from split_page import assemble_from_dir
    dirs = slug_dirs(repo)
    pages = {}
    for s in args.slugs:
        if s not in dirs:
            print(f"UNTESTED unknown slug {s}"); return 2
        pages[s] = assemble_from_dir(str(dirs[s]))
    census_slugs = []
    if args.census:
        cat = json.loads((repo / "tutorials.json").read_text())
        hrefs = []
        def walk(o):
            if isinstance(o, dict):
                if "href" in o: hrefs.append(o["href"].replace(".html", ""))
                for v in o.values(): walk(v)
            elif isinstance(o, list):
                for v in o: walk(v)
        walk(cat)
        hrefs = [h for h in dict.fromkeys(hrefs) if h in dirs and h not in pages]
        step = max(1, len(hrefs) // args.census)
        census_slugs = hrefs[::step][:args.census]
        for s in census_slugs:
            try: pages[s] = assemble_from_dir(str(dirs[s]))
            except Exception as e: print(f"UNTESTED assemble {s}: {e}")

    class H(SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
        def do_GET(self):
            name = self.path.split("?")[0].lstrip("/")
            if name.endswith(".html") and name[:-5] in pages:
                data = pages[name[:-5]].encode()
                self.send_response(200)
                self.send_header("Content-Type", "text/html; charset=utf-8")
                self.send_header("Content-Length", str(len(data))); self.end_headers()
                self.wfile.write(data); return
            super().do_GET()
    srv = ThreadingHTTPServer(("127.0.0.1", 0), partial(H, directory=str(repo)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{srv.server_address[1]}"

    from playwright.sync_api import sync_playwright
    widths = [int(w) for w in args.widths.split(",")]
    vps = [(w, h) for (w, h) in VIEWPORTS if w in widths]
    results, untested = {}, []
    with sync_playwright() as pw:
        exe = Path.home() / ".cache/ms-playwright/chromium-1255/chrome-linux64/chrome"
        browser = pw.chromium.launch(executable_path=str(exe) if exe.exists() else None,
                                     args=["--no-sandbox"])
        for slug in pages:
            slug_vps = vps if slug not in census_slugs else [(390,844),(820,1180)]
            results[slug] = {}
            for (w, h) in slug_vps:
                ctx = browser.new_context(viewport={"width": w, "height": h},
                                          device_scale_factor=1, color_scheme="dark")
                page = ctx.new_page()
                try:
                    page.goto(f"{base}/{slug}.html", wait_until="domcontentloaded", timeout=20000)
                    page.wait_for_timeout(500)
                    # no pre-scroll: pre-loading hides lazy blank panels (seed 16079)
                    probe = page.evaluate(PROBE_JS)
                    for cand in probe.get("tall", []):
                        try:
                            page.evaluate(f"scrollTo({{top:{max(0, cand['y'] - 10)},behavior:'instant'}})")
                            page.wait_for_timeout(280)
                            clip = {"x": max(0, cand["x"]), "y": 10,
                                    "width": min(cand["w"], w - max(0, cand["x"])),
                                    "height": min(cand["h"], h - 20)}
                            if clip["width"] > 50 and clip["height"] > 200:
                                shot = page.screenshot(clip=clip)
                                from PIL import Image
                                import io, collections
                                im = Image.open(io.BytesIO(shot)).convert("RGB")
                                small = im.resize((64, 64))
                                cnt = collections.Counter(small.getdata())
                                dom, n = cnt.most_common(1)[0]
                                share = n / (64 * 64)
                                if share > 0.90:
                                    probe["findings"].append({"kind": "BLANK_PANEL_PIXEL",
                                        "el": cand["el"], "w": cand["w"], "h": cand["h"],
                                        "y": cand["y"], "dominantShare": round(share, 3),
                                        "near": cand["near"]})
                        except Exception as e:
                            print("PIXEL-UNTESTED", cand, e, flush=True)
                    top = page.evaluate(TOPBAR_JS)
                    finds = probe["findings"] + top["findings"]
                    # dedupe
                    seen, uniq = set(), []
                    for f in finds:
                        k = json.dumps(f, sort_keys=True)
                        if k not in seen: seen.add(k); uniq.append(f)
                    results[slug][str(w)] = uniq
                    print(slug, w, json.dumps(uniq), flush=True)
                    (out / "reader-audit.json").write_text(json.dumps(results, indent=1))
                    if slug not in census_slugs:
                        page.screenshot(path=str(out / f"{slug}-{w}-top.png"))
                        ys = [f["y"] for f in uniq if "y" in f]
                        if ys:
                            page.evaluate(f"scrollTo(0, {max(0, min(ys) - 80)})")
                            page.wait_for_timeout(300)
                            page.screenshot(path=str(out / f"{slug}-{w}-finding.png"))
                except Exception as e:
                    untested.append(f"{slug}@{w}: {e}")
                    results[slug][str(w)] = [{"kind": "UNTESTED", "error": str(e)[:200]}]
                ctx.close()
        browser.close()
    srv.shutdown()
    (out / "reader-audit.json").write_text(json.dumps(results, indent=1))
    total = {}
    for slug, byw in results.items():
        for w, finds in byw.items():
            for f in finds:
                total[f["kind"]] = total.get(f["kind"], 0) + 1
                print(f"{slug} @{w} {f}")
    print("SUMMARY", json.dumps(total), "pages", len(results), "untested", len(untested))
    if untested: print("UNTESTED", untested)
    bad = sum(v for k, v in total.items() if k != "UNTESTED")
    return 1 if bad else (2 if untested else 0)

if __name__ == "__main__":
    raise SystemExit(main())
