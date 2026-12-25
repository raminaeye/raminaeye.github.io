# Feedback Report (Absorbed & Cleared 2026-12-23 Evening)

All 1,718 lines of 2026-12-23 feedback (tutorials, dark mode, figure notes, code reflow, resume, Atlas/Pishi video & per-scene audio stitching, and ops) have been analyzed by 3 independent analysts, fixed where open, codified into generic executable scripts + automated unit tests (`9/9` checks in `verify_site_all.py`), and answered in `feedback/FOR-MUSE.md`.

Append new `work` or `collect only` items below this line.

## Video feedback since 359dea994, collect only, 2026-12-23 evening

Ramin liked specific storyboard boards and named them as the reference look. Liked boards include storyboard-v11-50scenes scenes 1 to 6 and 8, scene 9 second scream, scene 12 catnip morph, storyboard-v10 scene 03b second scream and scene 03c third yowl, storyboard-v8 scene 4 catnip, storyboard-v9 scene 1, scene 5 laser, scene 6 toaster dragon look, scene 7 water hatred, storyboard-v6 scene 2 opera tuxedo, storyboard-v7 scene 3 reality ears, scene 6 battlefield, scene 30 kibble, storyboard-v5 scene 4 catnip, scene 24 clones, scene 35 starving act, storyboard-v4 scene 14 mirror rival, storyboard-v2 contact sheet with scene 4 toaster dragon, scene 11 shadow couch realm, scene 15 mirror rival, scene 19 gravity flip, and scene 27 eclipse rival. He said like the last photo for the eclipse rival board, so the eclipse rival board is a locked reference. Appliance attackers stay out of the story even when a toaster board look is liked, look reference is not story approval.
Hapu looks great in storyboard-v8 scene 1 and that Hapu is the face lock. Pishi screaming in storyboard-v3 scene 3 reality screaming is liked, Hapu in that same board is not liked, so take the Pishi scream reference and the Hapu face from the other board, never average them. Liked board sets must be recorded scene by scene with what is liked and what is rejected in the same frame, a liked set is not blanket approval of every character in it.
The 3 minute extension to 310 seconds was rejected. Ramin said it is long but messy, sizing was messed up, the back and forth between reality and dream was forgotten, and every frame was not reviewed carefully. Frame audit confirmed Pishi foreground huge at sampled times, Hapu tiny or absent through most of the extension, scale swinging chapter to chapter, reality and dream alternating only early then continuous fantasy from about 1:30 to 4:30 with no reality cutbacks and no goofy normal cat contrast, feeder absent as anchor, room geography changing, damage resetting, clones uncounted, biped poses, eyelines to screen, and Hapu face drift. Lesson for skills: extending length is not adding chapters, every added chapter must keep the reality dream alternation, measured scale, Hapu present scared and concerned, feeder fixed as anchor, damage ledger persistent, clone census, quadruped poses, and eyelines at the object. Audit every frame or a dense sampled contact sheet with timestamps before delivery, and name scale, cast presence, and alternation per chapter, not only defects at the end.
Ramin recommended redoing the entire thing from scratch and reading all the new skills. The redo plan was 150 seconds, 18 scenes, reality and dream alternating every chapter, dream scenes ending pose matched to one goofy normal cat with zero residue, opera tuxedo with Hapu enjoying, hard cut to two short screams with Hapu ears hurting, catnip smell green powers destroying the house, laser taijutsu, TV mirror fight, vacuum riding, water hatred, eclipse climax, feeder beep hard cut, kibble front bowl, 911 front screen, ending begging at empty bowl and mouth, no appliance attackers, feeder fixed, damage ledger, measured scale budgets, max 2 characters per diffusion scene, clones deterministic overlay. Storyboard audit gate passed and audio stitch audit correctly failed pending approval and listen verdicts, which is the gate working and must never be reported as a pass. Ramin then said go and generation ran clip by clip.
The scratch redo cut still carried defects named plainly: opera Hapu biped clapping and close-up scale inflation, catnip close-up large, TV falling instead of tilting, vacuum riding weak, water dream painterly style drift, feeder payoff room cleaner than the damage ledger, clone dash not clearly four, ending mouth point weak, Hapu drift with blue eyes in one epilogue frame, and silence runs measured at several timestamps. Lesson: a from scratch redo under new skills does not by itself fix scale inflation in close-ups, biped poses, prop behavior, clone counts, damage continuity, or silence. Each needs its own measured gate per clip before stitching, and carried defects must be named against the exact lock they break.
Ramin asked for a completely new score, then on the scratch final said change the song please completely different. A completely different song means no reuse of the previously locked candidates, in this case no opera candidate A, no fight A or C, and no old cute track, even though those were locked in earlier rounds. The new score used 11 newly generated per-scene tracks with overlap crossfade tails, hard cuts only at opera out and feeder, music dead under kibble with native feeder front, and zero silence runs below minus 50 dB. Defects named plainly: dynamics compressed with loudness range 4.9, opera cue quiet and time stretched to fill its scene, exact meow mouth sync, choir identity, and goofy identity UNTESTED by ear. Lesson: when he asks for a completely different song, generate a new score and say what was not reused, keep per-scene tracks and overlap tails, and never time stretch a vocal cue to fill a scene without naming it. Measured loudness and silence are not a listen verdict, ear and sync stay UNTESTED until Ramin listens.
Collect only. No skill edits and no video edits in this append. Ear, sync, choir identity, and goofy identity UNTESTED plain.

## Dropdowns minimized by default, collect only, 2026-12-23
Ramin screenshot 22:41 EST showed Maximum Likelihood Estimation with the Before you start prereq pills already showing, and he said the dropdown does not work in some tutorials and items must be minimized by default so no tutorial shows them, the user clicks to see them.
Root cause one: 38 tutorial intros ship nav class prereq open and the shared setup honored that shipped open class as the default. Root cause two: the shared pill rule sets prereq-chip display inline-flex with important, which overrode the plain display none hide rule, so direct chip pages showed pills even when closed and tapping the toggle changed aria state with no visible change. Pages wrapping chips in prereq-item worked because page CSS hid the item parent.
Fix landed in shared tutorial-nav.js and site.css only, no per page edits. Setup always removes the shipped open class and starts aria-expanded false. Closed state hides every prereq child except the toggle button with important, covering chip, item, takeaway, take, and gloss variants. On this page tab strips also start minimized with the same click to open and click to close toggle. Figure, code, equation, table, and reference dropdown behavior was not touched, so walkthrough marker opening during narration is unchanged.
Census: 160 prereq navs, 624 chip links, 38 shipped open, 122 shipped closed, 26 prereq-item rows, 194 tab strips.
Rendered proof at 390 both themes, before and after, tap open, tap close, reload minimized, on likelihood-em, probability, and eigen-svd. Evidence in workspace website-fix prereq-dropdown-2026-12-23 with before and after results json and screenshots.
Lesson for skills: a dropdown default is a rendered state, not a class name. Audit gates should render one page per markup variant at phone width, assert zero visible items on load and after reload, tap open, tap close, and check that no important display rule on the item class can override the closed state. Shipped open classes in source must never set the reader default when the rule says minimized.
Collect only. No skill edits in this append.

## Sliding marker stale paragraphs manifest, 2026-12-24, collect only
Sliding-window walkthrough prose markers cleared with no scroll follow because the sidecar paragraphs manifest was compiled against older page prose and segment referenced hashes matched no enumerated page unit after the rewrite. Figure and late list markers still passed, so the failure was silent in anchor gates. Fix was rebuild_paragraphs.py sliding-window-attention --apply --allow-shift, sidecar paragraphs only, segments byte identical, token 20261224d, loader 20261224d, wt-sw-42, wt-static-v38 parity.
Lesson for skills: a placed walkthrough is only as fresh as its paragraphs manifest. Page prose edits after sidecar compilation silently break prose markers while figure markers keep passing. A gate should fail when a segment referenced manifest hash matches no enumerated unit, and pilot proof should sample opening, middle, and late prose marker seeks at phone width in both themes after reload. Same stale class dry counted on kv-cache, attention-sinks, grouped-query-attention, adapter, transformer-position-masking, conformer, transformers, and transformer-block, with kv-cache and adapter carrying shift collisions that need a human read per collided row before landing.
Collect only. No skill edits in this append.

## KV Cache marker stale paragraphs manifest, 2026-12-24, collect only
KV Cache walkthrough prose markers cleared with no scroll follow for the same stale paragraphs manifest class as Sliding Window. Dry rebuild at b4a9b7ee4 reported 98 rows, 67 updates, 1 added, and 1 shift collision on s4-c1 code. The collision was read against the current listing and narration segments 53 to 55 still describe that cache size function, so allow-shift was correct. Fix was rebuild_paragraphs.py kv-cache --apply --allow-shift, sidecar paragraphs only, segments byte identical, token 20261224e, loader 20261224e, wt-sw-43, wt-static-v39 parity.
Lesson for skills: a shift collision is a question, not a blocker. Read the narration against the current listing or figure and allow-shift only when it still belongs there. Pilot middle seek must land on a true mid page changed prose row, not the longest prose pick near the end, or the proof shows almost nothing. Remaining stale pages in fix order are adapter with 2 collisions needing a human read each, then transformer-position-masking, conformer, transformers, transformer-block, attention-sinks, and grouped-query-attention with no collisions. Flash-attention, rope, and transformer-architectures are clean.
Collect only. No skill edits in this append.

## Adapter marker stale paragraphs manifest, 2026-12-24, collect only
Adapter walkthrough paragraphs manifest was compiled against older page prose, 94 dry updates and 2 shift collisions. The s5-c1 collision is the same Code 3 listing with import header lines added, safe to allow-shift. The s2-f2 collision is different: a new Figure 4 inside one adapter was inserted before the narrated bottleneck count figure, which is now Figure 5 at positional id s2-f3, and the player tries the manifest hash before the segment domId, so a blind allow-shift would mark the wrong figure. Fix remapped segments and script units 29 to 32 paragraphId s2-f2 to s2-f3, then rebuild_paragraphs.py adapter --apply --allow-shift, corrected the rebuilt s2-f2 row domId to fig-2b, token 20261224f, loader 20261224f, wt-sw-44, wt-static-v40 parity.
Lesson for skills: a shift collision needs a human read of narration, domId, and part anchors against the shifted target. Same unit grown is allow-shift, inserted unit before a narrated unit is a paragraphId remap, and the rebuild tool preserving a legacy domId on a shifted row is a tool defect to collect.
Collect only. No skill edits in this append.


## Transformer position masking marker stale paragraphs manifest, 2026-12-24, collect only
Transformer position masking walkthrough paragraphs manifest was compiled against older page prose, 53 dry updates, 0 added, and 0 shift collisions. Allow-shift was not passed, since a clean page needs the guard. Fix was rebuild_paragraphs.py transformer-position-masking --apply, sidecar paragraphs only, segments byte identical, token 20261224g, loader 20261224g, wt-sw-45, wt-static-v41 parity.
Lesson for skills: zero collisions is not a severity rank, referenced prose markers still break when fingerprints go stale, and allow-shift is a per collision human decision never a default flag.
Collect only. No skill edits in this append.

## SAM walkthrough replacement and TOOL-1 preexisting blocker, 2026-12-24, collect only
SAM walkthrough audio was replaced on R2 with the figure and transcription redo version, 1183.954 seconds, sidecar and registry updated to version 419044f1, loader 20261224h, wt-static-v42 parity, marker post 62 segments 192 anchors 0 failures, verify_site_all 9 of 9. Marker pre still fails TOOL-1 because samWalk and optSamTool do not expose wtStep, a preexisting page tool gap, not caused by this placement.
Lesson for skills: when R2 audio is overwritten before the registry push, reverting placement leaves site audio and sidecar timings out of sync, so upload and registry placement must land together or the old audio must be restored. A preexisting TOOL-1 gap should be named and tracked, and should not strand a synced sidecar when marker post passes.
Collect only. No skill edits in this append.


