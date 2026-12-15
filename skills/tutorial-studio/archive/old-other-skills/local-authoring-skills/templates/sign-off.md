# Sign-Off: <skill name>

Run: <run directory> | Implementer: <agent or role> | Date: <date>
Use the variant that matches the job. Delete the other variant in the copy.

## Refactor variant

- [ ] Snapshot record exists. Checksums match the files on disk, re-verified at the swap and at close-out. A second copy is identical.
- [ ] Structure checks: all PASS (tree matches the plan; description byte-identical or changed only per an approved change; one level deep; every pointer resolves; tables of contents exactly where the 100-line rule requires; routing present, stop-check first; script contents verified against the real system).
- [ ] Inventory diff: final tally complete. Every row SAME or APPROVED-DIFF. Both passes on file. Always-apply rows confirmed in both homes.
- [ ] Numeric sweep: every value and role SAME, or format-only APPROVED-DIFF inside an approved reformat, verified cell by cell.
- [ ] Identifier sweep: every token present, spelled byte-identically, in its definitional home.
- [ ] Route tests: one per task type, all PASS on the score sheets. Opened-files evidence attached, from tool calls. Control comparison clean (Tier L and Tier M). No VOID runs counted.
- [ ] Live regression: verdicts match the pre-refactor record, or every difference is evidenced as a material change. Standing suites green through the new entry point, where one exists.
- [ ] Collateral: no STALE rows. Every surface's outcome is recorded as EDITED, VALUES-CHECKED, CONFIRMED-NO-CHANGE, or RECORD. Pre-existing divergences are flagged, not silently fixed.
- [ ] Discrepancy log: zero OPEN, zero unresolved ESCALATED.
- [ ] UNTESTED items: <none, or each named>. Any UNTESTED item blocks a complete sign-off; the state is then "shipped but unverified", items named.
- [ ] One-sentence statement: <the approved changes, by ID, are the only content differences from the snapshot; everything else is a verbatim move or plan-authorized index furniture>.
- [ ] Auditor countersignatures: <cold auditor, by report; side-by-side auditor at Tier L>.
- [ ] Snapshot deletion: NOT DONE in this run. Deletion is a separate, later decision, recorded here when it happens.

## Creation variant

- [ ] Requirements inventory: every row sourced (a gap from evaluation, a user instruction, an existing document, a defect that paid for the rule) or explicitly confirmed. INVENTED rows were cut or confirmed before drafting.
- [ ] Coverage diff: forward pass all PRESENT at full strength. Backward pass: no untraceable normative statement; each traces to an inventory row or is marked DELIBERATE with a one-line reason. Load plausibility all YES.
- [ ] Identifier existence: every command, path, function name, and cron id verified against the real system it names. Zero unverified identifiers, zero unsourced constants.
- [ ] Structure checks: all PASS (tree matches the plan; description within the 1,024 character cap, stating what the skill does and when it triggers; one level deep; every pointer resolves; routing present).
- [ ] Task tests: one per task type, all PASS on the score sheets. Opened-files evidence attached, from tool calls. No VOID runs counted.
- [ ] Trigger tests: real-phrasing briefs reach this skill. Near-miss briefs do not.
- [ ] Baseline comparison: every task beats the no-skill baseline on the scored criteria.
- [ ] Supervised first use: DONE, review filed in the run's audit directory, or carried as UNTESTED with the review scheduled. An UNTESTED item blocks a complete sign-off.
- [ ] Activation: pointer surfaces added only after every check above passed.
- [ ] Auditor countersignature: <cold auditor, by report>.
- [ ] Run directory retained permanently. The inventory and test records are the baseline for the first refactor.

## Warnings (recorded, non-blocking)

1. <size drift from projections; a rule present verbatim in two homes; test agents over-loading; collateral surfaces confirmed no-change; failures in untouched systems, attributed with evidence>
