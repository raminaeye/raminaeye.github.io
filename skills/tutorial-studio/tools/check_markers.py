#!/usr/bin/env python3
"""Pre-synthesis (--pre) and post-synthesis (--post) marker validator.

Usage:
  python3 check_markers.py --pre <slug> [--repo <dir>] [--script <path>] [--targets <path>]
  python3 check_markers.py --post <slug> [--repo <dir>] [--sidecar <path>]
"""
import argparse
import difflib
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from align_words import extract_tagged_words, strip_tags
from serve_and_check import run_wtcheck

SENT_SPLIT_RE = re.compile(r"(?<=[.!?])\s+(?=[A-Z0-9\"'(])")

# Segment kinds handled by walkthrough-player.js target/display branches
VALID_SEGMENT_KINDS = {
    "prose", "section_title", "subhead", "figure", "figure-part",
    "equation", "eqwhy", "term", "tool", "intuition", "example",
    "code", "code-narration", "table", "step_list", "intro",
}


def validate_sidecar_schema(sc_path: str, slug: str):
    """Validate SIDECAR-1 structure and SIDECAR-KIND-1 segment kinds. Returns (errors, warnings)."""
    errors = []
    warnings = []
    try:
        with open(sc_path, encoding="utf-8") as sf:
            sc = json.load(sf)
    except Exception as exc:
        return [f"SIDECAR-1 {slug}: unreadable sidecar ({exc})"], []

    sc_errs = []
    if sc.get("formatVersion") != 1:
        sc_errs.append("formatVersion != 1")
    segs = sc.get("segments")
    if not isinstance(segs, list) or not segs:
        sc_errs.append("empty segments")
    paras = sc.get("paragraphs") if isinstance(sc.get("paragraphs"), list) else sc.get("paragraphManifest")
    if not isinstance(paras, list):
        sc_errs.append("missing paragraphs manifest")
    if not (isinstance(sc.get("audioFingerprint"), str) and sc.get("audioFingerprint")):
        sc_errs.append("missing audioFingerprint")
    if sc_errs:
        errors.append(
            f"SIDECAR-1 {slug}: invalid sidecar ({', '.join(sc_errs)}). Run rebuild_paragraphs.py / sync_markers.py."
        )

    para_kinds = {}
    if isinstance(paras, list):
        for row in paras:
            if isinstance(row, dict) and row.get("id"):
                para_kinds[row["id"]] = row.get("kind")

    if isinstance(segs, list):
        for i, seg in enumerate(segs):
            if not isinstance(seg, dict):
                continue
            kind = seg.get("kind") or ""
            pid = seg.get("paragraphId")
            has_topic = bool(seg.get("topicAnchor"))
            if kind and kind not in VALID_SEGMENT_KINDS:
                if not pid and not has_topic:
                    errors.append(
                        f"SIDECAR-KIND-1 {slug} seg {i}: unknown segment kind '{kind}' with no paragraphId and no topicAnchor."
                    )
                else:
                    warnings.append(
                        f"SIDECAR-KIND-1 {slug} seg {i}: unknown segment kind '{kind}' (not in walkthrough-player.js branch list)."
                    )
            if pid and para_kinds and pid not in para_kinds and not re.search(r"-l\d+$", str(pid)):
                errors.append(
                    f"SIDECAR-PID-1 {slug} seg {i}: paragraphId '{pid}' is absent from sidecar paragraphs "
                    f"(use the ids from wt_targets.py, never invent sequential s<N>-p<k> ids)."
                )
            elif pid and kind in ("section_title", "equation", "figure", "tool", "code") and para_kinds.get(pid) == "prose":
                errors.append(
                    f"SIDECAR-KIND-2 {slug} seg {i}: kind='{kind}' carries paragraphId '{pid}' whose row is prose "
                    f"(marker would park on the wrong paragraph)."
                )
            if kind == "prose" and pid:
                if para_kinds.get(pid) == "section_title" or str(pid).endswith("-title"):
                    warnings.append(
                        f"SIDECAR-KIND-1 {slug} seg {i}: kind='prose' targets heading paragraph '{pid}' (use kind='section_title')."
                    )
    return errors, warnings


def _suggest(needle: str, pool) -> str:
    hits = difflib.get_close_matches(needle, list(pool), n=3, cutoff=0.45)
    return f" Did you mean: {', '.join(hits)}?" if hits else ""