## Conformer marker stale paragraphs manifest, 2026-12-24, collect only
Conformer walkthrough paragraphs manifest was compiled against older page prose, 124 dry field updates, 0 added, and 0 shift collisions. Allow-shift was not passed, since a clean page needs the guard. Fix was rebuild_paragraphs.py conformer --apply, sidecar paragraphs only, segments byte identical, token 20261224i, loader 20261224i, wt-sw-47, wt-static-v43 parity.
Lesson for skills: field updates are not rows and a large update count is not a severity rank. Fingerprint absence checks must strip tags without inserting spaces and exclude kinds whose fingerprints strip mathematics or concatenate control text, or clean prose reads as rewritten. Remaining stale order is transformers, transformer-block, attention-sinks, grouped-query-attention.
Collect only. No skill edits in this append.

## Transformers marker stale paragraphs manifest, 2026-12-24, collect only
Transformers walkthrough paragraphs manifest was compiled against older page prose, 75 dry field updates, 0 added, and 0 shift collisions. Allow-shift was not passed, since a clean page needs the guard. Rewritten figure captions at s2-f1 and s5-f1 cleared their segment markers until the rebuild. Fix was rebuild_paragraphs.py transformers --apply, sidecar paragraphs only, segments byte identical, token 20261224j, loader 20261224j, wt-sw-48, wt-static-v44 parity.
Lesson for skills: a caption rewrite in place breaks the figure marker with zero collisions, so zero collisions never means healthy. Remaining stale order is transformer-block, attention-sinks, grouped-query-attention.
Collect only. No skill edits in this append.

## Transformer-block marker stale paragraphs manifest, 2026-12-24, collect only
Transformer-block walkthrough paragraphs manifest was compiled against older page prose, 45 dry field updates, 0 added, and 0 shift collisions. Allow-shift was not passed, since a clean page needs the guard. Rewritten closing prose at s4-p1 and s5-s1 cleared the last segment markers until the rebuild. Fix was rebuild_paragraphs.py transformer-block --apply, sidecar paragraphs only, segments byte identical, token 20261224k, loader 20261224k, wt-sw-49, wt-static-v45 parity.
Lesson for skills: rewritten closing prose breaks the last segment markers with zero collisions, so zero collisions never means healthy. Remaining stale order is attention-sinks, grouped-query-attention.
Collect only. No skill edits in this append.

## LR schedules walkthrough replacement, 2026-12-24, collect only
LR schedules walkthrough audio was replaced on R2 with the figure and transcription redo splice version, 1670.237 seconds, sidecar and registry updated to version 6d0e0879, marker post and verify_site_all 9 of 9 passed before push.
Lesson for skills: splice replacements must land sidecar and registry together with the R2 overwrite, or site audio and timings drift apart. Ear check and real phone playback stay UNTESTED.
Collect only. No skill edits in this append.

## Gradient clipping walkthrough replacement and TOOL-1 preexisting blocker, 2026-12-24, collect only
Gradient clipping walkthrough audio was replaced on R2 with the figure and transcription redo splice version, 1232.813 seconds, sidecar and registry updated to version 07f3d39f, marker post and verify_site_all 9 of 9 passed before push. Marker pre still fails TOOL-1 because clipWalk and optClipFig do not expose wtStep, a preexisting page tool gap, not caused by this placement.
Lesson for skills: a preexisting TOOL-1 gap should be named and tracked, and should not strand a synced sidecar when marker post passes. Ear check and real phone playback stay UNTESTED.
Collect only. No skill edits in this append.

## Normalization walkthrough replacement and TOOL-1 preexisting blocker, 2026-12-24, collect only
Normalization walkthrough audio was replaced on R2 with the figure and transcription redo splice version, 1290.471 seconds, sidecar and registry updated to version 3c821d65, marker post and verify_site_all 9 of 9 passed before push. Marker pre still fails TOOL-1 on the recipe tool element, a preexisting page tool gap, not caused by this placement.
Lesson for skills: a preexisting TOOL-1 gap should be named and tracked, and should not strand a synced sidecar when marker post passes. Ear check and real phone playback stay UNTESTED.
Collect only. No skill edits in this append.

## Attention-sinks marker stale paragraphs manifest, 2026-12-24, collect only
Attention-sinks walkthrough paragraphs manifest was compiled against older page prose, 55 dry field updates, 0 added, and 0 shift collisions. Allow-shift was not passed, since a clean page needs the guard. Rewritten prose and caption rows from s0-p1 through s9-s1 cleared their segment markers until the rebuild, and the earlier sidecar-only anchor fix had skipped the paragraphs rebuild. Fix was rebuild_paragraphs.py attention-sinks --apply, sidecar paragraphs only, segments byte identical, token 20261224o, loader 20261224o, wt-sw-53, wt-static-v49 parity.
Lesson for skills: a sidecar-only anchor fix that skips the paragraphs rebuild leaves prose markers broken with green gates, so anchor fixes and manifest rebuilds ride together. Remaining stale order is grouped-query-attention.
Collect only. No skill edits in this append.

## Grouped-query-attention marker stale paragraphs manifest, 2026-12-24, collect only
Grouped-query-attention walkthrough paragraphs manifest was compiled against older page prose, 60 dry field updates, 0 added, and 0 shift collisions. Allow-shift was not passed, since a clean page needs the guard. Rewritten prose, heading, and caption rows cleared their segment markers until the rebuild. Fix was rebuild_paragraphs.py grouped-query-attention --apply, sidecar paragraphs only, segments byte identical, token 20261224p, loader 20261224p, wt-sw-54, wt-static-v50 parity.
Lesson for skills: heading rewrites break fingerprints even when narration never speaks the heading, and a retained legacy row can make sidecar rows exceed emitted targets without being a collision. This closes the stale manifest class in this queue.
Collect only. No skill edits in this append.

Collect only 2026-12-24 batch-normalization walkthrough replacement placed through main. Preexisting TOOL-1 bnWalk, unid-demo-1, bnStressToy and FIG-3 fig-bn-paper named collect only, marker post 0 failures, verify 9 of 9. Ear check, real phone, marker movement during playback UNTESTED.

Collect only 2026-12-24 layer-normalization walkthrough replacement placed through main. Preexisting TOOL-1 lnWalk and unid-demo-1 named collect only, marker post 0 failures, verify 9 of 9. Ear check, real phone, marker movement during playback UNTESTED.

Collect only 2026-12-24 group-normalization walkthrough replacement placed through main. Preexisting TOOL-1 gnWalk and unid-demo-1 named collect only, marker post 0 failures, verify 9 of 9. Ear check, real phone, marker movement during playback UNTESTED.

Collect only 2026-12-24 scaling-laws walkthrough replacement placed through main. Preexisting TOOL-1 slBudget, slLinf, slChin named collect only, marker post 0 failures, verify 9 of 9. Ear check, real phone, marker movement during playback UNTESTED.

Collect only, 2026-12-24. Adaptive optimizers walkthrough replacement placed after figure and transcript update, marker post 0 failures, verify 9 of 9. Preexisting TOOL-1 optRace wtStep debt remains collect only, no skill edit.

Collect only, 2026-12-24. Optimizers in practice walkthrough replacement placed after figure and transcript update, marker post 0 failures, verify 9 of 9. Preexisting TOOL-1 optLoopWalk wtStep debt remains collect only, no skill edit.

Collect only, 2026-12-24. Dropout walkthrough replacement placed after figure and transcript update, marker post 0 failures, verify 9 of 9. Preexisting TOOL-1 dropStep and dropSpread wtStep debt remains collect only, no skill edit.

Collect only, 2026-12-24. Mixup walkthrough replacement placed after figure and transcript update, marker post 0 failures, verify 9 of 9. Preexisting TOOL-1 mixStep and mixTool wtStep debt remains collect only, no skill edit.

Collect only, 2026-12-24. AdamW walkthrough replacement placed after figure and transcript update, marker post 0 failures, verify 9 of 9. Preexisting TOOL-1 awWalk and optDecayTool wtStep debt remains collect only, no skill edit.

Collect only, 2026-12-24. Class imbalance walkthrough replacement placed after figure and transcript update, marker post 0 failures, verify 9 of 9. Preexisting TOOL-1 weightTool, fixStep and focalTool wtStep debt remains collect only, no skill edit.

Collect only, 2026-12-24. Optimizers walkthrough replacement placed after figure and transcript update, marker post 0 failures, verify 9 of 9. Preexisting TOOL-1 optMomTool wtStep debt remains collect only, no skill edit.

Collect only, 2026-12-24. Adam walkthrough replacement placed after figure and transcript update, marker post 0 failures, verify 9 of 9. Preexisting TOOL-1 adamSteps and optAdamInside wtStep debt remains collect only, no skill edit.

Collect only, 2026-12-24. Data augmentation walkthrough replacement placed after figure and transcript update, marker post 0 failures, verify 9 of 9. Preexisting TOOL-1 augStep and specTool wtStep debt remains collect only, no skill edit.

Collect only, 2026-12-24. RMSProp walkthrough replacement placed after figure and transcript update, marker post 0 failures, verify 9 of 9. Preexisting TOOL-1 rmsWalk and optAdaRms wtStep debt remains collect only, no skill edit.

Collect only, 2026-12-24. Regularization walkthrough replacement placed after figure and transcript update, marker post 0 failures, verify 9 of 9. Preexisting TOOL-1 regLoop and regStrength wtStep debt remains collect only, no skill edit.

Collect only, 2026-12-24. L1 L2 regularization walkthrough replacement placed after figure and transcript update, marker post 0 failures, verify 9 of 9. Preexisting TOOL-1 penStep and penGeo wtStep debt remains collect only, no skill edit.

Collect only, 2026-12-24. Adagrad walkthrough replacement placed after figure and transcript update, marker post 0 failures, verify 9 of 9. Preexisting TOOL-1 agWalk and optAdagradRare wtStep debt remains collect only, no skill edit.

Collect only, 2026-12-24. CNN walkthrough replacement placed after figure and transcript update, marker post 0 failures, verify 9 of 9. Preexisting TOOL-1 ksToy and lenetWalkToy wtStep debt remains collect only, no skill edit.

Collect only, 2026-12-24. CNN receptive fields walkthrough replacement placed after figure and transcript update, marker post 0 failures, verify 9 of 9. Preexisting TOOL-1 archToy and seeToy wtStep debt remains collect only, no skill edit.

Collect only, 2026-12-24. CNN architectures walkthrough replacement placed after figure and transcript update, marker post 0 failures, verify 9 of 9, no skill edit.

Collect only, 2026-12-24. AlexNet walkthrough replacement placed after figure and transcript update, marker post 0 failures, verify 9 of 9. Preexisting TOOL-1 reluSatTool and alexWalk wtStep debt remains collect only, no skill edit.

Collect only, 2026-12-24. Inception walkthrough replacement placed after figure and transcript update, marker post 0 failures, verify 9 of 9. Preexisting TOOL-1 incepWalk and reduceTool wtStep debt remains collect only, no skill edit.

Collect only, 2026-12-24. Efficient CNNs walkthrough replacement placed after figure and transcript update, marker post 0 failures, verify 9 of 9. Preexisting TOOL-1 and DIAG wtStep debt remains collect only, no skill edit.

Collect only, 2026-12-24. squeeze-excitation walkthrough replacement placed after figure and transcript update, marker post 0 failures, verify 9 of 9. Preexisting TOOL-1 wtStep debt remains collect only, no skill edit.

Collect only, 2026-12-24. efficientnet walkthrough replacement placed after figure and transcript update, marker post 0 failures, verify 9 of 9. Preexisting TOOL-1 wtStep debt remains collect only, no skill edit.

