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

### 2026-12-16 full collection, Ramin and all sessions, overnight to morning

Collected at Ramin order on 2026-12-16 morning, his words: collect
all feedback from sessions and mine and push to the feedback.
Routing is marked per item. Detailed entries already in this file
above are the record for their class and are pointed to here, not
duplicated. Nothing in this section was fixed by collecting it.
No skill or player file was edited by Kurama sessions.

Ramin feedback and orders, 2026-12-15 night to 2026-12-16 morning.

1. Collect only for the Gemini agent. Equation dropdown messed up
on rlhf, no dropdown and random l1 l2 letters, likely others.
Detailed entry above. Census: rlhf 12 visible L labels and 4
dropdown heads, constitutional-ai 4 labels, 168 pages with more
equation lines than dropdowns, only rl, rl-policy-gradients, ppo
and toolformer at one dropdown per line.
2. Collect only for the Gemini agent. Figure notes would also be
a dropdown. Detailed entry above. Census: 1261 numbered figures,
141 figure dropdowns, 1121 figures on 166 pages with zero figure
dropdowns, reference rl-policy-gradients 12 figures and zero.
3. Kurama do here. Speed up work without overloading the server.
Then a detailed feedback section on how work is being optimized,
the issues, the fixes, what worked and what did not. Detailed
entry above, pushed as 3c12c6a6.
4. Kurama do here. Token pace roughly 1 percent of the weekly
limit per hour, 38 percent by the next morning from 31 percent at
12:38 AM ET, below that pace means not optimized. Actual pace:
31 percent at 00:38, 31 at 01:56, 32 at 02:56, 32 at 03:56 and
04:56, 33 at 05:56 and 06:56 ET. Cumulative 2 points in about
6 hours against a 7 point target. Below pace, not optimized,
plainly. Hourly check now records percent and hourly change,
silent overnight, refills light lanes when behind, reports from
8 AM.
5. Kurama do here. Work not moving again, sessions not doing
anything, why stuck. Diagnosis from the unblock run: server not
overloaded at that check, load 2.26 and memory about 1.1 GB. The
stall was sequencing. One serial slot owned heavy work and every
push, LLM1 placement held it over 77 minutes, Math, dueling, SSL
synthesis and NotebookLM waited behind it, and light lanes ran
inventory audits that use tokens but push nothing, so sessions
looked busy while nothing landed. Filters coordinator ran over
5 hours. Fix in use: light token lanes full in parallel, exactly
one heavy lane, pushes one at a time, prep packages expire with
page bytes so a live md5 sweep runs before dispatch.
6. Kurama do here. Assign more tasks to each session. Done:
13 sessions, three task queue each, staggered one at a time,
routing probe ack to main only. Queues cover monitor ledger and
push sequencing, website dueling and term keys and marker census,
podcast NotebookLM and part synthesis prep, shadow dueling audio
and term sidecars and manifest rows, Agents 1 manifest and
NotebookLM handoff and lessons, Agents 2 data-cs and transcripts,
LLM1 placement and card census, LLM2 mapping pilot and touchups,
Math push packages and modular ports, Deep Learning carried
fixwave and transcripts, SSL synthesis queue, Audio adc and lti
transcripts and filters port, Transformers data-cs and rounds.
7. Standing routing restated. Feedback Ramin gives in main chat
is do here or collect only for the Gemini agent as he says.
Unrouted feedback is captured unclassified and nothing starts.
Skills and player stay with the Gemini agent. Kurama focus stays
token heavy generation: transcripts, audio in parts, NotebookLM,
plus clear issue fixes and content.

Session feedback, classes for the Gemini agent, collect only.

