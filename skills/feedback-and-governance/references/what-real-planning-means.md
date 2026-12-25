# What Real Planning Means (No Fake Summary Plans)

## Why Shallow Plans Fail

A weak or rushed agent hears "make a plan" and immediately writes 4–6 generic bullets:
> **BAD (Fake Plan — BANNED):**
> 1. Read the requirements.
> 2. Generate scenes and audio.
> 3. Stitch the video together.
> 4. Check that everything looks good.

That is **not a plan** — it is a restatement of the prompt with zero thinking, zero reading, zero risk anticipation, and zero audit criteria. Every recurring failure (duplicate characters, staring at the camera, mid-clip identity drift, noisy SFX, deadpan faces, skipped user constraints, un-audited deliverables) starts with a fake plan.

## What Real Planning Requires (6 Mandatory Parts)

Before writing code, generating images/video, or editing files, build a structured plan and validate it with:

```bash
python3 skills/feedback-and-governance/tools/audit_plan.py plan.json
```

| Part | What You Must Actually Do | What Fails `audit_plan.py` |
|---|---|---|
| **1. First-hand reading (`sources_read`)** | Read every relevant file, skill, reference, and prior user rejection in full. List exact file paths read. | Guessing from memory or summaries (`PLAN-1`). |
| **2. 100% instruction & reject mapping (`user_requirements`, `explicit_rejects`)** | Quote every single user requirement and every explicit "do NOT do" rule verbatim, and map each one to concrete step IDs. | Leaving even one user constraint or reject unmapped (`PLAN-2`). |
| **3. Concrete item-by-item steps (`steps`)** | Break work into atomic items (scene-by-scene, file-by-file, or check-by-check), each with `id`, `action`, `expected_output`, and an exact measurable `audit_check`. | Vague bullets like `"fix it"`, `"generate clips"`, or `"looks good"` (`PLAN-3`). |
| **4. Pre-build failure analysis (`risks_and_mitigations`)** | Think ahead! Name **`>= 3` specific failure modes** likely for this task (e.g., character duplication, camera-facing mugging, mid-clip identity swap, noisy SFX, deadpan faces, CSS dark-mode bleed) and how the plan prevents each one. | Zero or generic risks (`PLAN-4`). |
| **5. Real adversarial critique (`adversarial_reviews`)** | Attack your own draft plan (or run a cold subagent review) to find concrete flaws, gaps, or contradictions, and log at least 1 real `flaw_found` + `plan_change_made` before starting. | Rubber-stamping `"looks good / 0 issues"` on round 1 (`PLAN-5`). |
| **6. Concrete post-build audit (`post_build_audit`)** | Name the exact scripts, frame timestamps (`2s / 5s / 8s`), audio listen checks, or browser viewports (`1280px` & `390px`) that must pass before delivery. | Skipping audit or claiming "verified" without running checks (`PLAN-6`). |

## Planning Checklist Before You Touch Any Output

1. Did I read every referenced file and user message **carefully**, not skim?
2. Is **every** user instruction and **every** "don't do X" rule explicitly mapped to a step and an audit check?
3. Did I actively ask **"what will go wrong or look like nonsense here?"** and design concrete guardrails before generating?
4. Does `audit_plan.py` exit `0`? If not, keep thinking and revising the plan — **do not start building**.
