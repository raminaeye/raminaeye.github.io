#!/usr/bin/env python3
"""Automatically insert [[part:...]], [[term:...]], [[line:...]], [[step:...]], and Lily "about" tags
into an untagged walkthrough transcript using the live player's targets.json.

Preserves any manual [[...]] tags already present in a unit (unless --force).

Usage:
  python3 auto_tag.py <slug> --targets <targets.json> [--script <in.json>] --out <out.json> [--force]
"""
import argparse
import copy
import json
import os
import re
import sys
from typing import Dict, List, Optional, Tuple

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from align_words import TAG_RE

GENERIC_TOKENS = {
    "fig", "figure", "svg", "bar", "row", "box", "grp", "group", "lbl", "label",
    "txt", "text", "node", "dot", "line", "arrow", "panel", "top", "bot", "bottom",
    "left", "right", "part", "el", "elem", "id", "the", "and", "for", "with", "from",
    "into", "that", "this", "its", "are", "was", "one", "two", "all",
}

SYMBOL_SYNONYMS = {
    "pi": ["pi", "policy", "chance", "probability"],
    "delta": ["delta", "surprise", "td", "error"],
    "gamma": ["gamma", "discount"],
    "theta": ["theta", "weights", "parameters"],
    "alpha": ["alpha", "temperature", "entropy"],
    "lambda": ["lambda", "decay", "blend"],
    "eps": ["epsilon", "clip", "band"],
    "log": ["log", "logarithm"],
    "logpush": ["log", "push"],
    "grad": ["gradient", "slope"],
    "sum": ["sum", "adds", "total"],
    "min": ["min", "minimum", "smaller"],
    "exp": ["exp", "exponential"],
    "reward": ["reward", "score"],
    "q": ["q", "value", "score"],
    "v": ["value", "guess", "critic"],
    "a": ["advantage", "action", "move"],
}

STAGE_NUM_RE = re.compile(r"\b(?:stage|step)\s+(\d+)\b", re.I)


def _split_ident(ident: str) -> List[str]:
    # Split kebab-case, snake_case, and camelCase into lowercase words
    s = re.sub(r"([a-z0-9])([A-Z])", r"\1 \2", ident)
    toks = re.findall(r"[a-zA-Z]+", s.lower())
    return [t for t in toks if len(t) >= 2 and t not in GENERIC_TOKENS]


def _keywords_for_part(pid: str, pinfo: dict, fig_id: str) -> List[str]:
    fig_toks = set(_split_ident(fig_id))
    kws = []
    txt = (pinfo.get("text") or "").strip() if isinstance(pinfo, dict) else ""
    if txt:
        for w in re.findall(r"[a-zA-Z]{3,}", txt.lower()):
            if w not in GENERIC_TOKENS:
                kws.append(w)
    for t in _split_ident(pid):
        if t not in fig_toks and t not in kws:
            kws.append(t)
    return kws


def _keywords_for_term(tkey: str, tinfo: dict, card_id: str) -> List[str]:
    card_toks = set(_split_ident(card_id))
    kws = []
    for t in _split_ident(tkey):
        if t not in card_toks:
            kws.append(t)
            for syn in SYMBOL_SYNONYMS.get(t, []):
                if syn not in kws:
                    kws.append(syn)
    return kws


def _find_best_word_index(words_lower: List[str], keywords: List[str], used: set) -> Optional[int]:
    if not keywords:
        return None
    # Prefer exact word match, then prefix match
    for kw in keywords:
        for wi, w in enumerate(words_lower):
            if wi in used:
                continue
            if w == kw or (len(kw) >= 4 and (w.startswith(kw) or kw.startswith(w))):
                return wi
    return None


def _insert_tags(words: List[str], placements: List[Tuple[int, str]]) -> str:
    by_wi: Dict[int, List[str]] = {}
    for wi, tag in sorted(placements, key=lambda x: x[0]):
        by_wi.setdefault(wi, []).append(tag)
    out = []
    for wi, w in enumerate(words):
        prefix = "".join(by_wi.get(wi, []))
        out.append(prefix + w)
    return " ".join(out)


