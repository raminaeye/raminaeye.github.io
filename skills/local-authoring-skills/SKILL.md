

# Authoring Skills: Design, Split, Refactor, Audit

Design a workspace skill's structure, and change an existing skill's structure with proof that nothing was lost. This skill governs the structure decision, the routing design, and the refactor protocol.
Every rule here traces to Anthropic's skill authoring guidance or to a defect found in the paper-deep-dive refactor. The worked example is references/pilot-case-study.md.

## Stop-checks, before any route

- Connector credentials, scaffolding, or auth mechanics are part of the job: stop. Use the bundled `skill_creator` skill (`/opt/muse/skills/custom-connector-setup/templates/skill/SKILL.md`). This skill never restates that territory.
- The skill under work is mid-flight in live work: stop. Refactor only in a quiet window, and finish before the work resumes. (full text: references/no-loss-refactor.md)
- A refactor has no trustworthy snapshot of the original: stop. No-loss cannot be proven without one, and the original is never reconstructed from memory or from plan paraphrases.

## Route by task

- **CREATE.** Read references/when-to-split.md, then references/index-and-routing.md, then the creation path in references/no-loss-refactor.md. Design the routes before you write rule text: the failure this prevents is a skill born as one dense file that needs the refactor protocol later.
- **SPLIT / REFACTOR.** Read references/when-to-split.md first and record the verdict. For a split verdict, read references/index-and-routing.md, then references/no-loss-refactor.md in full, then references/audit-and-tests.md before the swap. The failure this prevents is a rule lost or weakened in transit and discovered by a reader.
- **AUDIT.** Read references/audit-and-tests.md, then the inventory and discrepancy templates under templates/. Audit only: report verdicts, change nothing. The failure this prevents is the mover grading their own work.

## Always apply, whichever route

1. Measure size in words, never lines. Line counts lie when a file uses long lines. (full text: references/when-to-split.md)
2. The split decision turns on task structure: three or more task types with materially different rule subsets. Size alone never decides. (full text: references/when-to-split.md)
3. Never rewrite a working description during a refactor. Byte-identity is an audit check. (full text: references/index-and-routing.md)
4. References sit exactly one level deep, each linked from this file's pointer list. A reference never routes onward. (full text: references/index-and-routing.md)
5. Every constant has one definitional home. Every other statement of it is a pointer. When a rule stands in duplicate copies, the amendment must land in every copy or the change is incomplete. An interpretation, one reading of a rule, keeps its qualifier, the word that limits it, in every place it appears, including the table that records which parts each check covers. A duplicate-copy rule will be extended to its other copies by every fix round until it lands everywhere, so the plan rows the duplicate copies. (full text: references/index-and-routing.md)
6. An always-apply one-liner drops no number, comparator, exception, or scope word from its full rule. When a fix narrows a claim, pin the narrowing's key term in the skill itself, not just in the record of the fix. A verification must not name a string the staged text itself contains. A check that asserts the absence of a string the staged text carries fails on its own words. Verification wording must carry the source's exact numbers, never a rounded paraphrase. Viewport dimensions must agree across a plan and its cited skill wherever a viewport-relative cap is used. A hit count states its unit, occurrences versus lines, and its counting convention. Plural and possessive inflections count. A longer word merely containing the phrase as a substring does not. A Verdict's hit-count claim names the scope the count was checked in. (full text: references/index-and-routing.md)
7. Moves are verbatim, by anchored extraction. Nobody retypes or paraphrases rule text in transit. Filed wording governs over verifiability preference. When a filed sentence is hard to verify as written, the Verification adapts to what is observable, and the wording stays as filed. An anchor quote is re-verified after every fix round. When a plan row appends to a live sentence, the append must be checked against the anchor sentence it follows. A line cite copied from an earlier verification must be re-read against the live file at plan time. A fix that lengthens an item breaks the next row's anchor quote, so the quote is checked again against the live file before the next round runs. Adjudication reads the full filed wording, not a summary. A restatement of an order must be checked word by word against the order's exact words and against the live file. A widened restatement is a new rule, not a citation. A summary that drops a sentence decides wrongly on the dropped sentence. Plan Current quotes are verified mechanically against the live file, character for character including case and prefixes. A whitespace-normalised presence check hides a spacing defect. A mechanical presence check must also verify the exact characters where the new sentence meets the old text, including the character before and after the insert. Alternatively, a reader reading the joined line satisfies the check. A quote is never retyped from another plan. A Current quote in a plan must be character exact, never retyped from memory. A one-character quote error is a real defect. (full text: references/no-loss-refactor.md)
8. Transforms are enumerated and approved before the move. Anything not on the list is a defect, including helpful furniture. An append cannot supersede. When several new sentences are added after one anchor clause, the anchor clause takes one closing period, not one per addition. The new sentence next to the anchor carries that period, and each later sentence closes with its own period. A superseding row carries an explicit strike instruction for the staged sentence it replaces. A rule sentence that describes a bad behavior carries its verdict in the sentence itself. A bare description reads as permission, so the sentence says the behavior is a defect or is barred. (full text: references/no-loss-refactor.md)
9. Verify every command, path, and identifier against the real system before use. When a filed rule names a live value, the plan cites the live value, never a hardcoded number with the same digits. Never copy one from a plan or another skill. (full text: references/no-loss-refactor.md)
10. The cold auditor is a gate, not a courtesy. The mover never audits their own move as the only check. (full text: references/no-loss-refactor.md, Roles; enforced at references/audit-and-tests.md, Gates and warnings)
11. A routed reference left unopened, or opened late, fails the refactor, not the test agent. (full text: references/audit-and-tests.md)
12. Anything a fixture cannot prove is UNTESTED, named in the report, never rounded up to a pass. (full text: references/audit-and-tests.md)
13. Default process, for any skills: unless he says something different, search thoroughly with multiple agents first when it is the first time, plan with multiple agents and adversarial review with fix rounds at the default of 10, then implement and review for at least 3 rounds, and communicate with the sessions that own related work without being asked. Review-round lessons are mined and reported per local-default-process Rule 1. After every review round, plan or build, mine the round's findings for the recurring patterns and route each one. Plan-writing lessons go back into how plans are written. Skill gaps go to the feedback list for the next round. Every defect class Ramin flags lands in the skill and the pattern list in the same pass as the fix, so it cannot be re-flagged on another page. A rule that lives only in a plan or a feedback list is not landed. Full text: local-default-process.

Where things live:
- Workspace skills: `~/workspace/skills/<name>/`. This skill: `~/workspace/custom-skills/local-authoring-skills/`.
- Bundled creation basics, scaffolding, and the connector credential flow: `skill_creator` at `/opt/muse/skills/custom-connector-setup/templates/skill/SKILL.md`. Defer to it; never restate it.
- Worked example: the refactored skill at `~/workspace/custom-skills/local-paper-deep-dive/` and its audit trail at `~/workspace/skill-refactor/paper-deep-dive/audit/` (inventory, discrepancy log D-001 to D-008, sign-off).
- General verification method (evidence discipline, fixtures): the `testing-craft` skill. This skill's audit protocol assumes it.

## Pointer list

- references/when-to-split.md — read this when you must decide whether a skill splits, stays whole, or gets a metadata fix only.
- references/index-and-routing.md — read this when you design or rebuild a SKILL.md: index anatomy, routes, the always-apply block, pointers, constants, the description.
- references/no-loss-refactor.md — read this when you move rule text or create a skill: tiers, the refactor steps, the creation path, script extraction, rollback.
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