Collect only, 2026-12-24. rnn walkthrough replacement placed after figure and transcript update, marker post 0 failures, verify 9 of 9. Preexisting TOOL-1 wtStep debt remains collect only, no skill edit.

Collect only, 2026-12-24. GRU walkthrough replacement placed after figure and transcript update, marker post 0 failures, verify 9 of 9. Preexisting TOOL-1 gruToy wtStep debt and FIG-3 gruFig part id debt remain collect only, no skill edit.

Collect only, 2026-12-24. LSTM walkthrough replacement placed after figure and transcript update, marker post 0 failures, verify 9 of 9. Preexisting TOOL-1 lstmToy and sfToy wtStep debt and FIG-3 lstmFig part id debt remain collect only, no skill edit.

Collect only, 2026-12-24. Crossentropy loss walkthrough replacement placed after figure and transcript update, marker post 0 failures, verify 9 of 9. Preexisting TOOL-1 squashDemo, bceMseDemo and pipeDemo wtStep debt remains collect only, no skill edit.

Collect only, 2026-12-24. KL divergence walkthrough replacement placed after figure and transcript update, marker post 0 failures, verify 9 of 9. Preexisting TOOL-1 klAsym wtStep debt remains collect only, no skill edit.

Collect only, 2026-12-24. Gradient descent walkthrough replacement placed after figure and transcript update, marker post 0 failures, verify 9 of 9. Preexisting TOOL-1 gdDemo and landDemo wtStep debt remains collect only, no skill edit.

Collect only, 2026-12-24. Backpropagation walkthrough replacement placed after figure and transcript update, marker post 0 failures, verify 9 of 9. Preexisting TOOL-1 bpDemo and bpLong wtStep debt remains collect only, no skill edit.

## All lanes and main collect, 2026-12-24 11:39 EST, collect only
Ramin asked to collect and push feedback for Gemini. This append covers all 20 lanes plus main since 84e8bc23b to 007b5dafd. Walkthrough TOOL-1 notes, stale manifest lessons, and the dropdown minimized lesson already appended in placement commits are not repeated. Nothing here authorizes a landing, a skill edit, or a shared player edit. Gated packets stay gated on their named exact yes. Rendered proof, ear check, and marker movement stay UNTESTED where each lane names them.

This file carries only new lessons and gated packet state from the Transformer, LLM1, LLM2, Website, and Monitor lanes.
Lessons already in the existing feedback report are not repeated here.
Nothing here authorizes a landing, a push, an upload, a placement, a render, or a skill edit.

## Transformer

Sources are ~/workspace/website-fix/transformers-2026-12-12/checks660-2026-12-24/REPORT.md through checks666-2026-12-24/REPORT.md in that same folder.
The gated packet is six slots in the order checks645, checks646, checks654, checks656, checks657, then checks644, one push at a time through main, with a separate exact yes and a stop order lift and a push slot owed per slot.
Dry runs are sheeted for slot 1 in checks661, slots 2 and 3 in checks663, slots 4 and 5 in checks664, and slot 6 in checks665, and checks666 carries the consolidated grant packet with clean and blocked close forms for all six slots.
No slot remains after slot 6 in this order, and closing slot 6 closes this order only because rope stays unaudited in lane 2 and architectures D1 to D6 still block outside it.
A decision packet must name which exact yes wording is operative per slot and what it supersedes, because slot 6 gained its slot position after its packet was sheeted and two yes wordings then existed for one packet.
Slot close verification belongs in clean and blocked forms sheeted before landing, with the blocked form naming the exact failing cell and holding later slots, so a green gate run is never read as a closed slot.
Lessons mined by deduped generic form with a finding count read as convergence evidence, and only the new wording reaches main as collect only, which is how 26 findings across checks644 to checks660 collapsed to twelve generic lessons in checks661.
A dry run names gate order and expected exit codes from prior sheets and main confirms argument forms from tool help at run time, so a sheet never invents a command line.
A clean slug is a result worth sheeting once with zero plainly reported for both censuses, and it takes no landing slot and adds no collision surface, so the run does not re-audit it next wake and main does not reserve a push for it.
Every wrap and closing sheet names the remaining catalog slugs and their owner gate, so a lane wrap is never read as catalog complete and no lane audits another lane page unrouted.
Landing order is decided on shared file regeneration, because packets collide through shared manifest, loader, and cache files even when source never collides, packet pairs are not split by a third packet, and shared files are regenerated from merged bytes inside the slot and never copied from a stale base.
A one word form fix still needs the full gate list, because the rebuild is where drift enters, so packets price the rebuild and rendered proof and not the diff size.
Apply packets carry verbatim old text and exact old counts so drift after a main move is a fixed string count check with stop on drift, not a re-derivation.
A packet with a folded rename sheets the fold as an explicit never both step, with pre-apply counts proving which form is on disk, because applying both renames as separate steps would double apply one line.
The final slot dry run sheets what a failure leaves standing, landed earlier slots and the pair whole, so a last slot retry is never read as reopening the order.
Close forms are re-sheeted when a new rule lands between packet and landing, with the new cells named per slot including slots sheeted before the rule, so grant order never decides which rules a slot closes under.
Rendered proof, ear check, and marker movement are UNTESTED for all six slots.

## LLM1

Sources are ~/workspace/website-fix/llm1-transcripts-2026-12-14/lessons-intro-c1-dryrun-2026-12-24-0957.md, c2-c3-dryrun-cf-rules-2026-12-24-1027.md, c4-c5-dryrun-cf-rules-2026-12-24-1047.md, and intro-c1c5-grant-close-forms-2026-12-24-1057.md in that same folder.
The gated packet runs intro 93 first, then five page.css rulings recorded on paper, then C1, C2, C3, C4, and C5, then one closing pass, one packet at a time through main with one unbundled exact yes per packet after the prior packet verifies on the site after reload.
A no, a blank ruling, or a failed gate unlocks nothing downstream and voids no closed packet upstream, and scope owner collect only would void C1 to C5 and the closing pass while the intro close stands untouched.
Occurrences, canonical selectors, changed lines, field updates, and selector edits are different counts, and each packet names which one prices the commit, with occurrences never priced as edits and a subset inside a packet carrying its already landed case as a stop sign so the remainder never lands under the full count.
A boundary gate guards a page the packet must never touch, so the untouched page still gets a proof row at close.
A start packet written under assumed answers is safe only when step one reads the closed ruling form against those assumptions and stops on any other answer, and branch sheets name what does not change, including a ruling that changes nothing inside the next packet.
Consolidation never becomes bundled approval, and a grant packet earns consolidation only by keeping every yes unbundled and every no consequence named, so one read never becomes one approval.
Clean and blocked close forms sit side by side so a leftover close is never read as clean by silence, an unnamed leftover stops the next start, and ear and marker words appear in both forms so rendered rows never imply listening proof.
Loader, cache, token, and fingerprint values are re-read at landing and never sheet commitments, and cache parity broken at head is never repaired inside a packet.
A blocked next packet names what stands untouched, so one failure never reads as a whole serial void, and resume re-enters at the failed step on fresh head without absorbing variance or bundling the fix into the next packet diff.
The last packet close read names the ruling recorded first again, since no later packet remains to catch a lost answer, and a ruling that reprices a packet without blocking it is named as a reprice and never as a failure.
A closing pass closes a census and never a page, and done words stay with walkthrough on the site plus backup.
Rendered proof, ear check, marker movement, and real phone Safari are UNTESTED for intro and C1 to C5.

## LLM2

Sources are ~/workspace/website-fix/llm-session2-2026-12-11/nine-item-lessons-mined-2026-12-24.md, item1-designs-stale-dry-run-2026-12-24.md through item9-deepseek-dry-run-2026-12-24.md, the item pair dry run cold audits in that same folder, nine-item-consolidated-grant-packet-2026-12-24.md, nine-item-close-verification-forms-2026-12-24.md, and nine-item-grant-close-cold-audit-2026-12-24.md.
The gated packet is nine serial slots carrying ten exact yes sentences because designs stale manifest and designs splice are separate grants, and one yes unlocks only its named slot while silence and a neighbouring yes and a held draft never count as approval.
Item 1b designs splice has no dry run sheet, and both consolidated sheets name that gap plainly and invent no splice command.
A consolidation packet carries approval wording verbatim by extraction and diff against its source sheet, never retyped, because one changed word changes what was approved.
One yes unlocks one named slot, and a heavy lane grant is never hidden inside a light slot approval on the same page.
Failure branches are written by failure class with slug samples riding inside the shared branch, because park and retry rules belong to the failure class and not the slug.
A shared mandatory sample list needs a per slug completeness check against each slug sheet, because the shared list is exactly where one slug silently drops out, as blip student turns 10 to 12 did before the cold audit caught it.
Held items are named inside every approval and every failure branch that could absorb them, because implication is how a hold gets lost.
Token values, gate counts, and dry counts are re-read at the slot head and never copied, because a sheet carries order and stop signs while the slot head carries values.
Retry starts from a fresh slot head and reruns the full gate order and not only the failed gate, because a fix inside one gate can break another.
Running past the hour is a checkpoint and not a failure and not a push claim, and the clock never overrides a gate.
Later serial slots do not start on a failed slot without a jump, flip, or park ruling in plain words, because shared surfaces make serial order a dependency and not a preference, and each item sheet names its predecessor failure state inside itself so a reader holding only that sheet cannot start it early.
When a later sheet strengthens a gate, the strengthening is named as a judgement for main to own, never left as two sheets disagreeing quietly, which is the open reconcile on unconditional verify_site_all before push against weaker checklist wording.
A dry run that drops predecessor steps must say why in place so a shorter command list reads as a named difference and not a skipped gate, and a dry run that adds one settling step renumbers every later step so internal step references are rechecked and never copied from the previous item.
A ruling named at two different times in two sheets is a slot blocker in waiting, so the stricter timing governs the dry run and the split is named for main before the slot.
Exact slug prefix checks belong in the entry recheck step itself, since a substring search that returns a sibling page proves nothing and reads as a pass.
A held draft that changes code bands must name which band set is in force before audio exists, because sample mapping depends on the ruling and not on the draft.
A governing copy ruling belongs ahead of entry recheck, because every later hash, unit, and sample reads exactly one copy and a ruling discovered mid slot invalidates the recheck.
A named accepted error count must never absorb a defect class the sheet forbids outright, so carrier reuse with a renamed target parks the slot even inside the accepted count.
The last item in a serial order carries its closeout only after site verify passes, because a closeout claimed on a failed final slot would name the whole order done on unverified bytes.
A shared close form must qualify gates that only some items run, because an unqualified shared gate silently invents work for the items that never had it.
Rendered proof, ear check, and marker movement are UNTESTED for all nine items.

## Website

