---
name: feedback-and-governance
description: Govern the two-agent feedback loop, work versus collect-only routing, first-hand reading, single-owner skill edits synced to GitHub, verified session transfers, multi-agent adversarial review rounds, and the 4-step irreversible action guard.
---

# Feedback Loop, Skill Governance, Review Process, and Safety Guard

## Quick Start (Run First)

```bash
python3 skills/skill-authoring-and-testing/tools/skill_guard.py start feedback-and-governance
python3 skills/skill-authoring-and-testing/tools/skill_guard.py ack feedback-and-governance <token>
python3 skills/skill-authoring-and-testing/tools/skill_guard.py gate feedback-and-governance --set plan_json=<plan.json>
```

Close the daily loop between the Content & Audio agent, the Skills & Tooling agent, the coordinator (`main`), and worker sessions so feedback is structured, read first-hand, planned with multi-agent review, verified rendered, cleared once absorbed, and adopted across every session without losing work or deleting unapproved files.

## Stop Checks

- **Unrouted or contradictory items:** Never assume unrouted feedback is actionable work. Hold unrouted items and contradictions as `collect only` until the user rules.
- **Single skill editor:** Only the Skills & Tooling agent edits files under `skills/`. Worker sessions and the Content & Audio agent never edit skill files.
- **Irreversible action stop:** Pause before any deletion, overwrite, emptying, disk/cache cleanup, or unrecallable publish. Ambiguous `"clean up"`, `"tidy"`, or `"clear"` phrasing never authorizes deletion.

## Routing Table

| Task | Read in full before acting | Done when |
|---|---|---|
| Leave feedback or handoff items for the other agent | `references/feedback-loop.md`, `../github-hygiene/SKILL.md` | Structured per session, `Feedback` separate from `Remaining task list`, verbatim user quotes + timestamps, routed `work` vs `collect only`, bugs framed as whole defect classes |
| Receive, plan, absorb, and track feedback | `references/feedback-loop.md`, `references/default-review-and-safety.md` | Read first-hand in full, item-by-item plan + coverage check + review rounds passed, verified at `1280px` & `390px`, feedback kept open until user confirms on phone |
| Read, edit, sync, or transfer skill updates across sessions | `references/feedback-loop.md`, `../skill-authoring-and-testing/SKILL.md` | Slim index + routed refs read in full; superseded text deleted; secret-scanned & synced to GitHub `main`; 1 transfer packet verified 1-by-1 via routing probe + first render |
| Start first-time work or answer an architecture/correction ask | `references/default-review-and-safety.md`, `../daily-wrap-and-limits/references/vm-parallel-load.md` | `>= 2` search agents on live sources -> plan + adversarial review (`3` rounds for tutorials/audio; up to `10`, cap `15` for first-time architecture plans, `0`-issue early stop) -> implement + `3` cold review rounds |
| Execute any delete, overwrite, cache purge, or cleanup | `references/default-review-and-safety.md` | All 4 steps of Irreversible Destructive-Action Guard completed with explicit user target confirmation and post-action surface readback |

## Always Apply

1. Route every feedback item explicitly as `work` or `collect only`; treat unrouted items and contradictions as `collect only` until the user rules (`references/feedback-loop.md`).
2. Frame every user-flagged bug as the whole defect class (`references/feedback-loop.md`). **Seed recall first:** keep every user screenshot as a labeled seed; any census or gate must recall `100%` of seeds before trusting its count, report per-page tail outliers (never medians alone), and verify on full scrolled screens (`390`, `718`, `820`, dark & light, diffed proof files).
3. Read received feedback and cited skills first-hand in full; keep apply proof, gate proof, and phone confirmation separate. Re-verify target lines and page-level CSS overrides against fresh `origin/main` before applying or rebuilding; never let an old recurring prompt override a newer explicit hold (e.g. audio review gate). Never report preparation or sidecar checks as audio generation, and never treat a text acknowledgement without a saved completion sheet path as completion.
4. **Honest blockers, independent visual proof, user overrides, and demo labeling:** Name route-specific blockers (such as a missing plain `"go ahead"` for cloned-repo execution) and `RENDER_INCOMPLETE` failures plainly rather than faking gate passes; a worker's `"audit passed"` claim is never proof without zoomed/rendered inspection; a later explicit user tap/order supersedes an earlier ignore; always label free demo files as demos when delivered.
5. **Real planning (fake "here's the plan" summaries are banned — `tools/audit_plan.py`):** Read `references/what-real-planning-means.md` and pass `python3 skills/feedback-and-governance/tools/audit_plan.py plan.json` before building: list exact `sources_read` first-hand, map `100%` of `user_requirements` + `explicit_rejects` (`0` unmapped), write atomic steps with measurable `audit_check`, name `>= 3` concrete pre-build failure risks + mitigations, log real adversarial revisions catching `>= 1` flaw (no rubber-stamping), and list exact `post_build_audit` checks.
6. Keep `feedback/FEEDBACK-REPORT.md` open until the user confirms fixes on phone (never clear user-reported items before phone confirmation); record verified status, blockers, and exact `HEAD` honestly in handoffs (`references/feedback-loop.md`).
7. Only the Skills & Tooling agent edits `skills/`, deleting superseded text and syncing one secret-scanned canonical copy to GitHub `main` in the same pass (`references/feedback-loop.md`).
8. Deliver learnings across sessions in one file-backed transfer packet, verified `1`-by-`1` per session with acknowledgement, a routing probe, and first rendered output (`references/feedback-loop.md`).
9. Follow the default review process unless the user overrides: `>= 2` live-source search agents, multi-agent plan + adversarial review (`3` proven reviews for tutorials and audio walkthroughs — stop at `3`, not `10`; up to `10`, cap `15` for first-time architecture plans, early stop on `0`-issue full round), and `3` cold implementation review rounds (`references/default-review-and-safety.md`).
10. Run the 4-step Irreversible Destructive-Action Guard before any deletion, overwrite, or cache/folder cleanup (`references/default-review-and-safety.md`).

## Where Things Live

- Feedback ledger: `feedback/FEEDBACK-REPORT.md` (plus agent handoff notes under `feedback/`).
- Push gates, live byte verification, and branch hygiene: `../github-hygiene/SKILL.md`.
- Skill fleet audit (`SK-1..SK-13`), testing traps, and 7 role cards: `../skill-authoring-and-testing/SKILL.md` and `../tutorial-studio/tools/audit_skills.py`.
- VM load and stagger rules bounding multi-agent rounds: `../daily-wrap-and-limits/references/vm-parallel-load.md`.

## Pointer List

- `references/what-real-planning-means.md` & `tools/audit_plan.py`: Read and run before EVERY non-trivial build/video/edit to distinguish real analytical planning from fake bullet summaries (`PLAN-1..PLAN-6`).
- `references/feedback-loop.md`: Read when leaving feedback, receiving and absorbing feedback, reading or editing skills, syncing skills to GitHub, or proving cross-session adoption.
- `references/default-review-and-safety.md`: Read before starting first-time or design-review work, running multi-agent search/plan/build rounds, or performing any potentially destructive cleanup or overwrite.

## Failure Rules

- If the user ever has to repeat an already-written rule, treat session adoption as failed and re-run the transfer packet and routing probe across every affected session.
- If a deletion or cleanup affects anything outside the explicitly confirmed target list, stop immediately, report the exact scope honestly, and never minimize the loss.
