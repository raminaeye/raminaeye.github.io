# Weekly Token Stop, Daily 3-4 AM ET Window, and Wrap Audit Record

## Contents

- [Token Limit Overrides Clock](#token-limit-overrides-clock)
- [Rule 1: 98% Weekly Token Limit Stop](#rule-1-98-weekly-token-limit-stop)
- [Rule 2: Daily 3:00 to 4:00 AM ET Hygiene Window](#rule-2-daily-300-to-400-am-et-hygiene-window)
- [Rule 3: Daily 4:00 AM ET Full-Speed Resume](#rule-3-daily-400-am-et-full-speed-resume)
- [Coordinator Authority and Session Duties](#coordinator-authority-and-session-duties)
- [Mandatory Wrap Audit Record](#mandatory-wrap-audit-record)

## Token Limit Overrides Clock

> **Explicit Rule:** *At the token limit, the ONLY allowed work is GitHub hygiene (wrapping up, pushing already-gate-passing packages, structured feedback push, branch cleanup, and listing dirty worktrees).*

- If weekly token usage is at `98%`, or remaining tokens cannot carry planned tasks, the `4:00 AM ET` resume does **not** run and zero non-hygiene work starts. Do not wait for `100%`.
- All other work (new tutorials, transcripts, audio synthesis, persona reviews, and web or repo research) waits until verified token quota is available.
- Always read actual token usage before resuming. Never invent, estimate, or assume a quota reset.

## Rule 1: 98% Weekly Token Limit Stop

Execute these steps in exact order the moment weekly usage hits `98%`:

1. **Halt new starts:** Every worker session stops starting new tasks or review rounds immediately and closes out or checkpoints its active step.
2. **Send structured wrap reports to `main`:** Each worker session sends the coordinator (`main`) two separate sections:
   - `Feedback` (verbatim user quotes with timestamps, lessons, and `work` vs `collect only` routing).
   - `Remaining task list` (ordered closest to final first, naming exact checkpoints and blockers).
3. **Run GitHub hygiene (`../github-hygiene/SKILL.md`):** `main` pushes every already-gate-passing package serially through the single push slot, verifies live bytes and rendered `1280px` / `390px` reload, audits and cleans branches and clean worktrees, lists dirty worktrees, and pushes the consolidated `feedback/FEEDBACK-REPORT.md`.
4. **Disable or hold scheduled wake-ups:** `main` disables or holds every cron/scheduled dispatch job (session checks, hourly audio, hourly status updates) so zero background triggers wake sessions during the pause.
5. **Schedule post-reset resume:** Set the restart timestamp for shortly after the known quota reset time, unless the user extends the pause. Keep all sessions idle until reset is verified.

## Rule 2: Daily 3:00 to 4:00 AM ET Hygiene Window

Every day at `3:00 AM ET`, run a full fleet hygiene pass:

1. At `3:00 AM ET`, `main` sends the daily wrap order to all active worker sessions (staggered 1-by-1 if load average is elevated).
2. Each session stops starting new work and sends `main` its structured `Feedback` and `Remaining task list` (kept strictly separate).
3. Between `3:00 AM ET` and `4:00 AM ET`, **`0` new non-hygiene work items start**. Only wrap-up reporting, serial gate-passing pushes, branch/worktree census and cleanup (`../github-hygiene/SKILL.md`), landing unique relevant unmerged branches that pass full gates, and pushing structured feedback run during this 60-minute window.
4. `main` writes the mandatory wrap audit record before `4:00 AM ET`.

## Rule 3: Daily 4:00 AM ET Full-Speed Resume

At `4:00 AM ET`, check token usage first. When verified quota is available, resume immediately at full operational speed:

1. **Zero recounting from scratch:** Resume directly from the `3:00 AM ET` remaining task lists, ordered **closest to final first**. Do not spend tokens re-deriving inventories or restarting from memory.
2. **Staggered session wake-ups:** Wake idle worker sessions **one session at a time** with a short gap and acknowledgement check between assignments (`references/vm-parallel-load.md`), prioritizing audio/RL and shared player blockers first. Never wake all sessions in the same minute.
3. **Full-speed lane fill:** Fill all parallel light token lanes (`3`-task-deep queues per session) while running heavy work serially or staggered under the VM CPU and RAM gates (`1` heavy lane when memory or load is tight). Resume at normal full pace, not a slow warm-up.

## Coordinator Authority and Session Duties

| Role | Exclusive Responsibilities | Prohibited Actions |
|---|---|---|
| Coordinator (`main`) | Issues wrap/resume orders, collects all session reports, owns the single push slot, controls scheduled jobs, writes wrap audit records, and serves as **sole reporter to the user** | Never bypasses failing gates or broadcasts simultaneous wake-ups |
| Worker sessions | Checkpoint state to disk, send structured `Feedback` + `Remaining task list` to `main`, pause promptly on wrap/limit orders, and roll through `3`-deep queues on resume | Never push directly outside `main`'s slot, never edit `skills/`, and never message the user directly during wrap |

## Mandatory Wrap Audit Record

A wrap without a written record on disk did not happen. Save every wrap record with all six required fields:

| Field | Required Contents |
|---|---|
| `1. Trigger` | Exact trigger: `98% weekly token limit` or `3:00 AM ET daily wrap` |
| `2. Usage & Reset` | Measured weekly/additional token usage percentage, reading timestamp, and known reset timestamp |
| `3. Before/After Counts` | Packages queued vs pushed; branches (`local merged`, `local unmerged`, `remote`) before and after; worktrees before and after + dirty worktrees listed with modified files |
| `4. Landed Commits` | Commit hashes pushed to `main`, live URLs, byte-match confirmation, and `1280px`/`390px` reload verdict |
| `5. Held Packages` | Every unpushed package with its exact failing gate or missing prerequisite and owning session |
| `6. Resume Condition` | Scheduled jobs disabled/held status, plus exact `4:00 AM ET` or post-reset timestamp and token check condition required before waking sessions |