Sources are ~/workspace/website-fix/learn-cf3b55d5-2026-12-24/consolidation.md and lane3-cold-audit.md, ~/workspace/website-fix/grant-cf3b55d5-2026-12-24/consolidation.md, lane1-grant-packet.md, lane2-close-order.md, and lane3-cold-audit.md, and ~/workspace/website-fix/hourly-input-2026-12-24/consolidation.md, lane1-hourly-input.md, and lane2-lessons.md.
The gated packet asks main to grant one sampled rendered proof run at cf3b55d5 and nothing else, covering eight sampled cells at 390px in both themes plus two named gate tools, and it stops before rendering if main does not confirm the assembled page and the on-site URL and the on-site byte tie for each sampled page in the grant reply.
A clean form from that run would close only the sampled cells and the two named gate tools on those exact bytes, and proof beyond the sampled cells across the other markup variants stays held.
The hourly input carries all 34 exact yes sentences from the cross lane index, with pushed rows since 08:57 EST reading none in sources read, and nothing in it grants a yes.
A not read list must be checked against the actual tree, because a routed read sheet omitted files that exist until the cold audit fixed the sheet.
A rendered state lesson must never read as rendered proof, and scope numbers belong in the claim so a scoped claim is never generalized past its source.
A lane change sheet must carry every new rule the read sheet found, and exact tool paths and the exact push target belong in proof owed sentences because a bare tool name cannot be rerun cold without guessing.
A grant packet naming section files must also name the assembled page for each cell, because citation and anchor auto-open cannot be proved on a section fragment alone.
An on-site byte match needs a named checking method in the grant reply, because a stop condition without a method cannot be run cold.
A reuse path and an add command must not contradict each other, because a second run would fail on a tree the packet said could be reused.
A sampled grant must say sampled in its first sentence, because proof on every distinct variant is still owed beyond the sample.
An index or plan that depends on exact wording must quote every exact sentence in full, because a template is not the sentence main must give and a sheet without the sentence cannot be checked on its own.
A shared gate must be counted across every packet that names it and not only the lanes where it was first noticed, and any hard stop form of that gate travels with the count.
Slots and grants are different counts when one slot carries two grants, a step that lands is not automatically a push slot, and reserving a slot stays separate from clearance to use that slot on every sheet.
Each packet term is named as that packet sheets it, undefined terms are flagged instead of carrying clearance, comparison words carry their comparison set in the same sheet, and page names keep one exact spelling everywhere.
A combined sheet and any sendable text inside it must carry every exclusion it depends on, with cleared and running items named as taking no slot and getting no duplicate work, because notes around sendable text may not travel with the send.
Each blocker and page starts on its own answer, total answer counts are never worded as a holding gate, per blocker starts stay separate from per page clocks, and a missing answer for another page does not hold a cleared page.
Every sheet in a set needs its own full scope guard and every collision it is part of, because sheets get opened one at a time and the sheet without the guard or collision reads as permission or as sole owner of the slot.
Sendable text carries every rule and condition inside itself, sending with a slot unfilled is barred in plain words, and open item wording needs one slot per open item with a separate state per page.
A carryover record names every state the closeout later claims, completed work is barred from running or being taken again, every carried incomplete step needs a window in the next hour, and a second page run needs its own run after the first push verifies on the site after reload.
Clean conditions and blocked triggers mirror each other item for item including push order and verification order, or a breach can fall between the two forms.
An unnamed owner stays unnamed with one exact yes sentence for main to answer, a blocker stays held while its owner is unnamed or its exact fix is unconfirmed even if an acknowledgement is recorded, and separate recording never bars main from naming the same owner twice.
A slot sheet states the current state it assumes and what happens if that state has changed, asserted inputs need a named source or a hold, ready means an explicit named list with named exclusions, a base hash needs a recheck after earlier pushes, and every failure loop needs a stopping rule or a return to main for a named next step.
Checks meant to gate a push belong before the push in the written order on the sheet itself, with verification on the site after reload kept separate and last.
Combining sheets must preserve allowed interleaves and queue place rules as well as bars, or a later sheet quietly removes a permitted path or lets another page overtake.
Exact copying of names and counts plus restated carried state is the clean pattern to repeat, and a zero defect round is recorded as zero instead of inventing a fix.
Rendered proof, ear proof, and marker proof are UNTESTED in every Website sheet named here.

## Monitor

Sources are ~/workspace/website-fix/monitor-census-2026-12-18/511-learn-other-agent-cf3b55d5.md through 520-cold-audit-512-519.md in that same folder.
The gated packet is a sampled dropdown evidence run that monitor cannot run alone, because monitor owns zero tutorial pages and each sample needs owning lane confirmation at a basis head main names before any render grant.
Samples named from records are policy-gradients for equation, code, and references, attention for figure, and dueling-dqn for table, with three lane answers, the main basis head recheck, and the main render grant all still owed.
Auto-open rules need a tap target named before rendering, or proof stalls at grant time.
Sample from records first and recount only when the basis moves, and pass and blocked forms belong in one sheet per width.
A sample from records needs lane confirmation at the named basis head before rendering, and a moved byte answer sends the sample back for a fresh record and never a silent swap or a substitute slug picked from memory.
A recheck order names who runs each step in order, basis head first, then sampled slugs present at that head, then named gates exit 0, then the render grant, or the grant stalls unnamed.
Gate names in a recheck order come only from routed files main read first hand, never invented by the sheet that orders the recheck.
Rendered proof, ear check, marker movement, gate exit, and adoption are UNTESTED in files 511 to 520.

## Deep Learning

Sources read first hand are ~/workspace/website-fix/dl-fundamentals-2026-12-11/CONSOLIDATED-GRANT-C-A-B-CLOSE-VERIFICATION-AUDIT-LESSONS-2026-12-24.md and ~/workspace/website-fix/dl-fundamentals-2026-12-11/GROUP-A-B-DRYRUN-CF3B55D5-AUDIT-LESSONS-2026-12-24.md.
The gated packet state is landing ready 0 of 41 and none fully checked.
Main is asked for three separate yeses in C then A then B order, with C naming 8 slugs, A carrying 27 nonzero splice slugs and 170 units, and B carrying 14 zero splice slugs, counted as 41 slugs once because C overlaps A and B.
No yes in that packet replaces Ramin go ahead where a package requires it, and ear and marker proof stay UNTESTED.
A consolidated grant packet should state what stays blocked on a no and on a failed gate beside every exact yes, because a parked heavy group can block light groups through shared slots and a naming group can block packages in two later groups at once.
Clean and blocked close forms should be paired per group with counts that still close on paper, and each group should name the proof leg it actually owes so ear proof is not copied onto a zero synthesis group.
A stale paragraphs manifest should be checked in dry form on every slug before synthesis or landing and again after any sidecar redo, because zero collisions can still hide broken prose markers and inserted units can stale the manifest after a first check passed.
A serial order should name slot blocks, shared path blocks, and content blocks per failure form, with the first slug to move on release named.

## Math

Sources read first hand are ~/workspace/website-fix/math-classical-2026-12-11/adoption-2026-12-17/CONSOLIDATED-GRANT-PACKET-2026-12-24.md, ~/workspace/website-fix/math-classical-2026-12-11/adoption-2026-12-17/GROUP1-SLOTS2-5-DRY-RUN-COLD-AUDIT-2026-12-24.md, and ~/workspace/website-fix/math-classical-2026-12-11/adoption-2026-12-17/ELEMENT-PACKET-LESSONS-MINED-2026-12-24.md.
The gated packet state is all 26 slugs carrying a collect only element fix packet and a per slug execution dry run on paper, with audio NOT READY for all 26, no page done, and nothing landed.
Closing the group 1 slots 2 to 5 dry run gap on paper authorizes no landing, and each slug still needs its owner gate cleared in plain words, common gates exit 0, and rendered proof after reload.
Rendered proof, marker movement, ear check, playback, site bytes, and phone reload stay UNTESTED.
A slug whose packet carries no missing element units still needs its dry run slot with the real scope named, or a gap note can close over a hole.
A gap named in a grant packet closes only when the missing sheets exist and a second method reparses them against the packets, never when a later sheet merely mentions the gap.
Element field values should be checked against page ids by a named gate, because tag existence rules do not yet reach the element field itself.
A consolidated decision packet should restate what its yes excludes and sheet clean and blocked verification forms before landing, because element packet completion is not synthesis readiness.
Part boundaries recorded against one exact wording go stale when wording changes, even when every part still fits.

## SSL

Sources read first hand are ~/workspace/website-fix/ssl-gen-eff-2026-12-11/light-2026-12-16/code-proof-tripwire-cold-audit-lessons-2026-12-24.md, ~/workspace/website-fix/ssl-gen-eff-2026-12-11/light-2026-12-16/contrastive-learning-divergence-confirmation-cold-audit-lessons-2026-12-24.md, and ~/workspace/website-fix/ssl-gen-eff-2026-12-11/light-2026-12-16/gans-divergence-confirmation-cold-audit-lessons-2026-12-24.md.
The gated packet state is collect only divergence and confirmation sheets through gans at packet position 18, with marker, phone, rendered, and ear proof UNTESTED and landing held by main confirmation, sequencing, stop order lift with Ramin go ahead, and rendered grant.
The contrastive learning staged transcript folder at its recorded path does not exist on disk, so its staged numbers are prior record only and locating or restoring that folder gates refresh, splice, and synthesis.
A missing staged folder is a gate finding and not a footnote, and the sheet must say plainly that numbers priced from that folder were not recomputed.
A tripwire sheet proves only that the old side of a draft still matches served bytes at one moment, and it does not prove the new side renders, the marker moves, or the phone fits.
Byte delta and code verdict should stay in separate columns, because page bytes can move outside code while the code verdict holds and a clean code slug can still carry a stale gate.
Gold status must never be read as adoption closed or divergence cleared, because each ledger keeps its own verdict.
When a series queue runs out inside its named family, remaining main lane slugs should be named as stated only and the next packet slug sheeted under its own family name, never relabeled to fit the queue wording.
An export that must never be re-synthesized belongs in the confirmation sentence itself, not only in a pricing sheet.

## Agents1

The source read first hand is ~/workspace/website-fix/agents1-2026-12-11/HELD-SHEET-2026-12-23-2018.md.
The gated packet state is held without Ramin go ahead for FIG-3, DROP-OWNER-1, Shape A placement, and synthesis, with rendered proof UNTESTED.
The sheet records code width 44 with check_code_reflow as the new rule from the learn packet and gives main one exact yes sentence to land the held packages in order with gates exit 0.
A held sheet should keep the exact yes sentence, the held items by name, and the UNTESTED proof state together in one place so a later yes cannot be read wider than the packages named.

## Agents2

Sources read first hand are ~/workspace/website-fix/agents2-20261211/MAIN-GRANT-PACKET-2026-12-24.md, ~/workspace/website-fix/agents2-20261211/DRY-RUN-AUDIT3-2026-12-24.md, and ~/workspace/website-fix/agents2-20261211/PACKET-LESSONS-2026-12-24.md.
The gated packet state is seven dry run packages totaling 141 recommended synthesized units and 1062 final units, collect only, with no page done or fully checked from the packet.
No step yes can skip main recording the decision 2 cut and renumber and the decision 1 recommended scenario with its page text condition, and each step still needs final text cold audit, heavy lane grant, a single push slot, and recorded upload approval for that page alone.
Rendered proof in both themes at phone 390 after reload, ear check, marker pacing, joins, measured timings, dropdown minimized state per markup variant, stale manifest behavior on real bytes, R2 confirmation, Drive read-back, and a real master gate run stay UNTESTED.
A heavy grant alone is not a release when a scenario choice changes the synthesized set, so the scenario must be recorded by content before synthesis counts are treated as settled.
A blocked close form should name the next package as not started and carry scenario deltas beside the decision form, because a clean form is a report shape and not evidence.
Split units and named tripwires should put count change and marker target change in the same checklist step before synthesis, since both are cheaper to settle there than after joins are measured.
Rollback should be written per stage reached for the failing package only, with earlier verified packages left untouched and no hand fix forcing a count.

## Shadow audio, audio walkthrough lane

Ramin said go and stop asking at 10:06 EST today, and walkthrough replacements were then placed serially through backpropagation at 007b5dafd.
The collect only lesson is to take one clear go as covering the named serial queue and to stop re-asking per slug while that queue runs.
The per page TOOL-1 collect notes for those placements already sit in feedback/FEEDBACK-REPORT.md at ~/.cache/feedback-push-2026-12-22-evening/feedback/FEEDBACK-REPORT.md and are not repeated here.
The hourly log at ~/workspace/goals/tutorial-audio-walkthroughs/hidden_files/audio-hourly-log.md shows the heavy lane stayed serial, with no second synthesis, whisper, stitch, splice, normalize, upload, or push started while memory sat under the 1 GB heavy gate.
That log also shows a placement can finish its package and upload readback and still stop before page changes on an execution risk notice, so package done never means placement done.
Ear proof and marker movement proof stay UNTESTED plain until a rendered check on the site shows them.