def _flatten_units(script: dict):
    units = []
    if "sections" in script:
        for sec in script["sections"]:
            units.extend(sec.get("units", []))
    elif "units" in script:
        units = script["units"]
    return units


def check_pre(repo: str, slug: str, script_path: str, targets_path: str, script_only: bool = False) -> int:
    html = f"{slug}.html"
    if targets_path and os.path.isfile(targets_path):
        targets = json.load(open(targets_path, encoding="utf-8"))
    else:
        targets = run_wtcheck(repo, html, "wtcheck=targets")

    script = json.load(open(script_path, encoding="utf-8"))
    units = _flatten_units(script)
    errors = []
    warnings = []

    if not script_only:
        for cid, cinfo in targets["cards"].items():
            if cinfo.get("duplicateTerms"):
                errors.append(
                    f"MK-1 {html} card '{cid}' has duplicate data-k keys: {cinfo['duplicateTerms']}. "
                    f"Fix: run autofix_page.py {html} --apply."
                )
            if not cinfo.get("drops"):
                errors.append(
                    f"EQ-2 {html} card '{cid}' has 0 .eq-drop dropdowns. "
                    f"Fix: run autofix_page.py {html} --apply."
                )
        for fid, finfo in targets["figures"].items():
            if not finfo.get("hasId"):
                errors.append(f"FIG-1 {html} figure '{fid}' has no id attribute. Fix: run autofix_page.py {html} --apply.")
        for did, dinfo in targets["tools"].items():
            if not dinfo.get("wtStep"):
                errors.append(
                    f"TOOL-1 {html} interactive tool '{did}' does not expose wtStep(ordinal). "
                    f"Fix: add demoEl.wtStep = function(ordinal) {{ ... }} using components/interactive-tool.html."
                )

    all_terms = {}
    for cid, cinfo in targets["cards"].items():
        for tk in cinfo["terms"]:
            all_terms[tk] = cid

    all_parts = {}
    for fid, finfo in targets["figures"].items():
        for pid, pinfo in finfo["parts"].items():
            all_parts[pid] = fid
            if pinfo.get("zeroSize"):
                warnings.append(f"FIG-W {html} figure '{fid}' part '{pid}' has 0x0 size at rest.")
    for did, dinfo in targets["tools"].items():
        for pid in dinfo.get("parts", {}):
            all_parts[pid] = did

    paras = targets["paragraphs"]

    from build_page import load_page_html
    page_ids = set()
    page_html = load_page_html(repo, html) or ""
    if page_html:
        page_ids = set(re.findall(r'\bid=["\']([^"\']+)["\']', page_html))

    for idx, u in enumerate(units):
        spoken = u.get("spoken") or u.get("text") or ""
        kind = u.get("kind", "")
        speaker = u.get("speaker", "narrator")
        pid = u.get("paragraph_id") if "paragraph_id" in u else u.get("paragraphId")
        el = u.get("element") or u.get("domId")
        eref = u.get("elementRef") or {}

        if el and page_ids and el not in page_ids and el not in targets["figures"] and el not in targets["cards"]:
            errors.append(
                f"MK-EL-1 unit {idx}: element/domId '{el}' does not exist in {html}. "
                f"Fix: verify the target DOM id in {html} before synthesis."
            )

        words, events = extract_tagged_words(spoken)
        # Check two tags on the same word
        seen_word_idx = {}
        for ev in events:
            wi = ev["word_index"]
            if wi in seen_word_idx and seen_word_idx[wi] == ev["kind"]:
                errors.append(
                    f"MK-2 unit {idx}: two [[{ev['kind']}:...]] tags on the same word index {wi}. "
                    f"Fix: place each tag before the specific word it belongs to."
                )
            seen_word_idx[wi] = ev["kind"]

            ek, eid = ev["kind"], ev["id"]
            if ek == "part":
                if eid not in all_parts:
                    errors.append(
                        f"MK-3 unit {idx}: unknown [[part:{eid}]].{_suggest(eid, all_parts.keys())} "
                        f"Fix: pick an id from wt_targets.py {slug}."
                    )
            elif ek == "term":
                if eid not in all_terms:
                    errors.append(
                        f"MK-4 unit {idx}: unknown [[term:{eid}]].{_suggest(eid, all_terms.keys())} "
                        f"Fix: pick a key from wt_targets.py {slug} (or run fix_term_keys.py)."
                    )
            elif ek == "line":
                card_id = eref.get("card")
                try:
                    lno = int(eid)
                except ValueError:
                    errors.append(f"MK-5 unit {idx}: [[line:{eid}]] must be a 1-based integer.")
                    continue
                if card_id and card_id in targets["cards"]:
                    if lno not in targets["cards"][card_id]["lines"]:
                        errors.append(
                            f"MK-5 unit {idx}: [[line:{lno}]] out of range for card '{card_id}' "
                            f"(valid: {targets['cards'][card_id]['lines']})."
                        )
            elif ek == "step":
                try:
                    int(eid)
                except ValueError:
                    errors.append(f"MK-6 unit {idx}: [[step:{eid}]] must be a 0-based integer.")

        # Figure coverage check (skip Lily Q&A turns which use 'about' instead of partAnchors)
        if kind == "figure" and speaker not in ("questioner", "student") and el and el in targets["figures"]:
            fig_parts = targets["figures"][el]["parts"]
            part_tags = [e for e in events if e["kind"] == "part"]
            if not fig_parts:
                errors.append(
                    f"FIG-3 unit {idx} ({el}): figure has 0 addressable part ids in {html}. "
                    f"Fix: run suggest_part_ids.py {html} --apply."
                )
            elif not part_tags:
                warnings.append(
                    f"MK-W unit {idx} ({el}): figure has {len(fig_parts)} part ids but unit has 0 [[part:...]] tags."
                )

        # Lily / second narrator checks
        if speaker in ("questioner", "student"):
            about = u.get("about") or u.get("topicAnchor")
            if not about:
                errors.append(
                    f"LY-1 unit {idx}: second-narrator turn has no 'about' target (e.g. \"about\": \"term:...\"). "
                    f"Fix: add 'about' so the red-ring question marker knows where to point."
                )
            clean_q = strip_tags(spoken).lower().strip(" ?!.")
            if clean_q in ("yeah", "yes", "yep", "got it", "makes sense", "ok", "okay"):
                errors.append(
                    f"LY-2 unit {idx}: bare yes/no check-in ('{strip_tags(spoken)}') is banned. "
                    f"Fix: replace with a real 'why / what if' question from examples/lily-questions.md."
                )

        # Prose sentence count agreement with player's sentenceTextMap
        if kind == "prose" and pid and pid in paras and not u.get("fresh", False):
            page_sents = paras[pid]["sentences"]
            clean = strip_tags(spoken)
            spoken_sents = len([s for s in SENT_SPLIT_RE.split(clean) if s.strip()]) if clean else 0
            if page_sents > 0 and spoken_sents != page_sents:
                warnings.append(
                    f"TR-S unit {idx} ({pid}): transcript has {spoken_sents} sentences vs player's {page_sents}. "
                    f"Check verbatim alignment so sentenceAnchors don't drift."
                )

    print(f"check_markers --pre {slug}: {len(units)} units checked, {len(errors)} errors, {len(warnings)} warnings")
    for e in errors[:50]:
        print(f"  ERROR: {e}")
    for w in warnings[:25]:
        print(f"  WARN:  {w}")
    return 1 if errors else 0


