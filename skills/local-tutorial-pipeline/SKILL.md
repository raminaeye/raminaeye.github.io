---
name: local-tutorial-pipeline
description: 'Run the tutorial build pipeline on raminaeye.github.io from intake to a frozen live page: intake and plan, plan review, build, seven-persona review rounds capped at 15, with the floor at 3 under Rule 2 in local-default-process, fixwaves, push live, walkthrough and NotebookLM handoff, section PDF, and freeze. Use it when starting a new tutorial, planning a restructure, running review rounds, fixing a round''s findings, pushing a page live, placing audio, building a section PDF, or freezing a section. Carries the gates, caps, render-based verification, and push discipline that govern every stage.'
---

# Tutorial Pipeline: Intake to Frozen Live Page

Take a tutorial topic from intake to a frozen, live page on raminaeye.github.io, with its audio walkthrough, NotebookLM episode (only when generation resumes), and section PDF, following the stages in order. This skill owns the pipeline and the gates. It does not repeat the writing standard; the tutorial-writing skill owns the prose, equations, diagrams, and tools, and the testing-craft skill owns the verification method.

Built from the pipeline document that records the stages, gates, and standing rules paid for by real defects, with stale lines named so a cold agent does not follow them.

## Stop-checks, before any route

- The page or section is frozen: stop. Frozen pages are never re-audited or edited. Only Ramin reporting a problem reopens a section. Check references/freeze.md and the guard before any work.
- NotebookLM generation is stopped: do not generate a new episode, except the GRPO-chain lift of 2026-11-29 at 19:00 CET (RL Basics and RL Method Families episodes were generated under that resumed scope; the broader queue of 96 is still paused). The queue is paused and the tracking is frozen. Placement of an already-generated episode also waits: it runs only when generation resumes on his explicit order, or inside the lifted GRPO-chain scope, following references/notebooklm-placement.md.
- A paper-based topic with a freeze in force: stop. Read the freeze state in the paper-deep-dive skill first. While a freeze is in force, do not produce.
- Before following any cited line in a source, check references/stale-and-missing.md. The stale lines listed there do not govern.

## Routes
Full text: references/routes-detail.md. Read it when this section applies, mandatory for routes naming it.
## Always apply
Full text: references/always-apply-detail.md. Read it when this section applies, mandatory for routes naming it.
## Where things live

- The live site is https://raminaeye.github.io. The build tree is ~/workspace/website-fix/site-concepts-wt on branch concepts-sweep. The live tree is origin/main. The stale checkout at ~/workspace/website-fix/site is the repo root the push worktrees attach to and must not be used for builds.
- The pipeline document is ~/workspace/website-fix/HOW-TO-BUILD-A-TUTORIAL.md. The pattern register is ~/workspace/website-fix/convergence-patterns.md (P1 to P101). The freeze record is ~/workspace/website-fix/FROZEN-CATEGORIES.md and its guard is ~/workspace/website-fix/check-frozen.py. The category and page lists are ~/workspace/website-fix/category-pages.json (193 pages; key order is not the approved order).
- The push manifest and log are ~/workspace/website-fix/PUSH-MANIFEST.md and ~/workspace/website-fix/PUSH-LOG.md. The push tool is ~/workspace/custom-connectors/custom.github-pat/bin/gh_push.py. The token lives in the Secure Vault as custom.github-pat.
- The writing standard is ~/workspace/custom-skills/local-tutorial-writing/SKILL.md. The verification method is ~/workspace/custom-skills/local-testing-craft/SKILL.md. The walkthrough detail is the local-audio-walkthrough skill. The NotebookLM detail is the local-notebooklm-episodes skill. The paper playbook is ~/workspace/custom-skills/local-paper-deep-dive/SKILL.md.

## Pointer list

- references/start-and-intake.md: read this when starting a new topic or settling its intake note.
- references/plan-and-review.md: open and read the tutorial-writing skill file in full first for the plan and plan-review standard, then read this when writing a plan or running its plan reviews with three cold reviewers (adversarial, default 10 rounds).
- references/build-the-writing-standard-lives-elsewhere.md, build-a-stale-render-server-invalidates-re.md: read this when building a page on concepts-sweep.
- references/review-rounds-coordinators-run-at-depth-opening.md, review-rounds-coordinators-run-at-depth-middle.md, review-rounds-fifteen-round-cap.md: read this when running the seven-persona review rounds.
- references/fixwaves.md: read this when fixing a round's findings.
- references/push-live.md: read this when pushing a verified page live.
- references/walkthrough-handoff.md: read this when placing a walkthrough after the page is final.
- references/notebooklm-placement.md: read this when placing a NotebookLM episode link on the page.
- references/section-pdf.md: read this when building a section PDF.
- references/freeze.md: read this when freezing a section or checking whether a page is frozen.
- references/rules-writing-and-back-references-items.md, rules-play-measurement-and-queue-items.md: read this when you need a numbered content rule, items 13 to 81; read the range your route names.
- references/standing-rules-memory-first.md, standing-rules-no-back-references-opening.md, standing-rules-no-back-references-middle.md, standing-rules-re-derive-counts-shas-and-fingerprin.md: read this when you need the full text of a rule that governs every stage.
- references/stale-and-missing.md: read this when a cited line in a source looks wrong, and before following any line you have not verified.
- references/build-diagrams-detail.md: signed bars, dot and dimming classes, inventories. Open with `muse.read` for triangle swaps, dots, dimming, and class lanes.
- references/build-label-strip-detail.md: disappearance method and calibration. Open with `muse.read` before label strips.
- references/build-checks-detail.md: checkers, page moves, Play measurement. Open with `muse.read` before those checks.
- references/build-precedents-detail.md: precedents, instances, stale lines. Open with `muse.read` when a precedent decides a boundary.

## Failure rules

- Preserve the original sources. This skill routes the pipeline document; it does not replace it. If this skill and the pipeline document disagree, the pipeline document governs and the disagreement is a defect to report, not a line to follow silently.
- A stage's gate is a gate. Do not start the next stage until the current stage's gate passes. A plan that contradicts a standing rule fails at plan review and goes back.
- A fix that breaks something fixed before is a regression and the page does not land until it is fixed.
- Report a page as built only when its built file exists and rendered. A plan is a plan. A page live after cold build reviews is "live, not converged", never converged.
- If a referenced file does not exist, stop and report it. Do not invent the missing content. The missing pieces are named in references/stale-and-missing.md.

## Pointer list, continued
- references/always-apply.md: Always apply. Read when your task touches always apply, mandatory for routes naming it.

## Route selection and conflicts
- Task spanning routes: union of mandatory reads, in stage order.
- No route fits: fallback to index, always-apply, nearest route. More, not less.
- Review becoming a change: switch to the change route, end in verify.
- A route naming a foreign skill home makes that home a mandatory read, in the order stated.
- Conflicts: newest Ramin order, then single-home text, then records, then live evidence.
- New rule arriving mid-task: record it for the ledger queue. Never append a dated top-rules section.
- Stop-checks name trigger, evidence, who clears, what continues, escalation.
