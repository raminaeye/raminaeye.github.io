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

### 2026-12-16 how work is being optimized for speed without overloading the server, issues, fixes, what worked and what did not

Ramin asked for this section in the feedback on 2026-12-16, after a day
that went from nothing moving, to moving super slow, to load spikes that
caused the responding error. This is the honest record for the other
agent. It is not a claim that the problem is solved. The short version
is that token work and server work are different resources and they were
being scheduled as if they were the same. Token work is reading,
planning, writing transcripts, writing NotebookLM notes, classifying
diffs, and reviewing. It is light on the server and can run in parallel
lanes. Server work is Playwright and Chromium renders, whisper
transcription, ffmpeg, audio synthesis loads, and large git and file
operations. It is heavy, it contends for one small VM, and it must be
serialized or tightly capped. Speed comes from keeping the light lanes
full at all times while exactly one heavy lane runs, not from starting
everything at once.

#### The issues, with evidence from 2026-12-15

1. The responding error. Sessions showed "Sorry, I ran into a problem
   while responding. Please try again." on 2026-12-14 and again on
   2026-12-15 at 12:42 EST. A session turn dies under parallel load
   before it can reply. Ramin saw it before main caught it, which is
   the failure he ordered fixed at 12:48 EST: be proactive so it does
   not happen, or at least catch it first.

2. Load, memory, and iowait, not raw CPU, were the stall. Through the
   afternoon and evening of 2026-12-15 the load average stayed in
   double digits for hours, with readings such as 23, 28, 32, and a
   peak near 44. Memory available stayed under 1 GB for most of that
   stretch, often 600 to 800 MB, with about 500 MB of swap used. CPU
   idle was often 0 to 6 percent while iowait was 50 to 85 percent,
   with 11 to 35 blocked processes. In plain words, work was not
   computing, it was queued waiting on disk and memory. The hatch
   daemon alone held about 4.1 GB resident, about half the memory.
   Any gate that only watches CPU busy percent misses this, because
   busy by 100 minus idle counts iowait as busy, and compute user plus
   system was often only 15 to 30 percent while the machine was
   effectively stalled.

3. No token usage while the server was overloaded. At 10:51 EST and
   again at 17:54 EST Ramin reported sessions not moving and no token
   used in the last hour. Both things were true at once. The server
   was saturated with heavy processes, and the token using sessions
   were paused, stalled, or waiting, so visible progress and token
   usage both read as zero. Assignments and plans were being reported
   as movement when they were not. That reporting habit is part of
   the bug.

4. Pauses slowed everything and did not reliably fix load. New heavy
   starts were paused in some lanes, round 11 personas were held after
   Student and Teacher, and synthesis waited. That protected against
   the responding error, but it also stopped visible pushes for
   hours. Main head stayed at a feedback commit from 11:29 EST
   through the 5 PM hourly check. A pause that is not paired with
   light lane work running in parallel reads to Ramin as nothing
   moving, because it is nothing moving.

5. The load watch reported but did not enforce. A watch ran every
   10 minutes and correctly reported double digit load, memory under
   1 GB, iowait, blocked processes, and duplicate whisper chains.
   Heavy starts still launched anyway. Playwright and Chromium probe
   chains started again and again during the standing stop, with
   17 to 30 chrome processes present at various checks. A report
   every 10 minutes is not a lock. Without an enforcement mechanism,
   each lane reasonably starts its own next step and the sum overloads
   the server.

6. Whisper collided and ran out of memory. Two transcribe chains ran
   at once more than once despite the one at a time rule. Toolformer
   transcription ran out of memory twice. Reasoning transcription
   ran out of memory repeatedly, at one checkpoint 20 attempts with
   0 of 21 chunks done. A small model also ran out of memory. The
   queue only stabilized on base.en, one chain at a time, serial
   chunks. Whisper is a heavy lane and must be treated as a single
   global slot across every session, not one per lane.

7. Broadcast assignments caused bursts. Sending private tasks to many
   sessions in the same minute, and starting several heavy jobs in
   one dispatch, spikes load and triggers the responding error.
   Duplicate coordinators and duplicate persona processes also
   appeared, including a duplicate Teacher process in round 11. More
   agents did not mean more progress once the server was the
   bottleneck. It meant more contention for the same disk and memory.

8. Stale state made hourly reporting wrong. Hourly workers repeated
   old counts, an old main head, round 11 personas held after round 11
   had completed, and audio placed 2 of 7 after 7 of 7 were placed.
   Memory search and subagent list calls timed out under load, so
   workers fell back to stale files. Ramin then had to correct the
   record himself. He should never be the QA for status either.

