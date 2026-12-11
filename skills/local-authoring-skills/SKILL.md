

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
12. Verification-line counts drift when a fix adds a sentence; a verification-count check runs mechanically over every row after every fix round. (F-1204)
13. A filing's rule statement must be checked clause by clause, not sentence by sentence; a semicolon-joined second clause is a separate requirement, not a restatement, unless the carried text entails it. (F-1205)
14. A Verification line's sentence count is counted from the Replacement text, not carried over from an earlier draft. (F-1206)
15. When a review round files a class lesson, the round must sweep the whole plan for other instances of that class before passing; filing the lesson without the sweep leaves the same defect in the plan under a different row number. (F-1456)
16. Inventory extraction must assert each rule text ends on a complete sentence, or the copy is not a rule; a rule cut mid-word or mid-sentence is a defect, and the extraction must re-read the source until the sentence closes. (F-1731)
17. A run-log entry's verification trail is not the rule; the rule is only the prescription, and provenance phrases ("Parent verified first hand", "land in batch 4", "No-duplication checks", "NOT filed", "Dispatched to", status blocks) must be stripped at implementation, never carried into the skill. (F-1732)
18. Reconciling two rules means amending both texts, not asserting precedence in one of them; a one-sided reconciliation leaves both rules live and contradictory, and the amendment must land in every text that states the conflicting rule. (F-1733)
19. Anything a fixture cannot prove is UNTESTED, named in the report, never rounded up to a pass. (full text: references/audit-and-tests.md)
20. Default process, for any skills: unless he says something different, search thoroughly with multiple agents first when it is the first time, plan with multiple agents and adversarial review with fix rounds at the default of 10, then implement and review for at least 3 rounds, and communicate with the sessions that own related work without being asked. Review-round lessons are mined and reported per local-default-process Rule 1. After every review round, plan or build, mine the round's findings for the recurring patterns and route each one. Plan-writing lessons go back into how plans are written. Skill gaps go to the feedback list for the next round. Every defect class Ramin flags lands in the skill and the pattern list in the same pass as the fix, so it cannot be re-flagged on another page. A rule that lives only in a plan or a feedback list is not landed. Full text: local-default-process.
21. When new numbered items are inserted before pre-existing ones in a list, renumber the pre-existing items so no number is duplicated; a list that runs 1-22 then 12, 13 again makes every citation of those numbers ambiguous. (F-1734)
22. A rule's text can contain a cross-reference "(F-XXXX)" to another rule; any mechanical F-number search over rule lines must use the trailing cite, not the first occurrence, or it will misidentify the rule and can overwrite it. (F-1735)
23. Anchor groups are derived by (file, anchor sentence), not by line alone; grouping by line over-merges. (F-1193)
24. A Transform stating the composition order does not replace the chain note; every multi-row anchor group still gets a chain note naming all sharing rows and the final staged order. (F-1194)
25. A plan's accounting of carried-over characters must be measured, not asserted: count the carrying anchors and the rows they touch. (F-1195)
26. A new sentence that contradicts its own anchor is not fixed by appending the ruling as a flat denial; reconcile the anchor (reword the anchor's claim or scope the new sentence). (F-1196)
27. A ruling scoped to one case must not be written as a universal that swallows a live exemption. (F-1197)
28. A strike that removes a rule's half must point at the pattern that actually carries the struck requirements; a false pointer leaves them homeless. (F-1198)
29. A fix that rewords a sentence can introduce a new defect class in the same sentence; re-run the mechanical scans (semicolon, em-dash) on the fixed plan text, not just on the fix proposal. (F-1203)
30. Filing-fidelity review reads all rows, not a sample. (F-1207)
31. A filing's parenthetical that names the method, the order, or the permitted alternatives is operative, not incident detail. (F-1231)
32. A Verification count is checked per home in a dual-home row. (F-1232)
33. Carrying a filing's term verbatim into a row does not define it; the row must still define the term or reword it. (F-1233)
34. A rule about punctuation mechanics must state the layout, not just the principle. (F-1234)
35. A pattern row must not bundle a reviewer-conduct clause into a page pattern. (F-1244)
36. When a check-1 fix would remove a filed term, define the term inline instead of dropping it, so both checks pass. (F-1245)
37. A participial phrase attaches to its sentence's subject and cannot assign an action to another voice. (F-1246)
38. A mechanical inventory count includes the ruling rows; counting F-numbered rows only undercounts. (F-1247)
39. A Verdict hit-count claim must be re-checked when the term has a hit in a different sense. (F-1255)
40. A filed term that adds a qualifier to a live term must tie the qualifier to the live term inline. (F-1256)
41. A ruling's own term still needs an inline definition when the home skill never uses it. (F-1257)
42. A filing's generic noun must not be narrowed to the evidence instance. (F-1258)
43. A chain-note shares enumeration lists in ascending FE order. (F-1259)
44. An inventory verdict label must follow the plan's own verdict taxonomy; a row whose verdict prose says a live rule carries part of the item is Partial, not Missing. (F-1268)
45. Anchor grouping is by quote, not by line; two rows citing the same line with different anchor sentences are different anchors. (F-1269)
46. Home determination must be read from the run-log entry's own home statement (header or tag), never carried from an extraction JSON without re-checking; when an entry states the home explicitly, it governs. (F-1736)
47. When a verbless fragment is completed into a full prescription, the filed trigger and rationale must be preserved, not replaced with invented ones. (F-1737)
48. Filing-analysis residue (duplication analysis, "already a rule, not new", "New." markers, round-settlement records, specific hashes) must be stripped alongside the explicit provenance phrases; the rule is only the prescription. (F-1738)
49. When a rule supersedes text at a cited line and the rule itself lands on that line, the citation goes stale and must be re-pointed. (F-1739)
50. A conditional branch must name who resolves it, not only what happens next. (F-1740)
51. A standing rule with two parts must be carried in full, not in shorthand (the plan carried F-1108 but not its extension F-1164, the narrator verifies understanding before moving on). (F-1214)
52. Every inventory dimension names its consumer; a dimension with no consumer is noise. (F-1220)
53. A number quoted from a source file must be re-derived from the current scope when the scope changes after that file. (F-1225)
54. An inventory must distinguish an absent key from an empty value wherever the code treats them differently (empty sentenceAnchors lists). (F-1227)
55. Two rows at the same anchor must not add the same definitional sentence twice; the first row in staged order carries the definition, later rows use the term. (F-1250)
56. A row that appends a rule contradicting its own anchor must explicitly supersede the anchor's clause; appending the new order alongside the old order leaves both live. (F-1251)
57. A filing's semicolon-joined second clause is a separate requirement, not a restatement of the first; carrying the coverage clause does not carry the classification clause. (F-1253)
58. When the source entry itself carries filing material, the implementer must clean at implementation; the strip rule governs over the copy-verbatim instruction. (F-1741)
59. A retire/strike label must attach to the exact sentence it retires, never to the replacement text, or it withdraws the replacement. (F-1742)
60. A filing's "Not a skill rule" verdict is filing material; strip the verdict sentence and keep the prescription when the content prescribes behavior. (F-1743)
61. A fix-cycle run-log claim must be verified against the staged tree before recording; a claim that a fix landed is not proof it did. (F-1744)
62. When two rounds give opposite instructions on the same text, the disagreement is settled by direct probe (read the filed entry) and recorded as a parent ruling, not fixed and re-fixed. (F-1745)
63. When amending a rule, the attribution sentences describing what the old text said must be updated too, and the source of the retired prescription must be named correctly. (F-1746)
64. A conditional branch that names an actor must also state how that actor is engaged without violating the rule's own prohibition. (F-1747)
65. A filed refinement that tightens a rule's condition must be reconciled against the base rule at implementation time, not carried in as a second live rule. (F-1748)
66. When a run-log entry states a prescription plus an evidence sentence, the rule is the prescription; the extraction must take the prescription sentence, not the evidence sentence. (F-1749)
67. Extraction must read past the Verified block to the entry's operative Lesson/action; a rule cut at "Verified:" is incomplete. (F-1750)
68. A directional pointer ("above"/"below") in a reconciliation note must point at the amendment's actual location. (F-1751)
69. A restored clause must be checked against the filed prescription's polarity; adding words to a fragment can invert it. (F-1752)
70. A retire label must quote the exact retired sentence, not paraphrase it. (F-1753)
71. A filed entry can carry more than one operative clause; extraction must take all of them, not just the first. (F-1754)
72. When a filed Lesson states a general check plus its instance, the rule must state the general check separately, not only the instance outcome. (F-1755)
73. A reconciliation sentence must name the exact subject the rule governs (the mathematics part, not the why); attributing an opening to the wrong part inverts the rule it reconciles. (F-1770)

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
