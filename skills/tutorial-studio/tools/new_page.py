#!/usr/bin/env python3
"""Scaffold a new tutorial page that passes audit_page.py with 0 errors on line 1.

Usage:
  python3 new_page.py <slug> --title "My Tutorial Title" [--repo <dir>] [--out <path>]
"""
import argparse
import os
import sys

TOOLS_DIR = os.path.dirname(os.path.abspath(__file__))
COMP_DIR = os.path.abspath(os.path.join(TOOLS_DIR, "..", "components"))

TEMPLATE = """<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{title}</title>
  <link rel="stylesheet" href="site.css">
  <script defer src="site-math.js"></script>
  <style>
{base_css}
    body {{ max-width: 820px; margin: 0 auto; padding: 24px 18px 80px; font-family: system-ui, -apple-system, sans-serif; color: #2c3e50; line-height: 1.65; background: #ffffff; }}
    .eq-card {{ background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px 16px; margin: 18px 0; }}
    .eq-what {{ font-weight: 600; color: #1e293b; margin-bottom: 8px; }}
    figure {{ margin: 20px 0; text-align: center; }}
    figcaption {{ font-size: .9rem; color: #475569; margin-top: 8px; }}
  </style>
</head>
<body>
  <p class="crumb"><a href="tutorial.html">&larr; All tutorials</a></p>
  <script src="tutorial-nav.js"></script>

  <h1>{title}</h1>
  <p class="dek">One-sentence overview introducing the core idea and the single running example.</p>

  <section id="sec-1">
    <h2><span class="secnum">1</span> Core intuition</h2>
    <p>Introduce the <strong>core concept</strong> using <var>\\(x\\)</var> and a concrete quantity like <var class="num">0.8</var>.</p>

{figure_html}

{eq_card_html}

{tool_html}
  </section>

  <section id="references">
    <h2>References</h2>
    <ol>
      <li>Primary paper or textbook source.</li>
    </ol>
  </section>

  <script>
  (function () {{
    if (window.__wtEqDropBound) return;
    window.__wtEqDropBound = true;
    document.addEventListener('click', function (ev) {{
      var head = ev.target && ev.target.closest ? ev.target.closest('.eq-drop-head') : null;
      if (head) {{
        var drop = head.closest('.eq-drop');
        if (!drop) return;
        var open = !drop.classList.contains('eq-open');
        var all = document.querySelectorAll('.eq-drop.eq-open');
        for (var i = 0; i < all.length; i++) {{
          if (all[i] === drop) continue;
          all[i].classList.remove('eq-open');
          var h = all[i].querySelector('.eq-drop-head');
          if (h) h.setAttribute('aria-expanded', 'false');
        }}
        drop.classList.toggle('eq-open', open);
        head.setAttribute('aria-expanded', open ? 'true' : 'false');
        return;
      }}
      var fhead = ev.target && ev.target.closest ? ev.target.closest('.fig-drop-head') : null;
      if (fhead) {{
        var fdrop = fhead.closest('.fig-drop');
        if (!fdrop) return;
        var fopen = !fdrop.classList.contains('fig-open');
        fdrop.classList.toggle('fig-open', fopen);
        fhead.setAttribute('aria-expanded', fopen ? 'true' : 'false');
      }}
    }});
  }})();
  </script>
</body>
</html>
"""


def main():
    ap = argparse.ArgumentParser(description="Scaffold a 0-error tutorial HTML page.")
    ap.add_argument("slug", help="Tutorial slug (e.g. my-new-topic)")
    ap.add_argument("--title", required=True, help="Human-readable tutorial title")
    ap.add_argument("--repo", default=os.getcwd(), help="Repo root")
    ap.add_argument("--out", default="", help="Override output path")
    args = ap.parse_args()

    slug = args.slug[:-5] if args.slug.endswith(".html") else args.slug
    out_path = args.out or os.path.join(os.path.abspath(args.repo), f"{slug}.html")
    if os.path.exists(out_path):
        print(f"ERROR: {out_path} already exists. Refusing to overwrite.", file=sys.stderr)
        sys.exit(2)

    sys.path.insert(0, TOOLS_DIR)
    from fixers import managed_css_block
    base_css = managed_css_block()
    eq_card = open(os.path.join(COMP_DIR, "eq-card.html"), encoding="utf-8").read()
    fig_html = open(os.path.join(COMP_DIR, "figure-svg.html"), encoding="utf-8").read()
    tool_html = open(os.path.join(COMP_DIR, "interactive-tool.html"), encoding="utf-8").read()

    html = TEMPLATE.format(
        title=args.title,
        base_css=base_css,
        eq_card_html=eq_card,
        figure_html=fig_html,
        tool_html=tool_html,
    )
    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    with open(out_path, "w", encoding="utf-8") as f:
        f.write(html)
    print(f"Scaffolded {out_path}")


if __name__ == "__main__":
    main()
