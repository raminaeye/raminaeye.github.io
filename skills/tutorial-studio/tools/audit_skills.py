#!/usr/bin/env python3
"""Mechanical Skill-Fleet Validator (SK-1..SK-13) across all skills in skills/.

Enforces small-LLM clarity, routing completeness, executable steps, and zero drift/rot:
  - SK-1:  Valid YAML frontmatter (`name` == folder, single-line `description` 15..1024 chars, no dates/.md paths)
  - SK-2:  Zero personal names or chat-log phrasing ("Ramin", "Kurama", "his words", "he said", etc.)
  - SK-3:  Zero incident/filing IDs (F-1234, FE-123, msg-..., sirun_)
  - SK-4:  Zero dead VM/workspace paths (/opt/muse, /opt/hatch, ~/workspace, <workspace-path>, muse.*)
  - SK-5:  Zero .write-lock, legacy skill.yaml, or numbered split-fragment files (references/*-1.md)
  - SK-6:  Zero broken internal markdown links or relative file paths
  - SK-7:  100% 1-level routing coverage (every sub-.md/.html file named in SKILL.md; zero orphan files)
  - SK-8:  Size budgets (SKILL.md <= 120 lines & <= 1200 words; >105-line docs include `## Contents` ToC; <= 2500 words)
  - SK-9:  Small-LLM prose-wall gate (every bullet/paragraph outside code blocks & tables <= 120 words)
  - SK-10: Zero dated `## Top rules`, `"Moved to references/"` stubs, or inline `"supersedes above"` residue
  - SK-11: Transcript JSON snippet schema check (`kind` in VALID_SEGMENT_KINDS, no string `element_ref`)
  - SK-12: Single-home numeric consistency (no conflicting NotebookLM duration caps in the same file)
  - SK-13: Executable steps.json + skill_guard.py Quick Start contract across every skill

Usage:
  python3 audit_skills.py [--skills-dir <dir>]
"""
import argparse
import glob
import importlib.util
import json
import os
import re
import sys
from pathlib import Path

VALID_SEGMENT_KINDS = {
    "prose", "section_title", "subhead", "figure", "figure-part",
    "equation", "eqwhy", "term", "tool", "intuition", "example",
    "code", "code-narration", "table", "step_list", "intro",
}

PERSONAL_RE = re.compile(
    r"\b(Ramin(?:'s)?|Kurama(?:'s)?|his words|in his exact words|he said|he wants|he asked|"
    r"he ordered|he ruled|he set|his feedback|his voice|his resume|he explicitly|he loves)\b",
    re.I,
)
FID_RE = re.compile(r"\b(?:F-\d+|FE-\d+|msg-[0-9a-f]{4,}|sirun_[A-Za-z0-9_]+)\b")
DEAD_ENV_RE = re.compile(
    r"(/opt/muse|/opt/hatch|/home/hatch|~/workspace|<workspace-path>|muse\.(?:connector_search|skill_search|read))"
)
RESIDUE_RE = re.compile(
    r"(^##\s+Top rules\b.*202\d|Moved to `?(?:references|stages|contracts)/|\bsupersedes above\b|\bunbuilt today\b|\bflagged for the parent\b)",
    re.I | re.M,
)
REL_SUBPATH_RE = re.compile(
    r"(?<![A-Za-z0-9_./-])((?:stages|contracts|components|examples|references|templates|tools|bin|scripts)/[A-Za-z0-9_./-]+\.[A-Za-z0-9]+)"
)
MD_LINK_RE = re.compile(r"\[[^\]]+\]\(([^)]+)\)")
FENCE_RE = re.compile(r"```([a-zA-Z0-9_-]*)\n(.*?)```", re.S)


def check_frontmatter(sk_path: str, folder_name: str):
    errs = []
    txt = open(sk_path, encoding="utf-8").read()
    m = re.match(r"^---\s*\n(.*?)\n---\s*\n", txt, re.S)
    if not m:
        return [f"SK-1 {folder_name}/SKILL.md: missing YAML frontmatter (name, description)."]
    fm = m.group(1)
    nm = re.search(r"^name:\s*(.+)$", fm, re.M)
    dm = re.search(r"^description:\s*(.+)$", fm, re.M)
    if not nm or nm.group(1).strip().strip("'\"") != folder_name:
        got = nm.group(1).strip() if nm else "(missing)"
        errs.append(f"SK-1 {folder_name}/SKILL.md: frontmatter name '{got}' must match folder '{folder_name}'.")
    if not dm:
        errs.append(f"SK-1 {folder_name}/SKILL.md: frontmatter description missing.")
    else:
        desc = dm.group(1).strip().strip("'\"")
        if len(desc) < 15 or len(desc) > 1024:
            errs.append(f"SK-1 {folder_name}/SKILL.md: frontmatter description length {len(desc)} outside 15..1024.")
        if re.search(r"\b202\d-\d\d-\d\d\b", desc) or ".md" in desc:
            errs.append(f"SK-1 {folder_name}/SKILL.md: frontmatter description must not contain dates or .md file paths.")
    return errs