8. Manifest hash warnings, six Agents pages, 118 warned rows,
no sanctioned sidecar rebuild tool. Detailed entry above.
Shadow evidence since: 59 warned rows per load, fallback resolves
39 exact, 3 loose, 17 text fail, 10 likely wrong base target rows
covering 29 segments, benign not proven, audible playback not
proven headless. Ask stands: sanctioned paragraphs only rebuild
validated on agents-intro first with measured timings preserved,
or per row resolution evidence for all rows plus audible proof.
9. Player targets terms empty even on Policy Gradients, eleven RL
pages term walk blocked, 281 unique semantic keys package ready
local. Detailed entry above.
10. KaTeX CDN has no guard, equation term markers silently die
when it fails. Detailed entry follows this section. Related:
twelve code row topic anchors could never resolve, removed on the
Kurama side, a code band topic kind in the player would let the
second marker ring the exact code row.
11. Dead dropdown heads class. Math batch 12 and 13 round 1:
all equation dropdown heads dead by click and keyboard on ica,
nmf, tsne and reco, zero figure dropdowns across their figures.
Math batch 1 port: triangle heads present but 0 of 11 opened per
page on linear-algebra and probability until dropdown handler
wiring was ported, then 11 of 11 at all widths. Check the dead
head class on every queued package at merge. Website marker
census: LLM1 20 of 22 heads dead with blank list. A head that
renders is not a head that opens, gate should click and keyboard
every head, not count them.
12. Code bands and data-cs mismatches, FOR-MUSE item 1 checks.
Agents 1 nine blocks pass. Agents 2 exact on tool-r1, judging
and mcp, none on fewer and building, mismatches torl note 3 band
covers print line 17 and should end at 16, search-rl second
think search information lines unbanded. LLM2 17 blocks, 14 pass,
mismatches expert-parallelism block 1 bands shifted with fix
shape named, mixture block 2 note 2 AdamW lines outside band,
deepseek note 2 brace counting lines in no band. Transformers
attention-masks three blocks align, transformer-cost has no code
block. LLM1 26 of 27 blocks verified. Math batch 1 data-cs band
correction ported. Dueling data-cs all match. Fix packages are
modular with preflight and fingerprint, sequenced through main.
13. Marker census, website lane. Agents 41 of 41 marker movement
pass, term highlight absent, manifest warnings 17 in that census.
Agents 1 seek movement proven all seven, check_markers 0
failures, audible playback still unproven. Marker movement proof
must stay rendered on exact site bytes at several audio times,
phone and desktop after reload, sidecar data alone never proof.
14. Skill contradictions collected, not improvised. Push approval
text against Ramin standing direct main pull merge order. Music
mute and unmute in stage 08 against volume only. Stage 07 cache
path against main disk rule. Eq-card component and EQ-2 putting
eq-line inside the button against Gen-4 outside with triangle
only head. Routing read lists against stage read first lists, and
routing done conditions weaker than stage done conditions. Code
band narration has no defined transcript tag. Marker contract
omits triangle, sentence highlight, centered markers, scroll and
Play behavior, and absence of sentence anchors does not fail
gates. Build fingerprint refresh can unhide stale audio before
sidecar recheck. Gold page dropdown exception against one per
card. Estimated timings, Chrome and ffmpeg portability, learning
rate ban wording, and the missing R2 upload step in the publish
route all need Gemini correction.

Session feedback, Kurama work and lessons.

