---
name: local-notebooklm-episodes
description: 'Build a NotebookLM episode for a tutorial, from note to live link: write the Customize note, generate the episode, verify the script and audio, and place the link on the page. Use when Ramin orders NotebookLM work resumed, when writing or fixing a NotebookLM note, when generating or verifying an episode, or when placing or checking a NotebookLM link. NotebookLM work is STOPPED at his order except the GRPO-chain lift of 2026-11-29; this skill stays dormant for the broader queue until he explicitly orders a resume.'
---

# NotebookLM Episodes

## Purpose

Build a NotebookLM episode for one tutorial, from the Customize note to the live link on the page. The episode is a conversation between Maya, Dev, and Sam that teaches the tutorial's ideas from the page alone.

The format, the note rules, and the gates below come from the podcast session's runbook and the episodes Ramin approved, with the BLIP-2 episode as the reference. NotebookLM work is stopped at his order, except the GRPO-chain lift of 2026-11-29 19:00 CET (RL Basics and RL Method Families episodes were generated under that resumed scope; the broader queue of 96 is still paused), so this skill is a dormant record for the broader queue until he orders a resume.

## Stop-checks

- STOP. NotebookLM work is STOPPED at Ramin's order 2026-11-26, lifted for the GRPO-chain RL tutorials only on 2026-11-29 at 19:00 CET: RL Basics and RL Method Families episodes were generated under that resumed scope; the broader queue of 96 is still paused.
- **An episode starts when the transcript is ready.** A NotebookLM episode starts when its walkthrough transcript is ready, not when the walkthrough is live. Review-rounds-done alone is not ready. "Final" means review rounds done and nothing queued against it, not never-change again: a problem Ramin reports on a page reopens it. A remake waits for the same bar as a first episode, even if the tutorial already carries an older live NotebookLM episode. Do not generate, regenerate, or place anything outside the lifted scope until he explicitly orders a resume. The queue (96 items) is paused, the notebooklm-rl-coverage-redo cron is PAUSED since 2026-11-25 09:31 CET, and "N of 96 done" tracking is frozen.
- Never delete a notebook, source, or podcast, except where Ramin has ordered the deletion with named targets, as in the one-intended-audio rule (delete the extra copies once a winner is verified; full text: references/generation.md). Never regenerate notebook 20 or podcast 1793. Do not touch notebooks 19 to 27 except the authorized remakes. Always ask before remaking a finished Space episode. (full text: references/standing-rules.md)
- Never touch the Policy Gradients notebooks: the old notebook 2961d24c (holds the fix tries) and the current notebook d7e504a6 ("[RL][8]Policy Gradients: REINFORCE, Actor-Critic and PPO"). (full text: references/placement-and-links.md)

## Routes

Every route reads references/standing-rules.md first; its rules bind every phase.

- NOTE. Read references/standing-rules.md first, then references/notes-and-splits.md in full and the opening aim-line wording in references/format-and-content.md:15, then write or fix the note. Existing note files carry the superseded point-aim form ("aim for about twenty minutes", 17 occurrences across 9 note files) and must not be copied as a model for the aim line; the prescribed line reads "Slow down and start from zero, no longer than about twenty-five minutes." This prevents a note that breaks the note rule, or whose steering text exceeds the Customize cap, which wastes a generation and produces an episode Ramin rejects.
- GENERATE. Read references/standing-rules.md first, then references/generation.md in full, then references/format-and-content.md in full, then references/notes-and-splits.md in full (the note rule, the 4,096 Customize cap, the split-note form), then generate. This prevents generating from a stale or wrong note, a duplicate notebook, or the wrong format, which wastes a generation and pollutes the notebook.
- VERIFY. Read references/standing-rules.md first, then references/gates-and-verification.md in full, then verify the script and the audio. This prevents saving an episode with a wrong claim, a missing section, or an over-long duration, which ships a wrong episode to the page.
- PLACE. Read references/standing-rules.md first, then references/placement-and-links.md in full, then place the link and report. This prevents placing a failing link or touching the wrong notebook, which breaks the page's audio row.

