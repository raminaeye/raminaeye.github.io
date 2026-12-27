#!/usr/bin/env python3
"""Move all <figcaption> and Figure-prefixed p/div.caption elements into .fig-drop in source.

Preserves element `id` attributes (on `<p class="fig-caption-note" id="...">` inside
`.fig-drop-body`), keeps `.wk-panel` step captions untouched, avoids duplicating text
already inside `.fig-drop-body`, and collapses `.fig-drop` at rest (`aria-expanded="false"`).
Also prefixes `.wk-panel .wk-step-title` with `Step N:` when missing.

Usage:
  python3 skills/tutorial-studio/tools/move_figcaptions_to_drops.py [--repo .] [--apply]
"""
from __future__ import annotations

import argparse
import re
from pathlib import Path
from bs4 import BeautifulSoup, Tag

PROTECTED_PARENTS = (
    "fig-drop-body",
    "wk-panel",
    "eq-drop-body",
    "code-drop-body",
    "ref-drop-body",
    "tbl-drop-body",
)
FIG_NUM_RE = re.compile(r"^Figure\s+\d+", re.I)
STRIP_FIG_PREFIX_RE = re.compile(r"^Figure\s+\d+[.:]?\s*", re.I)
STEP_PREFIX_RE = re.compile(r"^Step\s+\d+\s*:", re.I)


def fig_caption_head(cap_text: str) -> str:
    t = re.sub(r"\s+", " ", cap_text or "").strip()
    t = STRIP_FIG_PREFIX_RE.sub("", t).strip()
    clause = re.split(r"[.;]", t, maxsplit=1)[0].strip()
    if len(clause) > 64:
        clause = re.sub(r"\s+\S*$", "", clause[:64]).strip()
    # Avoid trailing stopword
    clause = re.sub(r"\s+(?:the|a|an|of|with|and|from|by|or|in|on|to|for|at|as|is|are)$", "", clause, flags=re.I).strip()
    return clause or "How this works"


def _has_protected_ancestor(el: Tag) -> bool:
    for p in el.parents:
        if not isinstance(p, Tag):
            continue
        cls = p.get("class") or []
        if any(c in PROTECTED_PARENTS for c in cls):
            return True
    return False


