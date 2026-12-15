# Constants

One definitional home per constant. Other files state a value where the rule uses it; this table is the single home for lookup. If a value here and a value in a rule disagree, this table governs and the rule file is fixed to match.

| Constant | Value | Home |
| --- | --- | --- |
| Customize steering text cap | about 4,096 characters; Copied-text teaching sources have no size cap | references/notes-and-splits.md |
| Speaking rate | about 2.99 words per second | references/format-and-content.md |
| Duration bound | 28:00 maximum (1680 seconds by ffprobe); ceiling about twenty-five minutes, never padded toward; above 28:00 blocks a save; there is no minimum duration and no lower bound, the 12:00 minimum is removed entirely (the user's order 2026-11-30 22:32 and 22:34 CET: short is fine) | references/format-and-content.md |
| Length setting | Default only, Longer not used | references/format-and-content.md |
| Tries per episode | at most 3, then stop and report | references/format-and-content.md |
| Google limit retry | no retry until at least 2 hours after the suggested time | references/generation-the-queue.md, generation-pick.md |
| Drive backup folder | 0AH5b9Qrvopn6Uk9PVA | references/standing-rules.md |
| Queue size | 96 items | SKILL.md (Stop-checks) |
