# Feed Operations: Cadence, Watchdog, Freeze, and QA

## Cadence, Watchdog, and Freeze Contract

- **Cadence (`every three days`, `72h` interval):** Driven by cron `feed-controls-daily-paper-brief` (keep the legacy cron ID unchanged) invoking `refreshWeeklyDigest`.
  - **Ban `"daily"` everywhere:** Never describe the cadence as `daily` on any masthead, button, error string, plan, or cron body.
  - **Exact UI strings:** Masthead reads `"One influential paper, every three days"`; refresh button reads `"Refresh the paper"`; empty-state button reads `"Find the first paper"`.
- **Stall watchdog (`feed-stall-watchdog`):** Checks against an `80`-hour stall threshold and figure legibility.
  - Allowed watchdog repairs: invoke the feed's own refresh action **once** on a stall, and invoke the figure repair path **once** on an illegible figure.
  - The watchdog never selects a paper itself and alerts only when a repair attempt fails.
- **Feed freeze:** Holds an edition untouched for a user-ordered window.
  - Record the freeze and its exact end condition (the first scheduled refresh after the window) in persistent session notes, goal state, and watchdog instructions, shifting the cron anchor past the freeze window.
  - While frozen: execute **`0` refreshes, `0` repairs, `0` republishes, and `0` watchdog alerts** on the paper feed (offline skill or doc iteration touches zero live content).
- **Reader feedback:** Store `like` and `dislike` signals by normalized paper URL as future selection ranking weights; a single dislike never bans an entire subfield.
- **Reader question answering (`askFeedQuestion`):** Apply the edition's own readability gates—explain terms at first use, include `0` inline equations, pass the notation gate, ground answers strictly in the feed context, and state plainly when an answer is outside the feed.