## Audio Multitask lane

The recent dry runs in ~/workspace/website-fix/audio-multitask-lane-2026-12-11/TRANSCRIPT-PACKETS-1-2-DRY-RUN-CF3B-2026-12-24.md through TRANSCRIPT-PACKETS-15-16-DRY-RUN-CF3B-2026-12-24.md ran nothing and authorized nothing.
Each dry run keeps the stop order in force and needs an exact yes for one named slug, and that yes still does not authorize synthesis, upload, or placement.
Packets that replace sentences inside existing units insert no spoken unit, so no paragraphId remap is owed by the packet itself.
A remap becomes owed only when a page unit is inserted before a narrated unit between freeze and sidecar compile, or after compile, or when a ruling adds a spoken unit.
The manifest rules bind at first sidecar compile and at every later page prose edit for slugs that have no walkthrough, sidecar, or paragraphs manifest yet.
Zero shift collisions never means healthy, because a stale paragraphs manifest breaks prose markers silently while figure markers keep passing.
Every segment referenced manifest hash must match an enumerated page unit even when the dry rebuild reports zero collisions.
Allow-shift is a per collision human decision and never a default flag, and each collision read covers the narration, the domId, and the part anchors against the shifted target.
Same unit grown may pass allow-shift, while an inserted unit before a narrated unit stops the run for paragraphId remap in the script units and sidecar segments plus legacy domId correction before a fresh dry run.
Dropdown minimized is a rendered state audited per markup variant at 390px, and R2 overwrite plus sidecar plus registry land together and never one ahead of the other.
Preexisting TOOL-1 findings are named and tracked and never silently absorbed into a packet.
The packets stay gated on page freeze, named rulings, figure and code drop coverage, named heads and term keys, marker ids, artifact id and storage key, and the stop order.
Ear proof, marker proof, and rendered proof stay UNTESTED plain.

## Podcast lane

NotebookLM work stays stopped before Attention, with the first eight clear items done and 88 of 193 placed at the last report.
Going beyond those eight needs a new ask from Ramin, and the walkthrough go at 10:06 EST today does not by itself lift the NotebookLM stop.
The collect only lesson is to keep a stopped queue stopped and to name its exact resume point instead of treating nearby audio permission as podcast permission.
Ear proof and marker proof for any future episode placement stay UNTESTED plain until the link lands and is checked on the site.

## SARSA lane

The sheet at ~/workspace/feedback-collect-2026-12-24-0817/sarsa-next-sheet.md says no next RL slug remains in this lane placement order after SARSA, because the SARSA walkthrough and NotebookLM link are already on the site and later placements in this lane were non RL NotebookLM links.
Nothing is queued here for synthesis, upload, or placement, and any new slug needs a fresh package from the podcast lane plus Ramin go ahead under the stop order.
Serial order stays one push at a time through main, with podcast-player.js and tutorial-nav.js named as the collision files.
Ear proof and marker proof stay UNTESTED plain for any future package until it lands and is checked.

## RL lane2

The sheet at ~/workspace/website-fix/diagram-wave-lane2/AUDIO-ORDER-84e8bc23b.md puts TD3 diagram exchanges first and Double DQN diagram exchanges second, serial and closest first.
Its gate order is rendered proof, transcript audit, part synthesis, splice, marker check, and placement only with Ramin go ahead.
The sheet at ~/workspace/website-fix/diagram-wave-lane2/TD3-SLUG-SHEET-cf3b55d5.md adds that the stale paragraphs manifest check runs even at zero collisions and that each allow-shift collision is read by a human before use.
That sheet also says to remap paragraphId when an inserted unit shifts a narrated unit, and its gate order is dry rebuild, human collision read, sidecar rebuild, marker post, verify all, then rendered seeks.
Rollback restores the old sidecar, script, registry, and R2 audio together, never one piece alone.
Acknowledgement of a rule is not adoption of it, and lessons here stay collect only.
Rendered proof, ear proof, marker movement, synthesis, splice joins, and phone playback stay UNTESTED plain.

## RL lane3

The sheet at ~/workspace/rl-audio-lane3/LEARN-AD6E568D3-AND-AUDIO-ORDER-2026-12-23.md says routed files at the named bytes were unread in this lane because the local site copy lagged origin, so the lane named the gap instead of claiming the read.
Acknowledgement is not adoption, and rendered proof stays UNTESTED plain.
Diagram specs for all 39 figures across Continuous, Dyna, SAC, TD3, and Double DQN are written in ~/workspace/rl-audio-lane3/, and audio part splices are keyed per spec.
Part splice only stays the rule, never whole regeneration, and placement stays held without Ramin go ahead.
Ear proof and marker proof stay UNTESTED plain until a part splice lands and is checked rendered.

## RL Cloudflare lane

The sheets in ~/workspace/website-fix/rl-cloudflare-check-2026-12-24-1137/01-learn-cf3b55d5.md, 02-upload-order-changes.md, and 03-cold-audit.md are collect only and ran no upload or placement.
Before the next upload order, the paragraphs rebuild runs dry first and a human reads every collision across narration, domId, and part anchors.
Zero collisions still needs the referenced hash match check plus opening, middle, and late prose marker seeks at phone width in both themes after reload.
Allow-shift applies only when the same unit grew, and paragraphId remap applies when an inserted unit moved a narrated unit.
R2 overwrite, sidecar, registry, and nav land together, with exact key HTTP 200, Content-Length, and SHA-256 readback before the registry entry.
A preexisting TOOL-1 finding is named and tracked and does not strand a synced sidecar when marker post passes.
Green gates and zero collisions do not prove prose markers, and rendered seeks are the proof.
Unread routed stage contract component example files beyond the named files stay named as unread, and the Meta title claim stays held.
Ear proof and marker proof stay UNTESTED plain.

This file covers Resume, Loop, Video, and main for the period since 84e8bc23b to 007b5dafd, as of 2026-12-24 11:39 EST.
It is collect only feedback for Gemini.
Anything not checked in this pass is UNTESTED.

## Resume

Ramin ruled on 2026-12-23 at 22:35 EST that Gemini was correct on the resume clusters.
The clusters have no axes, no grid, no cube, and no lines.
The resume lane stopped at r7.
The encrypted full resume is hosted on R2 only and never in GitHub.
Ramin reset the password and then changed it himself.
Password values are never recorded.

## Loop

Loop is parked.
The diagrams are dense.
The work is held until Ramin gives a fresh order.

## Video

Atlas V26 has female coverage in place, with Monarch covered everywhere.
The Atlas end face is locked.
The known defects are a small cone in the throw and a cup-like trophy.
Atlas V26 is awaiting Ramin's verdict.
The Pishi scratch redo is 150 seconds with a completely new score.
The Pishi scratch redo is awaiting Ramin's verdict.
Sample videos are untouched and collect only.

## Main

The dropdown minimized fix landed in 7435f541c.
The census counted 160 prereq navs, 624 chips, and 38 shipped open.
The lesson from that fix is already in FEEDBACK-REPORT.md and is not repeated here.
Twelve walkthroughs were placed after midnight on Dec 24, plus SAM through backpropagation replacements.
The stale manifest class is closed.
Hourly updates were sent at 8, 9, 10, and 11 AM.
Usage was 90 percent and flat.
Ramin said go and stop asking at 10:06 EST, so placement no longer asks per package.
The feed rebuild scope is still awaiting Ramin.
The watchdog reported no new issue.
The Meta title claim in FOR-MUSE is held against the standing rule until Ramin confirms it.
Session checks repeatedly misread Agents1 and Podcast handoff replies as no reply.
Those were false reads.
Parked lanes should not be woken on that basis.

Collect only, 2026-12-24. Errors walkthrough replacement placed after figure and transcript update, marker post 0 failures, verify 9 of 9. Preexisting TOOL-1 bvToy wtStep debt remains collect only, no skill edit.

Collect only, 2026-12-24. VGG walkthrough replacement placed after figure and transcript update, marker post 0 failures, verify 9 of 9. No skill edit.

Collect only, 2026-12-24. ResNet walkthrough replacement placed after figure and transcript update, marker post 0 failures, verify 9 of 9. Preexisting TOOL-1 resWalk and resDepthToy wtStep debt remains collect only, no skill edit.

Collect only, 2026-12-24. CTC loss walkthrough replacement placed after figure and transcript update, sidecar figure rows s2-f1 and s2-f2 added for diagram segments 13, 37, 38, and 39, marker post 0 failures, verify 9 of 9. Diagram divs ctcCollapseDiagram and ctcPaperFig were missing from the paragraphs manifest, so figure segments carried prose caption rows. Preexisting TOOL-1 ctcDemo, cntDemo, t3Demo, dpDemo, t4Demo, postDemo, and beamDemo wtStep debt remains collect only, no skill edit.

Collect only, 2026-12-24. SAM code notes wrapped in source code-drop, autofix refreshed stale tutorial-base CSS, marker post 0 failures, verify 9 of 9. Lesson, build verify rewrites podcasts/manifest.json indentation wholesale, restore and edit the slug entry surgically. Preexisting EQ-7, CODE-4, SIDECAR-KIND-1, and TOOL-1 wtStep debt remains collect only, no skill edit.

Collect only, 2026-12-24. GRU LSTM walkthrough replacement placed after figure and transcript update, marker post 0 failures, verify 9 of 9. Preexisting TOOL-1 tripleToy wtStep debt and s3-p1 positional collision preserved legacy row remain collect only, no skill edit.

## Designs marker stale paragraphs manifest, 2026-12-24, collect only
Designs walkthrough paragraphs manifest was compiled against older page prose, 130 rows, 5 updates, 3 added, and 0 shift collisions. Allow-shift was not passed, since a clean page needs the guard. The Figure 3 tool row s5-f1 hash moved in the diagram redo wave, so its segment markers cleared silently with zero collisions. Fix was rebuild_paragraphs.py mixture-of-experts-designs --apply, sidecar paragraphs only, segments byte identical, token 20261226c, loader 20261226c, wt-sw-94, wt-static-v90 parity.
Lesson for skills: the stale manifest class was reported closed while designs still carried 5 updates, so a class close needs a per slug dry rebuild census, and zero collisions never means healthy.
Collect only. No skill edits in this append.
Collect only, 2026-12-24. I1 white panels tokenized in wordpiece and decoding intros, six rules and thirteen declaration edits, remainder of intro families stays collect only, no skill edit.
Collect only, 2026-12-24. Quantization debugging code lines over 44 split and code bands extended to cover every nonblank line, 13 uncovered to 0, longest line 61 to 42, rendered 390 dark and light after reload overflow 0, check_code_reflow at 44 exit 0, audit exit 0 with preexisting CSS-1 DIAG-13 TAIL-1 warnings, marker post 162 segments 565 anchors 0 failures after sidecar topic part ids retargeted to fig-checks-quickest, fig-1-wasted, fig-carry-the-first-sharp-drop, and qdLayerTool, verify_site_all 9 of 9. Descriptive topic part names in the script timing note did not match renamed figure part ids, so 16 topicAnchors failed before this fix. Preexisting TOOL-1 qdLayerTool wtStep debt remains collect only, no skill edit. Ear check, real phone reload, and marker movement during playback stay UNTESTED.

Collect only, 2026-12-24. Quantization PTQ QAT code lines over 44 split and code bands extended to cover every nonblank line, 19 uncovered to 0, longest line 47 to 44, rendered 390 dark and light after reload overflow 0, check_code_reflow at 44 exit 0, audit exit 0 with preexisting CSS-1 DIAG-9 DIAG-13 warnings, verify_site_all 9 of 9. No walkthrough registry entry for this slug, so no fingerprint refresh. Preexisting TOOL-1 ptqWalk and calibDemo wtStep debt remains collect only, no skill edit. Ear check, real phone reload, and marker movement stay UNTESTED.

