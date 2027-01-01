#!/usr/bin/env python3
"""Unit tests for skill_guard.py (start, ack, gate, status, validate, selfcheck)."""
from __future__ import annotations

import json
import os
import re
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[3]
GUARD = REPO_ROOT / "skills" / "skill-authoring-and-testing" / "tools" / "skill_guard.py"


def run_guard(args: list[str], env: dict[str, str] | None = None, repo: Path | None = None) -> subprocess.CompletedProcess:
    cmd = [sys.executable, str(GUARD)]
    if repo is not None:
        cmd.extend(["--repo", str(repo)])
    cmd.extend(args)
    run_env = os.environ.copy()
    if env:
        run_env.update(env)
    return subprocess.run(cmd, cwd=REPO_ROOT, capture_output=True, text=True, env=run_env)


def make_toy_repo(root: Path, gate_cmd: str = "python3 -c \"print('ok')\"") -> Path:
    sdir = root / "skills" / "toy-skill"
    sdir.mkdir(parents=True)
    (sdir / "SKILL.md").write_text(
        "---\nname: toy-skill\ndescription: Short toy skill for unit tests.\n---\n\n"
        "# Toy Skill\n\nRun: `python3 skills/skill-authoring-and-testing/tools/skill_guard.py start toy-skill`\n",
        encoding="utf-8",
    )
    spec = {
        "skill": "toy-skill",
        "use_when": "Run a toy task in tests.",
        "read": ["skills/toy-skill/SKILL.md"],
        "rules": [
            "Read SKILL.md first.",
            "Keep changes small and focused.",
            "Run the toy gate before claiming done.",
        ],
        "never": ["Never skip the gate."],
        "steps": [
            {"do": "Open SKILL.md first."},
            {"do": "Edit the toy target file."},
            {"do": "Run the toy gate command.", "cmd": gate_cmd},
        ],
        "gates": [
            {"name": "toy-gate", "cmd": gate_cmd, "fix": "Fix the toy error and re-run."}
        ],
        "done_when": "The toy gate exits 0.",
    }
    (sdir / "steps.json").write_text(json.dumps(spec, indent=2), encoding="utf-8")
    return sdir


