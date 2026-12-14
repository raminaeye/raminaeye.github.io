---
name: local-parallel-load
description: Decide how many subagents to run in parallel across sessions at what load, so the VM stays responsive. Use when starting parallel work, spawning reviewers or builders, running audio or render jobs, or when CPU climbs. Gives the total and heavy-agent caps, the CPU gates, and the per-session share, scaled by CPU count.
---

# Parallel Load Rule

## Purpose
Keep the VM responsive while parallel work runs. The rule caps how many subagents run at once across all sessions, and gates spawning on CPU percent. It comes from an overload where about 20 agents pushed the load to 19 and the app went unresponsive, while 4 to 6 agents held the load near 2 to 3.

## The machine
This VM has 1.5 CPUs and 6 GB of shared memory. The rule is written for it and scales by CPU count C. CPU busy percent from top, 100 minus idle.

## Caps (for C = 1.5)
- Total running subagents across all sessions: at most 6.
- Heavy subagents: at most 3 total, at most 2 in any one session. Heavy means the agent is running a browser render (Playwright/Chromium), ffmpeg, or faster-whisper.
- Light agents (writing, planning, reading, git, orchestration) count toward the total cap only.

## CPU gates
Check CPU percent before spawning. Ramin order 2026-12-13.
- Under 90 percent busy: main fills sessions with tasks up to the caps.
- Over 90 percent busy sustained over 5 minutes: main pauses one session only and the other sessions keep going. Spikes are fine and sessions do not self hold.

## Sharing across sessions
The caps are global, not per session. N sessions share the 6 total and 3 heavy slots. No session holds more than 2 heavy slots. When sessions compete, the main agent assigns slots; a session holding 2 heavy slots yields to one holding none.
Default process, for any skills: unless he says something different, search thoroughly with multiple agents first when it is the first time, plan with multiple agents and adversarial review with fix rounds at the default of 10, then implement and review for at least 3 rounds, and communicate with the sessions that own related work without being asked. Full text: local-default-process.

## Session hard constraints (override the caps where stricter)
- Podcast (audio walkthroughs): loads and syntheses one at a time, always. The Space backend runs them sequentially and its pool times out under parallel load. Transcript writers and prep run in batches of 2 to 3.
- Website (tutorial reviews): one child at a time per coordinator, at most 2 coordinators running.

## Scaling to another machine
On a machine with C CPUs: total cap 4C, heavy cap 2C, CPU gate 90 percent busy on any machine.

## Failure rules
- Never spawn without checking CPU percent first.
- Never let one session take all the heavy slots.
- Main only monitors CPU. Sessions do not self hold on spikes.
- Main keeps sessions filled until the sustained 90 percent limit or the caps are reached.