15. Agents 1 rounds 12 to 14. Round 12 tally intro 7, chain 6,
react 7, toolformer 1, mrkl 7, reasoning 7, retool 7. Round 13
all 7 except retool 6. Round 14 all seven pages 7 of 7, zero
deciding findings, one frozen byte set. Fixwaves 12, 13 and 14
on the site verified, preflight exit 0, fingerprint refresh after
each landing. Pages on the site still being checked, none done,
none fully checked until manifest blocker clears. Lesson: byte
drift mid round from autofix must be announced, freeze the set,
no hook or autofix push mid round without announcement.
16. Agents 1 spoken mismatches found in queue audit. Reasoning
unit 28 brace claim contradicts code, chain unit 67 cut names
spoken, mrkl 63 and reasoning cells language, no removed table
narration, basic sentence candidates listed where audio reads
sentences not on the page. Touchup is segment splice only, part
synthesis, whisper base.en serial, anchor guard on, never whole
regenerate. Ramin rule stands: basic sentences get added to the
page so shown matches read, removed element audio gets cut.
17. Math lane. All 26 pages have round 1 verdicts and a built
fixwave package. Batch 11 hmm and pca, batch 12 ica and nmf,
batch 13 tsne and reco all round 1 FAIL all three personas, 10
blocking classes each, lessons files written per batch. Batch 13
and 12 pushed to main and verified on the site, tsne, reco, ica
and nmf on the site still being checked, audio NOT READY named.
Batch 11 carries word heads against the triangle standard and
drifted twice, head conversion and hmm term key ruling queued.
Batches 1 to 10 are root HTML era and are a modular port queue,
not a push queue, pushing them risks undoing Gemini work. Batch 1
port done local, data-cs and dropdown wiring ported, sole
blocking MK-1 zero term keys and sidecar 404. Lesson: prep
packages expire when pages move, settle head standard at merge,
rebase onto fresh main and remeasure md5 before push.
18. LLM1 eight walkthroughs synthesized and staged, hashes
verified, Drive backup 8 of 8 read back. Placement package built
local with registry, manifest and nav token, preflight exit 0.
Blockers: all eight R2 URLs 404, upload needs the signed-in
device browser route in one batched session and the device
browser was unavailable at 07:07 ET with the cloud stopped at
sign in and no prompt to Ramin. Check_markers card failures were
mostly a KaTeX CDN artifact in headless check, 426 of 431, real
items were wordpiece segment 11 stale sym-s key remapped to
tokWpEq-t1 and twelve code row topic anchors removed, topic
failures now 0 on the five affected pages, tokenizers passes
fully. Lesson: pushing registry before R2 verifies would show
play bars with 404 audio, R2 first, hash verify, then push.
19. LLM2 queue. Transcripts nine files, 554 units, anchor hints
present, no paragraph ids yet. Designs mapping pilot done, 48
units, 46 mapped, 2 partial, load groups named. Blip repository
wording is unit 066 only, segment 196 is later split numbering.
Fine-tuning transcript clean, owning lane must name the exact
audio segment before any cut. NotebookLM one latest entry each
on all nine on the site.
20. SSL, Generative and Efficiency. Transcripts present 27 of 27,
contrastive-learning script sits outside the lane tree, 90 units,
12 student turns with no Lily audio yet, page move chrome only.
Ssl 53 units, chrome only page move, manifest fixed, chunk 1
sections 0 to 2 synthesized on artifact 14847, section 3 timed
out four times, split finer and retry. Gans chunk 1 export
verified in inbox and never re-synthesized, chunks 2 to 5 next,
then gan-training, diffusion, diffusion-training,
diffusion-sampling, quantization 180 units resume with
fingerprint bookkeeping only. Lesson: a page md5 move is not a
transcript rebuild until classified, chrome only moves need zero
spoken unit changes.
21. Dueling-dqn. Section 7 removed table audio cut is in the
fixed base, 163 segments. Seven replacement units 104, 138, 146,
150, 157, 159 and 160 not synthesized yet, my mentions at 104 and
138, Figure 5 plain V fixed in page patch, data-cs all match,
preflight and check markers pass on the package. Route: synthesize
only the seven units, splice descending, fingerprint, preflight,
R2 same filename upload through signed-in session, push, rendered
marker proof. Pushing the page patch alone would put prose ahead
of spoken audio.
22. NotebookLM. Placed 54 of 193, 139 missing. Notes ready 37,
all 37 checked, 36 pass as written, agents-intro header fix only
with corrected copy prepared. Agents seven source links verified
200, zero existing links, handoff order intro, mrkl, chain,
reasoning, retool, react, toolformer. Generation needs the
signed-in browser route. Latest only, short shape, seven minute
floor, hosts never read equations or code aloud, link reads
Opens in NotebookLM with no sign-in phrase. No new episodes
placed overnight.
23. Audio and Multitask. Adc round 15 all seven personas pass and
lti-convolution fully checked page-local, both pushed to main in
modular source with Gen-4 conversion, preflight PASS, verified on
the site by curl md5, on the site still being checked, no
walkthrough yet, one SVG figure with 0 part IDs each. Lesson:
root HTML packets get synced into modular source, autofix, build,
audit, preflight, never overwrite root HTML.
24. Load and responding error overnight. Load mostly single
digits after the 2026-12-15 peaks, memory available repeatedly
under 1 GB, dipping to about 560 to 950 MB in several checks,
swap about 480 to 590 MB, iowait spikes, whisper serialized one
at a time held, heavy starts held on double digit load or memory
under 1 GB, no session paused because CPU over 90 percent
sustained 5 minutes never held. Morning spike when sessions woke:
load 12.21 then 15.60 peak, easing after, two ffmpeg loudnorm
jobs ran in parallel once against the serial rule. Lesson from
the optimization entry stands: the watch reporting is not
enforcement, one heavy slot with a named owner and start ledger
needs tooling, and waking 13 sessions at once is a broadcast burst
even when assignments are staggered.
25. Pushes since the 2026-12-15 night update, on the site still
being checked, none newly done or fully checked: Agents fixwave
13 and 14, adc, lti-convolution, tsne, reco, ica, nmf, plus
feedback pushes for rlhf, optimization, manifest, term targets
and figure dropdowns. Hourly table with linked tutorial and one
liner per push stays the progress contract, none pushed said
plainly when none were.

