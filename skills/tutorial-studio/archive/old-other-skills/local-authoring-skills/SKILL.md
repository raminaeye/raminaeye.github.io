

# Authoring Skills: Design, Split, Refactor, Audit

Design a workspace skill's structure, and change an existing skill's structure with proof that nothing was lost. This skill governs the structure decision, the routing design, and the refactor protocol.
Every rule here traces to Anthropic's skill authoring guidance or to a defect found in the paper-deep-dive refactor. The worked example is references/pilot-case-study.md.

## Stop-checks, before any route

- Connector credentials, scaffolding, or auth mechanics are part of the job: stop. Use the bundled `skill_creator` skill (`/opt/muse/skills/custom-connector-setup/templates/skill/SKILL.md`). This skill never restates that territory.
- The skill under work is mid-flight in live work: stop. Refactor only in a quiet window, and finish before the work resumes. (full text: references/no-loss-refactor-roles.md, no-loss-refactor-creation-path.md)
- A refactor has no trustworthy snapshot of the original: stop. No-loss cannot be proven without one, and the original is never reconstructed from memory or from plan paraphrases.

## Route by task

- **CREATE.** Read references/when-to-split.md, then references/index-and-routing.md, then the creation path in references/no-loss-refactor-roles.md, no-loss-refactor-creation-path.md. Design the routes before you write rule text: the failure this prevents is a skill born as one dense file that needs the refactor protocol later.
- **SPLIT / REFACTOR.** Read references/when-to-split.md first and record the verdict. For a split verdict, read references/index-and-routing.md, then references/no-loss-refactor-roles.md, no-loss-refactor-creation-path.md in full, then references/audit-and-tests.md before the swap. The failure this prevents is a rule lost or weakened in transit and discovered by a reader.
- **AUDIT.** Read references/audit-and-tests.md, then the inventory and discrepancy templates under templates/. Audit only: report verdicts, change nothing. The failure this prevents is the mover grading their own work.

## Always apply, whichever route
Full text: references/always-apply-whichever-route-detail.md. Read it when this section applies, mandatory for routes naming it.
## Pointer list

- references/when-to-split.md — read this when you must decide whether a skill splits, stays whole, or gets a metadata fix only.
- references/index-and-routing.md — read this when you design or rebuild a SKILL.md: index anatomy, routes, the always-apply block, pointers, constants, the description.
- references/no-loss-refactor-roles.md, no-loss-refactor-creation-path.md — read this when you move rule text or create a skill: tiers, the refactor steps, the creation path, script extraction, rollback.
- references/audit-and-tests.md — read this when you verify a build or a move: the two-pass diff, route tests, controls, gates and warnings, stop rules.
- references/pilot-case-study.md — read this when you want the evidence behind a rule: the paper-deep-dive refactor, its eight discrepancies, and the fleet exemplars.
- templates/rule-inventory.md, templates/discrepancy-log.md, templates/sign-off.md, templates/run-log.md, templates/route-test-brief.md — copy the skeleton your step names. Fill the copy; never edit the skeleton in place.
- scripts/skill-metrics.sh — prints per-file line and word counts, the description character count, and the table-of-contents and one-level-deep checks for a skill directory.

## When something fails

- Preserve the original skill. The snapshot is the rollback; never publish a partial tree over a working skill.
- Report which step failed (inventory, extraction, audit, test, swap) in plain words, with the evidence.
- Fix the class, not the instance: when one pointer, compression, or command is defective, sweep every file of the tree for the same defect before closing the fix, and update the audit records in the same pass.
## Available connectors

Use `muse.connector_search` to find the current connector docs before following
recovered instructions.

## Pointer list, continued
- references/always-apply-whichever-route.md: Always apply, whichever route. Read when your task touches always apply, whichever route, mandatory for routes naming it.

## Route selection and conflicts
- Task spanning routes: union of mandatory reads, in stage order.
- No route fits: fallback to index, always-apply, nearest route. More, not less.
- Review becoming a change: switch to the change route, end in verify.
- A route naming a foreign skill home makes that home a mandatory read, in the order stated.
- Conflicts: newest Ramin order, then single-home text, then records, then live evidence.
- New rule arriving mid-task: record it for the ledger queue. Never append a dated top-rules section.
- Stop-checks name trigger, evidence, who clears, what continues, escalation.
