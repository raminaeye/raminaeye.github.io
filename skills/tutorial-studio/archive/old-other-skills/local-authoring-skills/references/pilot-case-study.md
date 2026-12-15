# Pilot Case Study: paper-deep-dive

The worked example for this skill. The shipped skill is ~/workspace/custom-skills/local-paper-deep-dive/. The full audit trail is ~/workspace/skill-refactor/paper-deep-dive/audit/ (rule inventory, discrepancy log, sign-off).

## Before and after

- Before: one file, 122 lines, about 3,726 words. Four task types (produce, repair, verify, operate) shared the file, and every task loaded all of it.
- After: SKILL.md at 55 lines and 991 words; six references of 201 to 980 words each; one script; whole tree 4,666 words, including the new index furniture. The operate route now reads about 6 percent of the tree.
- The description (432 of 1,024 characters) stayed byte-identical: it already named all task types and triggers, so the audit checked it and changed nothing.
- Three approved transforms were the only content differences: the date framing left the body (the rule stayed; the full sentence moved verbatim, and one compressed line carries it in the index purpose); one set of ranges became a table with identical values; one cadence clause became a pointer to its single home.
- The audits ran against the true inventory: 90 rule rows plus 12 always-apply rows, every rule found at full strength by both independent passes. The standing suites passed through the new script (notation 146, figure gate 23, repair gate 19, typecheck clean), and a read-only regression on the live edition matched the pre-refactor record exactly.

## The eight discrepancies, and the rule each one bought

- **D-001, inventory miscount.** The plans said 71 rules; the inventory tables held 90 rows, and the wrong number propagated into two more documents. Rule: count the inventory mechanically from the source. The table governs; any prose count is unverified until it matches.
- **D-002, line map off by one.** Two extraction ranges in the build plan were wrong by one line; a literal follow would have dropped two rules. Rule: extract by anchors (first-line and last-line text), line numbers as a cross-check only, and run a completeness diff before any transform.
- **D-003, invented commands.** The draft script named two test suites that exist nowhere; the real ones were found only in the project's package.json. Rule: verify every command, path, and identifier against the real system that defines it, at build time. A plan that names an unverified command is unfinished.
- **D-004, projections and furniture.** Line projections missed by about half (very long source lines). A table of contents was planned for a file that landed at 29 lines with one heading. Route-lead sentences were drafted into references with no plan authorizing them. Rules: decide every size-conditioned step from measured staged files; a reference holds a title, verbatim text, and approved transforms only.
- **D-005, summarized authorization.** The cold auditor flagged a plan-authorized line as unauthorized, because the brief had summarized the transform that allowed it. Rule: auditor briefs carry the approved-changes list verbatim, never paraphrased.
- **D-006, weakened compression.** An always-apply one-liner dropped the sweep clause of the fix-the-class rule, and lost its scope word and its checkable mechanism. Rule: the strict compression test, applied by the cold auditor. Restore a failed compression verbatim; never negotiate it.
- **D-007, pointer at the wrong home.** One always-apply item pointed at a rule's enforcement location instead of its definitional home. Rule: pointers name the definitional home first; enforcement second, labeled.
- **D-008, missing cross-pointer.** The inventory promised a cross-pointer that the built file did not contain. Rule: the cold auditor checks promised pointers for presence, file by file. Find a promised pointer; never assume it.

## Sign-off warnings worth keeping

- Two test agents opened all or nearly all references, beyond their routes' minimums. The routes still worked. Over-loading is routing-tuning evidence, not a failure, and not silently accepted.
- One control run's self-reported opened-files list was contaminated between runs. Opened-files evidence comes from tool calls only; the recall comparison the control exists for was unaffected.
- One checklist item needed DOM evidence a fixture render cannot supply. Both test agents named it UNTESTED and refused convergence. That refusal is the correct behavior.
- A pre-existing divergence between the space's plan document and the skill (a recording-place omission) was found in the collateral sweep and flagged for its own decision: not caused by the refactor, and not fixed inside it.
- Snapshot deletion stayed outside the run. The snapshots are retained, and rollback remains available until a later, separate decision.

## Fleet exemplars

- **manga-animate** (697 words): a correct small split that predates the pilot. The workflow spine and five operating rules sit in SKILL.md; two judgment-heavy failure guides sit in references, loaded only on their trigger; deterministic work sits in a script directory, executed, not loaded.
- **tutorial-verify** (1,461 words): a correct non-split. One job, executed as one flow; the exhaustive pattern list must be read whole, because a partial load certifies what it never checked. The audit-only verdict is the deliverable.
- **keepa** (377 words): the below-threshold branch. A single API crib, read whole; its parts are mutually dependent, so a split would separate a warning from the act it governs. Its real defect was missing frontmatter: no name, no description, so its triggers could not present. The fix is the metadata, and nothing else.