def _strip_frontmatter_and_fences(txt: str) -> str:
    txt = re.sub(r"^---\s*\n.*?\n---\s*\n", "", txt, count=1, flags=re.S)
    txt = FENCE_RE.sub("\n", txt)
    return txt


def check_prose_walls(txt: str, rel: str):
    errs = []
    clean = _strip_frontmatter_and_fences(txt)
    # Accumulate contiguous prose lines into logical blocks (breaking on blank lines, headings, table rows, or new list bullets)
    blocks = []
    cur = []
    for raw_line in clean.splitlines():
        s = raw_line.strip()
        if not s or s.startswith("#") or s.startswith("|") or s.startswith("> [!"):
            if cur:
                blocks.append(" ".join(cur))
                cur = []
            continue
        if re.match(r"^(?:[-*+]|\d+\.)\s+", s):
            if cur:
                blocks.append(" ".join(cur))
            cur = [s]
        else:
            cur.append(s)
    if cur:
        blocks.append(" ".join(cur))
    for blk in blocks:
        wc = len(blk.split())
        if wc > 120:
            snippet = " ".join(blk.split()[:12])
            errs.append(f"SK-9 {rel}: prose block is {wc} words (>120 cap) near '{snippet}...'; split into table or short bullets.")
    return errs


def check_json_snippets(txt: str, rel: str):
    errs = []
    for lang, body in FENCE_RE.findall(txt):
        if lang.lower() != "json":
            continue
        if '"spoken"' not in body or '"kind"' not in body:
            continue
        candidate = body.strip()
        if candidate.startswith("{") and not candidate.endswith("]"):
            # Wrap comma-separated unit objects if needed
            try:
                parsed = [json.loads(candidate)]
            except Exception:
                try:
                    parsed = json.loads("[" + candidate.rstrip(",") + "]")
                except Exception as exc:
                    errs.append(f"SK-11 {rel}: unparseable transcript JSON example ({exc}).")
                    continue
        else:
            try:
                obj = json.loads(candidate)
                parsed = obj if isinstance(obj, list) else obj.get("units", [obj])
            except Exception as exc:
                errs.append(f"SK-11 {rel}: unparseable transcript JSON example ({exc}).")
                continue
        for u in parsed:
            if not isinstance(u, dict) or "spoken" not in u:
                continue
            k = u.get("kind")
            if k and k not in VALID_SEGMENT_KINDS:
                errs.append(f"SK-11 {rel}: invalid transcript unit kind '{k}' in JSON example (valid: {sorted(VALID_SEGMENT_KINDS)}).")
            if isinstance(u.get("element_ref"), str):
                errs.append(f"SK-11 {rel}: banned string 'element_ref' in JSON example (use 'elementRef' dict).")
    return errs


def check_links_and_paths(txt: str, md_path: str, skill_dir: str, rel: str):
    errs = []
    no_fences = FENCE_RE.sub(
        lambda m: "" if any(tok in m.group(2) for tok in ("<slug>", "<cat>", "<category>", "<words.json>")) else m.group(2),
        txt,
    )
    # 1. Markdown links [label](target)
    for raw_target in MD_LINK_RE.findall(_strip_frontmatter_and_fences(txt)):
        target = raw_target.split("#", 1)[0].strip()
        if not target or re.match(r"^(?:https?|mailto|file|conversation):", target) or "<" in target or "*" in target:
            continue
        cand1 = os.path.normpath(os.path.join(os.path.dirname(md_path), target))
        cand2 = os.path.normpath(os.path.join(skill_dir, target))
        if not (os.path.exists(cand1) or os.path.exists(cand2)):
            errs.append(f"SK-6 {rel}: broken markdown link '{raw_target}'.")
    # 2. Relative subpaths stages/..., contracts/..., references/..., components/..., etc.
    for sub in set(REL_SUBPATH_RE.findall(no_fences)):
        if "<" in sub or "*" in sub:
            continue
        cand1 = os.path.normpath(os.path.join(skill_dir, sub))
        cand2 = os.path.normpath(os.path.join(os.path.dirname(md_path), sub))
        # Also allow skills/<skill>/<subpath> resolved from repo root
        repo_root = os.path.dirname(os.path.dirname(skill_dir))
        cand3 = os.path.normpath(os.path.join(repo_root, sub))
        if not (os.path.exists(cand1) or os.path.exists(cand2) or os.path.exists(cand3)):
            errs.append(f"SK-6 {rel}: referenced path '{sub}' does not exist.")
    return errs


