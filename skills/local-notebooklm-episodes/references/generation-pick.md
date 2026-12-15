## Pick

Pick the first row in queue order whose status is not done, flagged, or blocked. Resume from its status, except a row carrying "the user answered ship-long <date>" in its notes: that row does not resume from its status; Pick writes the waiver from the record and routes the row straight to Save with its existing podcast_id, and the episode is never regenerated, because ship-long means the episode saves as it is. Save is a step, and only for a waived row: it makes no call and saves nothing, because there is no separate save action and the episode already exists with its podcast_id; it routes the row to Readback with its existing podcast_id, runs no regeneration and no gates (the waiver already satisfies the duration gate), and the episode then goes to Readback (references/placement-and-links.md), which still runs for a waived row with the duration check waived but the audio-attached-and-playable and word-count confirmations still required, and then to Placing the link with the live link verified after placement. For a normal row there is no separate Save call and no Save step in the sequence: saving is part of generatePodcast (the episode script saves via the Space's podcast save path, saveCanonicalArtifact in <workspace-path>) and finalizeAudio (the joined audio); the normal path runs generatePodcast, then the VERIFY route, then Readback, with no Save step between them. Do not invent a save call. Save does not set the row's status to done: only Readback sets it, after its confirmations pass. If Readback fails, the row's status stays as it was (not done), the row is flagged or blocked with the defect written in its notes, and the queue's done state keeps meaning the episode was confirmed. Before you create a notebook, call `listnotebooks`. If a notebook with that title, or the bare page title, exists, reuse it (rename it to the convention with `renamenotebook` {id, title} if needed). Never create a duplicate. If the row already has a notebook_id, reuse that notebook.

## Notebook titles

Notebook titles are "[RL][n]<title>", "[LLM][n]<title>", "[TR][n]<title>" (n is the reading-order number, no space after the second bracket). Only the latest version of each tutorial is kept. The runbook's older title form, "<page title> (<category> tutorial)", is superseded by this naming order.

## Source

Add the page URL as the notebook's single source. NotebookLM receives the tutorial page only as a URL source and fetches it itself. Keep a copy of the page text in work/ for verification as <slug>-page.html (fetch it with curl to work/<slug>-page.html when the notebook is generated, never /tmp; ~/.cache/research-notebook-scratch/ is only for transient fetches, never the kept copy). The generation-time copy must be saved at work/<slug>-page.html at generation time; work/rl-methods.html is a stale Nov 12 copy (141,875 bytes, md5 2ad1f7bf, title "Value-Based RL") and must not be used as a baseline. rl-basics has no surviving generation-time copy; capture one at generation time going forward. Check with `getnotebook` that the source exists and its character count is close to the fetched page text. Set status source_added and record notebook_id.

## Script

Write a `generatepodcast` call for the notebook into the per-build call list for that item (one Markdown file per build in the work directory, in the same numbered-entry shape as the walkthrough call lists; see the definition above), one call at a time, never in parallel; the parent session runs it verbatim, the agent never calls it directly. While the reply says generation is partly done (N of M parts saved), write the call again. It resumes from saved progress. Stop only when the podcast artifact is complete or the Space reports a real failure. Single-step timeouts are normal and are not a failure. Record podcast_id and words, set status script_done. The podcast title must be "<notebook title>: <subtitle>". The subtitle is the short descriptive title of the episode itself, the part after the colon, as the generator names it; the agent does not write it. Examples from the record: "Finding the Widest Separating Boundary" (SVM), "How Policy Gradients Control Modern AI", "Reinforcement Learning from REINFORCE to PPO". Readback confirms the podcast carries the "<notebook title>: <subtitle>" form.

## Sign-in

Cloud browser as the user.anush@gmail.com only (account shown as "Rob"), never amiranush@gmail.com. A fresh sign-in on a new cloud environment can hit Google's "Verify it's you" device prompt, which only the user can clear on his phone.

## Google limits

When Google limits generation with a suggested time, do not retry until at least 2 hours after that suggested time. Record the limit, suggested time and earliest retry in the queue row's notes and in the redo state file, `<workspace-path>`, where a redo run is in progress. No separate state file is named in any source; the queue row and the redo state file are the record. A run before the earliest retry checks the notebook only.

## One intended audio

One intended audio per notebook. the user's order: "delete the extra copies and keep only one of them that is intended". Once a winner is verified the failed tries are deleted. No duplicate, no archive. The redo flow's temporary "[Archived] " rename before live verification and step 12 deletion is the standing exception in practice. This deletion is the ordered exception to the stop-check's never-delete rule: it is the user's direct order with named targets (the extra copies in that notebook).

## Batch queues, all paused

Agents (14 pages in catalog order: agents-intro, chain-of-thought, react, toolformer, mrkl, reasoning-models, retool, torl, search-rl, tool-r1, fewer-calls, judging-tools, mcp, building-agents), then SSL (10: ssl, contrastive-learning, simclr, moco, clip, non-contrastive-ssl, simsiam, dino, masked-image-modeling, ssl-failure-modes), then Generative Models (7: generative-models, gans, gan-training, diffusion, diffusion-training, diffusion-sampling, diffusion-guidance). Each starts only when the user orders it. The Agents PDF build is gated on the Agents batch finishing.
