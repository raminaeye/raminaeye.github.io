# Placement and links

## Audio

Only after a pass. Synthesize the audio parts one at a time in order with `synthesizeaudiopart`, then `finalizeaudio`. Set status audio_done.

## Readback

Call `getnotebook` and confirm: the notebook title follows the convention, the podcast is named for that page, the audio is attached and playable, and the word count matches. Set status done only after all four confirmations pass. If a confirmation fails, do not set status done: leave the status as it was, flag or block the row with the defect written in its notes. Readback runs for a duration-waived row too: the waiver waives duration only, so the duration confirmation is waived but the audio-attached-and-playable and word-count confirmations still apply, because accuracy and coverage were never checked for that audio and the episode must not be placed with unconfirmed audio.

## Placing the link

A NotebookLM order covers only NotebookLM work: generation, verification, sharing, and link placement in the player map. It never authorizes changing a tutorial page's content, walkthrough, or structure. Tutorial changes need a separate, explicit order. Placement edits one map line in podcast-player.js on branch podcasts, and pushes podcast-player.js alone. The website side does the placement. When several NotebookLM episodes are verified ready, place them together in a single batch, one player-map update and one push, rather than one at a time as each verifies. Hold ready episodes for the batch instead of placing each immediately.

Every link is verified before placement and again live after. A failing link does not go up.

## Permanent links

NotebookLM links atop tutorial pages are permanent fixtures, never removed, replaced or changed by later work unless the user explicitly orders otherwise. The 2026-11-26 removal order for dqn.html, grpo.html and rl-policy-gradients.html, and the Resume podcast removal on rl.html, are such orders.

Do NOT touch the Policy Gradients old notebook 2961d24c. It holds fix try 2 "How Policy Gradients Control Modern AI" 24:44, fix try 1 "Policy Gradients From REINFORCE to PPO" 19:15, and the try-1 winner "Reinforcement Learning from REINFORCE to PPO" 19:23. The current Policy Gradients notebook is d7e504a6 ("[RL][8]Policy Gradients: REINFORCE, Actor-Critic and PPO", generated 2026-11-30 18:05 CET, episode verified PASS 18:26 CET); do NOT touch it either, it is the live notebook for the current episode.

## Log

Memory daily logs are read-only for agents: never append to `~/memory/YYYY-MM-DD.md`. For a flagged or blocked item, report it in the final report and in the message to the user (see Report below) instead. Update the goal `goal_68008bc78898` with `user_goal.create_entry` (goal_id `goal_68008bc78898`, a timeline entry for the item, with current_state "N of 96 done" with the next title); the runtime refreshes the goal's current_state pulse from the entry, so no separate update call is needed.

## Report

After every item that ends done, send the user one short message: the tutorial title, its podcast name in the Space, "N of 96 done", the word count, and a one-line verification verdict (name any corrections made). Also send a short message for each flagged or blocked item with the reason. When two items in a row end flagged or blocked, say something is broken and what failed, then write a HOLD lock (item starting "HOLD:") and stop. The main chat then diagnoses and fixes the generator itself without asking the user, remakes the flagged items, and lifts the HOLD once they pass. When every row is done, flagged or blocked, send a final summary and say the queue is finished and this schedule can be turned off.

If the Space itself is broken (actions fail for reasons other than single-step timeouts), mark the item blocked, tell the user plainly what failed, and stop.