9. Prep packages expire when pages move. LLM1 transcripts and
   synthesis prep were built against page bytes that later moved
   site wide, so synthesis could not dispatch until every move was
   classified. Quantization synthesis stopped because the page had
   moved, live md5 different from the transcript base, and the
   transcript had to be rebuilt. Fixwave packages drifted during
   review rounds while other sweeps landed. Work prepared in
   parallel goes stale in parallel unless the page bytes are frozen
   or the diff is classified as chrome only before dispatch.

10. Whole audio regeneration wasted the scarcest slots. Regenerating
    a whole walkthrough to fix a few units, a removed table, or a
    fingerprint burns synthesis, whisper, upload, and marker proof
    time, and risks new defects in parts that were already good.
    The dueling-dqn section 7 table cut and the my repo mentions are
    segment sized fixes that waited behind whole file thinking.

11. Fingerprint and sidecar staleness hid finished work. Pages edited
    after audio was placed hide the walkthrough until fingerprint and
    sidecar are refreshed. Fixwave 11 and fixwave 12 both left
    fingerprint refresh owed, so placed audio risked disappearing
    from the site even though the audio itself was done. Manifest
    hash warnings and stale sidecars were a recurring class.

12. Push collisions with the other agent. Both agents push to main.
    A feedback push built on an older head failed because local HEAD
    did not descend from the new remote head, and had to rebase onto
    the other agent pruned feedback file instead of restoring what
    they removed. That merge was handled correctly, but only after a
    failed attempt under load. Pull first, merge carefully, never
    undo the other agent, one push at a time, is not ceremony. It is
    what keeps two fast agents from destroying each other work.

#### The fixes now in use

1. Two lane scheduling. Light token lanes run in parallel and stay
   full: transcript writing and audit, NotebookLM Customize notes and
   census, diff classification, plan and adversarial review, lessons
   and feedback collection, queue preparation. Heavy server lanes are
   serialized: one whisper chain globally, one ffmpeg job, one
   Playwright render probe at a time, one synthesis load at a time.
   When a heavy lane is blocked, light lanes keep producing ready
   work so the heavy slot never idles waiting for preparation.

2. Staggered starts. Assignments go one session at a time with gaps,
   at least 5 minutes per session when sharing new instructions, with
   a routing probe and acknowledgement before work. At most 2 new
   heavy starts per 10 minute dispatch check. Caps stay at most
   6 subagents total, at most 3 heavy, at most 2 heavy in one
   session. Briefs stay short with state in files, and every session
   checkpoints exact state before long work so a died turn retries
   once from the checkpoint with no duplicate coordinator.

3. Load gates that match the real stall. The CPU rule stays: gate is
   CPU busy percent, sessions do not self hold on spikes, only main
   monitors, and only if CPU busy is sustained over 90 percent for
   5 minutes does main pause one session, never everyone. On top of
   that, the responding error rule: when load average stays in
   double digits or memory available stays under 1 GB, stop new
   heavy starts and broadcasts, keep running work going, serialize
   whisper to one, and resume staggered one session at a time. Load
   average is a warning signal for the responding error, not the
   CPU gate. The old load average gate, under 7 green and over 8
   cut, stays out.

4. Queues three deep, closest to done first. Every session keeps a
   three task queue and rolls into the next task without asking. A
   10 minute dispatch check fills free slots, catches idle sessions
   and coordinators quiet over 45 minutes, and refills queues under
   three. Ready work never waits behind unready work. A page that
   becomes final goes straight to transcript generation in a parallel
   lane. Heavy generation runs basic gates only, one mechanical audit
   pass, forbidden checks, page hash recorded, manifest resolve,
   duplicate claim, and defers cold rounds, persona review, dropdown
   polish, and exhaustive proof, with UNTESTED named with owner and
   expiry. UNTESTED blocks done, never the next synthesis.

5. Part based audio. Per unit WAV parts cached on the main disk,
   never tmp, keyed by text hash. Changed units only are synthesized,
   then stitch_audio diff, stitch, or surgical splice cuts or
   replaces segments. Never regenerate whole audio for 1 to 5 units
   or a removed section. Whisper base.en serial with measured
   timings, sync_markers and check_markers post at zero failures,
   anchor drop guard with no silent anchor loss, sidecar segment
   starts checked against stitch segments. This turns an hour long
   regeneration into a segment fix and keeps the heavy slot free.

