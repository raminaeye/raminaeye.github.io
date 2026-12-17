#!/usr/bin/env python3
"""Upgrade Gen-2/Gen-3 .eq-card markup into canonical Gen-4 .eq-drop dropdowns.

Gen-4 contract (from rl-policy-gradients.html):
  <div class="eq-drop" id="<cardId>-<eq>-drop" data-equation="<eq>">
    <button type="button" class="eq-drop-head" aria-expanded="false">
      <div class="eq-line eq-active" data-eqline="N" data-equation="<eq>">...</div>
    </button>
    <div class="eq-drop-body">
      <div class="eq-why-part" data-part="intuition">...</div>
      <div class="eq-why-part" data-part="mathematics">...</div>
      <div class="eq-why-part" data-part="example">...</div>
    </div>
  </div>

Defaults to dry-run; pass --apply to write changes.

Usage:
  python3 upgrade_eq_cards.py <slug-or-html> [--repo <dir>] [--apply]
"""
import argparse
import os
import re
import sys
from bs4 import BeautifulSoup

EQ_DROP_CSS = """
/* Added by upgrade_eq_cards.py (Gen-4 .eq-drop contract) */
.eq-drop{margin:.4rem 0 .2rem;border-top:1px solid #e2e8f0;padding-top:.6rem}
.eq-drop-head{display:block;width:100%;background:none;border:0;padding:0;text-align:left;cursor:pointer;font:inherit;color:inherit}
.eq-drop-body{display:none;font-size:.92em;margin-top:.35rem}
.eq-drop.eq-open .eq-drop-body{display:block}
"""

EQ_DROP_JS = """
<script>
(function(){
  if (window.__wtEqDropBound) return;
  window.__wtEqDropBound = true;
  document.addEventListener('click', function(ev){
    var head = ev.target && ev.target.closest ? ev.target.closest('.eq-drop-head') : null;
    if (!head) return;
    var drop = head.closest('.eq-drop');
    if (!drop) return;
    var open = !drop.classList.contains('eq-open');
    var all = document.querySelectorAll('.eq-drop.eq-open');
    for (var i = 0; i < all.length; i++) {
      if (all[i] === drop) continue;
      all[i].classList.remove('eq-open');
      var h = all[i].querySelector('.eq-drop-head');
      if (h) h.setAttribute('aria-expanded', 'false');
    }
    drop.classList.toggle('eq-open', open);
    head.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
})();
</script>
"""


