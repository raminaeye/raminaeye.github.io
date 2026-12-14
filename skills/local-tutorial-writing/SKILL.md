# Tutorial Writing: The Canonical Standard for raminaeye.github.io

How to write, revise and plan tutorials, diagrams and interactive tools for Ramin's site. This skill is the canonical home of the writing rules, and MEMORY.md keeps project state and a pointer here.

Rules come from his feedback, dated and quoted in the reference files. A threshold that agents set to make a rule checkable is labeled "default audit threshold (agent-set), not Ramin's words", with his actual words beside it. The audit tests live in ~/workspace/website-fix/convergence-patterns.md (P1 to P93 as of 2026-11-25, plus the 2026-11-20 teaching rules in rule 19 and the 2026-11-21 equation explanation rules in rule 20 below, which the P49 note in the pattern file now also states in full), the defining home of every measured constant. A few constants are restated here for convenience and must match the patterns file.


## Top rules (Ramin, 2026-12-14)

- Equation explanation: dropdown under each equation, minimized by default, like rl-policy-gradients.html.
- Figure explanation: same dropdown pattern, minimized by default.
- Chronological order: never use a thing before explaining it.
- Concepts, not specific things: no Udacity, no repository mentions.
- Large vertical figures: compact subplot grids, for example 2 by 3, where panels allow.
## Stop-checks, before any route

- Installs, dataset downloads or model downloads would be needed: stop (Hugging Face stop order, 2026-11-01). Code need not be run. Check it by reading (his words, 2026-11-01 17:38: "you dont need to run codes we're just doing small toy examples").

- A bulk rename of existing label-and-colon headings is next: stop. It needs his explicit ruling. Check MEMORY.md for it before renaming existing headings in bulk. New and revised text never adds them.

- Anything would be deleted or overwritten irreversibly and he has not asked for it: stop and ask (the local_irreversible_action_guard skill). A page would move between categories and he has not asked for that move: stop and ask (agent default, not Ramin's words, references/structure-and-series.md, Series 5). No approval waiver covers these (references/process.md, Plan 2).

- He set a stop or push boundary ("start the push in the next round", "stop after next round"): obey it literally, whatever the verdict at that point.

- Text would be framed as his voice, his personal take or his experience, and none of his material exists for it: stop and ask. General teaching material written from sources needs no material from him (references/writing.md, Voice 2).

## Route by task

- **PLAN or BUILD a new page or series.** Plan carefully (his 2026-11-02 12:47 words: "you need to plan this out way more carefully"). Read references/structure-and-series.md, references/writing.md, references/equations-and-code.md, references/diagrams-and-tools.md, then references/process.md. Read them before the plan. The failure this prevents is a plan that contradicts a standing rule. The route ends with the cold build reviews in references/process.md.

- **REVISE an existing page** (trim, rebalance, reorganize, add tools, fix equations). Read references/writing.md and the topic files the change touches, then references/process.md. The failure this prevents is fixing one instance while the class stays broken. The route ends with the cold build reviews in references/process.md.

- **AUDIT or REVIEW.** Follow the testing-craft skill (~/workspace/custom-skills/local-testing-craft/SKILL.md) for method and evidence, and judge against convergence-patterns.md P1 to P101. Use this skill's files to understand why a rule exists. Auditors report findings and change nothing. Fixes happen in a separate fix step (the REVISE route, or the fix step of the testing-craft convergence loop), and a fresh re-audit follows the fixes.

## Always apply, whichever route

Full text moved verbatim: references/always-apply-whichever-route-1.md, references/always-apply-whichever-route-2.md, references/always-apply-whichever-route-3.md, references/always-apply-whichever-route-4.md. Read every part before acting on this section.
## Pointer list

- references/diagrams-build-geometry.md: read this when your task touches its topic, in full, before acting.
- references/diagrams-motion-controller.md: read this when your task touches its topic, in full, before acting.
- references/diagrams-patterns.md: read this when your task touches its topic, in full, before acting.
- references/diagrams-figure-explanation.md: read this when your task touches its topic, in full, before acting.

- references/always-apply-whichever-route-1.md: read this when your task touches the section it carries, in full, before acting.
- references/always-apply-whichever-route-2.md: read this when your task touches the section it carries, in full, before acting.
- references/always-apply-whichever-route-3.md: read this when your task touches the section it carries, in full, before acting.
- references/always-apply-whichever-route-4.md: read this when your task touches the section it carries, in full, before acting.


- references/structure-and-series.md: read this when you plan a page's skeleton or teaching order, judge its depth (including each section of a split page), connect a concept to related pages on the site, or create, split, retitle or place pages in a series.

- references/writing.md: read this when you write or trim prose, headings, terms or formatting, or decide whose voice a passage is in.

- references/equations-and-code.md: read this when you add, rewrite or check an equation card or a code snippet. Its item 7 (no numeric examples) wins over any older wording in the same file that asks for a concrete example.

- references/diagrams-and-tools.md: read this when you add, redraw or check a diagram, a paper figure or an interactive tool, its caption, its animation or its phone fit.

- references/process.md: read this when you plan, review, build, re-review, converge or push any tutorial work.

## When something fails

- Report which step failed (plan, review, build, re-review, push) in plain words with the evidence path.

- Report a page as built only when its built file exists and rendered. A plan, however revised, is reported as a plan.

- Never call a page converged or reviewed when its last fixes had no fresh reviewer.

- Fix the class, not the instance, and update this skill, the pattern file and the brief in the same pass, deleting superseded text.

## Available connectors

- Use `muse.connector_search` to find other connectors and `muse.skill_search` to find related skills.

- If nothing here fits, look on the web for a maintained API or MCP server and set it up with [Custom Connectors and MCPs](/opt/muse/skills/custom-connector-setup/SKILL.md), or build a custom connector.

## Alternatives for better results

- Read the actual paper or source page before planning a tutorial section, since search snippets are scouting, not planning.

- Pilot a site-wide rule change on two pages and get a cold review before sweeping every page, as the LaTeX change did on eigen-svd and cagrad.