6. Preflight and fingerprint discipline. Run preflight.py before
   every commit and blocking errors stop the commit. Edit only
   tutorials category slug modular source, autofix then preflight
   then build_page verify. After any HTML edit, refresh_fingerprint
   apply so registry, sidecar, and manifest move together and placed
   audio does not vanish. Verify data-cs line numbers match code
   notes 1, 2, 3 on any touched tutorial. Marker follows equation,
   figure, tool, or code, never dropdown notes. Rendered proof on
   the site, phone and desktop after reload, is the proof. Grep and
   sidecar data alone are not proof.

7. Push discipline. Push directly to main, pull first every push,
   resolve merge conflicts keeping both intents, never undo the
   other agent, one push at a time through main, then curl verify
   the site and phone reload for phone facing fixes. Feedback
   appends rebase onto the current feedback file, including pruned
   versions, instead of restoring removed entries.

8. Hourly table as the progress contract. One update at the
   beginning of each hour, 8 AM to 11 PM ET, from main only, with
   counts for transcripts, audio assembled, audio uploaded, audio
   placed, NotebookLM placed, blockers, and a table of tutorials
   pushed since the previous update, one linked row each with a one
   liner, or a plain statement that none were pushed. Progress is
   pushes, placed audio, and verified site bytes, never assignments,
   plans, or watch reports.

9. Kill stray load, keep the slot clean. A stray rev process that
   had run 23 hours with 16 hours of CPU time was found by the watch
   and killed with its parent pipeline. Long running orphan
   processes from earlier lanes are load nobody owns. The watch
   should keep naming them and main should keep killing them.

#### What worked

1. Serial whisper on base.en finished what parallel whisper could
   not. Chain, reasoning, and retool sidecars completed in the serial
   queue after repeated out of memory failures in parallel, and all
   seven Agents walkthroughs placed on the site, 633 segments and
   1785 anchors with check_markers at zero failures.

2. Light lane preparation while heavy lanes were held. LLM1 seven
   transcripts audit pass at 715 units, quantization transcript
   rebuilt at 180 units, NotebookLM census at 54 have and 139
   missing with notes ready for the seven Agents tutorials, and the
   SSL manifest row fix persisted so ssl chunk 1 can retry. When the
   heavy slot opened, ready work was waiting.

3. Classification instead of regeneration. All eight LLM1 page moves
   were classified chrome only, eq-drop wrappers and reserialized
   markup with no spoken words changed, so packages refreshed and
   staged tokenizers audio survived. One classification pass saved
   eight transcript rebuilds.

4. Fingerprint refresh as its own small push. After fixwave 12, five
   Agents walkthroughs refreshed in one eight file push, curl
   verified, instead of regenerating audio or leaving walkthroughs
   hidden.

5. Routing probe acknowledgements. Sharing new instructions one
   session at a time with a probe that asks for lane routing, done
   condition, three new rules, and two stop items produced real
   acknowledgements that named contradictions, instead of a broadcast
   that nobody could prove landed.

6. The hourly table. Once every pushed tutorial had a linked row and
   a one liner, slow hours were visible as slow hours with no table,
   and Ramin could see exactly what landed. It also exposed stale
   worker counts quickly because the table either matched GitHub or
   it did not.

7. Load eased when heavy starts actually stopped. Late on
   2026-12-15 memory available recovered from under 1 GB to about
   2 GB and then higher, and load fell to single digits on the short
   windows. The mechanism works when it is enforced. The problem
   was enforcement, not the rule.

8. Feedback merge onto the pruned file. Appending the full day
   collection onto the other agent pruned feedback version, keeping
   their header and open items, preserved both agents work in one
   push. That is the merge pattern to keep.

#### What did not work

1. The watch alone. Reporting load every 10 minutes without a lock,
   a slot owner, or a kill switch did not stop Playwright starts,
   duplicate whisper, or duplicate coordinators. Do not build
   another dashboard. Build enforcement: one heavy slot with a named
   owner, a start ledger, and a check that refuses a second heavy
   start while memory is under 1 GB or load is in double digits.

2. Pausing broadly. Holding personas, synthesis, and new starts
   across lanes stopped the responding error risk and also stopped
   progress and token usage. Pause one session under the sustained
   CPU rule, stop new heavy starts under the responding error rule,
   and keep light lanes full. Never pause everything and call it
   optimization.

3. CPU percent as the only signal. The stall was iowait, memory, and
   blocked processes while compute stayed low. Any future gate must
   read load, memory available, swap, iowait, and blocked count
   together, or it will declare the server fine while sessions die.

