## Reports and long runs

- Write one Markdown report per audit or phase next to its evidence, with per item verdicts, evidence paths, and exact reproductions, ending with explicit lists of what is verified, what failed, and what is untested and why. A probe log is not the record. Run-1 FAIL lines from mis-specified probe expectations are corrected in the final JSON. The log keeps the history. The JSON carries the verdict. The implementation run log records, per inventory row, the two applied checks: the rule is present in the live skill text, and, where the rule governs page content, a first-hand check of the affected page shows it applied. A row whose skill edit does not carry its rule is a defect implementation review must catch. Every feedback item is verified as applied before it is closed.

- Run long work in foreground chunks with generous yield, commit and push finished units as you go, and check the disk for evidence files and report drafts before trusting that a task is progressing.

- Recover a dead agent on disk outputs first and resume from them instead of redoing finished units.

- Open references/standard-tools.md before hand rolling a probe, for the shared toolkit in ~/workspace/testing-tools/ and its exact commands.

