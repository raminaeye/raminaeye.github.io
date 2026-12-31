#!/usr/bin/env python3
"""Generic NotebookLM episode proof & transcript validator (tutorial-studio Stage 10).

Prevents weak LLMs from improvising NotebookLM prompts, shipping meta-leaking or
equation-reading episodes, mis-numbering titles, or faking read-back proofs.

Checks:
  NLM-1: Exact '[Category][Number]Exact Tutorial Title' format, notebook_title == studio_audio_title,
         and (with --repo) live match against tutorial-nav.js ORDER + tutorial <title>.
  NLM-2: length_setting == 'Default' (never 'Longer') and 420 <= duration_secs <= 1350 (7:00-22:30).
  NLM-3: Zero speakable meta-leakage in customize_prompt (<=220 words) OR Whisper transcript
         (bans 'Customize', 'Default', 'NotebookLM', URLs, '.html', 'this prompt', length directives).
  NLM-4: Zero spoken code/LaTeX or numbered back-references ('Figure 1', 'Equation 2', 'Table 3') in transcript.
  NLM-5: Monotonic direction check (TR-11): requires direction_claims_checked=true with concrete checked claims
         and catches obvious EMA/momentum direction inversions.
  NLM-6: Verified Drive backup, exact 'Anyone' sharing, authenticated read-back (not redirect-only), 0 deletions.

Usage:
  python3 skills/tutorial-studio/tools/audit_notebooklm.py --template
  python3 skills/tutorial-studio/tools/audit_notebooklm.py proof.json [--repo .]
"""
from __future__ import annotations

import argparse
import glob
import json
import os
import re
import sys
from pathlib import Path

TITLE_BRACKET_RE = re.compile(r"^\[[^\]]+\]\[\d+\]\s*\S.+$")
META_LEAK_RE = re.compile(
    r"(?:\b(?:customize\s+prompt|customize\s+box|length\s+setting|notebooklm|this\s+prompt|eight\s+to\s+twelve\s+minutes|seven\s+to\s+twenty[- ]two)\b|"
    r"https?://|\b[a-z0-9-]+\.html\b)",
    re.I,
)
PROMPT_META_RE = re.compile(
    r"(?:\b(?:customize|default\s+length|longer\s+length|notebooklm|8\s*[-–]\s*12\s*min|7\s*[-–]\s*22\s*min|title\s+is|link\s+to)\b|"
    r"https?://|\b[a-z0-9-]+\.html\b)",
    re.I,
)
SPOKEN_CODE_MATH_RE = re.compile(
    r"(?:\\(?:frac|sum|int|sqrt|alpha|beta|gamma|theta|sigma)\b|\bdef\s+[a-z_]\w*\s*\(|\bimport\s+[a-z_]\w*|\btorch\.[a-z_]+|==|!=|\[\s*['\"])",
    re.I,
)
NUMBERED_REF_RE = re.compile(r"\b(?:Figure|Equation|Table|Section)\s+\d+\b", re.I)
EMA_INVERSION_RE = re.compile(
    r"(?:ema|exponential\s+moving\s+average|momentum\s+coefficient|decay\s+factor)[^.!?]{0,80}(?:rises?|closer\s+to\s+one|higher|increases?)[^.!?]{0,60}(?:updates?\s+faster|moves?\s+faster|adapts?\s+faster)",
    re.I,
)
LAZY_CLAIM_RE = re.compile(r"^(?:ok|okay|pass|passed|good|checked|verified|yes|none)[.!?]*$", re.I)


