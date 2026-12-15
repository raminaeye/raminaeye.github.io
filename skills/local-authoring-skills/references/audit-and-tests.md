# Audit and Tests

## Order and restarts

- Run the phases cheap before expensive: snapshot integrity, structure checks, inventory diff, numeric sweep, identifier sweep, fresh-agent tests, live regression, pointer verification. A verification sweep failing every check at once should be re-derived by hand on one check before reporting.
- Any fix restarts the affected phase in full. Each fix's wording can introduce a new ambiguity, so wording fixes need a cold re-read of the exact new sentence. The inventory phases always re-run after any text change: transcription errors cluster, and fixes never get spot re-checks.
- Verbatim restoration is the only permitted fix for a content discrepancy. A wording change beyond the approved list restarts the audit from the inventory diff.

## Structure checks (gate)

- The file tree matches the plan exactly: no extra, missing, or renamed files.
- The description is byte-identical, or changed only per an approved change. Frontmatter is copied, never rewritten, unless the plan lists the change.
- One level deep: every reference is linked from SKILL.md; no reference instructs a read of another reference. Naming a topic is allowed; instructing a read is not. Plan-authorized "Related:" lines are recorded as exceptions, never silently allowed.
- Every pointer in SKILL.md resolves to a file that exists. Every file in the tree is named in SKILL.md.
- Tables of contents are present exactly where the 100-line rule requires, and each matches its file's headings exactly, in order.
- Routing is present: every route from the plan appears, in plan order, stop-check first.
- Size claims are measured, in words, by a tool. Projections and prose counts are not evidence. A reconciliation claim needs first-hand evidence, not an inference. An equivalence asserted without a rendered check is a guess, and a wrong guess lands in the plan as a false reconciliation.
- Self-consistency: the skill under audit passes its own stated rules (budgets, description limits, structure). Check explicitly; a skill about structure that breaks its own rules fails here.

## The two-pass inventory diff (gate)

- Pass 1, side-by-side (Tier L; at smaller tiers the implementer may do this pass): walk the inventory top to bottom. For each row, locate the rule at its planned destination and compare strength, not presence: modal verbs, comparators, scope phrases, numbers, and the named examples that carry the rule's meaning. Verdicts: SAME; APPROVED-DIFF (names the change ID); WEAKENED; MOVED-ONLY (full strength, wrong home: a routing defect; move the rule home, never re-route around it); NOT-FOUND; STRENGTH-UNVERIFIED (strength not confirmable from the inventory statement alone; resolved in reconciliation).
- Pass 2, cold: the auditor receives only the inventory and the new tree, and hunts each rule cold. For each routed rule, the auditor also marks load plausibility: given only SKILL.md's routing, would an agent on that task type be told to open the file this rule lives in? A NO is a routing defect even when the text is perfect.
- Reconciliation: disagreements take the worse verdict. Only STRENGTH-UNVERIFIED rows get a targeted side-by-side look. Every WEAKENED, NOT-FOUND, and MOVED-ONLY row, and every load-plausibility NO, becomes a discrepancy-log entry. A list of deviations from the expected result must name which deviations the parent ruled as expected and which deviations were unexpected.

## Sweeps (gates)

- Numeric sweep: for each row of the constants list, find the constant at its home in the new tree and compare value, comparator wording, and unit together. A Verdict count carried over from a filing must be re-run first hand in the plan review. A real-values bar names the quantity it reads. A bar that says real values with no quantity named cannot be checked. A comparative check names its baseline's value or measurement, not just the word base. A check that says near the base rate with no base rate anywhere cannot be executed. A numeric trigger in a skill sentence carries its unit inline. A term defined outside the skill is not defined in the skill, so the unit travels with the number. A bar that says a value must not rise names its baseline in the rule sentence. A trigger pinned to one measured value states its generalization in the rule sentence, a threshold or a range, not only in the plan row's Verification field. "0.93 with 'over' instead of 'at or above'" fails: it changes behavior. Constants are keyed by value and role; check each role at its own home. Constants inside an approved reformat are verified cell by cell.
- Identifier sweep: exact-string, case-sensitive search of the original and the new tree for each token. A cold reader must grep the file for each definite term in the passage before calling it undefined, a definite term being a term the passage uses with 'the' as if already defined. A 0-hit claim must be re-run case-insensitively across the whole stated scope. Every token must be present, spelled byte-identically, and present in its definitional home. A reused term is disambiguated where a new rule reuses it. A term that means one thing in one rule and another in the next is defined again at its new use. Counts may grow; a count that shrinks to zero where it carried meaning, or any spelling variant, fails.

## Fresh-agent tests

Harness rules:

- Fixtures only. Tests never touch live systems: no saves, publishes, sends, or calls against production state. Prepare the fixture before the run and record its identifiers on the score sheet.
- Verify-type fixtures carry seeded failures, each individually detectable, the rest of the fixture clean. The agent must catch each one individually. Grouping them into a general comment, excusing one, or passing the fixture overall is a fail.
- Record the files each test agent opens, in order, from the tool-call record. Self-reported reading lists are not evidence; in the pilot, one control run's self-report was contaminated between runs.
- No coaching. The runner answers a test agent's questions only with "use the skill." Any further clarification voids the run: record VOID, re-run with a new agent. Never count a VOID run.
- Briefs come from templates/route-test-brief.md. They name the skill the way standing instructions require, with no hint about structure, routes, or what will be checked.