def process_html(html: str) -> tuple[str, int, int]:
    """Return (new_html, moved_captions, prefixed_steps)."""
    soup = BeautifulSoup(html, "html.parser")
    moved = 0
    prefixed = 0

    # 1. Prefix .wk-panel .wk-step-title with Step N: if missing
    groups: dict[int, list[Tag]] = {}
    for panel in soup.select(".wk-panel"):
        key = id(panel.parent) if panel.parent else 0
        groups.setdefault(key, []).append(panel)
    for panels in groups.values():
        for idx, panel in enumerate(panels, 1):
            title = panel.select_one(".wk-step-title")
            if not title:
                continue
            txt = title.get_text(" ", strip=True)
            if txt and not STEP_PREFIX_RE.match(txt):
                # Preserve child markup if any, otherwise prepend text
                first = title.contents[0] if title.contents else None
                if first is not None and isinstance(first, str):
                    first.replace_with(f"Step {idx}: {first.lstrip()}")
                else:
                    title.insert(0, f"Step {idx}: ")
                prefixed += 1

    # 2. Move <figcaption>, .paper-caption, .fig-cap, Figure-prefixed p/div.caption,
    #    and any .caption inside <figure>/.figure/.diagram/.demo/.gv-case (unless after <table>) into .fig-drop
    candidates: list[Tag] = []
    for el in soup.find_all(["figcaption", "p", "div"]):
        if _has_protected_ancestor(el):
            continue
        is_fc = el.name == "figcaption"
        cls = el.get("class") or []
        txt = el.get_text(" ", strip=True)
        prev_sib = el.find_previous_sibling()
        is_table_cap = bool(
            (prev_sib is not None and prev_sib.name == "table")
            or re.match(r"^Table\s+\d+", txt, re.I)
            or re.match(r"^(?:Rates,\s*state|Values\s+rounded)", txt, re.I)
        )
        if is_table_cap:
            continue
        is_paper_or_figcap = any(c in ("paper-caption", "fig-cap") for c in cls)
        in_fig_or_demo = bool(
            el.find_parent(
                lambda t: t.name == "figure"
                or any(c in (t.get("class") or []) for c in ("figure", "diagram", "fig", "demo", "gv-case"))
            )
        )
        after_fig = bool(
            prev_sib is not None
            and (
                prev_sib.name == "figure"
                or any(c in (prev_sib.get("class") or []) for c in ("figure", "diagram", "fig", "demo"))
            )
        )
        if not (is_fc or is_paper_or_figcap or ("caption" in cls and (FIG_NUM_RE.match(txt) or in_fig_or_demo or after_fig))):
            continue
        candidates.append(el)

    for cap in candidates:
        if cap.parent is None:
            continue
        cap_text = re.sub(r"\s+", " ", cap.get_text(" ", strip=True)).strip()
        if not cap_text:
            cap.decompose()
            moved += 1
            continue

        fig = cap.find_parent(lambda t: t.name == "figure" or (t.name in ("div", "section") and "figure" in (t.get("class") or [])))
        drop = None
        if fig is not None:
            drop = fig.find(class_="fig-drop")
        if drop is None:
            sib = cap.find_next_sibling()
            if sib and "fig-drop" in (sib.get("class") or []):
                drop = sib
        if drop is None and fig is not None:
            sib = fig.find_next_sibling()
            if sib and "fig-drop" in (sib.get("class") or []):
                drop = sib

        if drop is None:
            drop = soup.new_tag("div", attrs={"class": "fig-drop"})
            if fig is not None and fig.get("id"):
                drop["id"] = f"{fig['id']}-drop"
            btn = soup.new_tag("button", attrs={"type": "button", "class": "fig-drop-head", "aria-expanded": "false"})
            btn.string = fig_caption_head(cap_text)
            body = soup.new_tag("div", attrs={"class": "fig-drop-body"})
            drop.append(btn)
            drop.append(body)
            if fig is not None:
                fig.append(drop)
            else:
                cap.insert_after(drop)

        body = drop.find(class_="fig-drop-body")
        if body is None:
            body = soup.new_tag("div", attrs={"class": "fig-drop-body"})
            drop.append(body)

        body_text = re.sub(r"\s+", " ", body.get_text(" ", strip=True)).lower()
        plain = STRIP_FIG_PREFIX_RE.sub("", cap_text).strip().lower()
        already = len(plain) > 24 and plain[: min(len(plain), 80)] in body_text

        cap_id = cap.get("id")
        if not already or cap_id:
            note = soup.new_tag("p", attrs={"class": "fig-caption-note"})
            if cap_id:
                note["id"] = cap_id
            for child in list(cap.contents):
                note.append(child.extract())
            body.insert(0, note)

        # Ensure dropdown starts collapsed at rest
        d_cls = [c for c in (drop.get("class") or []) if c not in ("fig-open", "eq-open", "adc-open", "lti-open")]
        drop["class"] = d_cls
        head = drop.find(class_="fig-drop-head")
        if head:
            head["aria-expanded"] = "false"

        cap.decompose()
        moved += 1

    if moved == 0 and prefixed == 0:
        return html, 0, 0
    return str(soup), moved, prefixed


def main() -> None:
    ap = argparse.ArgumentParser(description="Move figure captions into .fig-drop in modular tutorial sources.")
    ap.add_argument("--repo", default=".", help="Repo root")
    ap.add_argument("--apply", action="store_true", help="Write changes to disk")
    args = ap.parse_args()

    repo = Path(args.repo).resolve()
    total_moved = 0
    total_prefixed = 0
    touched_files = 0
    for p in sorted(repo.glob("tutorials/*/*/sections/*.html")):
        raw = p.read_text(encoding="utf-8", errors="ignore")
        new_html, moved, prefixed = process_html(raw)
        if moved or prefixed:
            total_moved += moved
            total_prefixed += prefixed
            touched_files += 1
            if args.apply:
                p.write_text(new_html, encoding="utf-8")
    mode = "APPLIED" if args.apply else "DRY-RUN"
    print(f"[{mode}] touched_files={touched_files}, moved_captions={total_moved}, prefixed_steps={total_prefixed}")


if __name__ == "__main__":
    main()