class TestSkillGuard(unittest.TestCase):
    def test_real_repo_validate_and_list(self):
        res = run_guard(["validate"])
        self.assertEqual(res.returncode, 0, res.stdout + res.stderr)
        self.assertRegex(res.stdout, r"\d+ skills checked, 0 errors")

        lst = run_guard(["list"])
        self.assertEqual(lst.returncode, 0, lst.stdout + lst.stderr)
        for name in (
            "tutorial-studio",
            "interactive-resume",
            "catalog-motion-design",
            "making-videos-that-hold-together",
            "manga-animate",
            "github-hygiene",
            "daily-wrap-and-limits",
            "feedback-and-governance",
            "skill-authoring-and-testing",
            "paper-deep-dive",
            "dashboard-build-test",
            "keepa-price-verification",
        ):
            self.assertIn(name, lst.stdout)

    def test_start_ack_gate_and_stale_receipt(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp) / "repo"
            rdir = Path(tmp) / "receipts"
            sdir = make_toy_repo(root)
            env = {"SKILL_GUARD_DIR": str(rdir)}

            # Gate before ack must stop with exit 2
            blocked = run_guard(["gate", "toy-skill"], env=env, repo=root)
            self.assertEqual(blocked.returncode, 2, blocked.stdout)
            self.assertIn("NOT ACKED", blocked.stdout)

            # Dry run works before ack and prints DRY RUN
            dry = run_guard(["gate", "toy-skill", "--dry-run"], env=env, repo=root)
            self.assertEqual(dry.returncode, 0, dry.stdout)
            self.assertIn("DRY RUN", dry.stdout)

            # Start prints rules and ACK TOKEN
            st = run_guard(["start", "toy-skill"], env=env, repo=root)
            self.assertEqual(st.returncode, 0, st.stdout)
            m = re.search(r"ACK TOKEN:\s*([0-9a-f]{8})", st.stdout)
            self.assertIsNotNone(m, st.stdout)
            token = m.group(1)

            # Wrong token exits 2
            bad_ack = run_guard(["ack", "toy-skill", "00000000"], env=env, repo=root)
            self.assertEqual(bad_ack.returncode, 2, bad_ack.stdout)
            self.assertIn("WRONG TOKEN", bad_ack.stdout)

            # Right token exits 0
            ok_ack = run_guard(["ack", "toy-skill", token], env=env, repo=root)
            self.assertEqual(ok_ack.returncode, 0, ok_ack.stdout)

            # Gate now passes and records pass in status
            passed = run_guard(["gate", "toy-skill"], env=env, repo=root)
            self.assertEqual(passed.returncode, 0, passed.stdout)
            self.assertIn("RESULT: PASS", passed.stdout)

            status = run_guard(["status"], env=env, repo=root)
            self.assertIn("toy-skill | OK | fast pass", status.stdout)

            # Editing steps.json invalidates receipt (STALE)
            spec_p = sdir / "steps.json"
            spec = json.loads(spec_p.read_text(encoding="utf-8"))
            spec["done_when"] = "Updated done condition."
            spec_p.write_text(json.dumps(spec), encoding="utf-8")
            stale = run_guard(["gate", "toy-skill"], env=env, repo=root)
            self.assertEqual(stale.returncode, 2, stale.stdout)
            self.assertIn("STALE", stale.stdout)

    def test_gate_missing_placeholder_and_failing_gate_prints_fix(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp) / "repo"
            rdir = Path(tmp) / "receipts"
            make_toy_repo(root, gate_cmd="python3 -c \"import sys; sys.exit(int('<rc>'))\"")
            env = {"SKILL_GUARD_DIR": str(rdir)}

            st = run_guard(["start", "toy-skill"], env=env, repo=root)
            token = re.search(r"ACK TOKEN:\s*([0-9a-f]{8})", st.stdout).group(1)
            self.assertEqual(run_guard(["ack", "toy-skill", token], env=env, repo=root).returncode, 0)

            missing = run_guard(["gate", "toy-skill"], env=env, repo=root)
            self.assertEqual(missing.returncode, 2, missing.stdout)
            self.assertIn("missing values ['rc']", missing.stdout)

            fail = run_guard(["gate", "toy-skill", "--set", "rc=1"], env=env, repo=root)
            self.assertEqual(fail.returncode, 1, fail.stdout)
            self.assertIn("[FAIL] toy-gate", fail.stdout)
            self.assertIn("FIX: Fix the toy error and re-run.", fail.stdout)

            ok = run_guard(["gate", "toy-skill", "--set", "rc=0"], env=env, repo=root)
            self.assertEqual(ok.returncode, 0, ok.stdout)

            # --dry-run must work without --set placeholders
            dry_ph = run_guard(["gate", "toy-skill", "--dry-run"], env=env, repo=root)
            self.assertEqual(dry_ph.returncode, 0, dry_ph.stdout)
            self.assertIn("[DRY ] toy-gate", dry_ph.stdout)

            # --only selects a single gate and rejects unknown gate names
            only_ok = run_guard(["gate", "toy-skill", "--only", "toy-gate", "--set", "rc=0"], env=env, repo=root)
            self.assertEqual(only_ok.returncode, 0, only_ok.stdout)
            only_bad = run_guard(["gate", "toy-skill", "--only", "no-such-gate"], env=env, repo=root)
            self.assertEqual(only_bad.returncode, 2, only_bad.stdout)

    def test_template_flags_produce_passing_json(self):
        with tempfile.TemporaryDirectory() as tmp:
            t = Path(tmp)
            cases = [
                (REPO_ROOT / "skills/feedback-and-governance/tools/audit_plan.py", []),
                (REPO_ROOT / "skills/daily-wrap-and-limits/tools/check_wrap_and_load.py", ["--wrap-record"]),
                (REPO_ROOT / "skills/dashboard-build-test/tools/audit_dashboard_report.py", []),
                (REPO_ROOT / "skills/paper-deep-dive/tools/audit_paper_edition.py", []),
            ]
            for idx, (tool, flag) in enumerate(cases):
                gen = subprocess.run([sys.executable, str(tool), "--template"], capture_output=True, text=True)
                self.assertEqual(gen.returncode, 0, gen.stdout + gen.stderr)
                p = t / f"tpl_{idx}.json"
                p.write_text(gen.stdout, encoding="utf-8")
                chk = subprocess.run([sys.executable, str(tool)] + flag + [str(p)], capture_output=True, text=True)
                self.assertEqual(chk.returncode, 0, f"{tool.name} template failed validation:\n{chk.stdout}\n{chk.stderr}")

    def test_check_receipt_for_files_and_sync_local_skills(self):
        sync_tool = REPO_ROOT / "skills/skill-authoring-and-testing/tools/sync_local_skills.py"
        with tempfile.TemporaryDirectory() as tmp:
            t = Path(tmp)
            env = {"SKILL_GUARD_DIR": str(t / "receipts")}

            # Before ack, for-files --enforce blocks tutorial edits with exit 2
            res_block = run_guard(["for-files", "--enforce", "tutorials/rl/ddpg/page.css"], env=env)
            self.assertEqual(res_block.returncode, 2, res_block.stdout)
            self.assertIn("SKILL-GUARD-1", res_block.stdout)

            # Start prints MUST FOLLOW cheatsheet; ack unlocks check-receipt and for-files
            st = run_guard(["start", "tutorial-studio"], env=env)
            self.assertIn("MUST FOLLOW (KEY RULES):", st.stdout)
            tok = re.search(r"ACK TOKEN:\s*([0-9a-f]{8})", st.stdout).group(1)
            self.assertEqual(run_guard(["ack", "tutorial-studio", tok], env=env).returncode, 0)
            self.assertEqual(run_guard(["check-receipt", "tutorial-studio"], env=env).returncode, 0)
            self.assertEqual(run_guard(["for-files", "--enforce", "tutorials/rl/ddpg/page.css"], env=env).returncode, 0)

            # sync_local_skills detects missing/differing files, backs up, and syncs 1:1
            src = t / "canonical_skills"
            dst = t / "local_skills"
            bak = t / "backups"
            (src / "s1").mkdir(parents=True)
            (dst / "s1").mkdir(parents=True)
            (src / "s1" / "SKILL.md").write_text("canonical v2\n", encoding="utf-8")
            (src / "s1" / "steps.json").write_text("{}\n", encoding="utf-8")
            (dst / "s1" / "SKILL.md").write_text("stale local v1\n", encoding="utf-8")

            chk1 = subprocess.run(
                [sys.executable, str(sync_tool), "--src", str(src), "--dest", str(dst), "--check"],
                capture_output=True, text=True,
            )
            self.assertEqual(chk1.returncode, 1, chk1.stdout)
            self.assertIn('"differing": 1', chk1.stdout)
            self.assertIn('"missing": 1', chk1.stdout)

            app = subprocess.run(
                [sys.executable, str(sync_tool), "--src", str(src), "--dest", str(dst), "--apply", "--backup-dir", str(bak)],
                capture_output=True, text=True,
            )
            self.assertEqual(app.returncode, 0, app.stdout + app.stderr)
            self.assertTrue(any(bak.rglob("SKILL.md")))
            self.assertEqual((dst / "s1" / "SKILL.md").read_text(encoding="utf-8"), "canonical v2\n")
            self.assertTrue((dst / "s1" / "steps.json").is_file())

            # Extra local file: honest warning (never claims 100%) and --prune-extra backs up & removes it
            extra = dst / "s1" / "stale-extra.md"
            extra.write_text("stale local extra\n", encoding="utf-8")
            chk_ex = subprocess.run(
                [sys.executable, str(sync_tool), "--src", str(src), "--dest", str(dst), "--check"],
                capture_output=True, text=True,
            )
            self.assertEqual(chk_ex.returncode, 0, chk_ex.stdout)
            self.assertNotIn("100%", chk_ex.stdout)
            self.assertIn("extra local-only file", chk_ex.stdout)

            pruned = subprocess.run(
                [sys.executable, str(sync_tool), "--src", str(src), "--dest", str(dst), "--apply", "--prune-extra", "--backup-dir", str(bak)],
                capture_output=True, text=True,
            )
            self.assertEqual(pruned.returncode, 0, pruned.stdout + pruned.stderr)
            self.assertFalse(extra.exists())
            self.assertIn("100%", pruned.stdout)

            # Secret pattern in dest blocks even on --check
            (dst / "s1" / "leak.txt").write_text("token=ghp_" + ("a" * 24) + "\n", encoding="utf-8")
            chk_sec = subprocess.run(
                [sys.executable, str(sync_tool), "--src", str(src), "--dest", str(dst), "--check"],
                capture_output=True, text=True,
            )
            self.assertEqual(chk_sec.returncode, 1, chk_sec.stdout)
            self.assertIn("secret pattern found", chk_sec.stdout)

    def test_validate_catches_bad_spec_rules(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp) / "repo"
            sdir = make_toy_repo(root)
            bad_spec = {
                "skill": "toy-skill",
                "use_when": "Run a bad spec \u2014 with an em dash.",
                "rules": ["Rule 1.", "Rule 2.", "Rule 3."],
                "never": ["Never skip."],
                "steps": [
                    {"do": " ".join(["word"] * 25)},
                    {"do": "Run chained command.", "cmd": "echo a && echo b"},
                    {"do": "Call missing tool.", "cmd": "python3 skills/toy-skill/tools/missing.py"},
                ],
                "gates": [
                    {"name": "g1", "cmd": "python3 skills/toy-skill/tools/missing.py", "fix": "Fix it."}
                ],
                "done_when": "Done.",
            }
            (sdir / "steps.json").write_text(json.dumps(bad_spec), encoding="utf-8")
            (sdir / "SKILL.md").write_text("# No quick start\n", encoding="utf-8")

            res = run_guard(["validate"], repo=root)
            self.assertEqual(res.returncode, 1, res.stdout)
            self.assertIn("max 20", res.stdout)
            self.assertIn("remove '&&'", res.stdout)
            self.assertIn("path does not exist", res.stdout)
            self.assertIn("remove em dashes", res.stdout)
            self.assertIn("SKILL.md must contain", res.stdout)


if __name__ == "__main__":
    unittest.main()