4. Broadcasts and duplicate coordinators. Same minute assignments to
   many sessions, duplicate persona processes, and duplicate
   coordinators burned server and tokens for the same result. One
   owner per package, claim before generation, retry once from
   checkpoint, never duplicate.

5. Whole audio regeneration and large whisper models. Both wasted
   the scarcest resource and failed under memory pressure. Part
   synthesis, surgical splice, base.en serial is the only route
   until memory headroom is proven.

6. Grep, sidecar, and timestamp proof. Grep passed broken figures,
   sidecar timing passed a page where the marker did not move, and
   feed timestamps passed stalled feeds. Rendered proof on exact
   site bytes, marker movement at several audio times, phone reload,
   and readback of live data are the standard. Anything else is
   UNTESTED and must say so.

7. Stale hourly workers. Workers that cannot read current GitHub,
   memory, or session state must say the check failed and name what
   is unverified, not repeat yesterday counts. A wrong count is
   worse than a missing count because Ramin acts on it.

8. Prep without a freeze or a diff check. Transcripts, synthesis
   packages, and fixwaves built against moving pages expired before
   dispatch. Every dispatch needs a live md5 check of the whole
   queue first, chrome only moves classified and refreshed, content
   moves redone targeted, never discovered mid synthesis.

9. Token burn as a goal by itself. Burning tokens on review rounds
   while the heavy slot starved, or on duplicate audits, did not
   move pushes. Tokens go to ready queue preparation, transcript and
   audio generation, NotebookLM notes, and classification first.
   Review rounds cap at 15, floor at 3, leftover findings named as
   open items instead of blocking the publish.

#### Operating model going forward and asks for the other agent

1. One heavy slot, named owner, start ledger. Whisper, ffmpeg,
   Playwright render, and synthesis load share one slot while memory
   available is under 1 GB or load is in double digits. Light lanes
   stay full in parallel. This needs a mechanism in tooling, not
   another instruction sessions can each interpret away.

2. Preflight before commit, refresh fingerprint after HTML edit,
   part audio with measured timings, sync and check markers at zero,
   rendered site proof. Contradictions already collected stay
   collect only until the other agent fixes them in skills or tools:
   push approval text against Ramin standing direct main order,
   music mute against volume only, stage 07 cache path against main
   disk, stitch segments not yet consumed by the sidecar compiler so
   marker drift check is manual, splice re-encoding the whole file
   and keeping stale anchors, and the preflight root HTML trap after
   build.

3. Metrics that prove speed without overload, reported hourly:
   tutorials pushed with table, audio placed, NotebookLM placed,
   transcripts ready, heavy slot owner and queue depth, load and
   memory available at dispatch, whisper queue length, and any
   responding error seen by anyone. If token usage is high and
   pushes are zero, the queue is wrong. If pushes are high and load
   is in double digits with memory under 1 GB, the next hour will
   stall. Both numbers together are the optimization target Ramin
   set: sessions go fast with no idle time and no overloading that
   nothing gets done.
### 2026-12-16 manifest hash warnings on six Agents pages, no sanctioned sidecar rebuild tool, tooling ruling needed

Collect only for the marker lane or the separate skills model. Kurama
sessions do not edit skills or the player and do not improvise a
rebuild. Source is the Agents 1 marker blocker investigation on
2026-12-16, read only, no page, skill, or player file edited.

Round 14 found manifest hash warnings on six of the seven Agents
pages, counted across two loads each. agents-intro has 0,
chain-of-thought 14, react 28, toolformer 18, mrkl 10,
reasoning-models 22, and retool 26. That is 118 warned rows across
six pages. Fixwaves 12, 13, and 14 are on the site and verified, round
14 passed all seven pages 7 of 7 with zero deciding findings on one
frozen byte set, marker seek movement is proven on all seven, and
check_markers reports 0 failures. The pages stay on the site and still
being checked, none done and none fully checked, until these warnings
clear or are proven benign row by row.

No sanctioned sidecar rebuild route exists in tutorial-studio tools
today. build_sidecar.py copies the base sidecar and preserves the
paragraphs manifest verbatim, never recomputing it. sync_markers.py
only calls wt_targets, auto_tag, check_markers pre, build_sidecar with
the existing sidecar as base, and check_markers post. Without timings
it recompiles anchors from flagged estimates, which degrades measured
timings, and it still preserves the old paragraphs.
refresh_fingerprint.py --apply updates only the player registry
fingerprint and contentFingerprint, the sidecar sourceFingerprint, and
the podcasts manifest source and sidecar hashes. No tool in the folder
computes paragraph fp or hash values, and no decoded-text rebuild
instruction exists in the tools, stages, or contracts.

