---
name: local-parallel-load
description: Decide how many subagents to run in parallel across sessions at what load, so the VM stays responsive. Use when starting parallel work, spawning reviewers or builders, running audio or render jobs, or when the load climbs. Gives the total and heavy-agent caps, the load gates, and the per-session share, scaled by CPU count.
---

# Parallel Load Rule

## Purpose
Keep the VM responsive while parallel work runs. The rule caps how many subagents run at once across all sessions, and gates spawning on the live load average. It comes from an overload where about 20 agents pushed the load to 19 and the app went unresponsive, while 4 to 6 agents held the load near 2 to 3.

## The machine
This VM has 1.5 CPUs and 6 GB of shared memory. The rule is written for it and scales by CPU count C. Load means the 1-minute load average from `uptime`.

## Caps (for C = 1.5)
- Total running subagents across all sessions: at most 6.
- Heavy subagents: at most 3 total, at most 2 in any one session. Heavy means the agent is running a browser render (Playwright/Chromium), ffmpeg, or faster-whisper.
- Light agents (writing, planning, reading, git, orchestration) count toward the total cap only.

## Load gates
Check `uptime` before spawning. Read the 1-minute load.
- Under 7 (green): spawn up to the caps. Set by Ramin 2026-11-30: allow work until the load is 7, hold off above 7.
- 7 to 8 (yellow): spawn nothing new. Let current work finish.
- Over 8 (red): close running agents down to 2 to 3 total, keeping the most advanced work. Spawn nothing until the load is back under 7.

## Sharing across sessions
The caps are global, not per session. N sessions share the 6 total and 3 heavy slots. No session holds more than 2 heavy slots. When sessions compete, the main agent assigns slots; a session holding 2 heavy slots yields to one holding none.
Default process, for any skills: unless he says something different, search thoroughly with multiple agents first when it is the first time, plan with multiple agents and adversarial review with fix rounds at the default of 10, then implement and review for at least 3 rounds, and communicate with the sessions that own related work without being asked. Full text: local-default-process.

## Session hard constraints (override the caps where stricter)
- Podcast (audio walkthroughs): loads and syntheses one at a time, always. The Space backend runs them sequentially and its pool times out under parallel load. Transcript writers and prep run in batches of 2 to 3.
- Website (tutorial reviews): one child at a time per coordinator, at most 2 coordinators running.

## Scaling to another machine
On a machine with C CPUs: total cap 4C, heavy cap 2C, green under 3C, red over 5C. For C = 1.5 the formula gives 6, 3, under 5, over 8, but the live gates above are Ramin's 2026-11-30 order (green under 7), which supersedes the formula's numbers on this VM.

## Failure rules
- Never spawn without checking the load first.
- Never let one session take all the heavy slots.
- When the load is red, close agents; do not wait for the wave to finish.
- A cap is a ceiling, not a target. Fewer agents is fine.
