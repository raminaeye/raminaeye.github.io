# The No-Loss Refactor

## Roles

- **Implementer:** does the move. May fix defects the auditors find; never marks their own fix verified.
- **Cold auditor:** a separate agent. Receives the rule inventory and the new tree only, never the original, until their pass is complete. This role caught the pilot's real defects after the implementer's own pass had cleared them.
- **Side-by-side auditor** (Tier L only): audits with the original and the new tree open together.
- **Test runner:** prepares fixtures, launches fresh-agent tests, records opened files from tool-call records, never from self-report.
- **Judge:** scores test transcripts against the written pass criteria. Never the runner, the implementer, or a test agent.
- No agent holds two roles in one run. Every check writes a record file under the run's audit/ directory; a check with no record did not happen.
- Auditor briefs carry the approved-changes list verbatim, never paraphrased (D-005: a summarized transform made a plan-authorized line look unauthorized).

## Tiers

Set the tier by the mechanically counted inventory size, never by line count.

- **Tier L** (60 or more rules, or multiple task types with real routing, or the skill governs live systems): the full procedure below.
- **Tier M** (20 to 59 rules, one or two task types): the implementer does the side-by-side pass; the cold pass stays in full. Sweeps merge into the inventory pass as mechanical checks, spot-verified by the cold auditor on a sample. Phase records merge into one audit file; the discrepancy log and the sign-off stay separate files. Fixtures may be scenario packets, except verify-type tasks, which keep seeded-failure fixtures. The control comparison runs in reduced form: one brief, spot-check recall only. Run the regression step only when the skill touches anything live.
- **Tier S** (under 20 rules): the plan shrinks to a short section at the top of the run record (target tree, routes, approved changes; "none" is a valid list), and the run log folds into the audit file. One fresh-agent test on the main task type, plus a trigger test when the skill is new. A single file that stays single may be edited as a copy, audited, and swapped once; staging is mandatory the moment the skill splits into multiple files.

The floor, never dropped at any tier: a snapshot with checksum, kept past sign-off; a mechanically counted inventory; verbatim moves by anchored extraction, with a completeness diff; transforms enumerated and approved in advance; a cold audit as a gate; numeric and identifier sweeps; fresh-agent route tests with an old-skill control (Tier M: reduced form; Tier S: one test, no control); a discrepancy log; an honest sign-off with UNTESTED named, never rounded up; snapshot deletion as a separate, later decision.

## Refactor steps

Prepare:

1. Snapshot the original skill folder twice into the run's audit/ directory. Record a sha256 checksum for every file in the run log. Done when both copies match the live folder. No trustworthy snapshot, no run.
2. Open the run log from templates/run-log.md: one line per step, with status and evidence. The log is the pause and resume mechanism and the rollback record.
3. Build the rule inventory from the original, read once, top to bottom (templates/rule-inventory.md). One row per rule: code, short statement, original location, planned destination, cross-pointers the destination promises. Count the rows mechanically; the table governs, and any count in plan prose is unverified until it matches (D-001). In the same step, list every numeric constant keyed by value and role, and every identifier (function names, cron ids, paths, command strings) spelled exactly.
4. Write the target structure and the approved changes before moving anything: the target tree, the routing the new SKILL.md will print, the always-apply membership with each item's full-text home, and every intended non-move difference, each with an ID. Verify every command, path, and identifier the plan names against the real system that defines it before the plan is final; never copy one from a plan, a memory, or another skill, and a plan that names an unverified command is unfinished (D-003). Done when every row has a destination and every destination file is reachable from at least one route.
5. Sweep collateral before the move. Search the workspace for the skill's name, path, and cited section headings. Classify each surface: EDIT (restates structure or internals; update in the same pass), VALUES-CHECK (restates rule values; check mandatory, no edit expected), CONFIRM-ONLY (cites name or path only; record the confirmation), RECORD (historical evidence; never rewritten). Assign each surface an owner who can actually write it. At close-out, record each outcome as EDITED, VALUES-CHECKED, CONFIRMED-NO-CHANGE, or RECORD.
6. Check timing. Confirm no live work reads the skill now or before the deadline, and record the deadline in the run log. Refactor only in a quiet window, and finish before the work resumes.

