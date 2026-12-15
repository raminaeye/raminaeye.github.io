---
name: local-notebooklm-episodes
description: Manage, review, and place NotebookLM audio overview episodes when generation is explicitly enabled.
---

# NotebookLM Episodes

## Purpose

Build a NotebookLM episode for one tutorial, from the Customize note to the live link on the page. The episode is a conversation between Maya, Dev, and Sam that teaches the tutorial's ideas from the page alone.

The format, the note rules, and the gates below come from the podcast session's runbook and the episodes the user approved, with the BLIP-2 episode as the reference. NotebookLM work is stopped at his order, except the GRPO-chain lift of 2026-11-29 19:00 CET (RL Basics and RL Method Families episodes were generated under that resumed scope; the broader queue of 96 is still paused), so this skill is a dormant record for the broader queue until he orders a resume.

## Stop-checks

- STOP. NotebookLM work is STOPPED at the user's order 2026-11-26, lifted for the GRPO-chain RL tutorials only on 2026-11-29 at 19:00 CET: RL Basics and RL Method Families episodes were generated under that resumed scope; the broader queue of 96 is still paused.
- **An episode starts when the transcript is ready.** A NotebookLM episode starts when its walkthrough transcript is ready, not when the walkthrough is live. Review-rounds-done alone is not ready. "Final" means review rounds done and nothing queued against it, not never-change again: a problem the user reports on a page reopens it. A remake waits for the same bar as a first episode, even if the tutorial already carries an older live NotebookLM episode. Do not generate, regenerate, or place anything outside the lifted scope until the user explicitly orders a resume. The queue (96 items) is paused, the notebooklm-rl-coverage-redo cron is PAUSED since 2026-11-25 09:31 CET, and "N of 96 done" tracking is frozen.
- Never delete a notebook, source, or podcast, except where the user has ordered the deletion with named targets, as in the one-intended-audio rule (delete the extra copies once a winner is verified; full text: references/generation-the-queue.md, generation-pick.md). Never regenerate notebook 20 or podcast 1793. Do not touch notebooks 19 to 27 except the authorized remakes. Always ask before remaking a finished Space episode. (full text: references/standing-rules.md)
- Never touch the Policy Gradients notebooks: the old notebook 2961d24c (holds the fix tries) and the current notebook d7e504a6 ("[RL][8]Policy Gradients: REINFORCE, Actor-Critic and PPO"). (full text: references/placement-and-links.md)

## Routes
Full text: references/routes-detail.md. Read it when this section applies, mandatory for routes naming it.
## Always-apply
Full text: references/always-apply-detail.md. Read it when this section applies, mandatory for routes naming it.
## Where things live

- The podcast session's work directory: <workspace-path>
- The runbook, historical source, superseded in whole because it assumes generation is active: <workspace-path>
- The queue: <workspace-path>
- The Research Notebook Space: slug research-notebook.
- The parallel-load skill: <workspace-path>
- The audio-walkthrough skill, a separate product, for walkthrough work: <workspace-path>
- The tutorial-writing skill, the writing standard: <workspace-path>
- The testing-craft skill, the verification method: <workspace-path>
- The tutorial-pipeline skill, the build process: <workspace-path>

## Pointer list

- references/notes-and-splits.md: read this when writing or fixing a NotebookLM note, or when checking the steering text against the Customize cap and the note against the section list.
- references/constants.md: read this when you need a number, threshold, cap, or exact string and its single home.
- references/format-and-content.md: read this when setting the episode format, the content direction, or the length aim and ladder.
- references/generation-the-queue.md, generation-pick.md: read this when running the queue, creating a notebook, adding a source, or calling generatepodcast.
- references/gates-and-verification-verify-the-script-before-any-audio-opening.md, gates-and-verification-verify-the-script-before-any-audio-middle.md, gates-and-verification-gates-all-on-the-same-audio.md: read this when verifying a script or an audio, or when deciding whether an episode may be saved.
- references/placement-and-links.md: read this when placing an episode link on a page, or when reporting a done or flagged item.
- references/standing-rules.md: read this when starting a NotebookLM session, or when a rule about memory, style, scratch, or infrastructure is in doubt.

## Failure rules

- If the stop-check says the work is stopped, do not generate, regenerate, or place anything. A stopped queue is not a paused run to resume on your own.
- Never delete a notebook, source, or podcast, except where the user has ordered the deletion with named targets, as in the one-intended-audio rule.
- Never place a link that has not been verified live. A failing link does not go up.
- If two items in a row end flagged or blocked, say something is broken and what failed, write a HOLD lock, and stop.
- If the Space itself is broken, mark the item blocked, tell the user plainly what failed, and stop.
- A save is never the end of the job. Verify the link live after placement, then report.

## Pointer list, continued
- references/always-apply.md: Always-apply. Read when your task touches always-apply, mandatory for routes naming it.
