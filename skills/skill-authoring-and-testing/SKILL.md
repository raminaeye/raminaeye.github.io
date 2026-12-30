---
name: skill-authoring-and-testing
description: Author, split, refactor, and audit slim routed skills in ASD-STE100 English with two-pass no-loss verification, SK-1 to SK-13 fleet gates, three-verdict rendered browser testing traps, and seven copy-pasteable cold-reviewer role cards.
---

# Skill Authoring, No-Loss Refactor, Rendered Testing, and Role Cards

## Quick Start (Run First)

```bash
python3 skills/skill-authoring-and-testing/tools/skill_guard.py start skill-authoring-and-testing
python3 skills/skill-authoring-and-testing/tools/skill_guard.py ack skill-authoring-and-testing <token>
python3 skills/skill-authoring-and-testing/tools/skill_guard.py gate skill-authoring-and-testing
```

Design, refactor, and audit repository skills so cold small-context agents execute rules without guessing, and verify web pages, interactive tools, figures, and deliverables in real browsers with measured proof and independent cold-reviewer personas.

## Stop Checks

- **Mid-flight lock & snapshot gate:** Never refactor a skill while active sessions are reading it, and never start a refactor without two SHA-256-verified snapshots of the original folder in `audit/`.
- **Single-editor rule:** Only the Skills & Tooling agent edits `skills/` (`../feedback-and-governance/SKILL.md`), running `../tutorial-studio/tools/audit_skills.py` to `0` errors before pushing.
- **No false `VERIFIED` claims:** Never mark a check `VERIFIED` from `grep`, CSS source, or unrendered data alone, and never round `UNTESTED` up to a pass.

## Routing Table

| Task | Read in full before acting | Done when |
|---|---|---|
| Create a new skill in ASD-STE100 | `references/ste-and-no-loss-authoring.md` | Sourced inventory + forward/backward coverage diff clean, `SK-1..SK-13` + `audit_skills.py` exit `0`, fresh-agent baseline & trigger tests pass |
| Split or refactor an existing skill with zero loss | `references/ste-and-no-loss-authoring.md` | Checksummed snapshot saved, verbatim staged move + two-pass inventory diff (`SAME` / `APPROVED-DIFF`), numeric/identifier sweeps + route tests pass |
| Audit skills against fleet gates (`SK-1..SK-13`) | `references/ste-and-no-loss-authoring.md` | `audit_skills.py` exits `0`, word/line/bullet/ToC/pointer gates measured mechanically, verdicts reported with zero unapproved edits |
| Verify a rendered web page, figure, audio player, or deliverable | `references/rendered-testing-craft.md` | Real browser check at `1280px` & `390px` after reload, all 7 DOM/SVG/KaTeX/server traps cleared, report splits `VERIFIED` / `FAILED` / `UNTESTED` |
| Run cold multi-persona page or convergence reviews | `references/rendered-testing-craft.md`, `references/reviewer-role-cards.md` | 1 agent per persona with full role card pasted verbatim, direct probes settle disputes, `>= 3` rounds run, post-round persona lessons logged |

## Always Apply

1. Write procedural steps in ASD-STE100 imperative sentences of `<= 20` words (`<= 25` words for descriptions), `1` instruction per bullet, using tables over prose walls and zero vague quantifiers or hedging (`references/ste-and-no-loss-authoring.md`).
2. Keep every `SKILL.md` `<= 110` lines (`< 120` hard ceiling) and `<= 1,000` words, with `1`-level-deep `references/*.md` (`<= 2,200` words, plus `## Contents` in lines `1–25` whenever `> 100` lines) and every bullet/paragraph `<= 100` words (`references/ste-and-no-loss-authoring.md`).
3. Give every numeric constant one definitional home and ensure always-apply one-liners drop zero numbers, comparators, exceptions, or scope words (`references/ste-and-no-loss-authoring.md`).
4. Run `python3 skills/tutorial-studio/tools/audit_skills.py` and verify `SK-1..SK-13` (`0` personal names, `0` incident/run tags, `0` dead paths, `0` orphan or broken links) before syncing to `main` (`references/ste-and-no-loss-authoring.md`).
5. Prove zero loss on refactors via cold two-pass inventory diff (`SAME`, `APPROVED-DIFF`, `WEAKENED`, `MOVED-ONLY`, `NOT-FOUND`), numeric/identifier sweeps, and tool-call-logged fresh-agent route tests (`references/ste-and-no-loss-authoring.md`).
6. Use exactly three verification verdicts — `VERIFIED` (with saved screenshot/DOM/measured proof), `FAILED`, or `UNTESTED` — and wait for `document.fonts.ready` plus served-file MD5 match before measuring (`references/rendered-testing-craft.md`).
7. Guard every browser probe against sticky-header overlap, SVG/fixed `offsetParent === null`, `display:none` / rotated `getBBox()`, hidden `.katex-mathml` overflow, and `30s` disabled-button `page.click` timeouts (`references/rendered-testing-craft.md`).
8. Assign `1` cold reviewer per persona with its full role card pasted verbatim, never allow builders to self-review, and settle reviewer disagreements by direct probe (`references/reviewer-role-cards.md`).
9. Enforce the 6-rule Anti-Blindspot Verification Protocol on every systemic fix: cross-check source vs derived vs rendered, gate the visual property across all markup shapes with a seeded failing test, delete competing page-local CSS rules, exercise every structural variant/state transition, and sync skill docs honestly in the same pass (`references/rendered-testing-craft.md`).

## Where Things Live

- Automated skill validator: `../tutorial-studio/tools/audit_skills.py`.
- Skill edit ownership, transfer probes, and default round counts: `../feedback-and-governance/SKILL.md`.
- Single-slot GitHub sync and live byte check: `../github-hygiene/SKILL.md`.

## Pointer List

- `references/ste-and-no-loss-authoring.md`: Read when drafting, splitting, refactoring, or auditing skills under ASD-STE100 rules, `SK-1..SK-13` invariants, and the two-pass no-loss protocol.
- `references/rendered-testing-craft.md`: Read when testing web pages, SVG figures, KaTeX math, interactive controls, or media deliverables in a browser or local server.
- `references/reviewer-role-cards.md`: Read when dispatching cold reviewer agents across the 7 personas (Student, Teacher, Research Scientist, Software Engineer, Graphic Designer, Plain-English Editor, Structural Reviewer).

## Failure Rules

- If a fresh test agent fails to open a routed reference before executing the governed step, fail the skill's routing text (never blame or coach the test agent) and strengthen `SKILL.md` routing.
- If a refactor fails a second route test or loses its original snapshot, abort and roll back from the checksummed snapshot immediately.
