# Run Log: <skill name> (<refactor | creation>)

Tier: <L | M | S, from the mechanically counted inventory size> | Deadline: <date and time> | Quiet window confirmed: <by whom, when>
Snapshot: <path in the run's audit/ directory> | Checksums: <recorded where>
At Tier S, this log folds into the audit file; the lines below still exist, in miniature.

| Step | Status (DONE / FAILED / SKIPPED with reason) | Evidence (record file, checksum, or output) |
|---|---|---|
| | | |

## Collateral edits

One block per EDIT surface. Before and after text, so each edit is individually reversible.

Surface: <path>
Before: <text>
After: <text>

## Rollback record

<State reached if a rollback happened: staging deleted / snapshot restored / collateral reversed. The step that failed, and its evidence.>
