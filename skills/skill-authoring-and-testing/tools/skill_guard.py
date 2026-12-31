#!/usr/bin/env python3
"""skill_guard.py: one simple runner that makes an agent follow a skill.

Weak agents skip reading and skip checks. This tool prints the short rules and
steps of a skill, asks for an ACK token (proof the steps were printed), then runs
the gate commands of the skill and prints PASS or FAIL with the exact fix.

Run from the repo root:
  python3 skills/skill-authoring-and-testing/tools/skill_guard.py list
  python3 skills/skill-authoring-and-testing/tools/skill_guard.py start <skill>
  python3 skills/skill-authoring-and-testing/tools/skill_guard.py ack <skill> <token>
  python3 skills/skill-authoring-and-testing/tools/skill_guard.py gate <skill> [--set name=value] [--all]
  python3 skills/skill-authoring-and-testing/tools/skill_guard.py status
  python3 skills/skill-authoring-and-testing/tools/skill_guard.py validate [skill]
  python3 skills/skill-authoring-and-testing/tools/skill_guard.py selfcheck

Exit codes: 0 ok, 1 a gate or validation failed, 2 you skipped a step (read the message).
Each skill keeps its rules in skills/<skill>/steps.json (schema in validate_spec).
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import shlex
import subprocess
import sys
import time
from pathlib import Path

GUARD_REL = "skills/skill-authoring-and-testing/tools/skill_guard.py"
RECEIPT_TTL_SECONDS = 12 * 3600
MIN_STEPS, MAX_STEPS = 3, 10
MAX_NEVER = 8
MAX_RULES = 8
MAX_STEP_WORDS = 20
MAX_NEVER_WORDS = 20
MAX_RULE_WORDS = 20
MAX_LINE_WORDS = 25
PLACEHOLDER_RE = re.compile(r"<([a-z][a-z0-9_]*)>")
SHELL_TRICKS = ("&&", "||", ";", "|", ">", "<<", "$(", "`")
DASH_RE = re.compile("[\u2014\u2013]")
SELFCHECK_SKIP_DIRS = {"tutorial-studio", "making-videos-that-hold-together"}


class SpecError(Exception):
    pass


def default_repo() -> Path:
    return Path(__file__).resolve().parents[3]


def receipt_dir() -> Path:
    env = os.environ.get("SKILL_GUARD_DIR")
    return Path(env) if env else Path.home() / ".cache" / "skill-guard"


def skill_dirs(skills_dir: Path) -> list[Path]:
    out = []
    for p in sorted(skills_dir.iterdir()):
        if p.is_dir() and not p.name.startswith(".") and p.name != "archive" and (p / "SKILL.md").is_file():
            out.append(p)
    return out


def load_spec(skills_dir: Path, skill: str) -> dict:
    path = skills_dir / skill / "steps.json"
    if not (skills_dir / skill / "SKILL.md").is_file():
        raise SpecError(f"Unknown skill '{skill}'. Run: python3 {GUARD_REL} list")
    if not path.is_file():
        raise SpecError(f"{skill}: steps.json is missing at {path}")
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except ValueError as exc:
        raise SpecError(f"{skill}: steps.json is not valid JSON ({exc})") from exc
    if not isinstance(data, dict):
        raise SpecError(f"{skill}: steps.json must be a JSON object")
    return data


def spec_token(repo: Path, spec: dict) -> str:
    """Token changes when the spec or any file in spec['read'] changes."""
    h = hashlib.sha256()
    h.update(json.dumps(spec, sort_keys=True).encode("utf-8"))
    for rel in spec.get("read", []) or []:
        fp = repo / rel
        h.update(str(rel).encode("utf-8"))
        h.update(fp.read_bytes() if fp.is_file() else b"MISSING")
    return h.hexdigest()[:8]


def words(text: object) -> int:
    return len(str(text).split())


def validate_spec(repo: Path, skills_dir: Path, skill: str, spec: dict) -> list[str]:
    """Return a list of error strings (empty list means the spec is valid)."""
    errs: list[str] = []
    tag = f"SK-13 {skill}/steps.json"

    def bad(msg: str) -> None:
        errs.append(f"{tag}: {msg}")

    for key in ("skill", "use_when", "rules", "never", "steps", "gates", "done_when"):
        if key not in spec:
            bad(f"missing key '{key}'")
    if errs:
        return errs
    if spec["skill"] != skill:
        bad(f"'skill' is '{spec['skill']}' but the folder is '{skill}'")
    for key in ("use_when", "done_when"):
        if not str(spec[key]).strip() or words(spec[key]) > MAX_LINE_WORDS:
            bad(f"'{key}' must have 1 to {MAX_LINE_WORDS} words")

    rules = spec["rules"]
    if not isinstance(rules, list) or not 3 <= len(rules) <= MAX_RULES:
        bad(f"'rules' must be a list of 3 to {MAX_RULES} short rules")
    else:
        for i, rule in enumerate(rules, 1):
            if not str(rule).strip() or words(rule) > MAX_RULE_WORDS:
                bad(f"rule #{i} must have 1 to {MAX_RULE_WORDS} words")

    never = spec["never"]
    if not isinstance(never, list) or not 1 <= len(never) <= MAX_NEVER:
        bad(f"'never' must be a list of 1 to {MAX_NEVER} rules")
    else:
        for i, rule in enumerate(never, 1):
            if not str(rule).strip() or words(rule) > MAX_NEVER_WORDS:
                bad(f"never #{i} must have 1 to {MAX_NEVER_WORDS} words")

    steps = spec["steps"]
    if not isinstance(steps, list) or not MIN_STEPS <= len(steps) <= MAX_STEPS:
        bad(f"'steps' must be a list of {MIN_STEPS} to {MAX_STEPS} steps")
        steps = []
    for i, st in enumerate(steps, 1):
        if not isinstance(st, dict) or not str(st.get("do", "")).strip():
            bad(f"step #{i} needs a 'do' sentence")
            continue
        if words(st["do"]) > MAX_STEP_WORDS:
            bad(f"step #{i} has {words(st['do'])} words (max {MAX_STEP_WORDS}); split it")
        if "cmd" in st:
            errs.extend(_check_cmd(repo, f"{tag} step #{i}", st["cmd"]))

    gates = spec["gates"]
    if not isinstance(gates, list) or not gates:
        bad("'gates' must list at least 1 gate command")
        gates = []
    seen_names: set[str] = set()
    for i, gt in enumerate(gates, 1):
        if not isinstance(gt, dict):
            bad(f"gate #{i} must be an object")
            continue
        for key in ("name", "cmd", "fix"):
            if not str(gt.get(key, "")).strip():
                bad(f"gate #{i} needs '{key}'")
        name = str(gt.get("name", ""))
        if name in seen_names:
            bad(f"duplicate gate name '{name}'")
        seen_names.add(name)
        if words(gt.get("fix", "")) > MAX_LINE_WORDS:
            bad(f"gate '{name}' fix has more than {MAX_LINE_WORDS} words")
        if gt.get("cmd"):
            errs.extend(_check_cmd(repo, f"{tag} gate '{name}'", gt["cmd"]))

    for rel in spec.get("read", []) or []:
        if not (repo / rel).is_file():
            bad(f"read file does not exist: {rel}")

    blob = json.dumps(spec, ensure_ascii=False)
    if DASH_RE.search(blob):
        bad("remove em dashes and en dashes")

    skill_md = skills_dir / skill / "SKILL.md"
    needle = f"skill_guard.py start {skill}"
    if not skill_md.is_file() or needle not in skill_md.read_text(encoding="utf-8"):
        bad(f"SKILL.md must contain the line with '{needle}'")
    return errs


def _check_cmd(repo: Path, where: str, cmd: object) -> list[str]:
    errs: list[str] = []
    text = str(cmd)
    cleaned = PLACEHOLDER_RE.sub("", text)
    for trick in SHELL_TRICKS:
        if trick in cleaned:
            errs.append(f"{where}: one command only; remove '{trick}' from: {text}")
            return errs
    try:
        argv = shlex.split(text)
    except ValueError as exc:
        return [f"{where}: cannot parse command ({exc})"]
    for tok in argv:
        if PLACEHOLDER_RE.search(tok) or "*" in tok:
            continue
        looks_path = tok.startswith("skills/") or (tok.endswith(".py") and "/" in tok)
        if looks_path and not (repo / tok).exists():
            errs.append(f"{where}: path does not exist: {tok}")
    return errs


def validate_all(repo: Path, skills_dir: Path, only: str | None = None) -> tuple[int, list[str]]:
    errs: list[str] = []
    count = 0
    for d in skill_dirs(skills_dir):
        if only and d.name != only:
            continue
        count += 1
        try:
            spec = load_spec(skills_dir, d.name)
        except SpecError as exc:
            errs.append(f"SK-13 {exc}")
            continue
        errs.extend(validate_spec(repo, skills_dir, d.name, spec))
    return count, errs


def render_cmd(cmd: str, sets: dict[str, str]) -> tuple[list[str], list[str]]:
    """Return (argv, missing placeholder names)."""
    argv = shlex.split(cmd)
    missing: list[str] = []
    out: list[str] = []
    for tok in argv:
        def sub(m: re.Match) -> str:
            name = m.group(1)
            if name not in sets:
                missing.append(name)
                return m.group(0)
            return sets[name]
        out.append(PLACEHOLDER_RE.sub(sub, tok))
    if out and out[0] in ("python3", "python"):
        out[0] = sys.executable
    return out, sorted(set(missing))


def cmd_list(repo: Path, skills_dir: Path) -> int:
    print("SKILL | USE IT WHEN | START COMMAND")
    for d in skill_dirs(skills_dir):
        try:
            spec = load_spec(skills_dir, d.name)
            use = spec.get("use_when", "")
        except SpecError:
            use = "(steps.json missing: run validate)"
        print(f"{d.name} | {use} | python3 {GUARD_REL} start {d.name}")
    return 0


def cmd_start(repo: Path, skills_dir: Path, skill: str) -> int:
    try:
        spec = load_spec(skills_dir, skill)
    except SpecError as exc:
        print(f"STOP: {exc}")
        return 2
    token = spec_token(repo, spec)
    print(f"SKILL: {skill}")
    print(f"USE WHEN: {spec['use_when']}")
    if spec.get("read"):
        print("READ FIRST (open each file in full before you edit anything):")
        for rel in spec["read"]:
            fp = repo / rel
            n = len(fp.read_text(encoding="utf-8", errors="replace").splitlines()) if fp.is_file() else 0
            print(f"  - {rel} ({n} lines)")
    print("MUST FOLLOW (KEY RULES):")
    for i, rule in enumerate(spec.get("rules", []), 1):
        print(f"  {i}. {rule}")
    print("NEVER:")
    for i, rule in enumerate(spec["never"], 1):
        print(f"  {i}. {rule}")
    print("STEPS (do them in order, one at a time):")
    for i, st in enumerate(spec["steps"], 1):
        print(f"  {i}. {st['do']}")
        if st.get("cmd"):
            print(f"     run: {st['cmd']}")
    print(f"DONE WHEN: {spec['done_when']}")
    placeholders = sorted({m for g in spec["gates"] for m in PLACEHOLDER_RE.findall(g["cmd"])})
    sets = "".join(f" --set {p}=VALUE" for p in placeholders)
    print(f"GATE (run it before you say you are done): python3 {GUARD_REL} gate {skill}{sets}")
    print(f"ACK TOKEN: {token}")
    print(f"NEXT: run  python3 {GUARD_REL} ack {skill} {token}  then do the steps.")
    return 0


def cmd_ack(repo: Path, skills_dir: Path, skill: str, token: str) -> int:
    try:
        spec = load_spec(skills_dir, skill)
    except SpecError as exc:
        print(f"STOP: {exc}")
        return 2
    want = spec_token(repo, spec)
    if token.strip() != want:
        print(f"WRONG TOKEN. Run: python3 {GUARD_REL} start {skill}  and copy the ACK TOKEN exactly.")
        return 2
    rdir = receipt_dir()
    rdir.mkdir(parents=True, exist_ok=True)
    (rdir / f"{skill}.json").write_text(
        json.dumps({"skill": skill, "token": want, "ts": time.time()}), encoding="utf-8"
    )
    print(f"ACK OK for {skill}. Now do the steps in order. Receipt is valid for {RECEIPT_TTL_SECONDS // 3600} hours.")
    return 0


def receipt_state(skill: str, token: str) -> str:
    f = receipt_dir() / f"{skill}.json"
    if not f.is_file():
        return "NOT ACKED"
    try:
        data = json.loads(f.read_text(encoding="utf-8"))
    except ValueError:
        return "NOT ACKED"
    if data.get("token") != token:
        return "STALE (the skill changed)"
    if time.time() - float(data.get("ts", 0)) > RECEIPT_TTL_SECONDS:
        return "EXPIRED"
    return "OK"


def cmd_gate(
    repo: Path,
    skills_dir: Path,
    skill: str,
    sets: dict[str, str],
    run_all: bool,
    dry_run: bool,
    only: str | None = None,
) -> int:
    try:
        spec = load_spec(skills_dir, skill)
    except SpecError as exc:
        print(f"STOP: {exc}")
        return 2
    token = spec_token(repo, spec)
    state = receipt_state(skill, token)
    if state != "OK" and not dry_run:
        print(f"STOP: receipt is {state}. You skipped the start step.")
        print(f"Run: python3 {GUARD_REL} start {skill}   then   python3 {GUARD_REL} ack {skill} <token>")
        return 2

    selected = spec["gates"]
    if only:
        selected = [g for g in selected if g["name"] == only]
        if not selected:
            names = [g["name"] for g in spec["gates"]]
            print(f"STOP: unknown gate '{only}' for {skill}. Valid gates: {names}")
            return 2

    plan = []
    missing_all: set[str] = set()
    for gt in selected:
        if gt.get("slow") and not run_all and not only and not dry_run:
            plan.append((gt, [], []))
            continue
        argv, missing = render_cmd(gt["cmd"], sets)
        missing_all.update(missing)
        plan.append((gt, argv, missing))
    if missing_all and not dry_run:
        need = "".join(f" --set {m}=VALUE" for m in sorted(missing_all))
        print(f"STOP: missing values {sorted(missing_all)}. Run again with:{need}")
        return 2

    failed: list[tuple[str, str]] = []
    skipped_slow: list[str] = []
    ran = 0
    for gt, argv, _ in plan:
        name = gt["name"]
        if gt.get("slow") and not run_all and not only:
            skipped_slow.append(name)
            print(f"[SKIP] {name} (slow gate; add --all before you claim done)")
            continue
        if dry_run:
            print(f"[DRY ] {name}: {' '.join(shlex.quote(a) for a in argv)}")
            continue
        t0 = time.time()
        try:
            res = subprocess.run(
                argv, cwd=repo, capture_output=True, text=True, timeout=int(gt.get("timeout", 900))
            )
            rc, out = res.returncode, (res.stdout or "") + (res.stderr or "")
        except subprocess.TimeoutExpired:
            rc, out = 124, "timeout"
        except FileNotFoundError as exc:
            rc, out = 127, str(exc)
        ran += 1
        dt = time.time() - t0
        if rc == 0:
            print(f"[PASS] {name} ({dt:.1f}s)")
        else:
            print(f"[FAIL] {name} (exit {rc}, {dt:.1f}s)")
            for line in out.strip().splitlines()[-15:]:
                print(f"       {line}")
            print(f"       FIX: {gt['fix']}")
            failed.append((name, gt["fix"]))

    if dry_run:
        print("DRY RUN: nothing ran. This is NOT a pass.")
        return 0
    if failed:
        print(f"RESULT: FAIL ({len(failed)} of {ran} gates failed). Fix them and run the gate again.")
        return 1
    note = f" Slow gates skipped: {', '.join(skipped_slow)}. Run with --all before you say done." if skipped_slow else ""
    _mark_pass(skill, token, bool(run_all))
    print(f"RESULT: PASS ({ran} of {ran} gates ran).{note}")
    return 0


def _mark_pass(skill: str, token: str, full: bool) -> None:
    f = receipt_dir() / f"{skill}.json"
    try:
        data = json.loads(f.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return
    data["last_pass"] = time.time()
    data["last_pass_full"] = full
    f.write_text(json.dumps(data), encoding="utf-8")


def cmd_status(repo: Path, skills_dir: Path) -> int:
    print("SKILL | ACK | LAST GATE")
    for d in skill_dirs(skills_dir):
        try:
            spec = load_spec(skills_dir, d.name)
        except SpecError:
            print(f"{d.name} | NO steps.json | -")
            continue
        token = spec_token(repo, spec)
        state = receipt_state(d.name, token)
        last = "never"
        f = receipt_dir() / f"{d.name}.json"
        if f.is_file():
            try:
                data = json.loads(f.read_text(encoding="utf-8"))
                if data.get("last_pass"):
                    kind = "full" if data.get("last_pass_full") else "fast"
                    last = f"{kind} pass {int((time.time() - data['last_pass']) / 60)} min ago"
            except ValueError:
                pass
        print(f"{d.name} | {state} | {last}")
    return 0


def cmd_validate(repo: Path, skills_dir: Path, only: str | None) -> int:
    count, errs = validate_all(repo, skills_dir, only)
    print(f"skill_guard validate: {count} skills checked, {len(errs)} errors")
    for e in errs:
        print(f"  ERROR: {e}")
    return 1 if errs else 0


def cmd_selfcheck(repo: Path, skills_dir: Path) -> int:
    """Validate every steps.json, then run the unit tests of every skill not covered elsewhere."""
    rc = cmd_validate(repo, skills_dir, None)
    failed = []
    for d in skill_dirs(skills_dir):
        tdir = d / "tests"
        if d.name in SELFCHECK_SKIP or not tdir.is_dir() or not list(tdir.glob("test_*.py")):
            continue
        res = subprocess.run(
            [sys.executable, "-W", "ignore::ResourceWarning", "-m", "unittest", "discover", "-s", str(tdir)],
            cwd=repo, capture_output=True, text=True,
        )
        tail = (res.stderr or res.stdout).strip().splitlines()[-1:] or [""]
        print(f"[{'PASS' if res.returncode == 0 else 'FAIL'}] tests {d.name}: {tail[0]}")
        if res.returncode != 0:
            failed.append(d.name)
            print((res.stdout + res.stderr).strip()[-1500:])
    return 1 if rc or failed else 0


SELFCHECK_SKIP = SELFCHECK_SKIP_DIRS


def skills_for_paths(paths: list[str]) -> list[str]:
    """Map repo-relative file paths to the governing canonical skill names."""
    needed: set[str] = set()
    for raw in paths:
        p = raw.strip().lstrip("./")
        if not p:
            continue
        if p.startswith("tutorials/") or p.startswith("podcasts/") or p in (
            "tutorial-nav.js",
            "walkthrough-player.js",
            "podcast-player.js",
            "site.css",
            "site-math.js",
            "wt-sw.js",
        ):
            needed.add("tutorial-studio")
        elif p == "cv.html":
            needed.add("interactive-resume")
        elif p in ("tutorial.html", "tutorials.json"):
            needed.add("catalog-motion-design")
        elif p.startswith("skills/"):
            parts = p.split("/")
            if len(parts) >= 2 and parts[1] not in ("README.md", "archive"):
                needed.add("skill-authoring-and-testing")
    return sorted(needed)


def cmd_check_receipt(repo: Path, skills_dir: Path, skill: str, quiet: bool = False) -> int:
    try:
        spec = load_spec(skills_dir, skill)
    except SpecError as exc:
        print(f"STOP: {exc}")
        return 2
    token = spec_token(repo, spec)
    state = receipt_state(skill, token)
    if state == "OK":
        if not quiet:
            print(f"RECEIPT OK: {skill}")
        return 0
    print(f"STOP [SKILL-GUARD-1]: '{skill}' receipt is {state}. You skipped reading the skill.")
    print(f"  1. python3 {GUARD_REL} start {skill}")
    print(f"  2. python3 {GUARD_REL} ack {skill} <token>")
    return 2


def cmd_for_files(repo: Path, skills_dir: Path, paths: list[str], enforce: bool) -> int:
    needed = skills_for_paths(paths)
    if not enforce:
        for sk in needed:
            print(sk)
        return 0
    bad = 0
    for sk in needed:
        if cmd_check_receipt(repo, skills_dir, sk, quiet=True) != 0:
            bad += 1
    return 2 if bad else 0


def build_parser() -> argparse.ArgumentParser:
    ap = argparse.ArgumentParser(description="Make an agent follow a skill: start, ack, gate.")
    ap.add_argument("--repo", default=str(default_repo()), help="Repository root")
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("list")
    sub.add_parser("status")
    sub.add_parser("selfcheck")
    p = sub.add_parser("start")
    p.add_argument("skill")
    p = sub.add_parser("ack")
    p.add_argument("skill")
    p.add_argument("token")
    p = sub.add_parser("check-receipt")
    p.add_argument("skill")
    p.add_argument("--quiet", action="store_true")
    p = sub.add_parser("for-files")
    p.add_argument("paths", nargs="*")
    p.add_argument("--enforce", action="store_true")
    p = sub.add_parser("gate")
    p.add_argument("skill")
    p.add_argument("--set", action="append", default=[], metavar="name=value")
    p.add_argument("--only", default=None, help="Run only one named gate")
    p.add_argument("--all", action="store_true", help="Also run slow gates")
    p.add_argument("--dry-run", action="store_true")
    p = sub.add_parser("validate")
    p.add_argument("skill", nargs="?")
    return ap


def main(argv: list[str] | None = None) -> int:
    args = build_parser().parse_args(argv)
    repo = Path(args.repo).resolve()
    skills_dir = repo / "skills"
    if args.cmd == "list":
        return cmd_list(repo, skills_dir)
    if args.cmd == "start":
        return cmd_start(repo, skills_dir, args.skill)
    if args.cmd == "ack":
        return cmd_ack(repo, skills_dir, args.skill, args.token)
    if args.cmd == "status":
        return cmd_status(repo, skills_dir)
    if args.cmd == "validate":
        return cmd_validate(repo, skills_dir, args.skill)
    if args.cmd == "selfcheck":
        return cmd_selfcheck(repo, skills_dir)
    if args.cmd == "check-receipt":
        return cmd_check_receipt(repo, skills_dir, args.skill, args.quiet)
    if args.cmd == "for-files":
        return cmd_for_files(repo, skills_dir, args.paths, args.enforce)
    if args.cmd == "gate":
        sets: dict[str, str] = {}
        for item in args.set:
            if "=" not in item:
                print(f"STOP: --set needs name=value, got '{item}'")
                return 2
            k, v = item.split("=", 1)
            sets[k.strip()] = v
        return cmd_gate(repo, skills_dir, args.skill, sets, args.all, args.dry_run, args.only)
    return 2


if __name__ == "__main__":
    raise SystemExit(main())
