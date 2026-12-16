# Stage 10: NotebookLM Episode Prompt & Publishing

- **Read first:** `ENV.md`, `contracts/narration-contract.md`
- **Input:** Audited tutorial page (`tutorials/<category>/<slug>/`) or audited walkthrough transcript.
- **Output:** One verified NotebookLM audio overview (`8–10 min` target, **`>= 7 min` floor**) + top-of-page link reading `Opens in NotebookLM` + Google Drive backup verified by read-back before VM cleanup.

## 1. Episode Shape & Customize Prompt (~150 words)
- **Target length:** `8–10 minutes` (strict **7-minute floor**; reject `< 7 min` or sprawling `> 15 min` cuts).
- **Arc:** ~1.5 min intuitive setup → **1 big idea / <= 1 core mechanism** → ~1 min crisp recap.
- **Hard bans:** Hosts **never** read equations, symbols, or code lines aloud. Explicitly name in the Customize note what to skip (equations, code listings, hyperparameter tables, and any repository/course mentions).
- **Source header:** State clearly at the top of the prompt whether the source is the tutorial page or the walkthrough transcript.

### Good vs. Bad Customize Prompt Example
- **Bad:** *"Cover every equation, code block, and table in this tutorial in detail."* (produces 18-min monotone equation reading).
- **Good (~150 words):** *"Create a 9-minute intuitive conversation focused on the single core idea of [topic]: why [problem] happens and how [mechanism] solves it using the [running example]. Spend the first 90 seconds setting up the everyday puzzle, walk through the main intuition cleanly, and close with a 1-minute takeaway. Skip all LaTeX equations, code blocks, and hyperparameter tables — explain the concepts in plain spoken English without reading formulas or code aloud."*

## 2. Placement & Cleanup Rules
1. Keep **only the latest** verified episode per tutorial (delete older copies only with an exact verified list).
2. Link text atop the tutorial page reads **`Opens in NotebookLM`** (never include a sign-in phrase).
3. Verify the Drive backup by read-back before cleaning up local VM files.