def check_post(repo: str, slug: str, sidecar_path: str) -> int:
    html = f"{slug}.html"
    sc_file = sidecar_path or os.path.join(repo, "podcasts", f"{slug}-walkthrough-sidecar.json")
    if not sidecar_path and not os.path.isfile(sc_file):
        # Tutorial has no audio walkthrough sidecar yet: validate DOM targets in headless Chrome
        # instead of 404ing on a nonexistent sidecar during build_page.py --verify.
        res = run_wtcheck(repo, html, "wtcheck=targets", budget_ms=12000)
        if res.get("error"):
            print(f"ERROR: {res['error']}", file=sys.stderr)
            return 1
        n_figs = len(res.get("figures") or {})
        n_cards = len(res.get("cards") or {})
        n_paras = len(res.get("paragraphs") or {})
        print(
            f"check_markers --post {slug}: no sidecar yet; wtcheck=targets OK "
            f"({n_figs} figures, {n_cards} cards, {n_paras} paragraphs)"
        )
        return 0
    if os.path.isfile(sc_file):
        sc_errs, sc_warns = validate_sidecar_schema(sc_file, slug)
        for w in sc_warns[:20]:
            print(f"  WARN:  {w}")
        if sc_errs:
            for e in sc_errs[:20]:
                print(f"  ERROR: {e}", file=sys.stderr)
            return 1
        # STALE-HASH-1: Verify segment-referenced paragraph hashes match live wtcheck=targets
        try:
            live_targets = run_wtcheck(repo, html, "wtcheck=targets", budget_ms=12000)
            live_paras = {
                p["id"]: p.get("hash")
                for p in (live_targets.get("paragraphs") or [])
                if p.get("id")
            }
            if live_paras:
                sc_data = json.load(open(sc_file, encoding="utf-8"))
                sc_paras = {
                    p["id"]: p.get("hash")
                    for p in (sc_data.get("paragraphs") or [])
                    if p.get("id")
                }
                stale = []
                for si, seg in enumerate(sc_data.get("segments") or []):
                    pid = seg.get("paragraphId")
                    if not pid:
                        continue
                    sh = sc_paras.get(pid)
                    lh = live_paras.get(pid)
                    if lh and sh and sh != lh:
                        stale.append(f"seg {si} ({pid}): sidecar hash {sh} != live {lh}")
                if stale:
                    for s in stale[:25]:
                        print(f"  ERROR: STALE-HASH-1 {slug} {s}", file=sys.stderr)
                    print(
                        f"check_markers --post {slug}: {len(stale)} stale paragraph hash(es) — run rebuild_paragraphs.py",
                        file=sys.stderr,
                    )
                    return 1
        except Exception:
            pass
    q = "wtcheck=anchors"
    if sidecar_path:
        rel = os.path.relpath(os.path.abspath(sidecar_path), repo)
        q += f"&wtcheck_sidecar={rel}"
    res = run_wtcheck(repo, html, q, budget_ms=12000)
    if res.get("error"):
        print(f"ERROR: {res['error']}", file=sys.stderr)
        return 1
    fails = res.get("failureCount", 0)
    tfails = res.get("topicFailureCount", 0)
    print(
        f"check_markers --post {slug}: {res.get('segments')} segments, "
        f"{res.get('anchorsChecked')} anchors checked ({fails} failures), "
        f"{res.get('topicChecked')} topicAnchors ({tfails} failures)"
    )
    for f in res.get("failures", [])[:40]:
        print(f"  FAIL seg {f.get('segIndex')} [{f.get('anchor')}]: {f.get('reason')}")
    for tf in res.get("topicFailures", [])[:20]:
        print(f"  TOPIC FAIL seg {tf.get('segIndex')}: {tf.get('reason')} ({tf.get('topic')})")
    return 1 if (fails > 0 or tfails > 0) else 0


