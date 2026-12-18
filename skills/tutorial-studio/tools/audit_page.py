#!/usr/bin/env python3
"""Fast static HTML & typography auditor for raminaeye.github.io tutorials.

Checks page-contract.md rules (EQ-*, FIG-*, FMT-*, MK-*) with actionable fixes.

Usage:
  python3 audit_page.py <slug-or-html> [--repo <dir>]
"""
import argparse
import os
import re
import sys
from bs4 import BeautifulSoup

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_page import load_page_html
from fixers import count_double_eqt, css_status, math_spans_with_raw_lt, stray_close_tags

DATA_K_RE = re.compile(r"\\htmlData\{k=([^}]+)\}")


def audit_page(repo: str, html_name: str):
    try:
        raw = load_page_html(repo, html_name)
    except FileNotFoundError:
        path = os.path.join(repo, html_name)
        return [f"FILE-1 {html_name} not found at {path}"], []
    soup = BeautifulSoup(raw, "lxml")
    body = soup.body or soup
    errors = []
    warnings = []

    # FMT-1: No em-dashes or en-dashes in visible prose
    body_clone = BeautifulSoup(str(body), "lxml")
    for tag in body_clone.find_all(["script", "style", "pre", "code"]):
        tag.decompose()
    vis_text = body_clone.get_text(" ")
    if "\u2014" in vis_text:
        errors.append(f"FMT-1 {html_name}: contains {vis_text.count(chr(0x2014))} em-dash(es) (\u2014) in visible prose. Fix: replace with comma or period.")
    if "\u2013" in vis_text:
        warnings.append(f"FMT-1 {html_name}: contains {vis_text.count(chr(0x2013))} en-dash(es) (\u2013) in visible prose.")

    # FMT-2: strong must not be styled blue (#2980b9 / #007bff)
    style_text = "\n".join((s.string or "") for s in soup.find_all("style"))
    if re.search(r"(^|[}\s])strong\s*\{[^}]*color\s*:\s*#(2980b9|007bff|0056b3)", style_text, re.I):
        errors.append(f"FMT-2 {html_name}: inline CSS styles <strong> blue (blue is link-only). Fix: remove color from strong rule or use tutorial-base.css.")

    # FMT-3: Avoid <b> in prose; use <strong> for key terms
    b_tags = body.find_all("b")
    if b_tags:
        warnings.append(f"FMT-3 {html_name}: {len(b_tags)} <b> tag(s) found; prefer <strong> for first-mention key terms.")

    # FMT-4: Inline math should be wrapped in <var>
    all_math = len(re.findall(r"\\\(", str(body_clone)))
    var_math = len(re.findall(r"<var[^>]*>\\\(", str(body)))
    if all_math >= 20 and var_math / max(1, all_math) < 0.4:
        warnings.append(
            f"FMT-4 {html_name}: only {var_math}/{all_math} inline math spans are wrapped in <var>. "
            f"Wrap inline variables in <var>\\(...\\)</var> (see components/inline-formatting.md)."
        )

    # EQ-1 / EQ-2 / EQ-3: Equation cards must use Gen-4 .eq-drop and unique namespaced data-k
    cards = body.find_all(class_="eq-card")
    for ci, card in enumerate(cards):
        cid = card.get("id") or f"eq-card-{ci}"
        if not card.get("id"):
            errors.append(f"EQ-1 {html_name}: eq-card #{ci + 1} has no id. Fix: add id=\"...\".")
        drops = card.find_all(class_="eq-drop")
        lines = card.find_all(class_="eq-line")
        whys_outside = [w for w in card.find_all(class_=["eq-why", "eq-why-part"]) if not w.find_parent(class_="eq-drop-body")]
        if (lines and (not drops or not all(ln.find_parent(class_="eq-drop") for ln in lines))) or whys_outside:
            errors.append(
                f"EQ-2 {html_name}: card '{cid}' is not Gen-4 .eq-drop (lines={len(lines)}, drops={len(drops)}, unwrapped_notes={len(whys_outside)}). "
                f"Fix: run upgrade_eq_cards.py {html_name} --apply."
            )
        if any(b.find(class_="eq-line") for b in card.find_all("button", class_="eq-drop-head")):
            errors.append(
                f"EQ-2 {html_name}: card '{cid}' wraps .eq-line inside <button class=\"eq-drop-head\"> instead of keeping .eq-line outside the button."
            )
        bare_heads = [b for b in card.find_all("button", class_="eq-drop-head") if not b.get_text(strip=True)]
        if len(bare_heads) > 1:
            errors.append(
                f"EQ-6 {html_name}: card '{cid}' has {len(bare_heads)} stacked bare triangle dropdowns; give each line a distinct named heading (like rl-policy-gradients) or use one .eq-drop for a single-line card."
            )
        for d in drops:
            dh = d.find("button", class_="eq-drop-head")
            if dh and not dh.get_text(strip=True) and (len(d.find_all(class_="eq-line")) > 1 or "eq-stepped" in (card.get("class") or [])):
                warnings.append(
                    f"EQ-7 {html_name}: stepped/multi-line .eq-drop '{d.get('id') or cid}' has an unlabeled .eq-drop-head; give each equation line its own named .eq-drop-head."
                )
        if any(b.get_text(strip=True).lower() == "explanation" for b in card.find_all("button", class_="eq-drop-head")):
            warnings.append(
                f"EQ-6 {html_name}: card '{cid}' has literal 'Explanation' text in .eq-drop-head; use a triangle-only button with aria-label."
            )
        if card.find("p", class_="eq-what"):
            errors.append(f"EQ-3 {html_name}: card '{cid}' uses <p class=\"eq-what\"> instead of <div class=\"eq-what\">.")

    # MK-1: Unique namespaced data-k keys (strip <script>/<style> first)
    raw_no_scripts = re.sub(r"<(script|style)\b[^>]*>[\s\S]*?</\1>", "", raw, flags=re.I)
    keys = DATA_K_RE.findall(raw_no_scripts)
    seen = {}
    for k in keys:
        seen[k] = seen.get(k, 0) + 1
    dups = [k for k, c in seen.items() if c > 1]
    if cards and not keys:
        errors.append(f"MK-1 {html_name}: {len(cards)} equation card(s) but 0 \\htmlData{{k=...}} term keys. Fix: add namespaced term keys (see components/eq-card.html).")
    elif dups:
        errors.append(f"MK-1 {html_name}: {len(dups)} duplicated data-k keys (e.g. {dups[:5]}). Fix: run fix_term_keys.py {html_name} --apply.")

    # FIG-1 / FIG-3: Figures must have id and addressable SVG part IDs
    for fi, fig in enumerate(body.find_all("figure")):
        fid = fig.get("id")
        if not fid:
            errors.append(f"FIG-1 {html_name}: <figure> #{fi + 1} has no id attribute.")
            continue
        svg = fig.find("svg")
        if svg and not svg.find(id=True):
            warnings.append(f"FIG-3 {html_name}: figure '{fid}' has an <svg> with 0 addressable part IDs. Run suggest_part_ids.py {html_name} --apply.")

    # Chrome / scripts / series-map check
    if "tutorial-nav.js" not in raw:
        errors.append(f"SKEL-1 {html_name}: missing tutorial-nav.js script.")
    if "site-math.js" not in raw:
        errors.append(f"SKEL-2 {html_name}: missing site-math.js script.")
    if body.select("nav.sermap, nav.aud-map"):
        errors.append(f"NAV-1 {html_name}: leftover series-map chain (nav.sermap / nav.aud-map) above 'Before you start'. Remove it.")

    # MATH-1: Raw unescaped <[a-zA-Z] inside KaTeX math spans (can be mangled by HTML parsers into fake tags)
    raw_lt = math_spans_with_raw_lt(raw)
    if raw_lt:
        errors.append(
            f"MATH-1 {html_name}: {len(raw_lt)} KaTeX math span(s) contain raw '<tag' syntax (e.g. o_<t or <API>). "
            f"Fix: run autofix_page.py {html_name[:-5]} --apply (writes \\lt / \\gt)."
        )

    # STRAY-1: bogus closing tags (e.g. </t>) or duplicate </body>/</html> left behind
    stray = stray_close_tags(raw)
    if stray:
        errors.append(
            f"STRAY-1 {html_name}: {len(stray)} bogus/duplicate closing tag(s) {sorted(set(stray))[:5]}. "
            f"Fix: remove stray closing tag(s) in modular sections and rebuild."
        )

    # DROP-OWNER-1: page-local dropdown toggle scripts or legacy dual-owner CSS (.fig-drop.eq-open, .adc-drop.adc-open, .lti-drop.lti-open)
    dual_owner_hits = []
    for st in soup.find_all("style"):
        css_txt = st.get_text()
        if re.search(r"\.(?:fig-drop\.eq-open|adc-drop\.adc-open|lti-drop\.lti-open)\b", css_txt):
            dual_owner_hits.append("legacy CSS (.fig-drop.eq-open / .adc-open / .lti-open)")
            break
    for sc in soup.find_all("script"):
        if sc.get("src"):
            continue
        js_txt = sc.get_text()
        if re.search(r"\.(?:eq-drop-head|fig-drop-head|adc-drop-head|lti-drop-head|code-drop-head)\b", js_txt) and \
           re.search(r"classList\.(?:toggle|add|remove)\s*\(\s*['\"](?:eq-open|fig-open|code-open|adc-open|lti-open)['\"]", js_txt):
            dual_owner_hits.append("page-local dropdown toggle script")
            break
    if dual_owner_hits:
        errors.append(
            f"DROP-OWNER-1 {html_name}: dual dropdown open-state owner ({'; '.join(dual_owner_hits)}). "
            f"Remove page-local drop script/legacy open class; tutorial-nav.js owns all dropdown toggles."
        )

    # EQ-5: doubled \htmlClass{eqt}{\htmlClass{eqt}{...}} wrappers
    n_double = count_double_eqt(raw)
    if n_double:
        errors.append(
            f"EQ-5 {html_name}: {n_double} doubled \\htmlClass{{eqt}} wrapper(s). Wrap each term exactly once. "
            f"Fix: run autofix_page.py {html_name[:-5]} --apply."
        )

    # CSS-1: one managed, current copy of components/tutorial-base.css
    cst = css_status(raw)
    if cst in ("legacy", "duplicate", "stale"):
        warnings.append(
            f"CSS-1 {html_name}: tutorial-base.css block is {cst}. Fix: run autofix_page.py {html_name[:-5]} --apply "
            f"(never paste tutorial-base.css by hand)."
        )

    # MATH-2: MathJax script or doubled LaTeX backslashes (e.g. \\frac, \\sum) in rendered HTML (excluding <script>/<style>)
    if re.search(r"mathjax", raw, re.I):
        errors.append(f"MATH-2 {html_name}: page loads MathJax instead of site-math.js (KaTeX).")
    html_no_scripts = re.sub(r"<(script|style)\b[^>]*>[\s\S]*?</\1>", "", raw, flags=re.I)
    dbl_tex = re.findall(r"\\\\(?:frac|sum|int|prod|sqrt|left|right|theta|pi|alpha|beta|gamma|lambda|sigma|mathbb|mathcal|text|htmlData|htmlClass)\b", html_no_scripts)
    if dbl_tex:
        errors.append(f"MATH-2 {html_name}: {len(dbl_tex)} doubled-backslash LaTeX command(s) (e.g. {dbl_tex[:3]}) will render as literal text.")

    # FIG-2 / FIG-5 / DIAG-9: long captions, orphan .fig-notes, text-only SVG figures
    for fig in body.find_all("figure"):
        cap = fig.find("figcaption")
        if cap and len(cap.get_text(" ", strip=True).split()) > 45 and not fig.find(class_="fig-drop"):
            warnings.append(
                f"FIG-2 {html_name}: figure '{fig.get('id') or '?'}' caption is "
                f"{len(cap.get_text(' ', strip=True).split())} words. Keep the caption to one sentence and move the "
                f"explanation into a .fig-drop (components/figure-svg.html)."
            )
        if cap:
            ct = cap.get_text(" ", strip=True)
            m_fnum = re.match(r"^Figure\s+(\d+)\.", ct)
            nxt_p = fig.find_next_sibling("p")
            if m_fnum and nxt_p:
                pt = nxt_p.get_text(" ", strip=True)
                if re.match(rf"^Figure\s+{m_fnum.group(1)}\s+(?:shows|illustrates|maps|traces|plots|compares|displays|lays out|walks|tracks|summarizes|captures|depicts|presents)\b", pt, re.I):
                    warnings.append(
                        f"FIG-DUP {html_name}: Figure {m_fnum.group(1)} caption is immediately restated by 'Figure {m_fnum.group(1)} ...' in the next paragraph. Say it once (merge caption and setup)."
                    )
        svg = fig.find("svg")
        if svg:
            ntext = len(svg.find_all("text"))
            nvis = len(svg.find_all(["path", "circle", "polyline", "polygon", "ellipse", "line"]))
            if ntext >= 8 and nvis <= 2:
                warnings.append(
                    f"DIAG-9 {html_name}: figure '{fig.get('id') or '?'}' has {ntext} <text> nodes and only {nvis} non-box visual primitives — verify it is a real diagram, not text in boxes."
                )
    for ol in body.find_all("ol", class_="fig-notes"):
        if not ol.find_parent("figure"):
            errors.append(f"FIG-5 {html_name}: orphan <ol class=\"fig-notes\"> sits outside <figure>/.fig-drop.")

    # PREREQ-1: Prerequisites details block must be open at rest
    for det in body.find_all("details", class_="prereq"):
        if not det.has_attr("open"):
            warnings.append(f"PREREQ-1 {html_name}: <details class=\"prereq\"> is closed at rest; add open attribute.")

    # DROP-1: Never ship an empty .eq-drop-body, .fig-drop-body, or .code-drop-body
    for dcls, bsel in (("eq-drop", ".eq-drop-body"), ("fig-drop", ".fig-drop-body, .adc-drop-body, .lti-drop-body"), ("code-drop", ".code-drop-body")):
        for d in body.find_all(class_=dcls):
            b = d.select_one(bsel)
            if not b or not b.get_text(strip=True):
                errors.append(f"DROP-1 {html_name}: .{dcls} '{d.get('id') or '?'}' has an empty dropdown body — never ship a button that opens nothing.")

    # CODE-1 / CODE-2 / CODE-3 / CODE-4: data-cs existence, parity, bounds, and coverage
    for pi, pre in enumerate(body.find_all("pre", class_="cs"), 1):
        dcs = (pre.get("data-cs") or "").strip()
        if not dcs:
            if not pre.has_attr("data-cs-allow-unbanded"):
                errors.append(f"CODE-1 {html_name}: <pre class=\"cs\"> #{pi} has no data-cs line ranges.")
            continue
        code_el = pre.find("code") or pre
        code_lines = code_el.get_text().split("\n")
        nlines = max(1, len(code_lines))
        ranges = [x.strip() for x in dcs.split(",") if x.strip()]
        covered = set()
        for r in ranges:
            m_cs = re.match(r"^(\d+)(?:-(\d+))?$", r)
            if m_cs:
                a = int(m_cs.group(1))
                b = int(m_cs.group(2) or a)
                if b > nlines:
                    errors.append(
                        f"CODE-3 {html_name}: <pre class=\"cs\"> #{pi} data-cs='{dcs}' references line {b} > {nlines} code lines."
                    )
                    break
                covered.update(range(a, b + 1))
        # Check parity against immediately following .code-drop / ol.cs-notes
        nxt = pre.find_next_sibling()
        notes_ol = nxt.find("ol", class_="cs-notes") if nxt and getattr(nxt, "name", None) else None
        if nxt and getattr(nxt, "name", None) == "ol" and "cs-notes" in (nxt.get("class") or []):
            notes_ol = nxt
        if notes_ol:
            n_notes = len(notes_ol.find_all("li", recursive=False))
            if n_notes and n_notes != len(ranges):
                errors.append(f"CODE-2 {html_name}: <pre class=\"cs\"> #{pi} has {len(ranges)} data-cs range(s) but {n_notes} ol.cs-notes items.")
        if not pre.has_attr("data-cs-allow-unbanded"):
            unbanded = [
                ln_idx for ln_idx, ln in enumerate(code_lines, 1)
                if ln.strip() and not ln.strip().startswith("#") and ln_idx not in covered
            ]
            if unbanded:
                warnings.append(
                    f"CODE-4 {html_name}: <pre class=\"cs\"> #{pi} has {len(unbanded)} unbanded executable line(s) (e.g. lines {unbanded[:5]})."
                )

    # CODE-DROP-1: ol.cs-notes should sit inside .code-drop in source
    for ol in body.find_all("ol", class_="cs-notes"):
        if not ol.find_parent(class_="code-drop"):
            warnings.append(f"CODE-DROP-1 {html_name}: <ol class=\"cs-notes\"> sits outside .code-drop in source; wrap in .code-drop.")

    return errors, warnings


def main():
    ap = argparse.ArgumentParser(description="Audit a tutorial HTML page against page-contract.md.")
    ap.add_argument("page", help="Tutorial slug or .html filename")
    ap.add_argument("--repo", default=os.getcwd(), help="Repo root")
    args = ap.parse_args()

    html_name = args.page if args.page.endswith(".html") else f"{args.page}.html"
    errors, warnings = audit_page(os.path.abspath(args.repo), html_name)
    print(f"audit_page {html_name}: {len(errors)} errors, {len(warnings)} warnings")
    for e in errors:
        print(f"  ERROR: {e}")
    for w in warnings:
        print(f"  WARN:  {w}")
    sys.exit(1 if errors else 0)


if __name__ == "__main__":
    main()
