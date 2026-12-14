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

- **INTAKE.** Start a new topic and settle its intake note. Read references/start-and-intake.md in full, then references/standing-rules.md. The failure this prevents is planning from snippets instead of sources read first hand, and building a topic that is too big or too small for one page. Items 1 to 12 only.
- **PLAN.** Write the plan and get it reviewed. Open and read the tutorial-writing skill file in full for the plan and plan-review standard, then read references/plan-and-review.md in full, then references/standing-rules.md for the gates. The failure this prevents is building without an approved plan and without the budget and gates settled. Items 1 to 12, plus items 13, 16 and 49.
- **BUILD.** Build the page on concepts-sweep. Read references/build.md in full, then open and read the tutorial-writing skill file in full for the writing standard before writing any prose. The failure this prevents is a page that breaks something fixed before, and a build reported as done without rendered evidence. Items 1 to 12, plus items 13 to 81.
- **REVIEW.** Run the seven-persona review rounds. Read references/review-rounds.md in full, then references/standing-rules.md for the gates (including the First-use gate, which excludes coined words from the first-use list; a coined word on the page is a defect to remove, not a term to introduce; item 29, No invented names, full text in references/rules.md:37), then the testing-craft skill for the method and the role cards. The failure this prevents is a round that is not seven independent reviewers, and a page that ships as converged without a full fresh round finding zero pattern instances. Items 1 to 12, plus items 13 to 81.
- **FIXWAVE.** Fix a round's findings. Read references/fixwaves.md in full, then references/standing-rules.md. The failure this prevents is a fixwave that introduces a new defect, or fixes one page's instance while the same pattern stands site-wide. Items 1 to 12, plus items 13 to 81.
- **PUSH.** Push a verified page live. Read references/push-live.md in full. The failure this prevents is a push that rolls the live site back, a push recorded without the live md5 matching, and a landing Ramin is not told about. Items 1 to 12 only.
- **AUDIO.** Place the walkthrough after the page is final. The NotebookLM episode places only when generation resumes on his explicit order, except the GRPO-chain lift of 2026-11-29 at 19:00 CET (RL Basics and RL Method Families). Read references/walkthrough-handoff.md in full, then references/notebooklm-placement.md, then the items 78 and 79 sections of references/build.md. The podcast-side detail lives in the audio-walkthrough skill and the notebooklm-episodes skill. The pipeline's six gates govern the build; the walkthrough skill's five gates govern the audio. They are different sets. The failure this prevents is audio placed on a page that is not final, and a walkthrough dropped by an ingest that is pushed without the placement guard. Items 1 to 12, plus items 78 and 79.
- **CLOSEOUT.** Build the section PDF and freeze the section. Read references/section-pdf.md in full, then references/freeze.md. The failure this prevents is a PDF built from a section that does not qualify, and a freeze that lands while in-flight work touches the section's pages. Items 1 to 12 only.

## Always apply