Collect only, 2026-12-24. QAT code lines over 44 split, band coverage already full and ranges shifted for added lines, longest line 56 to 44, rendered 390 dark and light after reload overflow 0, check_code_reflow at 44 exit 0, audit exit 0 with preexisting CSS-1 warning, verify_site_all 9 of 9. No walkthrough registry entry for this slug, so no fingerprint refresh. Preexisting TOOL-1 qatWalk and qatTool wtStep debt remains collect only, no skill edit. Ear check, real phone reload, and marker movement stay UNTESTED.

Collect only, 2026-12-24. Transformers lane six DIAG-12 and TOOL-1 packets prepared as stacked patches for main serial push, transformer-cost, flash-attention, transformers, attention-masks, transformer-block, cross-attention, gates exit 0, verify 9 of 9 per slot, rendered 390 dark and light after reload, marker post 0 failures on the four sidecar slugs. Preexisting CODE-5 code width over 44 chars remains on flash-attention, transformers, attention-masks, transformer-block, and cross-attention, collect only until the code packets land, no skill edit. Lesson, refresh_fingerprint rewrites podcasts/manifest.json indentation across the whole file, so the landing patch applies only the changed fingerprint and sidecar sha values to the old text. Lesson, autofix split sync renames stale section files from current headings with content byte identical, so the rename rides in the slug patch with the manifest.

Collect only, 2026-12-24. SVD transcript package landed on the website per Ramin everything on the website order, nine element units retargeted to map and practice section ids, spoken text character identical, audit transcript 0 errors, marker pre 0 errors, code reflow at 44 pass, verify 9 of 9, rendered 390 and 1280 dark and light with dropdowns minimized. Audio NOT READY, no synthesis, marker movement, ear check, and real phone reload UNTESTED. Equals ruling units and cold round 6 remain named held items for synthesis routing, no skill edit.

Collect only, 2026-12-24. Gaussian transcript package landed on the website after SVD per Ramin everything on the website order, seven element units retargeted to map and practice section ids, spoken text character identical, audit transcript 0 errors, marker pre 0 errors, code reflow at 44 pass, verify 9 of 9, rendered 390 and 1280 dark and light with dropdowns minimized. Audio NOT READY, no synthesis, marker movement, ear check, and real phone reload UNTESTED. Values routing units 46 and 54 and Figure 1 label matching remain named held items for synthesis routing, no skill edit.
Collect only, 2026-12-24. LR schedules code notes wrapped in source code-drop and code lines over 44 split per sheet, autofix renamed five section files to their headings and refreshed stale tutorial-base CSS. Lesson, autofix section renames ride the package and must be counted in staging. Preexisting EQ-7, CODE-4, and SIDECAR-KIND-1 debt remains collect only, no skill edit.


Collect only, 2026-12-24. Bias and blip code lines wrapped to 44 chars, data-cs remapped, notes unchanged, verify 9 of 9. Lesson, a substring old line such as self_attn inside causal_self_attn needs anchored replacement, and 44 chars can still scroll 77px at 390 when pre padding eats width, so rendered scroll is the proof, not char count alone. Preexisting CSS-1 stale tutorial-base warning on both pages remains collect only, no skill edit.
Collect only, 2026-12-24. Ramin screenshot cross-attention code one color, no Python syntax colors, and inline attention in a bad typewriter font. Root cause, 189 pages carry highlight.js CDN link and script tags inside page.css, where browsers treat them as CSS text and never run them, and page code font rules fall back to Courier at tiny size. Fix in shared tutorial-nav.js only, vendored local highlight.min.js loaded same origin once for every language code block, token colors for dark and light, light code panel light, IBM Plex Mono readable font for inline and block code whole class, bands dropdowns and markers untouched. Rendered cross-attention 390 dark and light after reload, before 0 syntax spans, after 22 spans in 6 colors, overflow 0, bands 5, code notes closed then opens on click. Lesson for skills, a script tag inside a stylesheet is dead text, gates should render one code page and assert syntax spans and computed code font, never grep for a CDN link. Ear check, real phone reload, and marker movement stay UNTESTED. No skill edit.
Collect only, 2026-12-24. Gradient clipping code notes wrapped in source code-drop and code lines over 44 split per sheet, autofix renamed two section files and one figure file to their headings and refreshed stale tutorial-base CSS. Lesson, figure renames ride the package like section renames and must be counted in staging. Preexisting SIDECAR-KIND-1 debt remains collect only, no skill edit.
Collect only, 2026-12-24. Normalization code notes wrapped in source code-drop and code lines over 44 split per sheet, autofix renamed two section files to their headings and refreshed stale tutorial-base CSS. Lesson, a single code listing still carries the full shared token and fingerprint sequence, so staging counts the shared files every time. Preexisting EQ-7 and SIDECAR-KIND-1 debt remains collect only, no skill edit.

Collect only, 2026-12-24. Q-Former code lines wrapped to 44 chars across four listings, 30 lines over 44 to 0, data-cs remapped, band notes unchanged, names kept, rendered 390 dark and light overflow 0 and code scroll 0 against 552 before, check_code_reflow at 44 exit 0, audit exit 0 with preexisting CSS-1 stale tutorial-base warning, verify 9 of 9. No walkthrough registry entry for this slug yet, so marker movement, ear check, and real phone reload stay UNTESTED. Preexisting MK-3 items and dark bv-btn draft remain collect only, no skill edit.

Collect only, 2026-12-24. Deepseek-r1 code lines wrapped to 44 chars, data-cs remapped, notes unchanged, think pattern escapes kept. Preexisting CSS-1 stale tutorial-base warning remains collect only, no skill edit.
Collect only, 2026-12-24. Transformers lane CODE-5 code width packets prepared as stacked patches for main serial push, flash-attention 8 lines, transformers 25 lines, attention-masks 9 lines reflowed to 44 chars or less with AST identical and bands renumbered by line mapping, gates exit 0, verify 9 of 9 per slot, rendered 390 dark and light after reload with overflow 0 and code lines over 44 at zero, marker post 0 failures on flash-attention and transformers, attention-masks has no script or sidecar. Lesson, drafted code packets go stale against current bytes, so the landing pass reflows from the current listing text with exact old line identity and AST proof instead of landing the draft. Preexisting CODE-5 debt remains on transformer-block and cross-attention, collect only until those packets land, no skill edit. Ear check and marker movement in real playback stay UNTESTED.

Collect only, 2026-12-24. Transformers lane CODE-5 packets completed and landed on the website, transformer-block 15 lines and cross-attention 21 lines reflowed to 44 chars or less with AST identical and bands renumbered by line mapping, stacked after checks668 flash-attention, transformers, and attention-masks, gates exit 0, verify 9 of 9 per slot, rendered 390 dark and light after reload with overflow 0 and code lines over 44 at zero, marker post 0 failures on transformer-block 101 anchors and cross-attention 116 anchors. This entry completes the checks668 feedback entry that named transformer-block and cross-attention as remaining CODE-5 debt. Lesson, the Python syntax highlighting change is runtime JS in tutorial-nav.js and source listings stay plain text, so a code reflow edits plain source lines and never span markup, and the rendered line length check must read innerText so highlighting spans cannot hide a long line. No skill edit. Ear check, real phone reload, and marker movement in real playback stay UNTESTED.
Collect only, 2026-12-24. Beam-search Code 2 band coverage fixed, data-cs 3,4,5,6,7,8 to 1-3,4,5,6,7,8-9 so call lines and closing bracket sit inside numbered bands, six notes and code lines unchanged, five sidecar codeLines ranges remapped in same commit, fingerprint token loader and cache parity refreshed, gates exit 0, marker post 109 segments 194 anchors 0 failures, rendered 390 dark and light after reload overflow 0 band 1 gutter moved from line 3 to line 1. Lesson, refresh_fingerprint rewrites podcasts manifest at indent 1 against indent 2 source, so manifest entry must be restored and edited surgically or the commit carries a whole file reformat. Preexisting FIG-3, CSS-1, and DROP-2 warnings remain collect only, no skill edit. Ear check, real phone reload, and marker movement in real playback stay UNTESTED.
Collect only, 2026-12-24. Batch normalization code notes wrapped in source code-drop and code lines over 44 split per sheet, autofix renamed three section files to their headings and refreshed stale tutorial-base CSS. Lesson, trailing comments that carry the teaching point move to their own line above the statement so comment words survive the 44 column fit unchanged. Preexisting EQ-7 and SIDECAR-KIND-1 debt remains collect only, no skill edit.



Collect only, 2026-12-24. Transformers lane next CODE-5 packet conformer-pytorch 8 lines reflowed to 44 chars or less with AST identical and bands renumbered by line mapping, gates exit 0, verify 9 of 9, rendered 390 dark and light after reload with overflow 0, dropdowns minimized, and code lines over 44 at zero, marker post 0 failures on 118 anchors. The stale paragraphs manifest blocked rebuild with 3 shift collisions, human read showed s2-c3 is the same optimizer listing with constants added at its head, legacy s3-p6 is now s3-p7, and legacy s3-p9 is now s3-p11, so script and sidecar paragraph ids were remapped for units 62 and 80 before allow-shift, spoken words and timestamps unchanged, audio zero and splice none. Lesson, zero collisions never means healthy and allow-shift comes only after a human read per collision with paragraphId remap where the legacy target moved. Remaining lane CODE-5 debt in closest-to-final order is kv-cache 15 lines, sliding-window-attention 2, adapter 7, attention-sinks 9, grouped-query-attention 9, lora 18, transformer-position-masking 5, and conformer 9. No skill edit. Ear check, real phone reload, and marker movement in real playback stay UNTESTED.
Collect only, 2026-12-24. Layer normalization code notes wrapped in source code-drop and code lines over 44 split per sheet, autofix renamed three section files to their headings and refreshed stale tutorial-base CSS. Lesson, a comment line can land exactly at the 44 column cap and still pass, so cap-exact lines need the width check, not eyeballing. Preexisting EQ-7 and SIDECAR-KIND-1 debt remains collect only, no skill edit.
Collect only, 2026-12-24. Transformers lane CODE-5 packets sliding-window-attention 2 lines, transformer-position-masking 5 lines, and attention-sinks 9 lines reflowed to 44 chars or less with AST identical and bands renumbered by line mapping, stacked in that order for main serial push, gates exit 0, verify 9 of 9 per slot, rendered 390 dark and light after reload with overflow 0, dropdowns minimized, and code lines over 44 at zero, marker post 0 failures on 113, 101, and 121 anchors. This entry completes the sliding-window-attention, attention-sinks, and transformer-position-masking part of the remaining debt named in the conformer-pytorch entry. Lesson, a tuple assignment over the cap keeps its AST by parenthesizing the target across lines instead of splitting into two assignments, which would change the tree. Remaining lane CODE-5 debt is kv-cache 15 lines, adapter 7, grouped-query-attention 9, lora 18, and conformer 9. No skill edit. Ear check, real phone reload, and marker movement in real playback stay UNTESTED.
Collect only, 2026-12-24. Group normalization code notes wrapped in source code-drop and code lines over 44 split per sheet, autofix renamed three section files to their headings and refreshed stale tutorial-base CSS. Lesson, a 173 column line hides a whole residual block, so splitting it must keep every InstanceNorm call readable at 44 without renaming anything. Preexisting EQ-7 and SIDECAR-KIND-1 debt remains collect only, no skill edit.
Collect only, 2026-12-24. Scaling laws code notes wrapped in source code-drop and trailing comments moved above statements to fit 44 columns, autofix refreshed stale tutorial-base CSS. Lesson, the sheet called the FLOPs comment 44 columns but it measures 52, so comment width is measured, never eyeballed, and the comment split over two lines with bands renumbered. Preexisting EQ-7, DIAG-9, CODE-4, and SIDECAR-KIND-1 debt remains collect only, no skill edit.