def main():
    ap = argparse.ArgumentParser(description="Validate tutorial markers before (--pre) or after (--post) audio.")
    mode = ap.add_mutually_exclusive_group(required=True)
    mode.add_argument("--pre", action="store_true", help="Validate tagged transcript against player target menu")
    mode.add_argument("--post", action="store_true", help="Run player ?wtcheck=anchors in headless Chrome")
    ap.add_argument("slug", help="Tutorial slug (e.g. rl-policy-gradients)")
    ap.add_argument("--repo", default=os.getcwd(), help="Path to raminaeye.github.io repo root")
    ap.add_argument("--script", default="", help="Transcript/script JSON path (for --pre)")
    ap.add_argument("--targets", default="", help="Cached targets JSON path (optional, for --pre)")
    ap.add_argument("--sidecar", default="", help="Override sidecar JSON path (for --post)")
    ap.add_argument("--script-only", action="store_true", help="Only check transcript/marker tags (skip page-level EQ-2/TOOL-1 errors)")
    args = ap.parse_args()

    repo = os.path.abspath(args.repo)
    slug = args.slug[:-5] if args.slug.endswith(".html") else args.slug
    if args.pre:
        sp = args.script or os.path.join(repo, "podcasts", f"{slug}-walkthrough-script.json")
        sys.exit(check_pre(repo, slug, sp, args.targets, script_only=args.script_only))
    else:
        sys.exit(check_post(repo, slug, args.sidecar))


if __name__ == "__main__":
    main()