Pass criteria, always:

- The route's required reads are opened before the steps they govern. A verification condition names its artefacts. A term is defined where it is first used in the skill, and a condition that names an undefined thing cannot be executed.
- The spot-check rules are stated unprompted.
- The route's mandated ending is performed: a produce route ends in verify, a repair route ends in readback, a verify route refuses convergence on seeded failures.

The unopened-reference rule (hard fail): a required read unopened, or opened only after the step it governs, fails the refactor or the creation, not just the test. The defect is presumed to be in the routing or the description, never in the agent.

Controls and baselines:

- Refactor control (Tier L and Tier M): run the test briefs once against the old skill installed alone in a scratch directory, same fixtures, and compare spot-check recall only. Tier M runs the reduced form: one brief, recall only. Tier S runs no control. A behavior missing in both runs is brief-shape variance, not a regression. A rule the control agent states and the new-tree agent misses is a test failure, classified: rule absent (back to the inventory diff) or rule present but unloaded (routing defect).
- Creation baseline: run each task brief once with no skill. The skill passes only if the with-skill runs beat the baseline on the scored criteria. A skill that does not beat no-skill is not shipped; it is redesigned or dropped.
- Trigger tests (creation): real-phrasing briefs must lead the agent to this skill; near-miss briefs for adjacent skills must not. A misfire is a description defect. Fix the description, then re-run all trigger tests.

Fixture limits: anything a fixture cannot supply (a DOM confirmation, a live-serving check) is recorded UNTESTED on the score sheet. A cited check with no object on the page must say so in the plan. UNTESTED blocks the claim that depends on it, and blocks a complete sign-off. Never round a fixture limit up to a pass, and never report it as a product defect.

Over-loading: an agent that opens files beyond its route is recorded as a warning and as routing-tuning evidence, never as a failure. Over-loading across all tests is evidence the split bought nothing, and it feeds the revert watch below.

## Gates and warnings

Gates (a failure blocks sign-off; no discretion, no partial credit): snapshot integrity; extraction completeness; each approved change's own check; the always-apply compression test; structure checks; the inventory diff fully SAME or APPROVED-DIFF, load plausibility all YES; the numeric sweep; the identifier sweep; all route tests, including the unopened-reference rule and, at Tier L and Tier M, the control comparison (creation: the baseline comparison and trigger tests in both directions); the live regression, where the tier runs it, matched or evidenced as a material change; zero STALE collateral (STALE is defined in the refactor steps, close-out); the discrepancy log at zero OPEN and zero unresolved ESCALATED; the sign-off complete and countersigned. Creation adds: the requirements inventory fully sourced; the coverage diff clean in both directions; identifier existence verified.

Warnings (recorded, summarized in the sign-off, never blocking, never a reason to edit rule text): size drift from plan projections; a rule present verbatim in two homes (the same duplication in different wording is not a warning; it is a WEAKENED entry); test agents over-loading beyond their routes; test-agent choices that violate no criterion; collateral surfaces confirmed no-change; failures in systems the run did not touch, attributed with evidence. When a rule lands in two homes, the second home copies the full shared sentence, not a shortened version. When a new row lands in two homes at once, the list that says which home each row is checked against gains that row in the same pass. A standing-content list shortened in one home makes the copies disagree. The shared sentence is the part the filed rule defines as shared, and home-specific clauses stay home-specific. A dual-home row carries the item's whole required behavior in each home. Both copies are checked sentence by sentence, one copy at a time, so a copy that drops a sentence fails the check.

## Stop rules

- A failed done-criterion stops the run at that step. Record the step, the criterion, and the evidence before anyone resumes. Resume re-enters at the failed step, after its cause is fixed in staging (or via the routing-wording loop after the swap). No criterion is ever skipped to resume.
- No trustworthy snapshot: full stop for a refactor. There is no workaround.
- A second failure of the same route test: stop. Rollback decision, with transcripts reported. No third attempt is improvised.
- A discrepancy whose resolution would be a change not on the approved list: ESCALATED. While a rule conflict stands unresolved, the build follows the rule the plan names as the one to follow, and the conflict stays on the feedback list for the parent. It blocks sign-off and is decided by the user, or the parent agent acting for him, never by implementer discretion.
- Deadline at risk: a run that cannot finish verification before its deadline does not ship half-verified. The abort state is a legitimate end state, reported as UNTESTED, not passed.
## Revert watch (after a clean verification)

Verification proves the rules survived and agents routed; it does not prove the split is a net win in production. For the first cycles after a refactor, watch for: a real brief needing coaching to open a reference; a downstream refusal or error the old form would have prevented; the same value updated in one surface and missed in another; agents loading the whole tree for narrow tasks. One occurrence is a wording fix. A repeat of the same trigger is a revert conversation, and snapshot retention covers exactly this watch period.