def build_template() -> dict:
    return {
        "slug": "adagrad",
        "notebook_title": "[Deep][29]AdaGrad: Per-Weight Step Sizes from All Past Gradients",
        "studio_audio_title": "[Deep][29]AdaGrad: Per-Weight Step Sizes from All Past Gradients",
        "length_setting": "Default",
        "duration_secs": 645,
        "customize_prompt": (
            "Open with an everyday puzzle about why rare words and frequent words need different step sizes. "
            "Focus on one core mechanism: accumulating squared gradients per parameter so busy directions slow down "
            "while rare directions keep moving. Close with a short takeaway on why sparse features benefit and why "
            "accumulated squares can eventually stall late in training."
        ),
        "transcript_file": "",
        "transcript_text": (
            "Imagine tuning knobs on a soundboard where one slider gets bumped every second while another barely moves. "
            "AdaGrad keeps a running sum of squared updates for each weight, shrinking the step on busy directions while "
            "preserving larger steps on rare features. Because the running sum only grows, step sizes shrink over time."
        ),
        "direction_claims_checked": True,
        "direction_claims": [
            "Running sum of squared gradients increases -> effective step size decreases (matches page)."
        ],
        "sharing_setting": "Anyone with the link",
        "drive_backup_verified": True,
        "auth_readback_ok": True,
        "deleted_existing_notebooks": 0,
    }


def _check_live_catalog_title(repo: Path, slug: str, full_title: str) -> list[str]:
    errs: list[str] = []
    clean = slug[:-5] if slug.endswith(".html") else slug
    nav_p = repo / "tutorial-nav.js"
    if nav_p.is_file():
        nav = nav_p.read_text(encoding="utf-8", errors="ignore")
        if f'"{clean}.html"' not in nav:
            errs.append(f"NLM-1 slug '{clean}.html' not found in live tutorial-nav.js ORDER.")
    heads = sorted(glob.glob(str(repo / "tutorials" / "*" / clean / "00-head.html")))
    if heads:
        head_txt = Path(heads[0]).read_text(encoding="utf-8", errors="ignore")
        m = re.search(r"<title>(.*?)</title>", head_txt, re.I | re.S)
        if m:
            page_title = re.sub(r"\s+", " ", m.group(1)).strip()
            # Strip leading [Cat][N] prefix to compare exact tutorial title
            stripped = re.sub(r"^\[[^\]]+\]\[\d+\]\s*", "", full_title).strip()
            if stripped != page_title:
                errs.append(
                    f"NLM-1 title suffix '{stripped}' does not match live page <title> '{page_title}'."
                )
    return errs