def auto_tag_script(script: dict, targets: dict, force: bool = False) -> Tuple[dict, Dict[str, int]]:
    out = copy.deepcopy(script)
    units = []
    if "sections" in out:
        for s in out["sections"]:
            units.extend(s.get("units", []))
    else:
        units = out.get("units", [])

    stats = {"parts": 0, "terms": 0, "lines": 0, "steps": 0, "about": 0, "units_tagged": 0}
    tool_ordinals: Dict[str, int] = {}
    last_card: Optional[str] = None
    last_fig: Optional[str] = None

    for u in units:
        # Normalize legacy camelCase keys to snake_case
        if "paragraphId" in u and "paragraph_id" not in u:
            u["paragraph_id"] = u.pop("paragraphId")
        if "sectionIndex" in u and "section_index" not in u:
            u["section_index"] = u.pop("sectionIndex")

        spoken = u.get("spoken") or u.get("text") or ""
        kind = u.get("kind", "")
        speaker = u.get("speaker", "narrator")
        el = u.get("element") or u.get("domId")
        eref = u.get("elementRef") or {}

        if eref.get("card"):
            last_card = eref["card"]
        if el and el in targets.get("figures", {}):
            last_fig = el

        words = spoken.split()
        words_lower = [re.sub(r"[^a-z0-9]", "", w.lower()) for w in words]

        # 1. Auto-infer Lily "about" target if missing
        if speaker in ("questioner", "student") and not (u.get("about") or u.get("topicAnchor")):
            inferred = None
            cid = eref.get("card") or last_card
            if cid and cid in targets.get("cards", {}):
                best_t = None
                for tk, tinfo in targets["cards"][cid].get("terms", {}).items():
                    kws = _keywords_for_term(tk, tinfo, cid)
                    if _find_best_word_index(words_lower, kws, set()) is not None:
                        best_t = tk
                        break
                if best_t:
                    inferred = f"term:{best_t}"
                elif eref.get("line"):
                    inferred = f"line:{eref['line']}"
                else:
                    inferred = f"card:{cid}"
            elif (el or last_fig) and (el or last_fig) in targets.get("figures", {}):
                fid = el or last_fig
                for pid, pinfo in targets["figures"][fid].get("parts", {}).items():
                    if isinstance(pinfo, dict) and pinfo.get("zeroSize"):
                        continue
                    kws = _keywords_for_part(pid, pinfo, fid)
                    if _find_best_word_index(words_lower, kws, set()) is not None:
                        inferred = f"part:{pid}"
                        break
            if inferred:
                u["about"] = inferred
                stats["about"] += 1
            continue  # Lily turns use 'about', not inline walk tags

        # Skip units that already have manual [[...]] tags unless --force
        if not force and TAG_RE.search(spoken):
            continue

        placements: List[Tuple[int, str]] = []
        used_wi = set()

        # 2. Figure part auto-tagging
        if kind == "figure" and el and el in targets.get("figures", {}):
            parts = targets["figures"][el].get("parts", {})
            for pid, pinfo in parts.items():
                if isinstance(pinfo, dict) and pinfo.get("zeroSize"):
                    continue
                if pid.lower().endswith("svg"):
                    continue
                kws = _keywords_for_part(pid, pinfo, el)
                wi = _find_best_word_index(words_lower, kws, used_wi)
                if wi is not None:
                    used_wi.add(wi)
                    placements.append((wi, f"[[part:{pid}]]"))
                    stats["parts"] += 1

        # 3. Interactive tool step auto-tagging
        elif kind == "tool" and el and el in targets.get("tools", {}):
            tinfo = targets["tools"][el]
            if tinfo.get("wtStep"):
                m = STAGE_NUM_RE.search(spoken)
                if m:
                    step_n = max(0, int(m.group(1)) - 1)
                else:
                    step_n = tool_ordinals.get(el, 0)
                tool_ordinals[el] = step_n + 1
                if words:
                    placements.append((0, f"[[step:{step_n}]]"))
                    stats["steps"] += 1

        # 4. Equation term/line auto-tagging
        elif eref.get("card") and eref["card"] in targets.get("cards", {}):
            cid = eref["card"]
            cinfo = targets["cards"][cid]
            line_filter = eref.get("line")
            if u.get("groupTalk") and len(cinfo.get("lines", [])) > 1:
                # Place [[line:N]] on the first word of sentences 1..K
                sent_starts = [0] + [i + 1 for i, w in enumerate(words[:-1]) if w.endswith((".", "!", "?"))]
                for li, lno in enumerate(cinfo["lines"]):
                    if li < len(sent_starts):
                        wi = sent_starts[li]
                        if wi not in used_wi:
                            used_wi.add(wi)
                            placements.append((wi, f"[[line:{lno}]]"))
                            stats["lines"] += 1
            elif kind in ("term", "equation", "intuition", "mathematics", "example", "eqwhy"):
                for tk, tinfo in cinfo.get("terms", {}).items():
                    if line_filter and tinfo.get("line") and tinfo["line"] != line_filter:
                        continue
                    kws = _keywords_for_term(tk, tinfo, cid)
                    wi = _find_best_word_index(words_lower, kws, used_wi)
                    if wi is not None:
                        used_wi.add(wi)
                        placements.append((wi, f"[[term:{tk}]]"))
                        stats["terms"] += 1

        # 5. Code listing band auto-tagging (when a single code segment walks multiple data-cs bands)
        elif kind in ("code", "code-narration"):
            code_pid = eref.get("code") or u.get("paragraph_id") or el
            codes_map = targets.get("codes", {})
            cinfo = codes_map.get(code_pid) if code_pid else None
            bands = (cinfo or {}).get("bands") or []
            if len(bands) > 1 and not eref.get("line"):
                sent_starts = [0] + [i + 1 for i, w in enumerate(words[:-1]) if w.endswith((".", "!", "?"))]
                for bi, binfo in enumerate(bands):
                    bno = binfo.get("band", bi + 1) if isinstance(binfo, dict) else int(binfo)
                    if bi < len(sent_starts):
                        wi = sent_starts[bi]
                        if wi not in used_wi:
                            used_wi.add(wi)
                            placements.append((wi, f"[[line:{bno}]]"))
                            stats["lines"] += 1

        if placements and words:
            u["spoken"] = _insert_tags(words, placements)
            stats["units_tagged"] += 1

    return out, stats


def main():
    ap = argparse.ArgumentParser(description="Auto-tag walkthrough transcript from player targets.json.")
    ap.add_argument("slug", help="Tutorial slug")
    ap.add_argument("--repo", default=os.getcwd(), help="Repo root")
    ap.add_argument("--targets", required=True, help="Path to targets.json from wt_targets.py")
    ap.add_argument("--script", default="", help="Input transcript/script JSON")
    ap.add_argument("--out", required=True, help="Output tagged JSON path")
    ap.add_argument("--force", action="store_true", help="Re-tag units even if they already contain [[...]] tags")
    args = ap.parse_args()

    slug = args.slug[:-5] if args.slug.endswith(".html") else args.slug
    repo = os.path.abspath(args.repo)
    sp = args.script or os.path.join(repo, "podcasts", f"{slug}-walkthrough-script.json")

    script = json.load(open(sp, encoding="utf-8"))
    targets = json.load(open(args.targets, encoding="utf-8"))
    tagged, stats = auto_tag_script(script, targets, force=args.force)

    os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
    with open(args.out, "w", encoding="utf-8") as f:
        json.dump(tagged, f, indent=2)
    print(f"auto_tag {slug} -> {args.out}: {stats}")


if __name__ == "__main__":
    main()
