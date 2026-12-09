# Index and Routing

## The slim index, in order

SKILL.md is an index, not a container. Its sections, in this order:

1. Purpose.
2. Stop-checks.
3. Routes.
4. The always-apply block.
5. Where things live.
6. The pointer list.
7. Failure rules, in full text, closing the file.

Field order is part of the plan-row format and must stay identical across all plan rows. A flip is a defect even when the content is right.

Rules for the anatomy:

- Purpose is at most two short paragraphs: the outcome the skill produces, and one compressed provenance line with no dates or time-sensitive framing. Time-sensitive text does not belong in a skill body.
- Stop-checks precede all routes. A global precondition (a freeze, a lock, a safety gate) is printed first, in imperative form.
- Where things live stays in the index. Paths, tool locations, and worked-evidence pointers are needed by every route, so they never move to a reference. A rule that grants authority to a record gives the record's path in the rule, and one record keeps one name across the skill.
- Failure rules close the file in full text: they are short, they bind every route, and the failure moment is the worst time to hunt through references.
- Index furniture is specified, not improvised. Any new text a refactor adds (purpose lines, route lines, pointer lines) is quoted word for word in the plan and checked character for character in the audit. Every term, code, and cited item gets introduced at first use, in the plan as on a page. A cold reader's undefined-term flag must be checked against the home file's own definitions before it becomes a finding. A plan row's Verdict should state where each definite term in its Replacement is defined, a definite term being a term the row uses with 'the' as if already defined. A plan reading with no source must be stated as the plan's own reading and routed to the parent, never stated as the rule. The pilot removed route-lead sentences and a contents list an implementer had added unapproved (D-004).

## Routes

- One route per task type. Each route is an ordered read list ("read X in full, then Y, then only the topic files the defect touches"), never a menu. Order matters: criteria before artifacts, standard before action.
- Each route line states the failure it prevents. That reason is what makes an agent follow the route under pressure instead of improvising.
- Routes chain into verification. A route that changes something ends by running the verify route. A save is never the end of the job.
- A route's minimum read set must be sufficient on its own. A reviewer tests whether a rule executes by reading the skill alone, not any record outside the skill. A rule that executes only with a record outside the skill open does not execute. When fresh agents consistently load everything, record it as routing-tuning evidence: the routing wording is too weak, or the routes overlap.
- Routes name files by path every time. No route depends on a reference pointing onward to another reference.

## The always-apply block

- The block holds only rules that bind every route, each as one line plus a pointer to its full text. Roughly 8 to 14 items is the healthy range; more means rules that belong in a reference are leaking back into the index. The pilot's block has 12.
- The strict compression test: a one-line compression is legal only if it drops no number, no comparator, no exception, and no scope word from the full rule. A plan row carries the filed rule whole. Condensing a filed rule into a row drops elements silently, so the row quotes the filed wording in full and the check reads the row against the filed rule. The pilot's cold auditor caught a compression that dropped the fix-the-class rule's sweep clause, its checkable mechanism; the clause was restored from the rule's own wording (D-006).
- The full text of every item exists verbatim at its pointer. The audit confirms each item in both homes. A size hierarchy reconciles with the legibility floor (the named hierarchy and the 11.6 px effective floor, both defined in the resume skill's thesis-and-diagrams reference), or the size-hierarchy rule states which sizes the floor governs. Duplication between the index one-liner and the full text is by design; duplication of full text across two references is not. Duplicated acceptance text in a plan is a defect class. A review must diff repeated bullets.
- Pointers name the definitional home first. A placement sentence, a sentence that says where a part goes, must not cite a key, the named value the part is placed by, that it does not use. The slot, the place the part goes, is by decision, so say so. When a rule is enforced somewhere else, the home comes first and the enforcement location second, labeled as enforcement. A pointer aimed only at the enforcement location is a defect (D-007).

## References, one level deep

- References hold the full rule text for one topic cluster each, roughly one file per route-topic cluster. The pilot landed on six files for four routes.
- All references link directly from SKILL.md, exactly one level deep. A reference never routes onward: nested references cause partial reads. The single allowed exception is a plain-text "Related:" line that names a file and section as furniture; routed read lists always live in SKILL.md.
- File anatomy is fixed: `# Title`, one blank line, then the content. No invented lead sentence, no summary at the top.
- A reference over 100 lines gets a table of contents at the top. Decide this from the staged file's measured size, never from a projection.
- Every reference appears in the SKILL.md pointer list with a "read this when" line phrased as the agent's situation, not just the file's topic.

## Single-home constants

- During the inventory, build a constants table: every number, threshold, cadence, cap, and exact copy string, each with one definitional home. A palette recommendation must assign a color to each named role. Listing a color set is not a palette. A pricing sentence pins the price or the formula, not just the category. A sentence that says prices are separate with no price anywhere leaves the cost function undetermined.
- A constant defined in two places is a defect in the making: the two definitions drift independently. One home keeps the value; every other statement becomes a pointer. The pilot's cadence clause became a pointer to the operations file, where the cadence already lived.
- A constant stated inside the rules that use it is fine. The anti-pattern is the same constant defined twice in different words.

## The description field

- The description states what the skill does and when to use it, names every task type or route, and carries the specific trigger phrases an agent would match. Be specific and a little pushy; models under-trigger. Hard cap: 1,024 characters.
- Never rewrite a working description during a refactor. When it already names all task types and triggers, it stays byte-identical, and byte-identity is itself an audit check. Any description edit is a behavior change and needs its own fresh-agent trigger test.
- No file names, no implementation detail, no dates in the description. File names change in refactors; the description must survive them.
