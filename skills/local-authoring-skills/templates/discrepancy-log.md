# Discrepancy Log: <run name>

One entry per discrepancy. No entry may remain OPEN, and no ESCALATED entry unresolved, at sign-off. Verdicts: the inventory verdicts (SAME / APPROVED-DIFF / WEAKENED / MOVED-ONLY / NOT-FOUND / STRENGTH-UNVERIFIED). A defect in a plan, brief, or script rather than in rule text takes the nearest verdict, with the document named as the location.

### D-001 | <location: file and section> | <short title>

- Found by: <implementer / cold auditor / side-by-side auditor / test run> | Verdict: <verdict>
- Snapshot text: "<the original text, quoted; for a creation, the inventory statement>"
- New-tree text: "<the new text, quoted; or the absence, stated plainly>"
- Resolution: <what was done. Default: RESTORED-VERBATIM. Any resolution that is a change not on the approved list is ESCALATED, with the decider named; the implementer never decides it.>
- Fixed by: <agent or role> | Re-verified by: <agent or role, never the fixer> | Status: OPEN / RESOLVED / ESCALATED
