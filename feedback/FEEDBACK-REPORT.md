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
