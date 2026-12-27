# VM Parallel Load, RAM Gate, and Responding-Error Guard

## Contents

- [VM Profile and Light vs Heavy Work](#vm-profile-and-light-vs-heavy-work)
- [90% Sustained CPU Gate](#90-sustained-cpu-gate)
- [Real-Pressure Heavy-Start Guard (No MemAvailable-Only Holds)](#real-pressure-heavy-start-guard-no-memavailable-only-holds)
- [Memory vs Storage vs Cache Reporting Separation](#memory-vs-storage-vs-cache-reporting-separation)
- [Three-Task Session Queues and Hard Concurrency Caps](#three-task-session-queues-and-hard-concurrency-caps)
- [Responding-Error Guard](#responding-error-guard)

## VM Profile and Light vs Heavy Work

The shared host VM runs on constrained hardware (`1.5` CPUs and `6 GB` shared RAM). Token work and server compute contend for different resources and must never be scheduled as identical tasks:

| Work Class | Examples | Concurrency Rule |
|---|---|---|
| **Light (token-bound)** | Reading source files, planning, writing transcripts or NotebookLM notes, classifying diffs, reviewing prose/math | Keep parallel light lanes full at all times so progress never stalls |
| **Heavy (VM-bound)** | Headless Chrome / Playwright renders, TTS / audio synthesis, `faster-whisper` transcription, `ffmpeg` encoding/splicing, large repo builds | Gate on real pressure only (load `< 10`, CPU `<= 90%`, PSI, swap, RSS, no stale Chrome); serialize `1` heavy lane, batch renders at `workers=1` |

## 90% Sustained CPU Gate

Measure CPU busy percentage as `100 - idle` from `top` or `vmstat` (reading `iowait`, free RAM, swap, and blocked process counts alongside CPU so I/O stalls are visible):

1. **Ceiling:** The CPU gate is **`90%` CPU busy sustained continuously over `5` minutes** (not `80%`, not a brief spike, and not load average).
2. **Sole owner (`main`):** **Only the coordinator (`main`) monitors CPU and pauses sessions.** Worker sessions never self-hold on temporary CPU spikes or because total subagent count exceeds `6` while sustained CPU busy remains under `90%`.
3. **Fill below the gate:** Under `90%` sustained CPU busy, `main` keeps worker sessions filled with work.
4. **Pause `1` session at a time:** If CPU busy stays above `90%` for more than `5` consecutive minutes, `main` pauses **exactly `1` session** while all other sessions continue running. Re-measure over the next `5`-minute window before pausing another session.

## Real-Pressure Heavy-Start Guard (No MemAvailable-Only Holds)

**`MemAvailable < 1 GB` alone NEVER holds work.** Host virtio-balloon reclaim routinely takes back `2–2.95 GB` while memory pressure (`PSI avg10`) stays `0.00`, causing `MemAvailable` to swing `~350 MB–1.25 GB` at idle. Balloon reclaim is host reclaim, not a memory leak.

Hold new heavy starts (TTS, `faster-whisper`, `ffmpeg`, headless Chrome/Playwright) **ONLY** when one or more real-pressure conditions hold:
- **Load average:** `>= 10`.
- **Sustained CPU:** `> 90%` busy continuously for `5` minutes.
- **Memory pressure (PSI):** `some avg10 >= 5` or `full avg10 >= 1`.
- **Swap activity:** Active swap-in/swap-out or growing swap used.
- **Process hygiene / RSS:** Any stale Chrome process present, or total non-daemon process RSS `> 2 GB`.

When none of those hold:
- Proceed with **one heavy lane serialized**; batch browser renders at `workers=1` and recheck Balloon, PSI, swap, and top RSS between batches.
- **Never hold light refills:** Light queue refills, planning, transcript drafting, diff classification, and feedback prep run at full speed.
- **Unconditional browser cleanup:** Close every browser process group on success, failure, and timeout (`0` stale Chrome processes).

## Memory vs Storage vs Cache Reporting Separation

Every status and cleanup report MUST keep these three categories strictly separate (mixing them is a failed report):
- **Memory (RAM):** Report `MemAvailable`, Balloon reclaim, PSI `some`/`full avg10`, swap used & swap activity, and top process RSS.
- **Storage (Disk):** Report `df` before and after any cleanup with filesystem, size, used, available, and percent used named.
- **Cache (Regenerable files only):** Clean only agreed safe classes, naming bytes freed and every skipped item with its reason. Never call disk cache memory, never call Balloon reclaim a leak, never report storage freed as memory recovered, and never delete unique work as cache.

## Three-Task Session Queues and Hard Concurrency Caps

- **3-task-deep queues & flat-usage refill rule:** Every worker session maintains a queue **`3` tasks deep** and rolls into its next queued task immediately on completion. If weekly token usage stays flat across `2` consecutive checks (or below pace for `1` hour) while under the token limit, `main` wakes **`>= 4` idle lanes** on **distinct useful light work** (closest to final first, `3`-deep queues) and **verifies each woken lane is actively running** (a sent message is not proof; retry once, then log its exact blocker; never invent empty work for gated lanes).
- **Two-check stability stop rule (zero make-work polling):** Once **two consecutive checks** on unchanged page, sidecar, or registry SHA/hashes match, **stop all stability, recount, and meta-inventory loops immediately**. Park the exhausted lane with a `<= 5`-bullet plain-English blocker list for `main` instead of refilling queues with unchanged-byte polling.
- **Safe cache cleanup never-delete list:** Automated VM cache cleanup (`3`-day schedule) must **never delete delivered resume builds, corrections logs, staged audio trios, or dirty patches** (archive whole trees first, and never leave expired date/token targets in schedule bodies).
- **Zero duplicate coordinators:** Never spawn a second coordinator for an active or quiet lane. Recover a quiet coordinator from its saved on-disk checkpoint and output files.
- **Session-level hard caps:**
  - **Audio / Podcast lane:** Run synthesis and backend loads `1` at a time; run transcript writers and text prep in batches of `2` to `3`.
  - **Website review lane:** Run `1` child agent at a time per coordinator, with at most `2` review coordinators active concurrently.

## Responding-Error Guard

`"Sorry, I ran into a problem while responding. Please try again."` indicates that a session turn timed out under parallel dispatch queues, wake-up bursts, or I/O contention — even when raw CPU compute appears below `90%`. Prevent and recover from responding errors with five mandatory controls:

| Control | Mandatory Rule |
|---|---|
| **1. Stagger wake-ups & dispatches `1`-by-`1`** | Send `1` assignment to `1` session, wait for acknowledgement or a brief gap, then dispatch the next. Never broadcast private tasks or wake all paused sessions in the same minute. Scheduled `10`-minute and hourly jobs obey the same `1`-by-`1` stagger. |
| **2. Short file-backed briefs** | Store task state, plans, inventories, and long context in files on disk. Task briefs pass only the exact file path and short delta instructions, never pasted walls of text. |
| **3. Checkpoint before long runs** | Every session writes its exact current step, baseline file hashes, and evidence paths to its checkpoint file on disk before starting any heavy or long-running action. |
| **4. Double-digit load (`>= 10`) broadcast hold** | Load average is a turn-timeout warning signal, not a session-pause gate. Whenever 1-minute or 5-minute load average is in double digits (`>= 10`), `main` stops all new task broadcasts and new heavy starts until load drops below `10`, while running sessions finish in-flight work. |
| **5. Retry dead turn once from checkpoint** | When any session hits the responding error, `main` or monitor retries that exact assignment **once** from its on-disk checkpoint. Never ignore a dead turn and never spawn a duplicate coordinator alongside it. |
