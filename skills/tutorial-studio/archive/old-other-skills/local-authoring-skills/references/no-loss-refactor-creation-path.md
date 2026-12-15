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