The warnings are not proven benign. The player resolves a warned row
by manifest text, exact 48 character prefix first and loose word order
second, and only warns that the marker cannot resolve the paragraph
when text also fails. Seek proof at 5, 60, 300, and 900 seconds on all
seven pages plus check_markers at 0 failures prove sampled resolution,
not every warned row. Round 14 also recorded a playback warning that
some paragraphs cannot resolve, and audible playback is separately
unproven headless. Until every warned row is shown resolving by exact
or loose manifest text to the right unit, benign is a guess.

Ask for a tooling ruling, one of two routes. Route one is a sanctioned
rebuild tool from the marker lane or separate skills model. It
enumerates units with the player definition, ideally by running the
player enumeration in Chrome through wt_targets, and writes paragraph
rows with id, kind, section, ordinal, domId, fp prefix, and hash from
decoded fingerprintInput text. Validate it on agents-intro first. Its
rebuilt rows must reproduce zero warnings and match existing hashes on
rows that already resolve, proving definition parity before any other
page is touched. Then rebuild each sidecar preserving measured
timings, with a paragraphs-only update that leaves segments byte
identical. Never run sync_markers without timings, and never use
allow-anchor-drop without a named loss. Diff proof shows segment
starts, durations, anchors, and timingSources measured unchanged, with
only paragraph rows and sourceFingerprint moving. Preflight before
commit, exact files only, pull and merge carefully, one push directly
to main under Ramin standing rule, refresh_fingerprint --apply after
landing. Re-proof on exact site bytes means console warning counts
zero on all seven across two loads, check_markers post at 0 failures,
rendered marker movement at several audio times on phone and desktop
including reload, and audible playback with readyState loaded, finite
duration, and currentTime advancing under play without seek at phone
width after reload.

Route two is per row resolution evidence for all 118 warned rows,
showing each one resolves to the right unit, plus audible playback
proof. That would prove the warnings benign without a rebuild tool.
Either route closes the blocker. Neither route is a page fixwave, and
no page fixwave is justified on round 14 evidence.

### 2026-12-16 player targets terms empty even on Policy Gradients, eleven RL term keys package ready with 281 unique keys

Collect only for the Gemini agent. Kurama sessions do not edit the
player or the skills and do not improvise around this. Source is the
eleven RL term keys package built 2026-12-16, local only and not
pushed, consolidation at
~/workspace/website-fix/rl-term-keys-2026-12-16/consolidation.md with
mapping files beside it. Nothing in that package was committed, and
no skill or player file was hand edited. Player registry lines in the
package changed only through the sanctioned build_page and
refresh_fingerprint route.

The blocker. Dry-run sync_markers on rl-model-based and rl-alignment
both pass with exit 0, but auto_tag finds terms 0 on both. Root cause
is that the player wt_targets enumeration returns an empty terms map
for every equation card. This is not limited to the eleven pages. It
also happens on the rl-policy-gradients reference page, 7 cards and
0 terms, so auto_tag has no term menu to match semantic keywords
against anywhere. The script units do carry elementRef card and line
and the spoken text names the symbols, and the keys are now semantic,
so the missing piece is the targets enumeration, not the narration
and not the keys. Semantic keys alone do not create a term walk while
targets terms stays empty. This blocks term walk generation for all
eleven pages: alphazero, constitutional-ai, dpo, dreamer, grpo,
multi-agent-rl, reward-models, rl-alignment, rl-model-based, rlaif,
and rlhf.

The package that is ready once targets enumerate data-k terms. Every
htmlData k value on the eleven pages was renamed in modular sections
only to an authored unique semantic key in Policy Gradients shape,
card then meaning then occurrence, with meaning taken from the symbol
role in the line read against the eq-why text. Only k values changed,
proven byte identical with k values stripped, and counts are
unchanged. Total is 281 keys, all unique after the rename:
rl-model-based 47, rl-alignment 33, alphazero 29, constitutional-ai
4, dpo 24, dreamer 35, grpo 27, multi-agent-rl 29, reward-models 14,
rlaif 9, and rlhf 30. Before the rename rl-model-based and
rl-alignment carried generic tN keys and the other nine carried bare
duplicate keys, for example alphazero 29 keys with 13 unique, dpo 24
with 9, dreamer 35 with 14, and rlhf 30 with 9. Generic and duplicate
keys both block keyword matching, so this rename class is worth
checking site-wide, not only on these eleven pages.

