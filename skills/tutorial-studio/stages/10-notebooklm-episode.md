# Stage 10: NotebookLM Episode Prompt & Publishing

- **Read first:** `ENV.md`, `contracts/narration-contract.md`
- **Authorization gate:** Generate NotebookLM episodes only when the user explicitly asks. **Deleting or renaming** any existing notebook, source, episode, or placed link requires a **direct user order naming the exact item(s)** — a slot grant, "keep latest", or "exactly one audio" placement gate is never delete authority.
- **Input:** Audited tutorial page (`tutorials/<category>/<slug>/`) **AND** audited walkthrough transcript (plus teaching notes and series context).
- **Output:** One verified NotebookLM audio overview (`8–10 min` target, **`>= 7 min` floor**, `<= 15 min` cap) titled **`[Category][Number]Exact Tutorial Title`** on **both** the notebook and the Studio audio + top-of-page link reading **`Listen on NotebookLM`** (no redundant `"Opens in NotebookLM."` sub-line) + Google Drive backup verified by read-back before VM cleanup.

## 1. Exact Naming Rule (Mandatory Read-Back)
- Always compute the title from the **live catalog order + exact page `<title>`** (check `<title>` and `<h1>` separately, and verify catalog number AND title text together) — **never** trust bracket numbers from a note file.
- Format: **`[Category][Number]Exact Tutorial Title`** (e.g. `[RL][2]Value-Based RL`, never bare `Quantization`, never strip brackets).
- Apply this exact title to **both** the notebook AND the generated audio item in the Studio panel, and confirm by read-back before marking done. Any applied relabel must update all category packages, execution index occurrences, and verify packets in one pass.
- Count packages from **INDEX-named files** (never a raw glob), distinguishing unique packages from file instances. If a catalog numbering conflict exists (e.g. `[7]` vs `[9]`), **stop and report** before generating.

## 2. Episode Shape & Customize Prompt (~150 words)
- **Length setting:** Always select **`Default`** length (never `Longer`). Target `8–12 minutes` (strict **`>= 7 min` floor**; `Default` cuts up to `~22 min` are acceptable when pacing is tight and equation-free — reject `< 7 min` or rambly equation readings).
- **Arc:** ~1.5 min intuitive setup → **1 big idea / <= 1 core mechanism** → ~1 min crisp recap summarizing this tutorial first.
- **Hard bans & paste source:** **Fixed package files are the only Customize paste source** (never execution indices or verify packets). Never include meta-instructions about titles, links, or filenames inside Customize text (they leak into spoken host dialogue). State explicitly what Customize character counts exclude (e.g. both fence lines and trailing newline) and stop on any mismatch. Hosts **never** read equations, symbols, or code lines aloud, never recite author names/dates trivia or hyperparameter tables, and never point back to numbered equations, figures, or tables.

### Good vs. Bad Customize Prompt Example
- **Bad:** *"Cover every equation, code block, and table in this tutorial in detail."* (produces 18-min monotone equation reading).
- **Good (~150 words):** *"Create a 9-minute intuitive conversation focused on the single core idea of [topic]: why [problem] happens and how [mechanism] solves it using the [running example]. Spend the first 90 seconds setting up the everyday puzzle, walk through the main intuition cleanly, and close with a 1-minute takeaway summarizing this tutorial first. Skip all LaTeX equations, code blocks, author/date trivia, hyperparameter tables, and references to numbered figures or equations — explain the concepts in plain spoken English."*

## 3. Verification, Placement & Cleanup Rules
1. Transcribe and verify the new episode (duration `7–15 min`, zero equations/code read aloud) **before** ever deleting an alternate try.
2. Link text atop the tutorial page reads **`Listen on NotebookLM`** (`podcast-player.js`, no redundant `"Opens in NotebookLM."` sub-line and no sign-in phrase). Verify the link before and after placement.
3. Verify the Google Drive backup by read-back **after** the link is placed on the page and before cleaning up local VM files.
4. **Separate readiness, generation clearance, and placement:** Package readiness is not generation clearance, and an unauthenticated HTTP 200 Google sign-in redirect proves only the redirect — notebook interiors, live titles, sharing, and single-audio stay `UNTESTED` until authenticated read-back. Re-check fresh site bytes at the head of a run. **Never report a pending device/browser approval as `DONE`** — report it explicitly as `PENDING`.

## Done when
- Notebook and Studio audio both carry exact `[Category][Number]Exact Tutorial Title` (verified by read-back).
- Episode duration is `7–15 min` (target `8–10 min`), zero equations/code read aloud, `Listen on NotebookLM` link verified live, and Google Drive backup verified by read-back.

## Stop and ask the user if
- A catalog numbering conflict exists (e.g. `[7]` vs `[9]`) or deleting/replacing an existing episode is needed.