### 2026-12-16 KaTeX CDN has no guard, equation term markers silently die when it fails, feedback for the Gemini agent

Collect only, nothing fixed here, no player or skill file edited.

Evidence from the LLM1 eight walkthrough placement check on
2026-12-16. check_markers --post failed on all eight pages with
"data-k span not found in card" on the Gen-4 equation cards
tokWpEq, tokBpeEq, spRoundEq, tokUniEq, decSoftmaxEq, beamWalkEq,
decLenEq, decRepEq, decDrawEq, decTempEq, decToppEq, decMinpEq,
and decRenormEq, while the agents-intro calibration page passed
213 anchors with 0 failures in the same run. The keys themselves
are present in modular source as htmlData k values, for example
tokWpEq-t1 to tokWpEq-t4 on wordpiece. A data-k span only exists
in the DOM after KaTeX renders the htmlData command, so every
equation term anchor depends on the KaTeX CDN load succeeding.

The guard is missing in two places. site-math.js loads KaTeX
0.16.11 from cdn.jsdelivr.net with SRI hashes and no onerror
handler on either script. If the CDN is unreachable, blocked, or
the SRI hash mismatches, the load callback never fires, the
typeset queue never flushes, sitemath:ready never dispatches,
and the page keeps raw TeX with no data-k spans and no signal
that anything failed. The player waitForKatex polls for a .katex
element 25 times at 80 ms, about 2 seconds, then proceeds
regardless, so a slow or failed CDN turns into hundreds of
anchor failures that read as marker defects instead of one named
KaTeX load failure. Readers on a network that blocks jsDelivr
get the same silent failure in production, equations as raw TeX
and term markers dead, with nothing on the page saying why.

Ask for the Gemini agent. Add a guard to site-math.js: an
onerror path on both KaTeX scripts that falls back to a second
source or a vendored local copy, and a sitemath:error signal
when every source fails. Make the player and check_markers wait
for sitemath:ready, and when KaTeX has not loaded, report one
named KaTeX load failure instead of per anchor data-k failures,
so a CDN outage is never mistaken for broken markers. For local
checks, serve the pinned KaTeX files from the local cache route
so headless verification does not depend on CDN reachability.
Proof after the fix: block cdn.jsdelivr.net, load a Gen-4 page,
and show equations rendered from the fallback with data-k spans
present and check_markers --post at 0 failures, or one named
KaTeX error when every source is blocked.

Related smaller gap from the same check. Twelve code row
segments across tokenizers, wordpiece, subword-tokenization,
sentencepiece, and beam-search carried topicAnchor sentence 1
on a code block, which can never resolve because the player
sentence map ignores pre and code text, and no topic kind
addresses a code row or code band. Those twelve anchors were
removed on the Kurama side, the main code band marker already
targets the row, and the topic text was kept. A code band topic
kind in the player would let the second marker ring the exact
code row a Lily question is about.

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