def audit_all_skills(sdir: str):
    total_skills = 0
    errors = []

    for d in sorted(os.listdir(sdir)):
        dp = os.path.join(sdir, d)
        if not os.path.isdir(dp) or d.startswith(".") or d == "archive":
            continue
        sk = os.path.join(dp, "SKILL.md")
        if not os.path.isfile(sk):
            continue
        total_skills += 1
        errors.extend(check_frontmatter(sk, d))

        if os.path.exists(os.path.join(dp, ".write-lock")):
            errors.append(f"SK-5 {d}: leftover .write-lock file.")
        if os.path.exists(os.path.join(dp, "skill.yaml")):
            errors.append(f"SK-5 {d}: legacy skill.yaml present (use SKILL.md YAML frontmatter only).")
        for frag in glob.glob(os.path.join(dp, "references", "*-[0-9].md")):
            errors.append(f"SK-5 {d}: numbered split-fragment reference '{os.path.basename(frag)}'.")

        sk_txt = open(sk, encoding="utf-8").read()
        sk_lines = len(sk_txt.splitlines())
        sk_words = len(sk_txt.split())
        if sk_lines > 120 or sk_words > 1200:
            errors.append(f"SK-8 {d}/SKILL.md: {sk_lines} lines / {sk_words} words exceeds slim-index cap (<=120 lines, <=1200 words).")

        # SK-7: Every non-archive/non-test .md and .html subfile in stages/contracts/components/examples/references/templates must be routed in SKILL.md
        for subdir in ("stages", "contracts", "components", "examples", "references", "templates"):
            sp = os.path.join(dp, subdir)
            if not os.path.isdir(sp):
                continue
            for fn in sorted(os.listdir(sp)):
                if not (fn.endswith(".md") or fn.endswith(".html") or fn.endswith(".css") or fn.endswith(".js")):
                    continue
                rel_sub = f"{subdir}/{fn}"
                if rel_sub not in sk_txt and fn not in sk_txt:
                    errors.append(f"SK-7 {d}/SKILL.md: unrouted orphan file '{rel_sub}' (name it in SKILL.md).")
        dec_path = os.path.join(dp, "DECISIONS.md")
        if os.path.isfile(dec_path) and "DECISIONS.md" not in sk_txt:
            errors.append(f"SK-7 {d}/SKILL.md: unrouted 'DECISIONS.md' (name it in SKILL.md).")

        for md in sorted(glob.glob(os.path.join(dp, "**/*.md"), recursive=True)):
            if "/archive/" in md or "/tests/" in md:
                continue
            rel = os.path.relpath(md, sdir)
            txt = open(md, encoding="utf-8").read()
            lines = txt.splitlines()
            words = len(txt.split())

            pm = PERSONAL_RE.findall(txt)
            if pm:
                errors.append(f"SK-2 {rel}: contains personal/chat phrasing ({len(pm)}x, e.g. {pm[:3]}).")
            fm = FID_RE.findall(txt)
            if fm:
                errors.append(f"SK-3 {rel}: contains {len(fm)} incident ID(s) (e.g. {fm[:3]}).")
            dm = DEAD_ENV_RE.findall(txt)
            if dm:
                errors.append(f"SK-4 {rel}: contains {len(dm)} dead environment ref(s) ({dm[:3]}).")
            rm = RESIDUE_RE.findall(txt)
            if rm:
                errors.append(f"SK-10 {rel}: contains superseded/dated residue ({rm[:2]}).")

            if os.path.basename(md) != "SKILL.md":
                if words > 2500:
                    errors.append(f"SK-8 {rel}: {words} words exceeds 2500-word reference cap.")
                if len(lines) > 105:
                    head35 = "\n".join(lines[:35])
                    if not re.search(r"^##\s+(?:Contents|Table of Contents)\b", head35, re.I | re.M):
                        errors.append(f"SK-8 {rel}: {len(lines)} lines (>105) missing `## Contents` block in first 35 lines.")

            errors.extend(check_prose_walls(txt, rel))
            errors.extend(check_json_snippets(txt, rel))
            errors.extend(check_links_and_paths(txt, md, dp, rel))

            if os.path.basename(md) == "10-notebooklm-episode.md":
                if re.search(r"(?:<= ?15 min|7[–-]15 min)", txt) and "22 min" in txt:
                    errors.append(f"SK-12 {rel}: conflicting NotebookLM duration caps (15 min vs 22 min) in same file.")

    # SK-13: Validate every skill's steps.json + skill_guard Quick Start contract
    guard_path = Path(__file__).resolve().parents[2] / "skill-authoring-and-testing" / "tools" / "skill_guard.py"
    if guard_path.is_file():
        spec = importlib.util.spec_from_file_location("_skill_guard_sk13", guard_path)
        if spec and spec.loader:
            mod = importlib.util.module_from_spec(spec)
            spec.loader.exec_module(mod)
            sdir_path = Path(sdir).resolve()
            _, sk13_errs = mod.validate_all(sdir_path.parent, sdir_path)
            errors.extend(sk13_errs)

    return total_skills, errors


def main():
    ap = argparse.ArgumentParser(description="Audit all skills in skills/ for SK-1..SK-12 compliance.")
    ap.add_argument("--skills-dir", default=os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))
    args = ap.parse_args()

    total_skills, errors = audit_all_skills(os.path.abspath(args.skills_dir))
    print(f"audit_skills: {total_skills} skills checked, {len(errors)} errors")
    for e in errors[:80]:
        print(f"  ERROR: {e}")
    if len(errors) > 80:
        print(f"  ... ({len(errors) - 80} more)")
    sys.exit(1 if errors else 0)


if __name__ == "__main__":
    main()
