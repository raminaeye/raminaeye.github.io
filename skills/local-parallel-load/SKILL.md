---
name: local-parallel-load
description: Decide how many subagents to run in parallel across sessions at what load, so the VM stays responsive. Use when starting parallel work, spawning reviewers or builders, running audio or render jobs, or when CPU climbs. Gives the CPU gate, heavy start staggering, and the per-session share, scaled by CPU count.
---

# Parallel Load Rule

## Purpose
Keep work moving fast with no idle time, without overloading the machine so nothing gets done. Ramin order 2026-12-13 and 2026-12-14.

## The machine
This VM has 1.5 CPUs and 6 GB of shared memory. CPU busy percent from top, 100 minus idle.

## CPU gate
Check CPU percent before spawning heavy work.
- Limit is 90 percent CPU busy sustained over 5 minutes, not 80 percent and not load average.
- Under that limit, sessions go. Main fills sessions with tasks until the limit.
- A subagent count over 6 by itself is not a reason to sit idle while CPU is under the limit.
- Spikes are fine. Sessions do not self hold on spikes.
- Only main monitors CPU. If CPU busy stays over 90 percent for more than 5 minutes, main pauses one session only and the other sessions keep going.

## Heavy work
Heavy means browser render (Playwright/Chromium), ffmpeg, faster-whisper, or synthesis.
- Keep heavy starts staggered, at most 2 new heavy starts per dispatch check, so lanes never spike together.
- RL audio first on a true heavy conflict.
- Never duplicate coordinators. Recover a quiet coordinator from its files instead of spawning a second one.

## Sharing across sessions
Every session keeps a queue three tasks deep and rolls into the next task without asking. A finished task starts the next queued task at once. When sessions compete for heavy starts, main assigns them.
Default process, for any skills: unless he says something different, search thoroughly with multiple agents first when it is the first time, plan with multiple agents and adversarial review with fix rounds at the default of 10, then implement and review for at least 3 rounds, and communicate with the sessions that own related work without being asked. Full text: local-default-process.

## Session hard constraints
- Podcast (audio walkthroughs): loads and syntheses one at a time in the Space backend. Transcript writers and prep run in batches of 2 to 3.
- Website (tutorial reviews): one child at a time per coordinator, at most 2 coordinators running.

## Failure rules
- Never spawn heavy work without checking CPU percent first.
- Main only monitors CPU. Sessions do not self hold on spikes or on a subagent count while CPU is under the limit.
- Main keeps sessions filled until the sustained 90 percent limit.
