#!/usr/bin/env python3
"""Fast static HTML & typography auditor for raminaeye.github.io tutorials.

Checks page-contract.md rules (EQ-*, FIG-*, FMT-*, MK-*) with actionable fixes.

Usage:
  python3 audit_page.py <slug-or-html> [--repo <dir>]
"""
import argparse
import math
import os
import re
import sys
from bs4 import BeautifulSoup

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_page import load_page_html
from fixers import count_double_eqt, css_status, math_spans_with_raw_lt, stray_close_tags

DATA_K_RE = re.compile(r"\\htmlData\{k=([^}]+)\}")


def audit_page(repo: str, html_name: str, strict_density: bool = False):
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

    # DISC-1: Never ship explicit illustrative / made-up / no-cited-source disclaimers in prose, captions, or aria-label
    aria_text = " ".join(str(el.get("aria-label") or "") for el in body.find_all(attrs={"aria-label": True}))
    disc_hit = re.search(
        r"\b(?:no cited source|made-up drops|invented values,\s*not measured|illustrative reply|not measured results|not read from a real model|not a reported [A-Za-z]+ observation)\b",
        vis_text + "\n" + aria_text,
        re.I,
    )
    if disc_hit:
        warnings.append(f"DISC-1 {html_name}: contains banned disclaimer phrasing ('{disc_hit.group(0)}'); remove disclaimer and present the teaching example directly.")

    # FMT-2: inline page CSS should not override shared tutorial-nav.js strong coloring with link-blue #007bff
    style_text = "\n".join((s.string or "") for s in soup.find_all("style"))
    if re.search(r"(^|[}\s])strong\s*\{[^}]*color\s*:\s*#(007bff|0056b3)", style_text, re.I):
        errors.append(f"FMT-2 {html_name}: inline CSS styles <strong> with link-blue. Let tutorial-nav.js handle colored non-bold prose terms.")

    # FMT-3: Avoid <b> in prose; use <var class="term"> for technical terms/algorithms and <strong> only for structural lead-ins
    b_tags = body.find_all("b")
    if b_tags:
        warnings.append(f"FMT-3 {html_name}: {len(b_tags)} <b> tag(s) found; use <var class=\"term\"> for technical terms/algorithms or <strong> only for structural lead-ins.")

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
        has_part_id = any(
            el.get("id") and not el.find_parent("figcaption") and not el.find_parent(class_="fig-drop")
            for el in fig.find_all(id=True)
        )
        if svg and not has_part_id:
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

    # FIG-CAP-DROP-1: Ban visible <figcaption>, .paper-caption, .fig-cap, or non-table .caption under/in figure/demo outside .fig-drop-body/.wk-panel
    for cap_el in body.find_all(["figcaption", "p", "div"]):
        if cap_el.find_parent(class_=["fig-drop-body", "wk-panel", "eq-drop-body", "code-drop-body", "ref-drop-body", "tbl-drop-body"]):
            continue
        is_fc = cap_el.name == "figcaption"
        cls = cap_el.get("class") or []
        txt = cap_el.get_text(" ", strip=True)
        prev_sib = cap_el.find_previous_sibling()
        is_tbl = bool(
            (prev_sib is not None and prev_sib.name == "table")
            or re.match(r"^Table\s+\d+", txt, re.I)
            or re.match(r"^(?:Rates,\s*state|Values\s+rounded)", txt, re.I)
        )
        if is_tbl:
            continue
        is_paper_or_figcap = any(c in ("paper-caption", "fig-cap") for c in cls)
        in_fig = bool(
            cap_el.find_parent(
                lambda t: t.name == "figure"
                or any(c in (t.get("class") or []) for c in ("figure", "diagram", "fig", "demo", "gv-case"))
            )
        )
        if is_fc or is_paper_or_figcap or ("caption" in cls and (re.match(r"^Figure\s+\d+", txt, re.I) or in_fig)):
            errors.append(
                f"FIG-CAP-DROP-1 {html_name}: visible <{cap_el.name}> caption '{txt[:50]}' outside .fig-drop; run move_figcaptions_to_drops.py --apply."
            )

    # FIG-2 / FIG-5 / DIAG-9: orphan .fig-notes, text-only SVG figures
    for fig in body.find_all("figure"):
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

    # PREREQ-1: Prerequisites dropdown must be minimized at rest (no open attribute/class)
    for det in body.find_all("details", class_="prereq"):
        if det.has_attr("open"):
            warnings.append(f"PREREQ-1 {html_name}: <details class=\"prereq\"> is open at rest; remove open attribute so prerequisites start minimized.")
    for nav_p in body.find_all("nav", class_="prereq"):
        if "open" in (nav_p.get("class") or []):
            warnings.append(f"PREREQ-1 {html_name}: <nav class=\"prereq open\"> is open at rest; remove open class so prerequisites start minimized.")

    # EQ-LEG-1: Undergrad-engineering bar — equation legends define only NEW variables, never basic ops/punctuation
    from prune_basic_legend_terms import is_basic_legend_item
    for leg in body.find_all("div", class_="eq-legend"):
        for it in leg.find_all("span", class_="eq-item", recursive=False):
            if is_basic_legend_item(str(it)):
                errors.append(f"EQ-LEG-1 {html_name}: basic undergrad symbol/operator in .eq-legend ({it.get_text(' ', strip=True)[:40]}); run prune_basic_legend_terms.py --apply.")

    # PED-3: Undergrad-engineering anti-pedantry check in visible prose/equation explanations
    from clean_basic_math_pedantry import find_pedantry_hits
    ped_hits = find_pedantry_hits(str(body))
    if ped_hits:
        errors.append(
            f"PED-3 {html_name}: {len(ped_hits)} basic-algebra pedantry phrase(s) ({', '.join(ped_hits[:3])}); run clean_basic_math_pedantry.py --apply."
        )

    # DROP-1 / DROP-2: Never ship an empty dropdown body, and flag oversized bodies (> 200 words; .ref-drop exempt)
    for dcls, bsel in (("eq-drop", ".eq-drop-body"), ("fig-drop", ".fig-drop-body, .adc-drop-body, .lti-drop-body"), ("code-drop", ".code-drop-body"), ("ref-drop", ".ref-drop-body")):
        for d in body.find_all(class_=dcls):
            b = d.select_one(bsel)
            btxt = b.get_text(" ", strip=True) if b else ""
            if not b or not btxt:
                errors.append(f"DROP-1 {html_name}: .{dcls} '{d.get('id') or '?'}' has an empty dropdown body — never ship a button that opens nothing.")
            elif dcls != "ref-drop":
                wc = len(btxt.split())
                if wc > 200:
                    warnings.append(f"DROP-2 {html_name}: .{dcls} '{d.get('id') or '?'}' body is {wc} words (> 200 cap); trim repetition or split by group.")

    # CODE-1 / CODE-2 / CODE-3 / CODE-4: data-cs existence, parity, bounds, and coverage
    for pi, pre in enumerate(body.find_all("pre", class_="cs"), 1):
        dcs = (pre.get("data-cs") or "").strip()
        if not dcs:
            if not pre.has_attr("data-cs-allow-unbanded"):
                errors.append(f"CODE-1 {html_name}: <pre class=\"cs\"> #{pi} has no data-cs line ranges.")
            continue
        code_el = pre.find("code") or pre
        code_txt = code_el.get_text()
        if re.search(r"\\\s*\n", code_txt):
            errors.append(
                f"ONE-LINE-1 {html_name}: <pre class=\"cs\"> #{pi} contains a backslash line continuation — keep one-line statements on one line (scroll inside <pre>, never split for phones)."
            )
        code_lines = code_txt.split("\n")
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

    # DIAG-12: SVG arrow & marker geometry (disconnected arrows, skewed polygon arrowheads, duplicate/unstyled/missing-local markers)
    seen_marker_ids = set()
    for si, svg in enumerate(body.find_all("svg"), 1):
        if svg.find_parent("svg"):
            continue
        svg_label = (svg.find_parent("figure").get("id") if svg.find_parent("figure") else None) or svg.get("id") or f"svg#{si}"
        local_marker_ids = set()
        for mk in svg.find_all("marker"):
            mid = (mk.get("id") or "").strip()
            if mid:
                local_marker_ids.add(mid)
                if mid in seen_marker_ids:
                    warnings.append(
                        f"DIAG-12 {html_name}: duplicate <marker id='{mid}'> in '{svg_label}'. Prefix <defs> IDs per figure (fN-...)."
                    )
                seen_marker_ids.add(mid)
            for mp in mk.find_all("path"):
                if "fill" not in (mp.get("style") or "").lower():
                    warnings.append(
                        f"DIAG-12 {html_name}: <marker id='{mid or '?'}'> in '{svg_label}' uses <path> without inline style='fill:...;stroke:none'."
                    )
        # Check every marker-end/marker-start url(#...) is defined inside THIS SVG (no cross-SVG global marker leaks)
        for mel in svg.find_all(["line", "path", "polyline"]):
            for attr in ("marker-end", "marker-start"):
                mref = mel.get(attr) or ""
                mm = re.search(r"url\(\s*#([^)\s]+)\s*\)", mref)
                if mm and mm.group(1) not in local_marker_ids:
                    warnings.append(
                        f"DIAG-12 {html_name}: '{svg_label}' {attr}='{mref}' references a marker not defined inside this SVG."
                    )
        # Collect non-background target shapes (rects, circles, 4+ point polygons)
        boxes = []
        for el in svg.find_all(["rect", "circle", "polygon"]):
            if el.name == "rect":
                try:
                    x = float(el.get("x", 0))
                    y = float(el.get("y", 0))
                    w = float(el.get("width", 0))
                    h = float(el.get("height", 0))
                    if w >= 550 and h >= 200:
                        continue
                    if w >= 20 and h >= 15:
                        boxes.append((x, y, x + w, y + h))
                except (TypeError, ValueError):
                    pass
            elif el.name == "circle":
                try:
                    cx, cy, r = float(el.get("cx", 0)), float(el.get("cy", 0)), float(el.get("r", 0))
                    if r >= 10:
                        boxes.append((cx - r, cy - r, cx + r, cy + r))
                except (TypeError, ValueError):
                    pass
            elif el.name == "polygon":
                pts_raw = (el.get("points") or "").strip()
                pts = []
                for pair in pts_raw.split():
                    if "," in pair:
                        try:
                            a, b = pair.split(",", 1)
                            pts.append((float(a), float(b)))
                        except ValueError:
                            pass
                if len(pts) >= 4:
                    xs, ys = [p[0] for p in pts], [p[1] for p in pts]
                    if max(xs) - min(xs) >= 25 and max(ys) - min(ys) >= 25:
                        boxes.append((min(xs), min(ys), max(xs), max(ys)))

        def _dist_box(px, py, b):
            dx = max(b[0] - px, 0.0, px - b[2])
            dy = max(b[1] - py, 0.0, py - b[3])
            return math.hypot(dx, dy)

        def _ray_hits(px, py, ux, uy, max_d=18.0):
            for step in range(0, int(max_d) + 1, 2):
                rx, ry = px + ux * step, py + uy * step
                for b in boxes:
                    if b[0] - 3.0 <= rx <= b[2] + 3.0 and b[1] - 3.0 <= ry <= b[3] + 3.0:
                        return True
            return False

        for ln in svg.find_all("line"):
            try:
                x1, y1 = float(ln.get("x1")), float(ln.get("y1"))
                x2, y2 = float(ln.get("x2")), float(ln.get("y2"))
            except (TypeError, ValueError):
                continue
            L = math.hypot(x2 - x1, y2 - y1)
            if L < 5.0:
                continue
            ux, uy = (x2 - x1) / L, (y2 - y1) / L
            has_marker = bool(ln.get("marker-end"))
            nxt = ln.find_next_sibling()
            poly_pts = None
            if nxt and getattr(nxt, "name", None) == "polygon":
                pts_raw = (nxt.get("points") or "").strip()
                pts = []
                for pair in pts_raw.split():
                    if "," in pair:
                        try:
                            a, b = pair.split(",", 1)
                            pts.append((float(a), float(b)))
                        except ValueError:
                            pass
                if len(pts) == 3:
                    poly_pts = pts
            if not (has_marker or poly_pts):
                continue
            tip_x, tip_y = x2, y2
            if poly_pts:
                tip_x, tip_y = poly_pts[0]
                d1 = math.hypot(poly_pts[1][0] - tip_x, poly_pts[1][1] - tip_y)
                d2 = math.hypot(poly_pts[2][0] - tip_x, poly_pts[2][1] - tip_y)
                bx = (poly_pts[1][0] + poly_pts[2][0]) / 2.0
                by = (poly_pts[1][1] + poly_pts[2][1]) / 2.0
                ax, ay = tip_x - bx, tip_y - by
                cos = (ux * ax + uy * ay) / max(1e-6, math.hypot(ax, ay))
                if abs(d1 - d2) > 2.5 or cos < 0.92:
                    errors.append(
                        f"DIAG-12 {html_name}: skewed hand-drawn <polygon> arrowhead in '{svg_label}' "
                        f"at ({x1:.0f},{y1:.0f})->({x2:.0f},{y2:.0f}); use <defs><marker orient='auto-start-reverse'>."
                    )
            if len(boxes) >= 2:
                # Skip long purely horizontal/vertical chart axes (e.g. X/Y plot axes >= 200px)
                is_axis = L >= 200.0 and (abs(x2 - x1) < 1.0 or abs(y2 - y1) < 1.0)
                if not is_axis:
                    d_start = min(_dist_box(x1, y1, b) for b in boxes)
                    if d_start <= 12.0:
                        if not _ray_hits(tip_x, tip_y, ux, uy, max_d=18.0):
                            errors.append(
                                f"DIAG-12 {html_name}: disconnected arrow in '{svg_label}' "
                                f"({x1:.0f},{y1:.0f})->({x2:.0f},{y2:.0f}) tip=({tip_x:.0f},{tip_y:.0f}) misses all target boxes."
                            )
                        elif not _ray_hits(tip_x, tip_y, ux, uy, max_d=8.0):
                            warnings.append(
                                f"DIAG-12 {html_name}: arrow gap in '{svg_label}' "
                                f"({x1:.0f},{y1:.0f})->({x2:.0f},{y2:.0f}) tip stops >8 units short of target edge."
                            )

        # DIAG-13: Visual density budget on non-plot box diagrams (>7 boxes or (>=4 boxes and >10 non-numeric labels))
        if svg.find_parent("figure") and not svg.find_parent(class_="demo"):
            # Count card-like boxes (width >= 50, height >= 28, excluding full-canvas plates)
            card_boxes = [b for b in boxes if (b[2] - b[0]) >= 50 and (b[3] - b[1]) >= 28 and not ((b[2] - b[0]) >= 500 and (b[3] - b[1]) >= 160)]
            non_num_labels = [
                t for t in svg.find_all("text")
                if t.get_text(strip=True) and not re.match(r"^[+-]?\d+(?:\.\d+)?%?$", t.get_text(strip=True))
            ]
            if len(card_boxes) > 7 or (len(card_boxes) >= 4 and len(non_num_labels) > 10):
                msg = (
                    f"DIAG-13 {html_name}: dense figure '{svg_label}' has {len(card_boxes)} boxes (cap <=7) and "
                    f"{len(non_num_labels)} text labels (cap <=10); split or simplify so it stays crisp at 390px."
                )
                if strict_density:
                    errors.append(msg)
                else:
                    warnings.append(msg)

        # DIAG-14: Figure SVG text must never be bold (600/700/bold) or huge (>16px effective desktop px)
        if svg.find_parent("figure"):
            vb_parts = re.split(r"[\s,]+", (svg.get("viewbox") or svg.get("viewBox") or "").strip())
            vb_w = float(vb_parts[2]) if len(vb_parts) == 4 and re.match(r"^[0-9.]+$", vb_parts[2]) else 640.0
            st_svg = svg.get("style") or ""
            mw_m = re.search(r"max-width\s*:\s*([0-9.]+)\s*px", st_svg, re.I)
            ren_w = min(640.0, float(mw_m.group(1))) if mw_m else (
                min(640.0, float(re.match(r"([0-9.]+)", str(svg.get("width") or "")).group(1)))
                if re.match(r"^[0-9.]+", str(svg.get("width") or ""))
                else 640.0
            )
            base_sc = ren_w / max(1.0, vb_w)
            bold_cnt = 0
            huge_cnt = 0
            for t in svg.find_all(["text", "tspan"]):
                fw = (t.get("font-weight") or "").strip().lower()
                st_t = t.get("style") or ""
                fw_m = re.search(r"font-weight\s*:\s*([^;]+)", st_t, re.I)
                if fw_m:
                    fw = fw_m.group(1).strip().lower()
                if fw in ("bold", "bolder", "600", "700", "800", "900"):
                    bold_cnt += 1
                fs_str = (t.get("font-size") or "").strip().rstrip("px")
                fs_m = re.search(r"font-size\s*:\s*([0-9.]+)", st_t, re.I)
                if fs_m:
                    fs_str = fs_m.group(1)
                if fs_str and re.match(r"^[0-9.]+$", fs_str):
                    # Include any ancestor <g transform="scale(...)">
                    g_sc = 1.0
                    cur = t
                    while cur and cur != svg:
                        tr = cur.get("transform") or ""
                        for sm in re.finditer(r"scale\(\s*([+-]?\d*\.?\d+)(?:\s*[,\s]\s*([+-]?\d*\.?\d+))?\s*\)", tr):
                            sx = abs(float(sm.group(1)))
                            sy = abs(float(sm.group(2))) if sm.group(2) else sx
                            g_sc *= max(sx, sy)
                        for mm in re.finditer(r"matrix\(\s*([+-]?\d*\.?\d+)[\s,]+([+-]?\d*\.?\d+)[\s,]+([+-]?\d*\.?\d+)[\s,]+([+-]?\d*\.?\d+)", tr):
                            a, b, c, d = float(mm.group(1)), float(mm.group(2)), float(mm.group(3)), float(mm.group(4))
                            g_sc *= max((a * a + b * b) ** 0.5, (c * c + d * d) ** 0.5)
                        cur = cur.parent
                    if float(fs_str) * base_sc * g_sc > 16.0:
                        huge_cnt += 1
            if bold_cnt or huge_cnt:
                msg = (
                    f"DIAG-14 {html_name}: figure '{svg_label}' has {bold_cnt} bold text(s) and "
                    f"{huge_cnt} oversized (>16px effective) text(s); keep figure text normal weight (400) and <=14px effective."
                )
                if strict_density:
                    errors.append(msg)
                else:
                    warnings.append(msg)

    # EQ-ARITH-1: Ban trivial pure-arithmetic .eq-line cards (e.g. 20 = 10 \times 2) with 0 variables/words
    for eq_el in soup.select(".eq-line"):
        raw_eq = eq_el.get_text(" ", strip=True)
        if "=" not in raw_eq:
            continue
        stripped = re.sub(r"\\(?:htmlClass|htmlData|htmlStyle)\{[^}]*\}", "", raw_eq)
        stripped = re.sub(
            r"\\(?:displaystyle|times|cdot|div|pm|mp|approx|equiv|le|ge|leq|geq|neq|left|right|quad|qquad|text|mathrm|mathbf|mathit|boldsymbol|operatorname|frac|sqrt|log|ln|exp|sin|cos|tan|max|min|sum|prod|bigl|bigr|Bigl|Bigr)\b",
            "",
            stripped,
        )
        if not re.search(r"[A-Za-z]", stripped):
            errors.append(
                f"EQ-ARITH-1 {html_name}: trivial pure-arithmetic .eq-line '{raw_eq[:60]}' has no variables; fold into prose."
            )

    # TBL-DEF-1: Ban Settings / Defaults / Knob reference tables
    for tbl in soup.find_all("table"):
        ths = [th.get_text(" ", strip=True) for th in tbl.find_all("th")[:6]]
        joined = " | ".join(ths).lower()
        if any(k in joined for k in ("knob, where it enters", "raise it", "lower it")) or (
            ("setting" in joined or "knob" in joined)
            and ("default" in joined or "what you get" in joined or "where it enters" in joined)
        ):
            errors.append(
                f"TBL-DEF-1 {html_name}: Settings/Defaults/Knob table ({ths}) is banned; explain key parameters in prose."
            )

    # DIAG-15: Ban mismatched <path ...></line> closing tags in SVGs (breaks HTML SVG parser & truncates diagrams)
    if re.search(r"<path\b[^>]*>\s*</line>", raw, re.I):
        errors.append(
            f"DIAG-15 {html_name}: mismatched <path ...></line> tag in SVG (truncates diagram in browser); close with </path>."
        )

    # TAIL-1: Warn if built HTML is missing closing </body> or </html>
    if not re.search(r"</body\s*>", raw, re.I) or not re.search(r"</html\s*>", raw, re.I):
        warnings.append(f"TAIL-1 {html_name}: missing closing </body> or </html> tag.")

    return errors, warnings


def main():
    ap = argparse.ArgumentParser(description="Audit a tutorial HTML page against page-contract.md.")
    ap.add_argument("page", help="Tutorial slug or .html filename")
    ap.add_argument("--repo", default=os.getcwd(), help="Repo root")
    ap.add_argument("--strict-density", action="store_true", help="Promote DIAG-13 dense-diagram warnings to blocking exit-1 errors")
    args = ap.parse_args()

    html_name = args.page if args.page.endswith(".html") else f"{args.page}.html"
    errors, warnings = audit_page(os.path.abspath(args.repo), html_name, strict_density=args.strict_density)
    print(f"audit_page {html_name}: {len(errors)} errors, {len(warnings)} warnings")
    for e in errors:
        print(f"  ERROR: {e}")
    for w in warnings:
        print(f"  WARN:  {w}")
    sys.exit(1 if errors else 0)


if __name__ == "__main__":
    main()