1. Memory-first: search memory with 2 to 3 phrasings before any substantive work, cite the standing rules in the plan, and contradict none. A plan that contradicts a standing rule fails. (references/standing-rules.md, Memory-first)
2. Render-based verification: verify by rendering in a real browser at 1280, 390 and 360 px, reading visible text cold and viewing screenshots; grep is a secondary sweep only, after the read. A player control change is verified in a real browser at phone width by doing what the user did: resume from the bottom bar, change track, move the volume slider, and confirm each one works and the state persists. Background music has a volume option only, with no mute or unmute option (Ramin's order 2026-12-13), so confirm no mute control is present. This applies to every player control, not only music. A code read is not a verification. A report without rendered evidence is invalid. (references/standing-rules.md, Render-based verification)
3. No em dashes anywhere, in the page, the plan, the notes, or any message to Ramin. (references/standing-rules.md, No em dashes)
4. Fifteen-round cap: review rounds run until a full round finds zero defects, capped at 15 rounds. After each round a fixwave fixes that round's findings and the builder's own render verification is the check. If any persona still withholds after round 15, the fixwave still runs, then the page pushes live under the default push policy and is reported "live, not converged", while going forward to final and freeze waits for Ramin's call. A held tutorial does not block the batch's other tutorials from landing. (references/review-rounds.md, Fifteen-round cap) Rule 2 sets the floor at 3, so at least 3 rounds unless Ramin says different. See Rule 2 in local-default-process for the floor reading and the scope.
5. Six gates: first-use, examples, concept-before-algorithm, intuition, visual organization, restate. (references/standing-rules.md, Six gates)
6. Live, not converged: a page that goes live after its cold build reviews is reported as "live, not converged" until a full fresh multi-auditor round finds zero pattern instances anywhere. (references/review-rounds.md, Live not converged)
7. Placement guard: after every ingest commit, confirm every previously placed walkthrough mp3 is still in the tree before pushing to main; never push an ingest commit whose tree drops a live walkthrough audio. (references/walkthrough-handoff.md, Placement guard)
8. No-questions order: decide and proceed; report what was decided. Do not put decisions to him as options. (references/standing-rules.md, No-questions order)
9. Publish more often: verified work goes live in chunks as it lands; a tutorial goes live as soon as its build passes render checks and each fixwave pushes as it lands; clearing all seven personas is no longer the push gate. The review gate scopes to final and freeze, not to push: "goes forward" in the review gate means going forward to final and freeze. Tell him in the website chat as each tutorial is generated and when each one is pushed live. (references/push-live.md, Publish more often)
- No session waits on Ramin's approval to generate, fix, or push work inside an authorized queue. Run as much in parallel as the load caps allow, push each verified item as soon as it passes, one push at a time, and report after it lands. Explicit stop orders still stand until he lifts them. (F-2025)
- The hourly cron reminds every active work session to go, finds blockers, clears every removable one in the same run, and reports. LLM and AI Agents tutorials run in four parallel sessions beside RL. (F-2099)
- The hourly cron assigns a concrete next task to every session, including the main session, checks for idle or stalled sessions, and immediately assigns the next queued task so no session sits idle. A finished task rolls straight into the next queued task without waiting for the hour. (F-2101)
10. Walkthrough sync rule: the podcast session builds a tutorial's walkthrough only after the website chat confirms that tutorial final, one by one in GRPO order (defined in the local-audio-walkthrough skill, references/gates-and-plan.md); once a walkthrough exists, that tutorial is not changed again, except by a sweep Ramin orders: the change-type classification governs (a link-only move continues after the fingerprint refresh; a diagram or tool change needs the targeted redo and re-verification; a prose change needs a full rewrite plus a fresh cold audit), and the do-not-change line never blocks a sweep he ordered. A page whose fingerprint moved hides the walkthrough until the fingerprint is refreshed; a rebuild is required only for a prose change, and a diagram or tool change needs only the targeted redo; a stale walkthrough never ships. When a defect class is found on in-progress pages, check finished pages for the same class. Fix a finished page's instance with a targeted page fix plus a walkthrough fingerprint refresh, with the same audio, no rebuild, and no new Drive backup, not a new review round. The page stays finished once the fix is live and the fingerprint is refreshed. (references/walkthrough-handoff.md, Walkthrough sync rule)
11. Generic-fix rule: when he flags one instance, fix the whole class everywhere and add the pattern with his words, date and a test; a fix that covers only the instance that failed is a patch. (references/standing-rules.md, Generic-fix rule)
12. Freeze stop check: frozen pages are never re-audited or edited; only Ramin reporting a problem reopens a section. (references/freeze.md, Freeze stop check)
13. Default process, for any skills: unless he says something different, search thoroughly with multiple agents first when it is the first time, plan with multiple agents and adversarial review with fix rounds at the default of 10, then implement and review for at least 3 rounds, and communicate with the sessions that own related work without being asked. There is no session-level cap on concurrent round coordinators. Concurrency is governed only by the VM safety caps and the CPU gate. The caps are 6 subagents total, at most 3 heavy, at most 2 heavy in one session. The gate is CPU percent, not load average or task count (Ramin's order 2026-12-13; the old load-average gate is out everywhere). Under 90 percent CPU busy, main fills sessions up to the caps. Only main monitors CPU, and sessions do not self-hold on a spike. Only if CPU busy stays over 90 percent for more than 5 minutes does main pause one session, never everyone, and the others keep going. A self-imposed cap of 2 coordinators that leaves rounds waiting while slots sit free is a defect. Full text: local-default-process.
14. The review panel follows the fixwave's core, not the default shape; a visual fixwave gets the visual angle assigned. (F-1191)
15. A frozen element carrying a known wrong word needs the freeze decision at plan time. (F-1276)
16. Count the draft's sentences against every bound the plan cites, in the plan itself, before the review. (F-1287)
17. Verify every pattern citation against the pattern list text, and when a rule's plain reading contradicts the build, name the tension and ask for the ruling in the plan instead of silently reinterpreting it. (F-1288)
18. Derive every number in a justification from the plan's stated coordinates, and read the cited text before claiming it teaches something. (F-1290)
19. A requirement must appear in the draft it governs, not only in the rule next to it; a check that would fail against the draft as written is a plan defect. (F-1294)
20. A layout deviation's consequence list must cover every downstream consumer (here the podcast session's bites), not just the visual one. (F-1295)
21. When a fix lands during a round, the reviewers must review the final page, or a focused re-check closes it. A round verdict on a superseded page does not close the work. (F-1599)
22. A review round's adjudication cannot override a standing skill rule. When a finding's fix contradicts a skill rule, the tension goes to the parent; the skill rule stands unless the parent rules otherwise. (F-1604)
23. Putting the adjudications explicitly in the review brief itself, not just in the consolidation, held the round. (F-1689)
24. Counts in a review brief must be measured on the target page, not carried from another page's ruling. (F-1712)
25. When a fixwave removes one instance of a defect class, sweep for the same class in the same neighborhood. (F-978)
26. A scope promised in an item section must match the split section (item 10's non-RL sweep had no wave). (F-1215)
27. Never defer a measurement the plan's own sources settle, and an exclusion list is complete or it misstates scope. (F-1218)
28. A wave scope that quotes a spec's anchor total must also quote the spec's page-work boundary. (F-1219)
29. A plan fix that moves a composite visual must specify the code change for EVERY part it claims to move (the ring mechanism was named, the triangle never moved). (F-1221)
30. When a reviewer's non-blocking notes concede the facts behind another reviewer's blocking finding, the coordinator should treat the finding as standing unless the concession is answered, not as a judgment split to be voted on. (F-1783)
- A review brief must describe staging state in the player's own terms (which JSONs return 200, which warning appears), not in shorthand that promises a visible bar. (F-1804)
- Review briefs should state control counts as measured-after-settle, and reviewers should re-enumerate from the settled render rather than trust the brief's inventory. (F-1931)
- A review brief should state step counts as stages (0-9) and clicks (9) separately, so reviewers' counts reconcile without adjudication. (F-1943)
- A brief's count must name what it counts (source occurrences vs rendered elements), or the reviewer measures a different thing and reports a false mismatch. (F-1949)
- State stage counts as stages and clicks separately and let the reviewer measure the lit mapping against live rather than asserting it; stepped stages need not light one line each. (F-1972)
- A new page batch diffs its head assets against a canonical page at intake, site.css and highlight.js included. Shared chrome can be dead and code one-colour while overflow, console, and stepper checks pass. (F-2130)
- A label-removal sweep reads seam openings on every card. Removing labels does not finish an equation card whose mathematics part opens with a whole-line literal reading before terms are walked. (F-2132)
- A teaching-order fixwave proves display TeX byte identity as a multiset diff against the live file, with order differences named as the ordered move, so reordering never silently rewrites mathematics. (F-2141)
- A block move is not done when the block lands. Figure numbers by position, section numbers, anchors, stepper selectors, and caption neighbours all need a census after the move, in the same verification pass. (F-2142)
- A direct push lane moves manifest rows to its branch in the same pass as the push, or the manifest becomes a rollback instruction. (F-2145)
- Every session works at full speed with no wasted time: fixing tutorials, writing transcripts, generating audio in parallel lanes, and fixing markers, rolling straight from each finished task into the next. (F-2175)
- Sessions do not send Ramin updates on every single thing. They report to the main and monitor sessions, get reminded and assigned every hour, and Ramin gets one consolidated update every hour between 8 AM and 11 PM with everything that is done. (F-2185)
- Only the main session notifies Ramin. Every other session reports to main and monitor only and sends Ramin nothing visible in its own chat. (F-2216)
- Proactively fill every free slot with tutorial fixing within the parallel-load caps, closest-to-final pages first, without waiting for Ramin to ask. The moment a page is final it goes straight to transcript generation in a parallel lane, never waiting for the hour or for his prompt. A free slot left idle while fixable pages wait is a defect. (F-2318)
Content rules, items 13 to 81: read the range your route names in references/rules.md. (full text: references/rules.md)

## Where things live

- The live site is https://raminaeye.github.io. The build tree is ~/workspace/website-fix/site-concepts-wt on branch concepts-sweep. The live tree is origin/main. The stale checkout at ~/workspace/website-fix/site is the repo root the push worktrees attach to and must not be used for builds.
- The pipeline document is ~/workspace/website-fix/HOW-TO-BUILD-A-TUTORIAL.md. The pattern register is ~/workspace/website-fix/convergence-patterns.md (P1 to P101). The freeze record is ~/workspace/website-fix/FROZEN-CATEGORIES.md and its guard is ~/workspace/website-fix/check-frozen.py. The category and page lists are ~/workspace/website-fix/category-pages.json (193 pages; key order is not the approved order).
- The push manifest and log are ~/workspace/website-fix/PUSH-MANIFEST.md and ~/workspace/website-fix/PUSH-LOG.md. The push tool is ~/workspace/custom-connectors/custom.github-pat/bin/gh_push.py. The token lives in the Secure Vault as custom.github-pat.
- The writing standard is ~/workspace/custom-skills/local-tutorial-writing/SKILL.md. The verification method is ~/workspace/custom-skills/local-testing-craft/SKILL.md. The walkthrough detail is the local-audio-walkthrough skill. The NotebookLM detail is the local-notebooklm-episodes skill. The paper playbook is ~/workspace/custom-skills/local-paper-deep-dive/SKILL.md.

## Pointer list

- references/start-and-intake.md: read this when starting a new topic or settling its intake note.
- references/plan-and-review.md: open and read the tutorial-writing skill file in full first for the plan and plan-review standard, then read this when writing a plan or running its plan reviews with three cold reviewers (adversarial, default 10 rounds).
- references/build.md: read this when building a page on concepts-sweep.
- references/review-rounds.md: read this when running the seven-persona review rounds.
- references/fixwaves.md: read this when fixing a round's findings.
- references/push-live.md: read this when pushing a verified page live.
- references/walkthrough-handoff.md: read this when placing a walkthrough after the page is final.
- references/notebooklm-placement.md: read this when placing a NotebookLM episode link on the page.
- references/section-pdf.md: read this when building a section PDF.
- references/freeze.md: read this when freezing a section or checking whether a page is frozen.
- references/rules.md: read this when you need a numbered content rule, items 13 to 81; read the range your route names.
- references/standing-rules.md: read this when you need the full text of a rule that governs every stage.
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