def validate_notebooklm(data: object, repo: Path | None = None, base_dir: Path | None = None) -> list[str]:
    if not isinstance(data, dict):
        return ["NLM-0 proof must be a JSON object"]
    errors: list[str] = []

    nb_t = str(data.get("notebook_title") or "").strip()
    st_t = str(data.get("studio_audio_title") or "").strip()
    if not TITLE_BRACKET_RE.match(nb_t):
        errors.append(f"NLM-1 notebook_title '{nb_t}' must match exact '[Category][Number]Exact Tutorial Title' format.")
    if not st_t or nb_t != st_t:
        errors.append(f"NLM-1 studio_audio_title '{st_t}' must exactly equal notebook_title '{nb_t}'.")
    slug = str(data.get("slug") or "").strip()
    if repo is not None and slug and TITLE_BRACKET_RE.match(nb_t):
        errors.extend(_check_live_catalog_title(repo, slug, nb_t))

    ls = str(data.get("length_setting") or "").strip()
    if ls != "Default":
        errors.append(f"NLM-2 length_setting='{ls}' must be 'Default' (never 'Longer').")
    dur = data.get("duration_secs")
    if isinstance(dur, bool) or not isinstance(dur, (int, float)):
        errors.append("NLM-2 missing numeric duration_secs.")
    elif dur < 420:
        errors.append(f"NLM-2 duration_secs={dur} (< 7:00 floor); reject under-7-minute cuts.")
    elif dur > 1350:
        errors.append(f"NLM-2 duration_secs={dur} (> 22:30 ceiling); outside accepted 7-22 min window.")

    prompt = str(data.get("customize_prompt") or "").strip()
    if not prompt:
        errors.append("NLM-3 missing customize_prompt.")
    else:
        pw = len(prompt.split())
        if pw > 220:
            errors.append(f"NLM-3 customize_prompt has {pw} words (> 220 cap; aim ~150 words).")
        m = PROMPT_META_RE.search(prompt)
        if m:
            errors.append(f"NLM-3 customize_prompt leaks speakable meta/URL/length instruction: '{m.group(0)}'.")

    transcript = str(data.get("transcript_text") or "").strip()
    tf = str(data.get("transcript_file") or "").strip()
    if tf:
        tpath = Path(tf).expanduser()
        if not tpath.is_absolute() and base_dir is not None:
            tpath = base_dir / tpath
        if not tpath.is_file():
            errors.append(f"NLM-3 transcript_file not found: {tf}")
        else:
            transcript = tpath.read_text(encoding="utf-8", errors="ignore").strip()

    if not transcript or len(transcript.split()) < 20:
        errors.append("NLM-3 missing Whisper transcript_text or transcript_file (>= 20 words required for audit).")
    else:
        tm = META_LEAK_RE.search(transcript)
        if tm:
            errors.append(f"NLM-3 transcript speaks banned meta/URL phrase: '{tm.group(0)}'.")
        cm = SPOKEN_CODE_MATH_RE.search(transcript)
        if cm:
            errors.append(f"NLM-4 transcript contains spoken code or raw LaTeX: '{cm.group(0)}'.")
        nm = NUMBERED_REF_RE.search(transcript)
        if nm:
            errors.append(f"NLM-4 transcript speaks numbered page back-reference '{nm.group(0)}' (banned in NotebookLM).")
        inv = EMA_INVERSION_RE.search(transcript)
        if inv:
            errors.append(f"NLM-5 possible monotonic direction inversion (TR-11): '{inv.group(0)[:90]}'.")

    if data.get("direction_claims_checked") is not True:
        errors.append("NLM-5 direction_claims_checked must be true after checking every rises/falls/faster/slower claim.")
    dclaims = data.get("direction_claims")
    if not isinstance(dclaims, list) or not dclaims:
        errors.append("NLM-5 direction_claims[] must list >= 1 verified directional claim checked against the page.")
    else:
        for idx, cl in enumerate(dclaims, 1):
            s = str(cl or "").strip()
            if not s or LAZY_CLAIM_RE.match(s) or len(s.split()) < 4:
                errors.append(f"NLM-5 direction_claims[{idx}] '{s}' must be a concrete >= 4-word directional check.")

    sharing = str(data.get("sharing_setting") or "").strip().lower()
    if sharing not in ("anyone", "anyone with the link"):
        errors.append(f"NLM-6 sharing_setting='{data.get('sharing_setting')}' must be exact 'Anyone' or 'Anyone with the link'.")
    if data.get("drive_backup_verified") is not True:
        errors.append("NLM-6 drive_backup_verified must be true (verify Drive backup by read-back before local cleanup).")
    if data.get("auth_readback_ok") is not True:
        errors.append("NLM-6 auth_readback_ok must be true (unauthenticated redirect 200 is UNTESTED, not read-back).")
    if data.get("deleted_existing_notebooks", 0) != 0:
        errors.append("NLM-6 deleted_existing_notebooks must be 0 unless a direct user order named the exact item.")

    return errors


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="Validate a NotebookLM episode proof JSON and Whisper transcript.")
    ap.add_argument("proof", nargs="?", default="", help="Path to NotebookLM proof JSON")
    ap.add_argument("--template", action="store_true", help="Print a ready-to-fill NotebookLM proof JSON template")
    ap.add_argument("--repo", default="", help="Optional repo root to verify live catalog order and <title>")
    args = ap.parse_args(argv)
    if args.template:
        print(json.dumps(build_template(), indent=2))
        return 0
    if not args.proof:
        ap.error("Provide a proof JSON path or pass --template")
    ppath = Path(args.proof)
    data = json.loads(ppath.read_text(encoding="utf-8"))
    repo = Path(args.repo).resolve() if args.repo else None
    errs = validate_notebooklm(data, repo=repo, base_dir=ppath.parent)
    if errs:
        print(f"audit_notebooklm ({args.proof}): {len(errs)} error(s)")
        for e in errs:
            print(f"  ERROR: {e}")
        return 1
    print(f"audit_notebooklm ({args.proof}): 0 errors")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
