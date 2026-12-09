# Plan and Plan Review

## Stage 2: plan

Write the plan before building anything. The plan states the page skeleton and teaching order, the concept list with the running example, the equation cards with their three-part explanations, the figures and their legends, the code snippets, the tools, the word budget, the gates, and the review and push sequence. It cites the standing rules and contradicts none.

Input: the intake note, the tutorial-writing skill, the convergence-patterns file, and the page's own regression list (every previously fixed item on that page, from its review history). For a new page there is no review history: its regression list starts empty of page-specific items and carries only the site-wide items from the master plan section 7 that apply to any page (xref highlighting, NotebookLM links, the freeze record, the category order, the code-fix bands).

Output: a plan file in `~/workspace/website-fix/<topic-slug>/PLAN.md` (one directory per topic or program, for example `~/workspace/website-fix/rl-restructure-all/PLAN.md`), with the word budget measured by the canonical counting method and the gates listed.

Gate: the plan is reviewed (stage 3) before any build starts. His plan approval is required only where he has not waived it: he waived plan approval generally on 2026-12-01 17:51 CET ("he does not confirm plans"), so a plan proceeds after cold review without his approval unless he reinstates the gate for that lane in writing. No session asks him to confirm a plan.

Canonical source: `~/workspace/custom-skills/local-tutorial-writing/SKILL.md`, route PLAN or BUILD, and its references in this order: `references/structure-and-series.md`, `references/writing.md`, `references/equations-and-code.md`, `references/diagrams-and-tools.md`, then `references/process.md`. The process reference owns the plan, review, build, re-review, converge and ship sequence. The program-level sequencing and gates for a multi-tutorial program live in `~/workspace/website-fix/master-plan/PLAN.md` (pilot-first gating, phases 0 to 7, the placing gate, the freeze record, and the K1 to K12 conflict settlements). The per-program plan for the RL redo is `~/workspace/website-fix/rl-restructure-all/PLAN.md` with the batch order in `~/workspace/website-fix/rl-restructure-all/PLAN-GRPO-ORDER.md` (G1 to G6, GRPO-first, approved 2026-11-25). The RL plan section 5 line 84 says the build order is G1 to G7; the GRPO file says 27 pages in G1 to G6 (line 137) and describes the old G7 renumbered to G6. G1 to G6 governs.

Word budgets are measured by `~/workspace/website-fix/rl-restructure-all/measure_prose.py`; only that script is the budget method. The RL budget rule (ceiling equals current body prose plus 40 words per restructured unit, gap pages plus 100, RL plan section 4) covers only the 29 RL pages. For a new page there is no current prose and no ceiling in any cited source. The plan derives its ceiling from the closest comparable finished page (same section and similar unit count where one exists; the RL pages' ceilings are the worked examples), states the derivation in the plan, measures the draft with `measure_prose.py`, and the ceiling is approved with the plan. This is a proposal method, not a canonical rule; the missing piece stands.

## Stage 3: plan review by independent reviewers

Multiple agents review the plan cold, with adversarial review and fix rounds at the default of 10 rounds, capped at 15 rounds, without reading each other, against the sources. Each files findings. The planner reconciles them into one plan, settling every disagreement against the sources with the evidence named, and records the settlement in a RECONCILIATION.md beside the plan.

Input: the plan file and the canonical sources it cites.

Output: review reports per round and the reconciled plan with its reconciliation note.

Gate: every finding is fixed in the plan or recorded as a settled disagreement with its reason, and the reconciled plan proceeds without his approval where he has waived plan approval, which he did generally on 2026-12-01 17:51 CET. A plan that contradicts a standing rule fails here and goes back.

Canonical source: `~/workspace/custom-skills/local-tutorial-writing/SKILL.md`, rule 11, and `references/process.md` (Plan and plan reviews). The worked example of the method is the master plan's own history: `~/workspace/website-fix/master-plan/PLAN.md` section 1 and its RECONCILIATION.md (two independent planners, every disagreement settled against the sources).

## Check the plan against every piece of feedback before starting

The plan gets fixed first, then the first tutorial starts. Before the fixed plan comes back, check it against every piece of feedback given so far. The check is part of plan review, not an extra step after it: the reconciled plan must carry every piece of feedback given so far, and a piece of feedback missing from the plan is a plan-review finding. His words: "first fix the plan then we'll start with the first tutorial make sure the audio walkthrough will have all of my feedback so far." A coverage plan is built before any fix, with one row per feedback item and its status on the live page: implemented with evidence, not implemented, not applicable, or site-wide follow-up. Every defect the plan carries forward needs its own pass condition, the rule that decides whether it passes, and its own check widths, the screen widths the check runs at, in the plan that carries it. When a check finds a rule violated on nearly every page, it is a site-wide follow-up for the parent. The fix does not change one page alone. Each not-implemented row is fixed and verified render-based first hand. Plan each item separately and carefully, one at a time, and run an explicit coverage check against every quoted ask and standing rule before executing. Batching many items into one rushed plan, or starting work before the coverage check passes, violates this.

## A stable id lives in the literal that builds the unit

When a plan states a stable id for a unit, the id lives in the literal that builds the unit, and the claim is checked against the builder that actually creates the unit. A ref-unit id claim does not survive a scanner push of the same element, because unitForElement returns the existing scanner unit on element match and never creates the claimed id. Naming the id in a paragraph about a different code path is not giving the unit an id.

## Figure ids are grounded in the live page

Before writing anchors or requesting figure ids, verify each figure's id first hand from the live page. Ground figure ids in the live page, never in a message or a plan's memory of them. The Phase A request mislabeled two figures (rpgTokFig for Figure 2, rmPushBarsFig for Figure 5), and the correct ids are Figure 2 rpgInvFig, with rpgTokFig as Figure 1, and Figure 5 rpgBaseJFig, with rmPushBarsFig as Figure 6. The mislabeling was in the request message, not the plan file, which names no ids for these figures.

## A plan names the file that implements the mechanism

When a plan describes a mechanism, it names the file or script that implements it, so the builder does not have to find it. A mechanism described only by its behavior, with no locatable implementation, leaves the builder hunting and can assert a pass that exists nowhere in repo code.

## A code reference carries its line number

When a plan references a code location, it names the line number, the way the 1801 gate is named (1801 is the pre-slider live player line). A reference without a line leaves the builder to find it by behavior description alone.

## A player line cite names its version

When a plan references a player code location, it names the player version it was read from, commit and md5, as well as the line number. A bare line number goes stale the moment the player file changes, because the player moves with every push.

## A split pins the shared interface in the plan before the split

When work is split across lanes, the shared interface is pinned in the plan before the split: the element, the class and the attributes each lane must produce so the pieces fit. It is not left to one lane's build note.

## A split brief assigns every in-scope plan item to a lane

A split brief assigns every in-scope plan item to exactly one lane, and names any item with no owner explicitly, deferred, Phase 2, or another session, so nothing is silently dropped and discovered only at merge. A brief's wording matches the page's own encoding rule. It states the expected outcome in the page's terms, same marked positions, hatch from zero, grey from gloomy, same walked path, never in terms the page's caption contradicts.

## When a build merges two display rows into one equation

When a build merges two display rows into one equation, every reference to the removed row is updated in the same change: the elementRef line, the eqLine, the paragraphId, and the plan's own cites.

## Verify a cited plan section before acting on it

A forwarded item that cites a plan section for a fact is checked against that section's actual text before the work acts on it. A cite that points at the wrong section is corrected first, and the work follows what the section says, not what the cite claims it says.
