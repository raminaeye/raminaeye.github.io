# Environment & Constants (`ENV.md`)

All machine-specific paths, voices, buckets, and thresholds live here. To move to another machine, edit only this file.

- **Repo root:** Repository root directory (`git rev-parse --show-toplevel`, run all commands from repo root; portable across macOS and Linux VMs)
- **Git remote / branch:** `git@github.com:raminaeye/raminaeye.github.io.git` (`main`)
- **Gold-standard reference pages:** `moco`, `simclr`, and `simsiam` (`audit_page.py --strict-density` `0` errors). `rl-policy-gradients` remains the equation-card shape example in `DECISIONS.md` (`D9`).
- **Shared player:** `walkthrough-player.js` (loaded by `tutorial-nav.js` immediately after `<p class="crumb">`)
- **Browser for headless checks:** macOS `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome` or Linux `google-chrome` / `chromium` (override via `WT_CHROME`)
- **Offline / CDN-blocked KaTeX route:** Set `WT_KATEX_DIR=/path/to/katex-0.16.11/dist` (or cache at `~/.cache/wt-katex` or `<repo>/vendor/katex`). `serve_and_check.py` automatically serves `/_wt_katex/` so headless Chrome never fails closed on blocked CDNs.
- **Python runtime:** Python 3.12+ with `bs4`, `lxml`, `numpy` (user site-packages allowed; no Node or Playwright required)
- **Audio host:** Cloudflare R2 public URL `https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/<slug>-walkthrough.mp3` (reuse one signed-in Cloudflare session for batched uploads; never spam repeated sign-in prompts)
- **NotebookLM title format:** Exact `[Category][Number]Exact Tutorial Title` on both notebook and Studio audio (e.g. `[RL][2]Value-Based RL`).
- **Voices:**
  - Narrator: **Helio** (`avocado_v2:MAI_03`), target pace **175 wpm** (speed 101 baseline)
  - Second narrator (student/questioner): **Lily** (`avocado_v2:Lily`)
- **Audio loudness targets:** `-16 LUFS` (±1 LU), true peak `≤ -1.0 dBTP` (target `-1.5`), LRA `11`, `96 kbps` mono `24 kHz` (80 kbps floor; never 64k)
- **Word-timing adapter (`tools/align_words.py`):**
  - Preferred: measured per-word timestamps JSON (`[{"word", "start", "end"}, ...]`) from faster-whisper or TTS output.
  - Fallback (flagged `timingSources: ["estimated"]`): character-weighted proportional estimation across segment duration.