Every route also follows the always-apply block below. A route that changes something ends by verifying its own result, except the NOTE route: a first note has no script and no audio to verify, so the NOTE route ends by checking the note against the note rule instead (all four banned forms, the narrow Before-parts reversal, the 4,096 Customize cap; full text: references/notes-and-splits.md). Section coverage is not a live NOTE check: the only every-section requirement lives in the paused coverage-fix plan in references/notes-and-splits.md, and nothing regenerates until Ramin approves that plan. GENERATE ends by verifying the script and the audio through the VERIFY route; PLACE ends by verifying the link live (full text: references/placement-and-links.md). VERIFY itself ends when its checks pass and does not run itself again. A save is never the end of the job.

## Always-apply

- NotebookLM work is stopped at Ramin's order 2026-11-26, lifted for the GRPO-chain RL tutorials only on 2026-11-29 at 19:00 CET; the broader queue of 96 is still paused. Do not generate, regenerate, or place anything outside the lifted scope until he explicitly orders a resume. (full text: Stop-checks above)
- Make a podcast only when Ramin asks for one. Never generate or send an unsolicited podcast, even inside otherwise authorized work. (full text: references/standing-rules.md)
- One intended audio per notebook; delete the extra copies and keep only one intended; once a winner is verified the failed tries are deleted; no duplicate, no archive, except the redo flow's temporary "[Archived] " rename before live verification and step 12 deletion. (full text: references/generation.md)
- An existing episode is fixed by editing, never regenerated from scratch, except when no editable artifact still exists and a direct order to generate overrides it. When the notebook is deleted and unrestorable and the episode audio cannot be imported into NotebookLM as an Audio Overview, fresh generation is the only route to an episode. (full text: references/generation.md)
- At most 3 tries per episode, then stop and report. (full text: references/format-and-content.md)
- Only real accuracy problems block a save; style findings are warnings. (full text: references/gates-and-verification.md)
- The coverage gate blocks a save; the duration bound blocks a save only above 28:00. There is no minimum duration: the 12:00 minimum is removed entirely (Ramin's order 2026-11-30 22:32 and 22:34 CET). (full text: references/gates-and-verification.md)
- The new short NotebookLM shape has a floor as well as a ceiling: an episode under seven minutes is too short, not just under the cap. The aim stays 8 to 10 minutes, but seven minutes or over saves. The fix for a too-short episode is more time on the before and more plain-words intuition in the big idea, with no extra mechanism detail. (F-1813, floor revised by F-1996)
- The NotebookLM episode aim is now 8 to 10 minutes: cut detail to fit, stay high level, motivate and excite, keep the real recap. (F-1814)
- Never pad or force length to hit a duration: episodes do not need to be long, generate per this skill (Ramin's order of 2026-11-30 08:56 CET). (full text: references/format-and-content.md)
- NotebookLM links atop tutorial pages are permanent fixtures, never removed, replaced or changed, unless Ramin explicitly orders otherwise. (full text: references/placement-and-links.md)
- Every link is verified before placement and again live after; a failing link does not go up. (full text: references/placement-and-links.md)
- When Google limits generation with a suggested time, do not retry until at least 2 hours after that suggested time. (full text: references/generation.md)
- One podcast at a time, in list order; one call at a time, never in parallel; one item per run, then stop. (full text: references/standing-rules.md)
- Memory first: search memory with 2 to 3 phrasings and read the relevant hits before substantive work. (full text: references/standing-rules.md)
- No em dashes anywhere. (full text: references/standing-rules.md)
- Scratch files go under ~/.cache, never /tmp. (full text: references/standing-rules.md)
- Default process, for any skills: unless he says something different, search thoroughly with multiple agents first when it is the first time, plan with multiple agents and adversarial review with fix rounds at the default of 10, then implement and review for at least 3 rounds, and communicate with the sessions that own related work without being asked. Full text: local-default-process.

- The NOTE route must require a written prompt plan before the note is written, with a review checklist, and the plan must be checked before generation. (F-1673)
- When the episode runs long, cut the mechanism detail, never the before or the recap. (F-1678)
- The note must rule out teaching a mechanism the teaching notes do not name, or the page source must be limited, because the page source lets the hosts re-add detail the teaching notes cut. (F-1679)
- The steering must rule out a reflective passage before the recap as well as after it. (F-1680)
- A steering clause that names a topic and bans its old phrasing does not carry the topic's content; when a fix bans symbols, the steering must also carry the plain-words replacement sentence, or the topic is left to the source alone, which try 1 proved insufficient. (F-982)
- When spot-checks are restructured between tries, re-run the check-to-part coverage map; a restructure that adds new checks can silently drop old checks. (F-983)
- The brief body is not episode input; a plain-words claim stated only in the brief body, not in the steering or a source, does not reach the episode. (F-984)
- A numbers-inventory divergence paragraph must account for all differences, not just the ones the current fix touches. (F-985)
- A quote that trims a word must be marked as a trim ("stated as") or quoted in full. (F-986)
- Richer sources overshoot hard. When a NotebookLM try runs far over, cut the teaching notes and Series context and lower the aim together. Either lever alone was not enough on GRPO. (F-2138)
- The hosts may name a second mechanism beyond the one named mechanism when the tutorial's own story needs it, even with the ban in the steering. Treat it as a style warning, not a save blocker, when duration and accuracy pass. (F-2139)
- Episode size needs no approval. Push verified NotebookLM episodes without asking about duration. (F-2156)

## Where things live

- The podcast session's work directory: ~/workspace/goals/tutorial-podcasts-in-the-research-notebook/hidden_files/work/.
- The runbook, historical source, superseded in whole because it assumes generation is active: ~/workspace/goals/tutorial-podcasts-in-the-research-notebook/hidden_files/RUNBOOK.md.
- The queue: ~/workspace/goals/tutorial-podcasts-in-the-research-notebook/hidden_files/queue.tsv.
- The Research Notebook Space: slug research-notebook.
- The parallel-load skill: ~/workspace/custom-skills/local-parallel-load/SKILL.md.
- The audio-walkthrough skill, a separate product, for walkthrough work: ~/workspace/custom-skills/local-audio-walkthrough/SKILL.md.
- The tutorial-writing skill, the writing standard: ~/workspace/custom-skills/local-tutorial-writing/SKILL.md.
- The testing-craft skill, the verification method: ~/workspace/custom-skills/local-testing-craft/SKILL.md.
- The tutorial-pipeline skill, the build process: ~/workspace/custom-skills/local-tutorial-pipeline/SKILL.md.

## Pointer list

- references/notes-and-splits.md: read this when writing or fixing a NotebookLM note, or when checking the steering text against the Customize cap and the note against the section list.
- references/constants.md: read this when you need a number, threshold, cap, or exact string and its single home.
- references/format-and-content.md: read this when setting the episode format, the content direction, or the length aim and ladder.
- references/generation.md: read this when running the queue, creating a notebook, adding a source, or calling generatepodcast.
- references/gates-and-verification.md: read this when verifying a script or an audio, or when deciding whether an episode may be saved.
- references/placement-and-links.md: read this when placing an episode link on a page, or when reporting a done or flagged item.
- references/standing-rules.md: read this when starting a NotebookLM session, or when a rule about memory, style, scratch, or infrastructure is in doubt.

## Failure rules

- If the stop-check says the work is stopped, do not generate, regenerate, or place anything. A stopped queue is not a paused run to resume on your own.
- Never delete a notebook, source, or podcast, except where Ramin has ordered the deletion with named targets, as in the one-intended-audio rule.
- Never place a link that has not been verified live. A failing link does not go up.
- If two items in a row end flagged or blocked, say something is broken and what failed, write a HOLD lock, and stop.
- If the Space itself is broken, mark the item blocked, tell Ramin plainly what failed, and stop.
- A save is never the end of the job. Verify the link live after placement, then report.