Build in staging:

7. Create the staging tree outside the live folder, mirroring the target tree exactly. Nothing under the live folder changes until the swap.
8. Move rule text by mechanical extraction only, from the snapshot: line-range or anchor-delimited, never retyped, never through a chat message. Any claim about anchor sharing must be checked against the actual anchor list, not asserted. Heading anchors are the primary delimiter; line numbers are a cross-check only, because a plan's line map can be off by one (D-002). Rule numbers are not line numbers. Every line cite needs a live-file check, because a rule number names a rule and a line number names a position. An insert anchor phrase is unique in the live file, or it is disambiguated by line. An anchor that occurs twice names the line it targets. Record each fragment's anchor lines and line count. When a guard is deleted in several places, the row must name every site, verified against the source report, not the ones the drafter remembers. The only new text allowed is index furniture and the approved changes.
9. Run the completeness check: strip blank lines from each staged file and diff against the same ranges stripped from the snapshot. The ranges must be disjoint and together account for every content line of the original: kept, moved, or covered by an approved change. A non-empty unattributed diff means the producing step is redone from the snapshot, never patched by hand.
10. Apply the approved changes one at a time, each with its own check. Reformat: extract every value, comparator, and unit from before and after, sort both lists, diff; the lists must be identical. Deduplicate: the value keeps one definitional home, and every other occurrence becomes a pointer. Delete: confirm the carried rule, if any, is present at its destination first. A change not on the approved list is never applied mid-build; log it as a discrepancy with resolution ESCALATED.11. Build the always-apply block under the strict compression test. Apply the test item by item against the snapshot text, and record it.
12. Assemble the new SKILL.md from verbatim fragments plus the approved furniture. Copy the frontmatter; never rewrite it. Build titles and tables of contents last, from the final files' actual headings. A reference gets a table of contents if and only if it exceeds 100 lines, measured on the staged file.
13. Extract a script only when the same command sequence runs repeatedly, in a fixed order, deterministically, and a wrong order is a real failure mode. Verify every command in it against the real system that defines it, read at build time (D-003). Keep the wrapper thin: sequencing and fail-fast only, no logic. The governing rule stays in prose; the script is never the only statement of the requirement. It must fail loudly and name the failing step. Tools that already live elsewhere are pointed to, never copied.

Audit in staging (all gates pass before the swap):

14. Run the structure checks, the two-pass inventory diff, the numeric sweep, and the identifier sweep. Fix findings verbatim, in staging. Any text change restarts the affected audit phases in full.

Related: the audit phases, references/audit-and-tests.md (Structure checks; The two-pass inventory diff; Sweeps; Fresh-agent tests).

Swap and verify live:

15. Swap in one sitting: copy references and scripts into the live folder first (inert until linked), then replace SKILL.md last in a single write. Verify the live tree diffs empty against staging. This is the commitment point; after it, only the routing-wording loop or rollback is permitted.
16. Run the fresh-agent route tests, one per task type, plus the control comparison against the snapshot installed alone in a scratch directory, same fixtures (Tier M: the control in reduced form, one brief, spot-check recall only).
17. Fix a routing failure only by strengthening SKILL.md's routing wording; never edit rule text to fix a test, and never coach or re-brief the agent with hints. After any routing change, re-run all tests with all-new agents. A second failure on the same route stops the run: rollback decision, transcripts reported. No third attempt is improvised.
18. Run one real task of the skill's most common type against current live material, read-only, and compare the outcome against the most recent pre-refactor record. A difference is presumed the refactor's fault until evidenced as a change in the material. Where the skill ships a script, run it through the new entry point and require green.

Close:

