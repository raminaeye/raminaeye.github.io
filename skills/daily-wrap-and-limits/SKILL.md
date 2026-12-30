---
name: daily-wrap-and-limits
description: Enforce the 98% weekly token wrap trigger (do not wait for 100%), the daily 3:00 to 4:00 AM ET GitHub hygiene window, the 4:00 AM ET full-speed resume, wrap audit records, VM real-pressure heavy-task gates (load, CPU, PSI, swap, RSS, Balloon), Memory/Storage/Cache separation, and staggered Responding-Error guards.
---

# Daily Wrap, Token Limits, and VM Load Guards

## Quick Start (Run First)

```bash
python3 skills/skill-authoring-and-testing/tools/skill_guard.py start daily-wrap-and-limits
python3 skills/skill-authoring-and-testing/tools/skill_guard.py ack daily-wrap-and-limits <token>
python3 skills/skill-authoring-and-testing/tools/skill_guard.py gate daily-wrap-and-limits --set wrap_json=<wrap.json>
```

Govern when worker sessions pause, wrap up, run GitHub hygiene, and resume at full speed across weekly token limits, the daily `3:00–4:00 AM ET` hygiene window, and shared VM CPU/RAM capacity gates.

> **Token Limit Overrides Clock:** *At the token limit, the ONLY allowed work is GitHub hygiene (wrapping up, pushing already-gate-passing packages, structured feedback push, branch cleanup, and listing dirty worktrees).*

## Stop Checks

- **`98%` weekly token wrap trigger (do not wait for `100%`):** Start wrap-up, serial push, and branch cleanup immediately when weekly usage hits **`98%`** or remaining tokens cannot carry a task. Stop starting new work, run only GitHub hygiene, disable scheduled wake-ups, and pause until verified reset.
- **`3:00–4:00 AM ET` hygiene window:** Start `0` new work items between `3:00 AM ET` and `4:00 AM ET`. Only wrap-up reporting, serial pushes, feedback collection, and branch cleanup run in this hour.
- **VM overload guard (real pressure only — never `MemAvailable < 1 GB` alone):** Hold heavy starts ONLY on `load >= 10`, CPU `> 90%` sustained `5 min`, PSI `some avg10 >= 5` or `full avg10 >= 1`, active/growing swap, stale Chrome, or non-daemon RSS `> 2 GB`. Balloon reclaim is host RAM reclaim, not a leak. Keep **Memory**, **Storage**, and **Cache** strictly separate in every report.

## Routing Table

| Task | Read in full before acting | Done when |
|---|---|---|
| Hit `98%` weekly token limit or low remaining quota | `references/wrap-and-token-rules.md`, `../github-hygiene/SKILL.md` | Sessions wrapped, hygiene pushed, wake-up jobs disabled/held, wrap record written, all work paused until verified reset |
| Run daily `3:00 AM ET` wrap-up | `references/wrap-and-token-rules.md`, `../github-hygiene/SKILL.md` | All session feedback + remaining lists collected, ready packages pushed serially, branches cleaned, wrap record saved |
| Run daily `4:00 AM ET` or post-reset full-speed resume | `references/wrap-and-token-rules.md`, `references/vm-parallel-load.md` | Real token headroom verified, sessions woken 1-by-1 from 3 AM remaining lists (closest to final first), queues 3-deep |
| Schedule parallel subagents, heavy tasks, or recover a dead turn | `references/vm-parallel-load.md` | CPU/RAM/load gates obeyed, assignments staggered 1-by-1 with file briefs, dead turn retried once from checkpoint |

## Always Apply

1. Check real token usage before starting or resuming work; never invent or assume token availability (`references/wrap-and-token-rules.md`).
2. At `98%`+ usage, skip the `4:00 AM ET` resume and restrict all activity strictly to GitHub hygiene (`references/wrap-and-token-rules.md`).
3. The coordinator (`main`) issues wrap orders, owns the single push slot, disables wake-up jobs during token pauses, and is the sole reporter to the user (`references/wrap-and-token-rules.md`).
4. Worker sessions report only to `main`, submitting `Feedback` strictly separate from `Remaining task list` with blockers named (`references/wrap-and-token-rules.md`).
5. Resume at `4:00 AM ET` directly from the `3:00 AM ET` remaining task lists, ordered closest to final first, with zero recounting from scratch (`references/wrap-and-token-rules.md`).
6. Write the mandatory 6-part wrap audit record on every wrap; a wrap without a saved record did not happen (`references/wrap-and-token-rules.md`).
7. Only `main` monitors the `90%` CPU busy sustained `5 min` gate (`100 - idle`) and pauses `1` session at a time; sessions never self-hold on spikes (`references/vm-parallel-load.md`).
8. Never hold work on `MemAvailable < 1 GB` alone (host Balloon reclaim swings `MemAvailable`). Hold heavy starts only on real pressure (`load >= 10`, CPU `> 90%` for `5 min`, PSI `some avg10 >= 5` / `full avg10 >= 1`, active swap, stale Chrome, or non-daemon RSS `> 2 GB`); serialize `1` heavy lane, batch renders at `workers=1`, close browsers unconditionally, and keep Memory, Storage, and Cache separate in reports (`references/vm-parallel-load.md`).
9. Keep session queues `3` tasks deep and stagger wake-ups/assignments `1`-by-`1` with acknowledgement gaps (`references/vm-parallel-load.md`).
10. Hold broadcasts when load average is `>= 10`, checkpoint before long runs, and retry a responding-error turn once from its checkpoint without duplicating coordinators (`references/vm-parallel-load.md`).

## Where Things Live

- Serial push, structured feedback, and branch cleanup execution: `../github-hygiene/SKILL.md`.
- Feedback routing (`work` vs `collect only`): `../feedback-and-governance/SKILL.md`.
- Shared feedback ledger: `feedback/FEEDBACK-REPORT.md` at the repository root.

## Pointer List

- `references/wrap-and-token-rules.md`: Read when handling the `98%` weekly token trigger, the `3:00–4:00 AM ET` daily hygiene window, the `4:00 AM ET` full-speed resume, or writing the wrap audit record.
- `references/vm-parallel-load.md`: Read before spawning subagents, dispatching heavy server tasks, waking paused sessions, or recovering from a session responding error.

## Failure Rules

- If a scheduled job wakes a session during a `98%`+ token pause, stop immediately, perform zero work, alert `main`, and disable the offending schedule.
- If a session hits the responding error (`"Sorry, I ran into a problem while responding. Please try again."`), `main` or monitor retries the exact assignment once from its saved checkpoint and never spawns a second coordinator.