Collect only, 2026-12-24. Transformers lane CODE-5 packets adapter 7 lines, grouped-query-attention 9 lines, and conformer 9 lines reflowed to 44 chars or less with AST identical and bands renumbered by line mapping, stacked in that order for main serial push, gates exit 0, verify 9 of 9 per slot, rendered 390 dark and light after reload with overflow 0, dropdowns minimized, and code lines over 44 at zero, marker post 0 failures on 137, 106, and 125 anchors. This entry completes the adapter, grouped-query-attention, and conformer part of the remaining debt named in the sliding-window-attention entry. Lesson, an exact old line can occur in two listings on one page, so the reflow map keys by line text and counts occurrences separately from unique lines, or the second listing silently keeps its long line. Remaining lane CODE-5 debt is kv-cache 15 lines and lora 18 lines. No skill edit. Ear check, real phone reload, and marker movement in real playback stay UNTESTED.
Collect only, 2026-12-24. Adaptive optimizers code notes wrapped in source code-drop and the SGD line split to fit 44 columns, autofix refreshed stale tutorial-base CSS. Lesson, one 48 column line still needs the band renumbered with it, since the split adds a line inside band one and shifts band two. Preexisting FMT-1, CODE-4, and SIDECAR-KIND-1 debt remains collect only, no skill edit.
Collect only, 2026-12-24. Transformers lane CODE-5 packets kv-cache 15 lines and lora 18 lines reflowed to 44 chars or less with AST identical and bands renumbered by line mapping, stacked in that order after checks672 adapter, grouped-query-attention, and conformer for main serial push, gates exit 0, verify 9 of 9 per slot, rendered 390 dark and light after reload with overflow 0, dropdowns minimized, and code lines over 44 at zero, marker post 0 failures on kv-cache 128 anchors, lora has no placed script or sidecar so marker movement there stays UNTESTED. This entry completes the kv-cache and lora part of the remaining debt named in the checks672 entry, so lane CODE-5 debt is now zero. Lesson, a slug with no placed script or sidecar takes no loader or cache bump even when stacked after a bumped slot, so the token sequence names the no bump slot explicitly or main renumbers the stack wrong. No skill edit. Ear check, real phone reload, and marker movement in real playback stay UNTESTED.
Collect only, 2026-12-24. Optimizers in practice code notes wrapped in source code-drop and three code lines over 44 split per sheet, bands renumbered with each split. Lesson, an import list over the cap splits inside parentheses without renaming, and the band below it shifts by the added line. Preexisting debt remains collect only, no skill edit. Ear, real phone, and marker movement UNTESTED.
Collect only, 2026-12-24. Transformers lane transformer-cost Option B landed as a prepared packet for main serial push, the trailing guidance paragraph moved before the References heading with wording byte identical so the REF-DROP-1 sweep takes only the two reference items and the button reads Show 2 references, gates exit 0, verify 9 of 9, rendered 390 dark and light after reload with overflow 0, dropdowns minimized, row 6 expand On this page then References chip opens exactly two items with the guidance paragraph outside the collapsed body, transcript zero, audio zero, splice none, no placed script or sidecar so no loader or cache bump. Dark eight merged bytes recheck on attention-masks, conformer-pytorch, adapter, and conformer found shared dark fixes cover bar-track and unlit mask-cell and the runtime fixer darkens seg-btn and adapter pastel boxes, while still failing are attention-masks masked chips near white in dark after a step, conformer-pytorch lit mask cells indistinguishable from unlit in dark under the shared important rule, adapter trainable bold weight, seg-btn weight 600, and conformer canvases still inverted with no adaptive marker, and conformer bar-track is now a dead copy with no element. Lesson, a shared important dark rule for a base class silently kills its lit state class, so dark proof must read the state variant computed style, not only the base element, and a runtime background fixer can cover a pastel box while erasing the frozen versus trainable identity the colors carried. No skill edit. Ear check, real phone reload, and marker movement in real playback stay UNTESTED.


- Dropout code notes dropdown package collect only lesson, notes lists outside code-drop wrap with items unchanged and fingerprint refresh in the same package, ear phone marker movement UNTESTED.

- Mixup code notes dropdown package collect only lesson, one notes list outside code-drop wraps with items unchanged and fingerprint refresh in the same package, ear phone marker movement UNTESTED.
Collect only, 2026-12-24. Transformers lane dark eight still failing package prepared as stacked patches for main serial push, slot22 attention-masks masked chips to fig grid, border, and muted tokens and conformer-pytorch seg-btn to the conformer sibling token shape at weight 400 with mask-cell base to fig grid and lit state to fig blue, slot23 adapter frozen and trainable boxes and legend swatches to blue and amber fill tokens at weight 400 and conformer attnCanvas, locSpec, and locAttn marked data-theme-canvas adaptive with token refresh observers in both canvas scripts and the locSpec heat ramp endpoints read from fig grid and fig blue tokens so low cells stay dark in dark, gates exit 0, verify 9 of 9 per slot, rendered 390 dark and light after reload with overflow 0, bold figure text 0, white panels 0, dropdowns minimized, masked chips grid in dark, lit cells blue against grid in dark, frozen and trainable backgrounds distinct with swatches matching, canvas filter none both themes and theme toggle without reload repaints, marker post 0 failures on conformer-pytorch 118 anchors, adapter 137, and conformer 125, attention-masks has no script or sidecar. Shared blocker named, not edited here, the shared dark rule in tutorial-nav.js paints .mask-cell with !important, which erases any page lit state that does not restate itself, so the generic fix belongs in the shared selector, for example excluding the lit state class, and slot22 carries the page side restatement until then. Adapter autofix canonicalization rides slot23, figure files renumbered in order and two section files renamed to their headings with content identical, counted in staging. Lesson, a canvas adaptive marker alone leaves load time token capture stale on toggle and exposes hardcoded light drawing the invert was hiding, so the marker, the token refresh observer, and token ramp endpoints land as one package with a toggle without reload proof row. This entry completes the dark eight still failing list named in the transformer-cost Option B entry, edits 3 and 7 needed no page edit. No skill edit. Ear check, real phone reload, and marker movement in real playback stay UNTESTED.
Collect only, 2026-12-24. Tool stage defect fixed in shared player. A figure.demo tool enumerates as a figure unit, never a tool unit, so gating stepTool and toolOrdinal on the resolved unit kind left decLoop, beamWalkFig, and beamTool at stage zero for the whole narration while div.demo wpStep advanced. Fix gates on the sidecar segment kind tool as well, counts those segments in the ordinal, and passes wtStep(stage, segmentOrdinal) so a tool whose state table is indexed by narration segment, decLoop, can tell repeated stages apart. BeamTool slider table corrected to width 3 at length power 1 for the finished rows. Rendered 390 dark and light after reload on decoding, beam-search, and wordpiece with real audio, tool stage snapshots distinct per stage, beamTool sliders 2 and 2, then 1 and 2, then 3 and 0, then 3 and 4, overflow 0, marker post 0 failures on all three, verify 9 of 9. Lesson, marker visible and tool in view do not prove the tool moved, stage identity must be sampled as state, and proof must cover both figure.demo and div.demo shapes. Ear check, real phone reload, and band gutter landing by eye stay UNTESTED. No skill edit.

- Rmsprop code notes dropdown package collect only lesson, four code lines over 44 split inside parentheses with trailing comments moved above their statements and bands renumbered in the same edit, ear phone marker movement UNTESTED.
Collect only, 2026-12-24. Ramin screenshot on beam-search Figure 4, highlighted repeated non-English university name, his words what is this garbage highlighted and not even English remove it. Removed the whole quoted figure with caption and notes, section 7 now plain English prose with a repeated cat phrase, repetition penalty figure renumbered Figure 5 to Figure 4, and its UNAM and Mexico tokens replaced with cat and mat in the SVG, equation example, notes, transcript, and sidecar, whole site search found no other Universidad or UNAM instance. Lesson, a quoted degeneration example can read as garbage on a phone even when it is a real paper quote, so loop examples stay short, English, and unhighlighted. Transcript units 67 to 69 and 81 to 83 updated to match the page, segments retargeted to s7-p2, paragraphs rows updated by hand because rebuild_paragraphs still reports preexisting stale collisions at s4-p3, s9-p3, and s9-p6, allow-shift not used. Audio piece splice regeneration still owed for those six units, whole audio not regenerated. No skill edit. Ear check, real phone reload, and marker movement in real playback stay UNTESTED.


- Regularization code notes dropdown package collect only lesson, one code line over 44 split inside parentheses with bands renumbered and three notes lists wrapped in code-drop with items unchanged, ear phone marker movement UNTESTED.
Collect only, 2026-12-24. Transformers lane checks678 headline resolved and landed through main, corrected stale total is 186 named units across 1030 script units, not the checks567 headline 190 across 1012, per slot counts 9, 6, 5, 6, 16, 16, 14, 17, 15, 20, 18, 22, and 22 sum to 186 and script unit counts sum to 1030, cold audit 14 of 14 checks pass. The double counted four are adapter units 70, 71, and 72 plus lora unit 78, already inside their stale lists and still needing fresh paragraph mapping inside the 186 count, not on top of it. The checks676 and checks677 debt lines quoting 190 are superseded. Adapter acceptance recorded by main. Yes, accept the adapter READY-2 fig-2 gap as a false svg-only counting gap with the five div ids standing once each, accept reader landed proof 1 of 15 with the other 14 needing no page patch, and queue the 9 unit 381 word retiming in synthesis order at zero new audio words, part splice only and never whole regenerate. Retiming is adapter units 17 to 23 at 321 words plus attention-sinks units 45 and 55 at 60 words, measured marker timing only in the heavy synthesis slot, never hand typed, adapter splice rechecks against landed slot23 bytes first. Lesson, a headline total must be recomputed from its own per slot counts before it ships, and READY-2 should count part ids on any element inside a figure, not svg only, since div-box figures are a real pattern and the false gap blocks readiness reporting. No skill edit, no page patch invented for the other 14, checks618 and checks619 stay superseded and must not land. Ear check, real phone reload, marker movement in real playback, synthesis, audibility, and measured timings stay UNTESTED.

- L1-l2-regularization code notes dropdown package collect only lesson, one code line over 44 split inside braces with bands renumbered and one notes list wrapped in code-drop with items unchanged, ear phone marker movement UNTESTED.

- Class-imbalance code notes dropdown package collect only lesson, three notes lists outside code-drop wrap with items unchanged and fingerprint refresh in the same package, ear phone marker movement UNTESTED.
- Adamw code notes dropdown package collect only lesson, three code lines over 44 split inside parentheses with a trailing comment moved above its statement and bands renumbered in the same edit, two notes lists wrapped in code-drop with items unchanged, ear phone marker movement UNTESTED.

- Optimizers code notes dropdown package collect only lesson, three notes lists outside code-drop wrap with items unchanged, zero code lines over 44, fingerprint refresh and token sequence re-read from origin head after adamw consumed the prior token step, ear phone marker movement UNTESTED.

- Adam code notes dropdown package collect only lesson, nine code lines over 44 split inside parentheses with trailing comments moved above their statements and bands renumbered in the same edit, two notes lists wrapped in code-drop with items unchanged, ear phone marker movement UNTESTED.

- Data-augmentation code notes dropdown package collect only lesson, one code line over 44 split inside parentheses with bands renumbered in the same edit, eight notes lists wrapped in code-drop with items unchanged, autofix renamed two section files to their heading slugs with content identical, ear phone marker movement UNTESTED.

- Adagrad code notes dropdown package collect only lesson, four code lines over 44 split inside parentheses with trailing comments moved above their statements and bands renumbered in the same edit, shown line number prose updated with the reflow, one notes list wrapped in code-drop with items unchanged, ear phone marker movement UNTESTED.

- Cnn code fit package collect only lesson, three code lines over 44 split at comment and inside parentheses with bands renumbered in the same edit, five notes lists already inside code-drop left untouched, ear phone marker movement UNTESTED.

