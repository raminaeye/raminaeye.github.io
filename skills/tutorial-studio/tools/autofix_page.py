#!/usr/bin/env python3
"""One-command mechanical autofixer for tutorial pages.

Fixes all basic formatting, equation, and figure-ID defects in one pass:
  1. FMT-2: Removes blue `strong { color: #2980b9 }` and ensures tutorial-base.css rules.
  2. EQ-3:  Rewrites `<p class="eq-what">` -> `<div class="eq-what">`.
  3. FIG-1: Adds missing `id="fig-N"` on any `<figure>` without an id.
  4. EQ-2:  Upgrades legacy Gen-1/2/3 `.eq-card` blocks into Gen-4 `.eq-drop` dropdowns.
  5. MK-1:  Namespaces bare/duplicate `\\htmlData{k=...}` term keys.
  6. FIG-3: Adds semantic SVG part IDs to every unlabeled `<figure>` SVG.
  7. Runs `audit_page.py` afterward to report any remaining items.

Defaults to dry-run; pass `--apply` to write changes.

Usage:
  python3 autofix_page.py <slug-or-html> [--repo <dir>] [--apply]
"""
import argparse
import os
import re
import subprocess
import sys

TOOLS_DIR = os.path.dirname(os.path.abspath(__file__))
BASE_CSS_PATH = os.path.abspath(os.path.join(TOOLS_DIR, "..", "components", "tutorial-base.css"))


def _apply_regex_fixes(src: str) -> tuple:
    changes = []
    out = src

    # 1. FMT-2: fix blue strong color in inline <style>
    def _fix_style(m):
        css = m.group(0)
        new_css, n = re.subn(
            r"((?:^|[}\s])strong\s*\{[^}]*?)color\s*:\s*#(2980b9|007bff|0056b3)\s*;?",
            r"\1color: #1e293b;",
            css,
            flags=re.I,
        )
        if n:
            changes.append(f"FMT-2: changed {n} blue <strong> CSS rule(s) to dark #1e293b")
        # Ensure var.num exists in inline style if var exists or tutorial-base.css not present
        if "var.num" not in new_css and os.path.isfile(BASE_CSS_PATH):
            base_css = open(BASE_CSS_PATH, encoding="utf-8").read()
            new_css = new_css.replace("</style>", "\n" + base_css + "\n</style>", 1)
            changes.append("FMT: injected tutorial-base.css (var, var.num, dark strong, .eq-drop)")
        return new_css

    out = re.sub(r"<style\b[^>]*>.*?</style>", _fix_style, out, count=1, flags=re.S)

    # 2. EQ-3: <p class="eq-what"> -> <div class="eq-what">
    out, n_eqw = re.subn(
        r'<p(\s+[^>]*class="[^"]*\beq-what\b[^"]*"[^>]*)>(.*?)</p>',
        r"<div\1>\2</div>",
        out,
        flags=re.S,
    )
    if n_eqw:
        changes.append(f"EQ-3: converted {n_eqw} <p class=\"eq-what\"> to <div class=\"eq-what\">")

    # 3. FIG-1: add missing id on <figure> tags
    fig_counter = [0]

    def _add_fig_id(m):
        tag = m.group(0)
        fig_counter[0] += 1
        if re.search(r'\bid\s*=', tag):
            return tag
        fid = f"fig-auto-{fig_counter[0]}"
        changes.append(f"FIG-1: added id=\"{fid}\" to un-ID'd <figure>")
        return tag[:-1] + f' id="{fid}">'

    out = re.sub(r"<figure\b[^>]*>", _add_fig_id, out)

    return out, changes


def main():
    ap = argparse.ArgumentParser(description="One-command autofixer for tutorial formatting, equations, and figure IDs.")
    ap.add_argument("page", help="Tutorial slug or .html filename")
    ap.add_argument("--repo", default=os.getcwd(), help="Repo root")
    ap.add_argument("--apply", action="store_true", help="Write changes (default: dry-run)")
    args = ap.parse_args()

    repo = os.path.abspath(args.repo)
    html_name = args.page if args.page.endswith(".html") else f"{args.page}.html"
    html_path = os.path.join(repo, html_name)
    if not os.path.isfile(html_path):
        print(f"ERROR: {html_path} not found", file=sys.stderr)
        sys.exit(2)

    src = open(html_path, encoding="utf-8").read()
    new_src, regex_changes = _apply_regex_fixes(src)

    print(f"=== autofix_page {html_name} ({'APPLY' if args.apply else 'DRY-RUN'}) ===")
    for c in regex_changes:
        print(f"  + {c}")
    if args.apply and new_src != src:
        with open(html_path, "w", encoding="utf-8") as f:
            f.write(new_src)

    flag = ["--apply"] if args.apply else []
    for script in ("upgrade_eq_cards.py", "fix_term_keys.py", "suggest_part_ids.py"):
        cmd = [sys.executable, os.path.join(TOOLS_DIR, script), html_name, "--repo", repo] + flag
        subprocess.run(cmd, check=False)

    print("\n--- Post-autofix audit ---")
    res = subprocess.run([sys.executable, os.path.join(TOOLS_DIR, "audit_page.py"), html_name, "--repo", repo])
    sys.exit(res.returncode)


if __name__ == "__main__":
    main()