19. Apply the collateral classifications from step 5: EDIT surfaces updated, each edit logged with before and after text; VALUES-CHECK surfaces re-checked, values recorded; CONFIRM-ONLY confirmations recorded. Escalate a values-check contradiction; never silently harmonize it. Report a pre-existing divergence as an observation; never fold it into the move as an unapproved fix. A surface with no recorded outcome is STALE, and zero STALE is a sign-off gate.
20. Sign off from templates/sign-off.md, countersigned by the auditors. Anything not run is UNTESTED and blocks a complete sign-off; the state is then "shipped but unverified", items named.
21. Retain the snapshot. Deletion is a separate, deliberate decision, recorded in the sign-off. When the skill governs live work, retention extends until one real cycle has passed under the new tree.

## Creation path

Scope, skeleton, and frontmatter follow the bundled skill_creator; this path adds the requirements inventory, the coverage proof, and the tests. No original exists, so no-loss becomes full coverage, and nothing ungrounded.

1. Evaluate first, then write the requirements inventory before drafting: run representative tasks without a skill and name the specific gaps. One inventory row per required behavior, each with its source (a gap found that way, a user instruction, an existing document, a defect that paid for the rule) and its planned home. A requirement with no source is marked INVENTED and is cut or confirmed before drafting.
2. Design the task types and the routing table before writing any rule text; write the routing design down even for a single-file skill, because the fresh-agent tests are scored against it. A skill born as an index with references never needs the refactor protocol later.
3. Draft in staging, never directly into the live skills folder. Step 12's furniture rules apply unchanged; constants get a single definitional home from the start. Draft only what the agent does not already know: challenge every paragraph against its token cost. Match freedom to fragility: principles for judgment calls, exact steps or a script for fragile sequences. Use one term per concept, throughout.
4. Run the coverage diff in two directions. Forward: every inventory row is found in the tree at full strength (PRESENT, WEAKENED, or NOT-FOUND), with the same strength comparison as the inventory diff. Backward: every normative statement traces to an inventory row or is marked DELIBERATE with a one-line reason in the audit record. Untraceable normative text is cut, or it gets a source. The cold auditor performs this pass from the inventory alone, with load-plausibility marks per route.
5. Verify every command, path, function name, and cron id in the tree against the real system it names, read at build time. Done when: zero unverified identifiers, zero unsourced constants.
6. Run the structure checks.
7. Install the staged tree into ~/workspace/skills/<name>/ in one sitting. Nothing live points at the skill yet, so a failed install is a delete.
8. Run the fresh-agent tests: one task test per task type; trigger tests in both directions (real-phrasing briefs must reach this skill; near-miss briefs for adjacent skills must not); and a baseline comparison, where each task brief is also run by an agent without the skill. Ship only if the with-skill runs beat the baseline on the scored criteria. A trigger misfire is a description defect: fix the description, then re-run all trigger tests.
9. Schedule the first real use as a supervised run: review its output against the requirements inventory before acceptance, and file the review in the run's audit directory. Until that review exists, the sign-off carries the item as UNTESTED.
10. Activate last: add the pointer surfaces (standing-instruction entries, memory notes, brief templates) only after steps 4 to 8 pass. Activation is the creation analogue of the swap.
11. Sign off on the creation variant of templates/sign-off.md. Keep the run directory permanently: the inventory, audit records, and test transcripts are the baseline the skill's first refactor will diff against.

## Rollback

- Before the swap: delete staging. Verify the live folder still matches the snapshot checksums.
- After the swap, before collateral updates: remove the new files, restore the snapshot copy as the live skill, verify against the checksums.
- After collateral updates: restore, then reverse each collateral edit individually from the before and after text in the run log.
- Creation, before activation: delete the installed folder. After activation: delete the folder and remove the pointer surfaces added at activation, from the run log.
- Report every rollback with the step that failed and its evidence. Rollback stays cheap exactly while the snapshot is retained.
