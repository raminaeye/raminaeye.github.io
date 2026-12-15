# Default Process

## Purpose

- Follow this skill for any skills work unless Ramin says something different. It sets the default way to search, plan, implement, and review, and the default way to keep every session in sync.

## Routing
Moved to references/routing.md. Read it when your task touches routing, mandatory for routes naming it.
## Rule 1: Communicate across sessions
Moved to references/rule-1-communicate-across-sessions.md. Read it when your task touches rule 1: communicate across sessions, mandatory for routes naming it.
## Rule 2: Default process for first-time work
Moved to references/rule-2-default-process-for-first-time-work.md. Read it when your task touches rule 2: default process for first-time work, mandatory for routes naming it.
## Rule 3: Reasoning effort and delegation
Moved to references/rule-3-reasoning-effort-and-delegation-ramin-opening.md. Read it when your task touches rule 3: reasoning effort and delegation (ramin, 2026-12-09), mandatory for routes naming it.
## Related skills

Subagent caps: the caps in local-parallel-load bound all multi-agent work. Full text: local-parallel-load.

Skill creation and no-loss refactor: follow the creation path and the no-loss protocol in local-authoring-skills when creating or changing a skill. Full text: local-authoring-skills.

## References

- Read references/rule-1-cross-session-communication-session-map.md, rule-1-cross-session-communication-routing-who-to-talk-to-for-what.md, rule-1-cross-session-communication-conflict-handling.md when work touches another session or a shared skill.

- Read references/rule-2-default-process-the-rule-in-ramin-words.md, rule-2-default-process-follow-the-process-as-written.md when planning first-time work or deciding whether work is first time.

- Read skill.yaml for the name, title, description, category, and prompt setting of this skill.

## Available connectors

- Use `muse.connector_search` to find other connectors and `muse.skill_search` to find related skills.

- If nothing here fits, look on the web for a maintained API or MCP server and set it up with [Custom Connectors and MCPs](/opt/muse/skills/custom-connector-setup/SKILL.md), or build a custom connector.

## Route selection and conflicts
- Task spanning routes: union of mandatory reads, in stage order.
- No route fits: fallback to index, always-apply, nearest route. More, not less.
- Review becoming a change: switch to the change route, end in verify.
- A route naming a foreign skill home makes that home a mandatory read, in the order stated.
- Conflicts: newest Ramin order, then single-home text, then records, then live evidence.
- New rule arriving mid-task: record it for the ledger queue. Never append a dated top-rules section.
- Stop-checks name trigger, evidence, who clears, what continues, escalation.

## Always apply
- First-time work: search thoroughly with multiple agents first, unless Ramin says different.
- Plan with multiple agents, adversarial review, fix rounds at the default of 10.
- Implement, then review at least 3 rounds. Verification by someone who did not do the work.
- Send feedback to the session that owns related work on your own initiative, with a file, without being asked.
- Highest reasoning for major tasks. Main does heavy work itself when Ramin orders urgency.
- Plan each item one by one, coverage check against every ask, then execute properly.
- A sent instruction is not proof it landed. Verify each session carries the rule and is running.
- Failure exit: name the blocker and owner, keep other lanes moving, report to main.

## Routes
- FIRST-TIME: multi-agent search, plan, adversarial rounds, implement, review at least 3 rounds.
- KNOWN WORK: follow the owning skill route, keep queues full, verify landed state first hand.
- FEEDBACK: collect continuously, mine review rounds for generic lessons, send main a lessons note.
