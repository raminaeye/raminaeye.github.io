# Feedback Report

Collected for the separate skills model. Sessions do not change skills. They follow `skills/tutorial-studio/SKILL.md` and record new feedback here.

_Processed through 2026-12-15 (commits `2e86d590`, `35c189f9`): all 193 tutorials upgraded to clean KaTeX typography (`1.05rem` / `400`), 1 triangle-only `▸` dropdown per equation card, exact DOM-Range code bands (`1=blue, 2=orange, 3=green, 4=purple`), math-weighted marker pacing, mobile auto-scroll, cold-seek tool replay, Music mute/unmute, and part-based audio `stitch_audio.py`. All lessons codified into `contracts/failure-modes.md`, `stages/08-verify-playback.md`, and `audit_page.py` (`EQ-6`, `CODE-3`). Remaining page-local items for the Muse agent are tracked in `feedback/FOR-MUSE.md`._

## Open Feedback

### 2026-12-15 equation dropdown messed up on rlhf, feedback for the Gemini agent

Ramin, 2026-12-15 23:51 EST, collect only for the Gemini agent to fix
later. His words: "it messed up the equation drop down for
https://raminaeye.github.io/rlhf.html and likely other ones there's no
drop down and just a bunch random letters l1 l2..."

What is on the site now, checked 2026-12-15 night. The rlhf page has
4 equation cards, 12 equation lines, 12 visible `eq-ltag` labels reading
L1, L2, L3 and so on next to the lines, and only 4 dropdown heads, one
per card. To the reader there is no per equation dropdown to open, just
the random looking L1 L2 letters. The reference page
rl-policy-gradients still has 17 equation lines, 17 dropdown heads, and
zero L tags, so the pages do not match each other.

Census of the modular source for all 193 tutorials, same night. Only
2 pages carry visible `eq-ltag` labels: rlhf with 12 and
constitutional-ai with 4, 16 in total. Those two are the concrete
instances of the letters Ramin saw. The wider class behind "likely
other ones" is real too. Site wide there are 1859 equation lines and
827 dropdowns, and 168 pages have more equation lines than dropdowns
because the sweep collapsed each card to 1 triangle dropdown. Only
4 pages still have one dropdown per equation line: rl,
rl-policy-gradients, ppo, and toolformer.

Ask for the Gemini agent. Restore a working equation dropdown the
reader can see and open on rlhf and constitutional-ai, remove the
visible L1 L2 labels, then census every tutorial for the same two
classes, visible line tags and cards where the dropdown is missing or
not discoverable per equation, and make every page match the reference
format. Verify rendered on the site, phone and desktop, dropdown opens
and closes, no L tags visible. Kurama sessions collect this only and do
not fix it unless Ramin reroutes it.
