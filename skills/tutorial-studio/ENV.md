# Environment & Constants (`ENV.md`)

All machine-specific paths, voices, buckets, and thresholds live here. To move to another machine, edit only this file.

- **Repo root:** Repository root directory (`git rev-parse --show-toplevel`, run all commands from repo root; portable across macOS and Linux VMs)
- **Git remote / branch:** `git@github.com:raminaeye/raminaeye.github.io.git` (`main`)
- **Gold-standard reference page:** `rl-policy-gradients.html`
- **Shared player:** `walkthrough-player.js` (loaded by `tutorial-nav.js` immediately after `<p class="crumb">`)
- **Browser for headless checks:** `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome` (override via `WT_CHROME`)
- **Python runtime:** Python 3.12+ with `bs4`, `lxml`, `numpy` (no Node or Playwright required)
- **Audio host:** Cloudflare R2 public URL `https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/<slug>-walkthrough.mp3`
- **Voices:**
  - Narrator: **Helio** (`avocado_v2:MAI_03`), target pace **175 wpm** (speed 101 baseline)
  - Second narrator (student/questioner): **Lily** (`avocado_v2:Lily`)
- **Audio loudness targets:** `-16 LUFS` (±1 LU), true peak `≤ -1.0 dBTP` (target `-1.5`), LRA `11`, `96 kbps` mono `24 kHz` (80 kbps floor; never 64k)
- **Word-timing adapter (`tools/align_words.py`):**
  - Preferred: measured per-word timestamps JSON (`[{"word", "start", "end"}, ...]`) from faster-whisper or TTS output.
  - Fallback (flagged `timingSources: ["estimated"]`): character-weighted proportional estimation across segment duration.
