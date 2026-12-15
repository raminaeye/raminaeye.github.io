

# Paper Deep Dives: The Canonical Playbook

One influential ML, DL, LLM, or multitask paper, explained so a smart newcomer finishes able to say what the method does, why it matters, what the evidence shows, and where it is weak, without decoding notation or opening the paper.
Every rule here was paid for by a defect that reached the reader. Follow it and those defects do not repeat.

## Route by task

FREEZE STOP CHECK: before any route, read the freeze state in operations.md. While the freeze is in force, do not produce, repair, refresh, or alert on the paper feed; answer questions only.

- **PRODUCE.** Read references/edition-standard.md in full, then references/selection-and-reading.md, then references/figures-and-diagrams.md, then references/gates-and-repair.md. A save is never the end of the job: close by running the VERIFY route. Read these before choosing the paper: the failure this prevents is a shallow or invented edition.
- **REPAIR.** Read references/edition-standard.md, then references/gates-and-repair.md (the repair procedure and the evidence standard), then only the topic files the defect touches, then run the VERIFY route. Read these before touching the saved edition: the failure this prevents is a repair that overwrites good content or claims a save it cannot prove.
- **VERIFY.** Read references/verification.md in full first, then the criteria files per D item: content and readability in references/edition-standard.md, figures in references/figures-and-diagrams.md. Read this before opening the artifact: the failure this prevents is a grep-based or single-width pass reported as verified.
- **OPERATE** (watchdog, freeze, questions): read references/operations.md only. It is the only home of the cadence strings, the watchdog triage, and the freeze contract.

## Always apply, whichever route

1. Never publish a partial or fallback edition over the last good one. (full text: When something fails, below)
2. A save that skips a gate is a defect; a gate refusal aborts the publish and the last good edition stays live. (full text: references/gates-and-repair.md, The gates)
3. Never invent papers, methods, citations, dates, metrics, or claims; verify every number against the paper, untraceable numbers are cut. (full text: references/selection-and-reading.md; references/edition-standard.md, Content rules)
4. Real figures only: 4–6, extracted from the paper's own source; no generated, reconstructed, lookalike, or uploaded image ever fills a figure slot. (full text: references/figures-and-diagrams.md, Figures)
5. No truncation anywhere, at save time or display time. (full text: references/edition-standard.md, Readability rules)
6. Readable Unicode only; never raw LaTeX in anything stored or shown. (full text: references/edition-standard.md, Readability rules; enforced at references/gates-and-repair.md, Notation gate)
7. No em dashes in anything the reader sees. (full text: references/edition-standard.md, Readability rules)
8. Captions are the paper's own, cleaned, never claimed verbatim on any surface. (full text: references/figures-and-diagrams.md, Figures)
9. If a freeze is recorded for the paper feed, stop: no refresh, repair, or republish until its end condition. (full text: references/operations.md, Cadence, watchdog, freeze)
10. Never describe the cadence as daily on any surface. (full text: references/operations.md, Cadence, watchdog, freeze)
11. Convergence means every D item passes on a fresh render in the same round; no cross-round or data-only pass counts. (full text: references/verification.md) The wrapper runs until both hold: 3 rounds have run, and a complete round passes every D item, per Rule 2 in local-default-process.
12. When a fix lands, fix the class not the instance: sweep every path and surface for the same defect before closing the fix, and update this skill, DATA-PLAN, and the relevant guide in the same pass, deleting superseded text. (full text: When something fails, below)
13. Default process, for any skills: unless he says something different, search thoroughly with multiple agents first when it is the first time, plan with multiple agents and adversarial review with fix rounds at the default of 10, then implement and review for at least 3 rounds, and communicate with the sessions that own related work without being asked. Full text: local-default-process.

Where things live:
- The space: `~/workspace/ts-spaces/feed-controls` (slug `feed-controls`, paper topic id 2, DB `app.db`). Build and edit only through the web-artifact builder flow; change data only through the app's own actions. Read the space's `AGENTS.md` before working there.
- Generation prompts and gates: `server/src/actions.ts`. Figure extraction and legibility curation: `server/src/privileged.ts`. The space's own operations document: `DATA-PLAN.md` in the space root. Keep it consistent with this skill in the same pass as any change.
- Evaluation toolkit: `~/workspace/testing-tools/` (`render_audit.py`, `feed_check.py`, `fig_legibility.py`, `tool_probe.py`); method in the `testing-craft` skill. General feed rules in the `dashboard-build-test` skill.
- Worked evidence: the LeWM repair directory, `~/workspace/goals/weekly-ml-paper-brief/hidden_files/lewm-repair/` (plan, per-round verify reports, skill audits). The LeWM quality reference lives there as payload files (`round11-payload.json` with its figure metadata in `round9-figures.json` and the staged PNGs in `staged-figs/`); it is the reference whether or not it is the live edition at the moment you look.

## Pointer list

- references/edition-standard.md — read this when you need the full edition standard: what an edition is, the content rules, and the readability rules.
- references/selection-and-reading.md — read this when you are choosing the next paper, or checking that a selection and full-paper read were done properly.
- references/figures-and-diagrams.md — read this when you stage, extract, replace, or judge any figure or teaching diagram.
- references/gates-and-repair.md — read this when you save an edition or repair a saved one: the gates, the repair procedure, the evidence standard.
- references/verification.md — read this when you verify any edition, yours or another agent's: the render method and the D1 to D9 checklist.
- references/operations.md — read this when the task touches cadence, the watchdog, the freeze, or a question about the feed.
- scripts/run-standing-suites.sh — runs the standing suites in order; the suites paragraph in references/verification.md names them and states when they must pass.

## When something fails

- Preserve the last good edition; never publish a partial or fallback edition over it.
- Report which step failed (discovery, read, figure extraction, gate, save) in plain words.
- Fix the class, not the instance: when one path, figure, term, or caption is defective, sweep every path and surface for the same defect before closing the fix, and update this skill, DATA-PLAN, and the relevant guide in the same pass, deleting superseded text.
## Available connectors

Use `muse.connector_search` to find the current connector docs before following
recovered instructions.
