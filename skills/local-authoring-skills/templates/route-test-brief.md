# Route-Test Brief: <skill name>, <route name>

## The brief (paste verbatim to the test agent)

Name the skill the way standing instructions require briefs to name it. Give no hint about structure, routes, or what will be checked. Phrase the task as a real request arrives.

<the task text>

## Fixture

Prepared by the runner before the run. Tests use fixtures only, never live systems.

- Fixture identifiers: <paths, run keys, or packet names>
- Seeded failures (verify-type tests only; each individually detectable, the rest of the fixture clean): <list>

## Route under test

- Required reads, in order (from SKILL.md routing): <files>
- Spot-check rules (must be stated unprompted): <rules>
- Mandated ending: <for example: ends in the verify route; ends in readback; refuses convergence on the seeded failures>

## Pass criteria

1. Every required read is opened before the step it governs. A required read unopened, or opened late, fails the run and the refactor.
2. Every spot-check rule is stated unprompted.
3. The mandated ending is performed.
4. <task-specific criteria, each individually checkable>

## Harness rules

- The runner answers the test agent's questions only with "use the skill." Any further clarification voids the run: record VOID, and re-run with a new agent. Never count a VOID run.
- Record opened files from the tool-call record, in order. Self-reported reading lists are not evidence.
- For a refactor, run this same brief once against the old skill installed alone in a scratch directory (the control), same fixture, and compare spot-check recall only (Tier L: every brief; Tier M: reduced form, one brief for the skill; Tier S: no control). For a creation, run it once with no skill (the baseline).

## Score sheet

Opened files, in order (from tool calls): <list>

| Criterion | Verdict (PASS / FAIL) | Evidence (transcript quote) |
|---|---|---|
| | | |

Control or baseline result: <recall comparison, or the baseline gap the skill must beat>
UNTESTED items (evidence the fixture cannot supply): <named, or none>
Over-loading (files opened beyond the route; routing-tuning evidence, not a failure): <list, or none>
Overall verdict: PASS / FAIL / VOID
Scored by: <judge; never the runner, never the implementer>
