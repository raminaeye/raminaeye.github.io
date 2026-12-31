# Stage 10: NotebookLM Episode Prompt & Publishing

- **Read first:** `DECISIONS.md`, `ENV.md`, `contracts/narration-contract.md`
- **Authorization gate:** Generate NotebookLM episodes only when the user explicitly asks. **Deleting or renaming** any existing notebook, source, episode, or placed link requires a **direct user order naming the exact item(s)** (slot grants or `"keep latest"` placement rules never authorize deletion).
- **Input:** Final tutorial page (`tutorials/<category>/<slug>/`) + audited walkthrough transcript + series context.
- **Output:** Verified NotebookLM audio overview (`7-22 min` accepted range; `8-12 min` target) titled **`[Category][Number]Exact Tutorial Title`** on **both** notebook and Studio audio + top-of-page **`Listen on NotebookLM`** link (`podcast-player.js` + `tutorial-nav.js` `?v=` bump) + Google Drive backup verified by read-back.

## 1. Exact Naming & Series Context Rules

- Compute the title strictly from **live catalog order + exact page `<title>`** (check `<title>` and `<h1>` separately; never trust bracket numbers in draft notes):
  **`[Category][Number]Exact Tutorial Title`** (e.g., `[RL][2]Value-Based RL`).
- Apply this exact title to **both** the notebook and the Studio audio item, and verify by authenticated read-back. Stop and report if any catalog numbering conflict exists.
- Reference series context naturally as **`"on the <Exact Index Title> tutorial"`** (never bare slugs or draft working titles).

## 2. Single Canonical Duration Table, Customize Prompt & 3-Try Ladder

| Parameter | Canonical Rule (Single Home — Zero `15 min` Cap) |
|---|---|
| **Studio length setting** | Always select **`Default`** (never `Longer`) |
| **Hard minimum floor** | **`>= 7:00`** (reject `< 7:00` cuts) |
| **Target sweet spot** | **`8-12 min`**, **accepted up to `22:30` (`7-22 min` window)** whenever pacing stays tight, accurate, and equation-free (never remake a clean `17-22 min` `Default` cut solely for duration!) |
| **Regeneration & rate limit** | Up to **3 tries** when an episode fails accuracy, meta-leakage, or math reading; on generation rate limits, pause **2 hours** before retrying |
| **VM memory & transcription** | Hold new heavy transcription starts ONLY on real pressure (`load >= 10`, CPU `> 90%` for `5 min`, PSI `some avg10 >= 5`/`full avg10 >= 1`, active swap, stale Chrome, or non-daemon RSS `> 2 GB` — never `MemAvailable < 1 GB` alone; `../../daily-wrap-and-limits/references/vm-parallel-load.md`); use `faster-whisper` `base.en` when `small` cannot fit, recording the fallback plainly |

- **Customize prompt discipline (~150 words from fixed package file only):**
  - Arc: `~90s` everyday puzzle setup -> **`1` core mechanism** -> `~60s` takeaway summarizing this tutorial first.
  - **Zero speakable meta-instructions:** Never mention titles, links, filenames, `"Default"`, `"Customize"`, or length instructions inside Customize text—hosts read steering sentences aloud! State explicitly what Customize character counts exclude (fence lines + trailing newline).
  - **Zero spoken math/code/trivia:** Hosts never read equations, symbols, code lines, author/date trivia, hyperparameter tables, or numbered `Figure N` / `Equation N` back-references.

## 3. Transcript Verification, Link Placement & Drive Backup

1. **Transcribe and run 3 mandatory transcript gates before placing or deleting tries:**
   - **Duration & math gate:** Duration within **`7-22 min`** (`>= 7:00` floor) and `0` equations or code lines read aloud.
   - **Meta-leakage gate:** Reject any episode speaking `"title"`, `"link"`, `"Default"`, `"Customize"`, or prompt steering phrases.
   - **Schedule & monotonic direction gate (`TR-11`):** Check every directional claim (`rises`, `falls`, `faster`, `slower`, `warmer`, `cooler`) against the tutorial page (e.g., EMA blend rising toward `1` means the target updates **more slowly**, never faster).
2. **Place link & bump loader version (`D11`, `D14`):** Add `<slug>.html` to `podcast-player.js` (`Listen on NotebookLM`, `0` `"Opens in NotebookLM."` sub-line) **and bump `podcast-player.js?v=...` in `tutorial-nav.js`**.
3. **Authenticated read-back & Drive backup:** Verify Google Drive backup by read-back before local VM cleanup. An unauthenticated HTTP `200` Google sign-in redirect proves only the redirect (`UNTESTED` for interior titles/sharing); never report pending browser/device approvals as `DONE` (mark `PENDING`).

## Done When

- Run `python3 skills/tutorial-studio/tools/audit_notebooklm.py --template` to build the proof JSON, then pass `python3 skills/tutorial-studio/tools/audit_notebooklm.py proof.json --repo .` (exit `0`): Notebook + Studio audio titles match `[Category][Number]Exact Tutorial Title` by read-back, transcript passes `7-22 min` + meta + code/math + direction gates, `Listen on NotebookLM` + `tutorial-nav.js` `?v=` bump are live, and Drive backup is verified by read-back.