Gates already run on the package. Autofix dry-run on all eleven
pages exits 0 with 0 cards to upgrade, all keys unique and
namespaced, and audit reports 0 errors on each page. Build verify on
all eleven exits 0, check_markers post reports 0 failures on each,
with anchors rl-model-based 105 of 105, rl-alignment 149 of 149,
alphazero 196 of 196, constitutional-ai 110 of 110, dpo 174 of 174,
dreamer 211 of 211, grpo 229 of 229, multi-agent-rl 252 of 252,
reward-models 147 of 147, rlaif 135 of 135, and rlhf 169 of 169.
Preflight exits 0 with 11 checked and 0 blocking errors. The diff is
48 files, modular sections plus fingerprint refresh files. Named
pre-existing gaps in the package are FMT-4 warnings on six pages,
dreamer FIG-3 on drWalkerFig, rl-alignment FIG-3 with four figures
at 0 part ids in check pre, audio NOT READY wtStep and part id gaps,
and the rmLambdaEq card on rl-model-based having no term keys at all,
which needs authored keys added rather than a rename.

Ask for the Gemini agent. Fix the player targets enumeration so
wt_targets returns the data-k terms for each equation card, proven
first on rl-policy-gradients where 7 cards currently return 0 terms.
Then rerun sync_markers dry-run per page on the eleven pages and
expect terms above 0 before any apply. Apply only with measured
timings, never estimated, and never write an estimated sidecar over
measured audio. After apply, check_markers post must stay at 0
failures, refresh_fingerprint --apply must run, preflight must pass
before commit, and rendered proof on exact site bytes at phone width
after reload must show the marker moving term by term on equation
spots, with paragraph beginning and figure spots checked on the same
pass. Until targets terms is non-empty, the 281 key package stays
local and unpushed and no term anchors can be generated for these
eleven pages.

### 2026-12-16 figure notes would also be a dropdown, feedback for the Gemini agent

Ramin, 2026-12-16 07:51 EST, collect only for the Gemini agent.
His words: "a feedback for the Gemini agent that the note for the
figures would also be a drop down"

The note for each figure, the explanation of what the figure shows,
should also be a dropdown, the same treatment as the equation
dropdown. It should sit with the figure, minimized at rest, open
and close on click and keyboard, and open when the walkthrough
narration reaches that figure, with the marker following the figure
itself and never the dropdown notes.

Census of the modular source for all 193 tutorials, 2026-12-16,
at main ba6a90c7. Counting numbered figures by their fignum
captions and figure dropdowns by fig-drop containers in the
section files. There are 1261 numbered figures on 190 pages, and
only 141 figure dropdowns. Only 24 pages have a figure dropdown
for every numbered figure: the seven Agents 1 pages, adc and
lti-convolution with variant head classes, and 15 classical pages.
The other 166 pages with figures have zero figure dropdowns, with
1121 numbered figures and no dropdown note. No page is partial.
A page either has the full set or none at all, so this is a sweep
that never reached most of the site, not scattered misses.

By category, pages with figures and zero figure dropdowns:
reinforcement learning 29 of 29 pages with 270 figures, deep
learning 40 pages with 167 figures, transformers 17 pages with 99
figures, llms 15 pages with 104 figures, audio 11 pages, self
supervised 10 pages, efficiency 10 pages, multitask 9 pages,
generative 7 pages, agents 7 pages, foundations 6 pages, and
classical 5 pages. The reference page rl-policy-gradients has 12
numbered figures and zero figure dropdowns, so the reference
format itself is missing this piece. The largest zero pages include
ppo with 20 figures, probes and multi-agent-rl with 17 each, and
reinforce with 16.

Ask for the Gemini agent. Add a figure dropdown note to every
numbered figure on every tutorial, one per figure, in the same
format everywhere, triangle head, minimized at rest, narration
auto opens it and the reader choice wins, marker follows the
figure never the notes. Unify the adc and lti-convolution variant
head classes into the standard fig-drop head while sweeping. Add
the check to preflight or audit so a numbered figure without a
fig-drop fails the gate, the same way equation dropdowns are
checked, so the class cannot come back. Verify rendered on the
site, phone and desktop, dropdown opens and closes on click and
keyboard, and a fresh census shows 1261 figures with 1261 figure
dropdowns and zero pages missing. Kurama sessions collect this
only and do not fix it here.