- Alexnet code fit package collect only lesson, one code line over 44 split inside parentheses with bands renumbered in the same edit, notes lists already inside code-drop left untouched, ear phone marker movement UNTESTED.

- Inception code fit package collect only lesson, one comment line over 44 shortened in place with bands unchanged, notes lists already inside code-drop left untouched, ear phone marker movement UNTESTED.

- Efficient-cnns code notes dropdown package collect only lesson, one notes list wrapped in code-drop with items unchanged, zero code lines over 44, two hand-drawn polygon arrowheads replaced with marker arrowheads so DIAG-12 passes, ear phone marker movement UNTESTED.

- Resume plate header collect only, Ramin asked IN, PLATE 0 TRANSFORMER 4 STAGES, and OUT out of the resume, header row removed from cv.html with the diagram kept, ear phone marker movement UNTESTED.

- Squeeze-excitation package collect only lesson, notes list already inside code-drop on fresh origin so the sheeted wrap was stale, one disconnected arrow moved to hit its target bar so DIAG-12 passes and stale base css refreshed by autofix, ear phone marker movement UNTESTED.

- Transformer-cost and attention-masks anchor ids collect only lesson, draft walkthrough scripts pointed at dek, failTable, wrong-tool, intro, and maskWalkEq ids missing from source sections, ids added at the remap targets so synthesis can proceed, ear phone marker movement UNTESTED.

- Efficientnet code notes dropdown package collect only lesson, one notes list wrapped in code-drop with items unchanged, zero code lines over 44, stale base css refreshed by autofix, preexisting EQ-7 DIAG-9 CODE-4 SIDECAR-KIND-1 warnings named, ear phone marker movement UNTESTED.

- Transformer-cost walkthrough placement collect only lesson, unit 26 spoke Figure 4 on a three figure page so the opening was changed to This list gathers before synthesis, stale paragraph ids retargeted without changing spoken text, measured sidecar only, ear phone marker movement UNTESTED.

- RNN code notes package collect only lesson, all three notes lists already inside code-drop on fresh origin so the sheeted wrap was stale, one 62 character optimizer line reflowed to fit 44 with bands shifted and setup line range updated, stale base css refreshed by autofix, four disconnected fig-unrolled output arrows landed on new output chips so DIAG-12 passes and preexisting CODE-4 warnings named, ear phone marker movement UNTESTED.

- Attention-masks walkthrough placement collect only lesson, draft sidecar invented paragraph ids s2-c2 s3-f1 s5-f2 and others absent from wt_targets rows so marker post failed, sidecar only retarget to real code tool figure and prose rows with kind matched and one tool sentence anchor removed, no audio change, ear phone marker movement UNTESTED.

- GRU code notes dropdown package collect only lesson, two notes lists wrapped in code-drop with items unchanged, zero code lines over 44, stale base css refreshed by autofix, preexisting EQ-7 CODE-4 DIAG-12 DIAG-13 warnings named, ear phone marker movement UNTESTED.

- LSTM code notes package collect only lesson, both notes lists already inside code-drop on fresh origin so the sheeted wrap was stale, zero code lines over 44, stale base css refreshed by autofix, one disconnected input gate arrow landed on a new plus node on the cell highway so DIAG-12 passes and preexisting CODE-4 DIAG-13 SIDECAR-KIND-1 warnings named, ear phone marker movement UNTESTED.
- CrossEntropy Loss code notes package collect only lesson, all four notes lists already inside code-drop on fresh origin so the sheeted wrap was stale, zero code lines over 44, stale base css refreshed by autofix, the target flag pennant redrawn as a path with identical geometry so DIAG-12 passes and preexisting CODE-4 TAIL-1 SIDECAR-KIND-1 warnings named, ear phone marker movement UNTESTED.
- KL Divergence code notes package collect only lesson, two notes lists wrapped in code-drop with items unchanged, zero code lines over 44, stale base css refreshed by autofix, preexisting EQ-7 DIAG-9 DROP-2 CODE-4 TAIL-1 SIDECAR-KIND-1 warnings named, ear phone marker movement UNTESTED.
- Gradient Descent code notes package collect only lesson, two notes lists wrapped in code-drop with items unchanged, zero code lines over 44, stale base css refreshed by autofix, preexisting CODE-4 SIDECAR-KIND-1 warnings named, ear phone marker movement UNTESTED.

- Dark white figure panel collect only lesson, Ramin screenshot gru.html Figure 1 and lstm.html Figure 2 showed a white panel in dark with unreadable caption because the shared dark panel rule in tutorial-nav.js covered demo diagram and eq-card but not the figure element, and gru lstm rnn gru-lstm page.css set figure background #fafbfc, fix adds figure and .figure to the shared dark panel rule plus dark range input table row and sq-banner rules found by a rendered census of all tutorials at 390 dark, audit_dark_mode DARK-5 should require the figure element selector so this class cannot regress, ear phone marker movement UNTESTED.
- Backpropagation code notes package collect only lesson, three notes lists wrapped in code-drop with items unchanged, seven code lines over 44 reflowed with AST identical and bands renumbered, stale base css refreshed by autofix, preexisting EQ-7 DROP-2 CODE-4 DIAG-13 TAIL-1 SIDECAR-KIND-1 warnings named, ear phone marker movement UNTESTED.

Collect only, 2026-12-24 evening all feedback collect at Ramin order 20:31 ET push all feedback for Gemini. Items below are new since the 11:38 ET all session collect at 6a22cd3cd and deduped against the landing wave appends already on origin, which already carry the code notes, walkthrough placements, syntax colors and font, tool stage, Beam Search removal, resume plate, anchor, GRU LSTM Crossentropy KL Gradient Descent and Backpropagation entries. No skill edit.
- Ramin orders collect only, 2026-12-24. Go stop asking at 10:06 ET for placing Efficient CNNs. Go at 11:53 ET for the CTC marker kind fix and placement. Everything should go on the website dont ask me at 11:57 ET, ready website work goes on the website without asking each time, including code, diagrams, dropdowns, markers, transcripts, and walkthroughs, with gates and rendered proof first. Go with audio and test it at 18:58 ET. Make sure we start pushing and cleaning up all branches when we hit 98 percent at 19:00 ET, do not wait for 100 percent, at 98 percent tell every session to wrap and send main structured feedback and remaining tasks, push passing work serially one at a time through main with gates and site verification, then census branches, delete merged empty and already in main branches, land unique relevant content the same day then delete, skip and list dirty worktrees, prune stale refs, and record counts. Everywhere the background should stay dark at 20:00 ET after GRU and LSTM white panel screenshots. Push all feedback for Gemini at 20:31 ET. Lesson, a standing website order covers ready packages, so landing agents and sessions must not ask Ramin for a per package go ahead again, and an execution risk stop is respawned under the standing order, not sent back to Ramin as a new question. The CTC Loss, Errors, VGG, and ResNet code notes landing stopped on an execution risk check at about 20:31 ET with no slug landed, skipped, or verified, and that package still needs a respawn under the standing order. Ear phone marker movement UNTESTED.
- Dark background everywhere collect only lesson, Ramin words everywhere the background should stay dark. The GRU Figure 1 and LSTM Figure 2 root cause entry is already above, and the rendered census numbers were not in it. Census of all tutorials at 390 dark found 30 pages with light panels before the extra dark range input, table row, and sq-banner rules, and 0 hits across 196 pages after, figure background rgb(250,251,252) before and rgb(20,25,34) after, caption readable, overflow 0. Lesson, dark proof is a rendered census of every page at phone width, not a source grep and not the two pages Ramin screenshotted, and audit_dark_mode should fail when the shared dark panel rule misses the figure element. Ear check, real phone reload, and marker movement during playback stay UNTESTED.
- Transformer Cost marker test collect only lesson, Ramin said test it and the local render passed at 390 dark and light after reload, overflow 0, dropdowns minimized at rest, marker moved across seeks at 5, 120, 360, 500, and 740 seconds in both themes, one dropdown opened during narration, and the current section moved as expected. The final seek screenshot showed the walkthrough could not load with a Try again button in the local render, so real audio playback itself is not proven by that test. Lesson, marker movement in a local render and real phone playback are separate proofs and must be reported separately. Ear check, real phone reload, and marker movement during real playback stay UNTESTED.
- Evening lane sheets collect only, 2026-12-24. Transformer page two, three, four, and five changed checks done at checks706, checks707, checks708, and checks709, drift zero, grant still owed, same hour start owners named, cold audit exit 0, nothing pushed from the sheets. LLM2 slot seven, eight, and nine changed blocker, start sequence, and cold audit sheets done, tokens stale in lane wording, nothing behind nine invented. Math distributions, knn, and naive-bayes blocker checks and start sequences ready collect only, no synthesis, whisper, push, or skill edits. SSL queue3 quantization-debugging and quantization-ptq-qat changed blocker checks done, blocker unchanged. Deep rank consolidated sheeted, ResNet clean patch NONE in lane wording, conflict collect and splice TR-8 separate. Lesson, repeated changed blocker and start sequence sheets on unchanged bytes burn pace without landing anything, two matching checks means stop and park with the blocker named, and a sheet is never a landing. Ear phone marker movement UNTESTED on all of these.
- Audio state collect only, 2026-12-24 evening. Attention Masks and Transformer Cost placements are already entered above. At 19:54 ET no synthesis, stitch, splice, normalize, whisper, or placement process was running, memory was under 1 GB in every sample so no heavy start, LoRA stays parked, and next transcript readiness is UNTESTED, so the next ready transcript must be named first hand before synthesis. Beam Search audio piece splice for units 67 to 69 and 81 to 83 is still owed after the removal entered above, whole audio not regenerated. Ear check, real phone reload, and marker movement during playback stay UNTESTED.
- Pace and counts collect only lesson, 2026-12-24 evening. Weekly usage sat flat at 93 percent since 18:47 ET, reset Dec 27 at 9:41 PM EST, required pace about 0.09 to 0.10 points per hour, and memory available was under or near 1 GB through most of the evening, so heavy starts and broadcasts were held and light lanes were woken three deep instead. Walkthroughs were 106 at 19:00 ET with 133 scripts and 131 sidecars, Attention Masks placed after that count, and NotebookLM placed was last reported 88 of 193, so all four counts are stale. Lesson, recount walkthroughs, scripts, sidecars, and NotebookLM placed fresh from origin before quoting any count, and never repeat a static count as progress.
- Resume plate caveat collect only, the plate header removal entry is already above, and the encrypted Full Resume copy still carries the old plate header until it is re-encrypted with Ramin password, which is not recorded anywhere. Lesson, a site cv fix and the encrypted resume copy are separate surfaces, and the report must name which one still carries the old content. Ear phone marker movement UNTESTED.
- CTC Loss code notes package collect only lesson, seven notes lists wrapped in code-drop with items unchanged, zero code lines over 44, stale base css refreshed by autofix, preexisting EQ-7 CODE-4 DIAG-13 TAIL-1 warnings named, ear phone marker movement UNTESTED.
- Errors code notes package collect only lesson, five notes lists wrapped in code-drop with items unchanged, zero code lines over 44, stale base css refreshed by autofix, preexisting DIAG-9 CODE-4 DIAG-13 TAIL-1 SIDECAR-KIND-1 warnings named, ear phone marker movement UNTESTED.
- VGG code notes package collect only lesson, notes list already in code-drop so no wrap added, zero code lines over 44, stale base css refreshed by autofix, preexisting CODE-4 SIDECAR-KIND-1 warnings named, ear phone marker movement UNTESTED.
- ResNet code notes package collect only lesson, three notes lists already in code-drop so no wrap added, zero code lines over 44, stale base css refreshed by autofix, preexisting EQ-7 SIDECAR-KIND-1 warnings named, ear phone marker movement UNTESTED.