def main():
    ap = argparse.ArgumentParser(description="Upgrade legacy .eq-card blocks to Gen-4 .eq-drop dropdowns.")
    ap.add_argument("page", help="Tutorial slug or .html filename")
    ap.add_argument("--repo", default=os.getcwd(), help="Repo root")
    ap.add_argument("--apply", action="store_true", help="Write upgraded HTML (default: dry-run)")
    args = ap.parse_args()

    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from build_page import load_page_html, protect_math_for_bs4, restore_math_from_bs4, save_page_html

    repo = os.path.abspath(args.repo)
    html_name = args.page if args.page.endswith(".html") else f"{args.page}.html"
    try:
        raw = load_page_html(repo, html_name)
    except FileNotFoundError as e:
        print(f"ERROR: {e}", file=sys.stderr)
        sys.exit(2)
    safe_raw, saved_math = protect_math_for_bs4(raw)
    soup = BeautifulSoup(safe_raw, "lxml")

    upgraded_cards = 0
    upgraded_lines = 0

    for ci, card in enumerate(soup.find_all(class_="eq-card")):
        cid = card.get("id") or f"eqCard{ci + 1}"
        # Skip cards already using Gen-4 (.eq-drop wrapping .eq-line and no unwrapped notes)
        drops = card.find_all(class_="eq-drop")
        whys_outside = [w for w in card.find_all(class_=["eq-why", "eq-why-part"]) if not w.find_parent(class_="eq-drop-body")]
        if drops and all(d.find(class_="eq-line") for d in drops) and not whys_outside:
            continue
        # Unwrap any Gen-3 .eq-drop (which wrapped only notes, not .eq-line) so we never nest .eq-drop inside .eq-drop
        for old_d in drops:
            for old_h in old_d.find_all(class_="eq-drop-head"):
                old_h.decompose()
            for old_b in old_d.find_all(class_="eq-drop-body"):
                old_b.unwrap()
            old_d.unwrap()

        lines = card.find_all(class_="eq-line")
        if not lines:
            continue
        for ln in lines:
            if ln.name != "div":
                ln.name = "div"

        # Collect existing eq-why-part / eq-why siblings (any tag: div or p) keyed by data-eqline
        why_by_line = {}
        all_whys = list(card.find_all(class_=re.compile(r"\beq-why(-part)?\b")))
        for wp in all_whys:
            ln = wp.get("data-eqline") or "0"
            why_by_line.setdefault(ln, []).append(wp)

        print(f"Card #{cid}: upgrading {len(lines)} .eq-line(s) into Gen-4 .eq-drop")
        upgraded_cards += 1

        if not args.apply:
            continue

        # D9 contract: single-line card -> one triangle-only .eq-drop; multi-line card -> one named .eq-drop per .eq-line.
        # DROP-1: never emit a button + empty .eq-drop-body when a line has no notes.
        if len(lines) == 1:
            line = lines[0]
            eq_key = line.get("data-equation") or "line1"
            line["data-equation"] = eq_key
            drop = soup.new_tag("div", attrs={"class": "eq-drop", "data-equation": eq_key, "id": f"{cid}-{eq_key}-drop"})
            line.insert_before(drop)
            drop.append(line.extract())
            if all_whys:
                btn = soup.new_tag("button", attrs={"type": "button", "class": "eq-drop-head", "aria-expanded": "false", "aria-label": "Toggle equation explanation"})
                body = soup.new_tag("div", attrs={"class": "eq-drop-body"})
                for wp in all_whys:
                    if wp.parent is not None:
                        body.append(wp.extract())
                drop.append(btn)
                drop.append(body)
            upgraded_lines += 1
        else:
            for li, line in enumerate(lines):
                eq_key = line.get("data-equation") or f"line{li + 1}"
                line["data-equation"] = eq_key
                drop = soup.new_tag("div", attrs={"class": "eq-drop", "data-equation": eq_key, "id": f"{cid}-{eq_key}-drop"})
                line.insert_before(drop)
                drop.append(line.extract())
                line_whys = why_by_line.get(str(li)) or (all_whys if li == len(lines) - 1 else [])
                line_whys = [w for w in line_whys if w.parent is not None]
                if line_whys:
                    btn = soup.new_tag("button", attrs={"type": "button", "class": "eq-drop-head", "aria-expanded": "false", "aria-label": f"Toggle Line {li + 1} explanation"})
                    btn.string = f"Line {li + 1} explanation"
                    body = soup.new_tag("div", attrs={"class": "eq-drop-body"})
                    for wp in line_whys:
                        body.append(wp.extract())
                    drop.append(btn)
                    drop.append(body)
                upgraded_lines += 1

    if not args.apply:
        print(f"Dry-run: {upgraded_cards} card(s) would be upgraded. Re-run with --apply to write.")
        return

    if upgraded_cards > 0:
        style_tag = soup.find("style")
        if style_tag and ".eq-drop-body" not in (style_tag.string or ""):
            style_tag.append(EQ_DROP_CSS)
        if "__wtEqDropBound" not in raw and ".eq-drop-head" not in raw and soup.body:
            soup.body.append(BeautifulSoup(EQ_DROP_JS, "lxml").script)
        saved_to = save_page_html(repo, html_name, restore_math_from_bs4(str(soup), saved_math))
        print(f"Upgraded {upgraded_cards} card(s) ({upgraded_lines} lines) in {saved_to}")
    else:
        print(f"OK {html_name}: all equation cards are already Gen-4.")


if __name__ == "__main__":
    main()
