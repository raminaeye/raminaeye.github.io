---
name: paper-deep-dive
description: Produce, repair, verify, and operate structured first-hand deep-dive guides from primary research papers with extracted paper figures, teaching diagrams, and readable Unicode math.
---

# Paper Deep Dives: The Canonical Playbook

## Quick Start (Run First)

```bash
python3 skills/skill-authoring-and-testing/tools/skill_guard.py start paper-deep-dive
python3 skills/skill-authoring-and-testing/tools/skill_guard.py ack paper-deep-dive <token>
python3 skills/skill-authoring-and-testing/tools/skill_guard.py gate paper-deep-dive --set edition_file=<edition.json>
```

Explain one influential ML, DL, LLM, or multitask paper so a smart newcomer finishes able to state what the method does, why it matters, what the evidence shows, and where it is weak, without decoding raw notation or opening the PDF.

## Stop Checks

- **Freeze stop check:** Before running any route, read the freeze state in `references/operations.md`. While a freeze is active, do not produce, repair, refresh, or alert on the paper feed; answer questions only.

## Route by Task

| Route | Ordered Read List | Failure Prevented | Done When |
|---|---|---|---|
| **PRODUCE** | `references/edition-standard.md`, `references/selection-and-reading.md`, `references/figures-and-diagrams.md`, `references/gates-and-repair.md`, then run **VERIFY** | Shallow, truncated, or invented edition | Saved edition passes **VERIFY** (`D1-D9`) across `>= 3` rounds |
| **REPAIR** | `references/edition-standard.md`, `references/gates-and-repair.md`, affected topic files, then run **VERIFY** | Overwriting a good edition or claiming an unproven save | Readback diff clean + `feed_check.py` `OVERALL PASS` + **VERIFY** passes |
| **VERIFY** | `references/verification.md`, `references/edition-standard.md`, `references/figures-and-diagrams.md` | Grep-based or single-width check reported as verified | `D1-D9` all pass on a fresh desktop + `390px` render in the same round |
| **OPERATE** | `references/operations.md` | Wrong cadence wording, premature refresh, or freeze violation | Cadence, watchdog, or freeze action matches `references/operations.md` |

## Always Apply

1. **Preserve the live edition:** Never publish a partial or fallback edition over the last good edition (`references/gates-and-repair.md`).
2. **Never skip save gates:** A gate refusal aborts publish and leaves the last good edition live (`references/gates-and-repair.md`).
3. **Zero invention:** Verify every number, paper, citation, date, metric, and claim against the primary paper; cut untraceable numbers (`references/selection-and-reading.md`, `references/edition-standard.md`).
4. **Real paper figures only (`4-6`):** Extract figures from the paper's own source; never fill a figure slot with a generated, reconstructed, lookalike, or manually uploaded image (`references/figures-and-diagrams.md`).
5. **Zero truncation:** Never truncate text at save time or display time (`references/edition-standard.md`).
6. **Readable Unicode only:** Never store or display raw LaTeX (`references/edition-standard.md`, `references/gates-and-repair.md`).
7. **Zero reader-facing dashes:** Never show em dashes or en dashes to the reader (`references/edition-standard.md`).
8. **Cleaned paper captions:** Clean TeX residue from the paper's compiled captions while preserving meaning and numbers; never claim captions are verbatim on any surface (`references/figures-and-diagrams.md`).
9. **Respect feed freezes:** While a freeze is active, stop all refresh, repair, and republish actions until the recorded end condition (`references/operations.md`).
10. **Exact 3-day cadence wording:** Never describe the feed cadence as `daily` on any surface (`references/operations.md`).
11. **Same-round rendered convergence:** Convergence requires `>= 3` rounds run and `1` complete fresh-render round passing `D1-D9` (`references/verification.md`, `../feedback-and-governance/references/default-review-and-safety.md`).
12. **Fix the defect class and route skill lessons cleanly:** Sweep every path and surface for the same defect class, update `DATA-PLAN.md` and space guides in the same pass (deleting superseded text), and file skill rule updates in `feedback/FEEDBACK-REPORT.md` (`collect only`) for the Skills & Tooling agent—worker sessions never edit `skills/` directly (`../feedback-and-governance/references/feedback-loop.md`).
13. **Default multi-agent review process:** Unless the user directs otherwise, search thoroughly with multiple agents on first encounter, plan with `10` adversarial fix rounds, review builds for `>= 3` rounds, and notify owners of related sessions proactively (`../feedback-and-governance/references/default-review-and-safety.md`).

## Where Things Live and Pointer List

- Space files (inside the `feed-controls` app root, paper topic id `2`, DB `app.db`): read the space `AGENTS.md` first; generation prompts/gates in `server/src/actions.ts`; figure extraction/curation in `server/src/privileged.ts`; space ops doc in `DATA-PLAN.md`; evaluation scripts (`render_audit.py`, `feed_check.py`, `fig_legibility.py`, `tool_probe.py`) per `../skill-authoring-and-testing/references/rendered-testing-craft.md` and `../dashboard-build-test/SKILL.md`.
- `references/edition-standard.md` - Read when drafting or auditing edition structure, content accuracy, and readability rules.
- `references/selection-and-reading.md` - Read when scouting candidate papers or verifying a full-paper read.
- `references/figures-and-diagrams.md` - Read when extracting, curating, or checking paper figures and inline SVG teaching diagrams.
- `references/gates-and-repair.md` - Read when saving an edition, running notation/figure gates, or executing the 3-call repair sequence.
- `references/verification.md` - Read when running fresh-render audits and the `D1-D9` convergence checklist.
- `references/operations.md` - Read when handling the 72-hour cadence, stall watchdog, feed freeze, or reader questions.
- `scripts/run-standing-suites.sh` - Run standing notation, figure-gate, repair-gate, and typecheck suites in the `feed-controls` directory.

## Failure Rules

- Preserve the last good edition whenever any discovery, full-paper read, figure extraction, gate, or save step fails.
- Report the exact step that failed in plain words (`discovery`, `read`, `figure extraction`, `gate`, or `save`).
- Sweep every path and surface for the same defect class before closing a repair.
