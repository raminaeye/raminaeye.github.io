#!/usr/bin/env python3
"""Generic real-planning validator (blocks shallow "here's the plan" summaries).

Enforces that before generating or editing, an agent has actually read sources
first-hand, mapped 100% of user instructions & explicit rejects, identified
concrete failure risks, defined measurable audit checks, and critically revised
the plan.

Checks:
  PLAN-1: sources_read is non-empty (exact files/references read first-hand).
  PLAN-2: Every user_requirement and explicit_reject maps to >= 1 valid step ID
          (0 unmapped instructions).
  PLAN-3: Concrete atomic steps with id, action, expected_output, and measurable
          audit_check (rejects vague filler like "looks good" / "fix it").
  PLAN-4: >= 3 concrete risks_and_mitigations named BEFORE building.
  PLAN-5: >= 1 adversarial_review round with a real flaw_found + plan_change_made
          (or explicit verified 0-defect pass after >= 1 prior revision).
  PLAN-6: post_build_audit lists concrete verification checks/commands.

Usage:
  python3 skills/feedback-and-governance/tools/audit_plan.py plan.json
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

VAGUE_AUDIT_PHRASES = {
    "", "ok", "okay", "good", "looks good", "check", "check it", "verify",
    "verify it", "test", "test it", "review", "review it", "done", "pass", "fix it",
}


def validate_plan(plan: dict, min_risks: int = 3, min_review_rounds: int = 1) -> list[str]:
    errors: list[str] = []
    if not isinstance(plan, dict):
        return ["PLAN-0 plan JSON must be an object"]

    # PLAN-1: First-hand reading proof
    sources = plan.get("sources_read") or []
    valid_sources = [str(s).strip() for s in sources if isinstance(s, str) and str(s).strip()] if isinstance(sources, list) else []
    if not valid_sources:
        errors.append("PLAN-1 sources_read is empty: read all relevant files/skills/feedback first-hand and list non-empty paths")

    # PLAN-3: Concrete atomic steps with measurable audit_check
    steps = plan.get("steps") or []
    step_ids: set[str] = set()
    if not isinstance(steps, list) or len(steps) == 0:
        errors.append("PLAN-3 steps is empty: break work into concrete item-by-item steps")
    else:
        for idx, st in enumerate(steps, start=1):
            if not isinstance(st, dict):
                errors.append(f"PLAN-3 step #{idx} must be an object")
                continue
            sid = str(st.get("id", "")).strip()
            if not sid:
                errors.append(f"PLAN-3 step #{idx} missing id")
            elif sid in step_ids:
                errors.append(f"PLAN-3 duplicate step id '{sid}'")
            else:
                step_ids.add(sid)
            action = str(st.get("action", "")).strip()
            if len(action) < 12 or action.lower() in VAGUE_AUDIT_PHRASES:
                errors.append(f"PLAN-3 step '{sid or idx}' action is too vague ('{action}')")
            if not str(st.get("expected_output", "")).strip():
                errors.append(f"PLAN-3 step '{sid or idx}' missing expected_output")
            audit_chk = str(st.get("audit_check", "")).strip()
            if len(audit_chk) < 10 or audit_chk.lower() in VAGUE_AUDIT_PHRASES:
                errors.append(
                    f"PLAN-3 step '{sid or idx}' audit_check is missing or too vague ('{audit_chk}'); "
                    f"state an exact measurable command, frame timestamp, or visual/DOM criterion"
                )

    # PLAN-2: 100% coverage of user_requirements and explicit_rejects
    reqs = plan.get("user_requirements") or []
    if not isinstance(reqs, list) or len(reqs) == 0:
        errors.append("PLAN-2 user_requirements is empty: quote every user instruction verbatim and map to step IDs")
    else:
        for idx, rq in enumerate(reqs, start=1):
            if not isinstance(rq, dict):
                errors.append(f"PLAN-2 user_requirement #{idx} must be an object")
                continue
            if not str(rq.get("requirement", "")).strip():
                errors.append(f"PLAN-2 user_requirement #{idx} missing requirement text")
            mapped = rq.get("mapped_step_ids")
            if not isinstance(mapped, list) or not mapped or not all(str(m) in step_ids for m in mapped):
                errors.append(
                    f"PLAN-2 unmapped or dangling user_requirement #{idx} ('{str(rq.get('requirement', ''))[:60]}'): "
                    f"mapped_step_ids must be a non-empty list of valid step ids"
                )

    raw_rejects = plan.get("explicit_rejects")
    if raw_rejects is not None and not isinstance(raw_rejects, list):
        errors.append("PLAN-2 explicit_rejects must be a list of objects")
    else:
        for idx, rj in enumerate(raw_rejects or [], start=1):
            if not isinstance(rj, dict):
                errors.append(f"PLAN-2 explicit_reject #{idx} must be an object")
                continue
            if not str(rj.get("do_not_do", "")).strip():
                errors.append(f"PLAN-2 explicit_reject #{idx} missing do_not_do text")
            if not str(rj.get("enforced_by", "")).strip():
                errors.append(f"PLAN-2 explicit_reject #{idx} missing enforced_by check or step")

    # PLAN-4: Concrete pre-build failure-mode analysis
    risks = plan.get("risks_and_mitigations") or []
    if not isinstance(risks, list) or len(risks) < min_risks:
        errors.append(
            f"PLAN-4 risks_and_mitigations has {len(risks) if isinstance(risks, list) else 0} item(s) "
            f"(need >= {min_risks} concrete failure modes and mitigations BEFORE building)"
        )
    else:
        for idx, rk in enumerate(risks, start=1):
            if not isinstance(rk, dict) or not str(rk.get("risk", "")).strip() or not str(rk.get("mitigation", "")).strip():
                errors.append(f"PLAN-4 risk #{idx} must specify both non-empty 'risk' and 'mitigation'")

    # PLAN-5: Adversarial self-critique (proves real thinking, not rubber-stamping)
    reviews = plan.get("adversarial_reviews") or []
    if not isinstance(reviews, list) or len(reviews) < min_review_rounds:
        errors.append(
            f"PLAN-5 adversarial_reviews has {len(reviews) if isinstance(reviews, list) else 0} round(s) "
            f"(need >= {min_review_rounds} critique round before building)"
        )
    else:
        real_changes = 0
        for idx, rv in enumerate(reviews, start=1):
            if not isinstance(rv, dict):
                errors.append(f"PLAN-5 adversarial_review #{idx} must be an object")
                continue
            flaw = str(rv.get("flaw_found", "")).strip()
            change = str(rv.get("plan_change_made", "")).strip()
            filler = ("none", "n/a", "looks good", "no issues", "no changes", "nothing")
            if flaw and flaw.lower() not in filler and change and change.lower() not in filler:
                real_changes += 1
        if real_changes == 0:
            errors.append(
                "PLAN-5 adversarial_reviews caught 0 real flaws across all rounds (rubber-stamp review rejected): "
                "critically attack the draft plan and log at least 1 concrete flaw_found + plan_change_made"
            )

    # PLAN-6: Post-build audit checks
    audits = plan.get("post_build_audit") or []
    if not isinstance(audits, list) or len(audits) == 0:
        errors.append("PLAN-6 post_build_audit is empty: list exact post-build scripts, frame checks, or browser proofs")
    else:
        for idx, au in enumerate(audits, start=1):
            s = str(au).strip()
            if len(s) < 10 or s.lower() in VAGUE_AUDIT_PHRASES:
                errors.append(f"PLAN-6 post_build_audit #{idx} is too vague ('{s}')")

    return errors


PLAN_TEMPLATE = {
    "sources_read": ["skills/README.md"],
    "steps": [
        {
            "id": "S1",
            "action": "Inspect target files and list exact defects to fix",
            "expected_output": "List of verified target files and line numbers",
            "audit_check": "Confirm each target file exists and reproduces the defect",
        }
    ],
    "user_requirements": [
        {"requirement": "Quote the exact user requirement here", "mapped_step_ids": ["S1"]}
    ],
    "explicit_rejects": [
        {"do_not_do": "Never skip post-build verification", "enforced_by": "S1"}
    ],
    "risks_and_mitigations": [
        {"risk": "Missing an edge case in target files", "mitigation": "Run automated gate across all targets"},
        {"risk": "Breaking dark or light mode contrast", "mitigation": "Verify rendered 390px dark and light views"},
        {"risk": "Regressing an existing unit test", "mitigation": "Run verify_site_all.py to exit 0"},
    ],
    "adversarial_reviews": [
        {
            "round": 1,
            "flaw_found": "Draft plan lacked a rendered visual check on edited figures",
            "plan_change_made": "Added 390px dark and light screenshot review before commit",
        }
    ],
    "post_build_audit": [
        "python3 skills/tutorial-studio/tools/verify_site_all.py"
    ],
}


def main() -> int:
    ap = argparse.ArgumentParser(description="Validate a structured task plan JSON before execution.")
    ap.add_argument("plan", nargs="?", help="Path to plan JSON file")
    ap.add_argument("--template", action="store_true", help="Print a ready-to-fill valid plan.json template")
    ap.add_argument("--min-risks", type=int, default=3, help="Minimum failure risks to identify (default 3)")
    ap.add_argument("--min-reviews", type=int, default=1, help="Minimum adversarial review rounds (default 1)")
    args = ap.parse_args()
    if args.template:
        print(json.dumps(PLAN_TEMPLATE, indent=2))
        return 0
    if not args.plan:
        ap.error("Provide a plan JSON path or pass --template")

    data = json.loads(Path(args.plan).read_text(encoding="utf-8"))
    errors = validate_plan(data, min_risks=args.min_risks, min_review_rounds=args.min_reviews)
    if errors:
        print(f"audit_plan ({args.plan}): {len(errors)} error(s)")
        for e in errors:
            print(f"  ERROR: {e}")
        return 1
    print(f"audit_plan ({args.plan}): 0 errors")
    return 0


if __name__ == "__main__":
    sys.exit(main())
