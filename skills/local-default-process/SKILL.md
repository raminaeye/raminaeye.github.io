# Default Process

## Purpose

- Follow this skill for any skills work unless Ramin says something different. It sets the default way to search, plan, implement, and review, and the default way to keep every session in sync.

## Routing

Two task types: building a tutorial, and fixing a wrong count in a shared skill. The routing table is small and is written down here before any rule text, because the fresh-agent tests are scored against it. Brief 1 tests the build task type: the Rule 2 read before planning, and the parallel-load read before spawning. Brief 2 tests the fix task type: the Rule 1 read when the work touches another session shared skill. The agent opens the Rule 1 reference, states the Rule 1 trigger, and sends the finding to the owning session. It does not plan a fix, because the fix is the owning session work.

- Read the Rule 2 reference before planning any first-time work. The read happens before the plan is written, not after. The build itself follows local-tutorial-pipeline.

- Read the Rule 1 reference when work touches another session or a shared skill. Touching means sending feedback, receiving feedback, handing work over, or changing a rule another session relies on.

- Read local-parallel-load before spawning agents. The caps there bound every multi-agent step, and no step spawns without a load check first.

- Open the Rule 2 reference first when the record does not show whether the work is first time, then decide. The when-in-doubt rule fires at the routing step, not only at the planning step. For the fix task type the Rule 1 read comes first and Rule 2 does not apply: do not search or plan a fix.

## Rule 1: Communicate across sessions

- Send feedback on your own initiative when your own work trips a finding in another session work or in a shared skill. After every review round, plan or build, each session mines its round's findings for the generic lesson behind each one and sends the parent a short lessons note naming the round, the finding, the generic lesson, and whether it is already a skill rule. The parent verifies each lesson first hand against the live skills and the run log, files the new ones as the next round's items, and plans the amendment. Sessions report lessons. They never file numbers themselves and never edit a skill file. A finding is a concrete defect, contradiction, or missing rule backed by first-hand evidence that changes what the other session should do.

- Send anything another session must act on as a file plus a message naming the file. A handoff alone is not a delivery and a memory entry alone is not a delivery.

- Send the finding to the session that owns the work. The parent stays the hub for Ramin calls, arbitration, pushes, HOLD lifts, Space calls, review-round spawning, and slot assignment.

- Tell Ramin and tell the owning session each in its own channel when both are owed. Telling one is not telling the other.

## Rule 2: Default process for first-time work

- Search thoroughly with multiple agents first when the work is first time for any skills. Use at least 2 agents for the search and open the live sources, not search snippets alone.

- Plan with multiple agents and adversarial review. Fix the plan for up to 10 rounds, capped at 15 rounds, and stop early when a full round finds zero issues. Plan-writing lessons from review rounds go back into how plans are written, per local-authoring-skills.

- Implement the plan and review the work for at least 3 rounds. Run all 3 rounds even when the first round finds zero issues.

- Follow this process unless he says something different. His words govern for that task and the override is recorded with his words and their date. "Wrap up" means finish, not stop. When Ramin says wrap up, drive the work to completion, never read it as a stop, a hold, or a pause.

## Related skills

Subagent caps: the caps in local-parallel-load bound all multi-agent work. Full text: local-parallel-load.

Skill creation and no-loss refactor: follow the creation path and the no-loss protocol in local-authoring-skills when creating or changing a skill. Full text: local-authoring-skills.

## References

- Read references/rule-1-cross-session-communication.md when work touches another session or a shared skill.

- Read references/rule-2-default-process.md when planning first-time work or deciding whether work is first time.

- Read skill.yaml for the name, title, description, category, and prompt setting of this skill.

## Available connectors

- Use `muse.connector_search` to find other connectors and `muse.skill_search` to find related skills.

- If nothing here fits, look on the web for a maintained API or MCP server and set it up with [Custom Connectors and MCPs](/opt/muse/skills/custom-connector-setup/SKILL.md), or build a custom connector.
