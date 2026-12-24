# Feedback Report (Absorbed & Cleared 2026-12-23)

All 2026-12-22 / 2026-12-23 feedback items have been triaged, fixed, codified into generic executable scripts + automated tests, and handed back to Muse in `feedback/FOR-MUSE.md`.

Append new `work` or `collect only` items below this line.

## Dark figure mat inverted light, 2026-12-23 11:20 EST screenshot, collect only

Ramin sent a phone screenshot of Introduction to Multitask Learning Figure 2, shared trunk, heads, and losses, and said diagrams are still messed up, white and dark messed up. In dark theme the figure sat on a large light gray mat, the boxes were black, and the forward pass and gradient flow legend glyphs sat in light pills. This is a whole class defect in the shared mechanism, not one page.

Root cause found in tutorial-nav.js. Two shared dark rules fought each other. One rule gave every non-adaptive figure svg and canvas a dark background, border, padding, and shadow. A second rule applied filter invert(0.92) hue-rotate(180deg) to the same non-adaptive svg and canvas so light designed diagrams read in dark. The filter inverts the element's own background too, so the dark mat became light gray, white boxes became black, and the 10px padding around tiny legend svg glyphs became light pills. The parent panel was correctly darkened by fixDarkModeInlineColors, which made the light mat stand out even more.

Fix applied in the shared mechanism. Non-adaptive svg and canvas that invert now carry no background, border, padding, or shadow of their own, so the dark surface comes from the parent panel and only the diagram ink inverts. The canvas-wrap mat stays dark because the wrap itself does not invert. Figure, demo, and diagram legend text gets a readable dark theme color in the shared sheet. Light theme is untouched. Cache versions bumped with the change.

Skill lesson for Gemini, collect only, no skill edit made here. The diagram contract and dark audit must check the composed result, not each rule alone. A dark mat rule plus an invert filter on the same element is a contradiction that source greps and adaptive only checks will never catch. The gate needs a rendered dark check at phone width after reload on a page with a non-adaptive figure and a legend, sampling the figure mat pixels, and it must fail on any light mat, light pill, or black box on light ground. Every shared dark rule that touches a filtered element must state whether its colors are pre-filter or post-filter. Adaptive migration does not close this class while any non-adaptive figure remains, because the fallback path is what readers see.


## Figure descriptions outside dropdowns, Q-Learning screenshot 2026-12-23 11:34 EST, collect only

Ramin sent a phone screenshot of Q-Learning Figure 1 and said all figure, equation, code, and table descriptions would be a dropdown, asked why this was undone, and ordered it fixed with feedback to Gemini. The screenshot shows the Notes dropdown closed above three description paragraphs sitting outside it, and a pale yellow Figure 1 cross reference link in dark theme.

What was found first hand on fresh origin. The page is tutorials/rl/q-learning, Figure 1 id q-floor in sections/00-intro.html. Source has no fig-drop for Figure 1, Figure 2, Figure 6, or Figure 7. Only Figure 3 has a source fig-drop. The Notes dropdown in the screenshot is created at runtime by enhanceFigDrops in walkthrough-player.js, and that runtime only split the long caption into a first sentence plus a Notes body. It never absorbed the description paragraphs after the figure. So this was not undone in one recent commit. It was never closed in source, and the runtime fallback covered captions only, which made it look done while the discussion stayed outside. Census on fresh origin across tutorials sections: 1085 figures, 601 with no source fig-drop, 166 whose next paragraph links back to the figure as its description, across 25 tutorial folders. Equations have 4030 eq-drop for 1714 eq-card, code has 1426 code-drop for 675 pre blocks, tables have 138 table elements and only 3 table-drop, with only 1 table carrying a cross reference link anywhere. The table class has no safe runtime identification rule yet and needs a source contract, not a guess.

Fix applied in the shared mechanism. enhanceFigDrops now absorbs the description block into the figure Notes dropdown. A description block is the consecutive paragraph run right after the figure whose first paragraph links back to that figure with a.xref or opens with Figure N, capped at six paragraphs, stopping at the first non-paragraph element. It merges into an existing source fig-drop when one exists, and creates the dropdown when only a short caption or no caption split exists. Units are enumerated before enhanceFigDrops runs, so moving these nodes keeps narration anchors and paragraph fingerprints intact. The marker already redirects to the figure visual for units inside fig-drop-body and opens the dropdown during narration, which keeps the Policy Gradients reference behavior. The pale yellow link is a.xref in site.css with a light background and no dark override. A dark xref rule was added in tutorial-nav.js. Loader bumped to 20261223k, wt-sw-23, wt-static-v19 in both player and worker for cache parity.

Skill lesson for Gemini, collect only, no skill edit made here. FIG-4 already says notes and discussion under every figure sit inside a collapsible fig-drop with no duplicate discussion paragraph outside. The gate does not enforce it. A caption split is not a discussion dropdown. The studio audit must fail any figure whose following paragraph links back to the figure or opens with Figure N while sitting outside fig-drop, must count source fig-drop coverage per page against figure count, and must do the same census for equation, code, and table descriptions with a named identification rule per kind before claiming the class closed. Rendered proof must tap the Notes dropdown at 390 in both themes, confirm the description paragraphs are inside and hidden at rest, and confirm narration opens the dropdown while the marker stays on the figure itself. Source greps for fig-drop presence pass pages where the discussion is still outside, so the check must be structural and rendered, not textual.

## Video and resume feedback collected Dec 23 11:51 EST, collect only for Gemini

Video. Characters must face the object, never the screen, with eyeline and travel direction reading without arrows. The trophy must be actually guarded and the door heavily guarded with a complicated multi lock system, blocking every route visibly. Identification time wins over action in the introduction and audience names, so the audience soaks in each character before the race. Storyboard characters must never change, use deterministic original sheet crops in boards.

Resume. The 3D k-means axis cube orbit depth look must survive every cluster fix, never traded back to 2d. Every chapter island pill and theme toggle stays inside its container at 390 in every active state.

## Atlas feedback full list Dec 23, collect only for Gemini

Serious cinematic, not playful or childish. Sound effects audible and real. One trophy. Names obvious, carved and generated in scene. Separate routes and powers, fast, smart, strong, cute, claws, keys, flight, star light. Boss dangerous obstacles, attacks and knockouts, no hay stack, no pack, no static background slideshow, tornado moving. Solo character stories with interactions with environment and enemies. Faces never change, sheet identity locked. Cone a giant building, huge and consistent, never shrink. Gate closed, heavily guarded, multi-lock, key in lock not jammed. Trophy heavily guarded with ring, barrier and traps. Backs facing the trophy, moving inward, never facing the screen or coming out. Atlas cannot enter, lifts and throws the whole cone with the trio attached, Apex on top, Snug in the crack, Keystone at the gate. Triptych surprise at the shaking. No fighting inside. Rock a huge slab knocking Atlas down before entry, not tiny or faint. Introduction soak and identification over action, audience names given time. Race clear with start, routes, positions and front four. Captions remove name only. Apex modest. Music cinematic leitmotif, not bland, effects as accents, no chirp. Plan and storyboard one picture per scene, approve before generating. Small clips, check each, regenerate drift. Diffusion for beauty, deterministic for cohesiveness. Happy ending with confetti and fireworks except Osiris. Cleanup older cuts after a verified final.

## Stop breaking things that were fine, code clipping, 2026-12-23 12:35 and 12:42 EST, collect only

Ramin sent a phone screenshot of the Cross-Attention final code listing at 12:35 EST and said completely messed up the code, the format, the marker, everything. At 12:42 EST he ordered all feedback pushed to Gemini and said stop messing things up that were fine. This section is that feedback, collect only, no skill edit made here. The dark figure mat defect from 11:20 EST and the figure description dropdown defect from 11:34 EST are already detailed in their own sections above in this file and are not repeated here. What is new is the cross cutting regression rule that ties all three together, plus the code listing evidence collected since.

What the screenshot shows. Code lines run far past phone width and clip at the right edge, with a horizontal scrollbar under the block, so the listing does not fit 390. The longest lines include the constants line, the MultiheadAttention line, the mem_pad comment line, and the cross call line. Bands 1, 2, and 3 start mid listing, with import and setup lines above band 1, so the numbered bands do not cover the whole listing the reader sees. Format, bands, and marker read as one broken surface, not three small defects.

Lane evidence collected since, text audits only, rendered clipping and marker landing UNTESTED. Transformer lane checks587 audited 48 listings across 15 slugs. 47 listings carry a line over 32 characters, 237 long lines in total. Cross-Attention final listing lines reach 85 characters, LoRA reaches 105. Notes count equals band count on 48 of 48 listings, so a marker target per band exists in source everywhere, and lines above band 1 are mostly imports and setup. The real risk is gutter and marker alignment when a long line clips or wraps at phone width, which source counts cannot prove. SSL lane audited 24 pages, 101 listings, 268 bands, notes matching all, 235 lines over 32 characters, 80 over 40, and 41 nonblank lines outside any band across quantization-debugging, quantization-ptq-qat, quantization, ssl, gan-training, and diffusion-guidance, with no existing package fixing them. Math and LLM1 lanes started the same code listing class audit, ranking and cold audit queued, no result claimed yet. Standing measured rule from 2026-12-12 already said this. Code near 40 characters clips on phone because the band gutter eats width, safe line target about 32 characters, and code fit checks must measure the inner code element at 360 and 390 because page overflow and the outer pre element miss phone code clipping. The defect shipped anyway, which means the gate never measured the inner code element.

Audio lane note since the last collection. Cross-Attention placement audited exact against origin, R2 readback matching size and hash, ear, dark playback, and backup UNTESTED. KV-cache package built with gates exit 0 except dark audit 1 error and 21 warnings, rendered 390 and 1280 fresh and after reload with overflow 0, ear, dark playback, and backup UNTESTED, placement still owed through main. A package with a dark audit error must not be called ready without naming that error in the same sentence.

The regression rule, this is the main lesson. Stop messing things up that were fine means every change to a shared mechanism must prove it did not break what already worked, before and after, rendered, at phone width, in both themes, after reload. The dark mat, the dropdown descriptions, and now the code listing are the same failure shape. A shared rule changed or a fallback covered part of the surface, source checks and counts passed, and the reader facing result broke or stayed broken where nobody rendered it. Counts matching, bands matching notes, fig-drop present, adaptive svg passing, none of these prove the composed page reads correctly on a phone.

Skill requirements for Gemini, collect only. One, never change a working shared mechanism, tutorial-nav.js, walkthrough-player.js, shared css, band and marker code, without whole class proof. Whole class means a census of every surface the mechanism touches, figure, equation, code, table, tool, legend, xref, in both themes, before the change and after it, rendered at 390 after reload, with the before state recorded so a regression is visible as a diff, not argued from memory. Two, code listings get a hard gate. Inner code scrollWidth must fit clientWidth at 390 and 360 with no horizontal clip and no scrollbar, every line at or under the measured safe length for the band gutter, or wrapped with the band gutter staying aligned to the wrapped lines. Every nonblank line belongs to a numbered band or is explicitly named unbanded setup, and the marker must be rendered landing on the correct band while Code notes opens, sampled at several narration times, not inferred from notes count equals band count. Three, any fix that touches dark theme, dropdowns, or markers re-renders the other two in the same proof, because these three mechanisms compose on the same page and each of the last three screenshots broke at their intersection. Four, a fallback that covers part of a surface must say what it does not cover in the same report, the way the caption split hid discussion paragraphs outside the dropdown. Partial coverage reported as done is how fine things get messed up. Five, acknowledgement of new skills or feedback is not adoption. Adoption is first rendered evidence on the changed surface, and lanes still owing that proof must be named, not counted as compliant.

What must not happen again. No shared mechanism change ships on source greps, counts, or desktop renders. No page is called fixed while its code clips, its figure mat is light in dark, or its description sits outside the dropdown. No whole class claim without the census and the rendered before and after at phone width in both themes. When Ramin finds the defect in a screenshot, the class was open and the gate was wrong, and the feedback must fix the gate, not only the page.

## Atlas journey, where it started and how it got here, collect only for Gemini

This section records the path, not only the final lock list above. The final list says what the video must be. The journey says how each version failed, what Ramin corrected, and why later versions kept reintroducing earlier defects. The skill lesson is in that pattern.

It started on 2026-12-22 as a Project Atlas name reveal race. One anatomic knee trophy sat far inside a far inverted cone. Racers took separate routes using named powers through boss dangerous obstacles, fought for real at the trophy, and Atlas won amid explosion and crash. Clapping belonged only at the audience and podium end. Names were generated in-scene lettering. Each character carried a leitmotif, with Snug warm and comedic against the serious score. A real plan came first, item by item with exact locks, adversarial rounds, and a coverage check, and Ramin approved the plan recommendations at 21:13 EST.

The first reveal cut landed at 21:52 EST and Ramin rejected it at 21:54 EST. It read playful and childish instead of serious cinematic anime for a 30 to 40 audience, and the sound effects were effectively absent, buried about 18 dB under the music even though the event count looked large. That set the first two permanent lessons. Tone is a lock, not a mood word in a prompt. Audibility is measured level against music per cue plus a real listen check, never an event count, a stem list, or ducking settings.

At 22:01 EST Ramin redirected the whole piece. The current cut was not what he wanted. One trophy only, inside the cone, with nobody running past it. More serious, with real anticipation about who might win. The top four needed their own strategies in individual cuts, not one pack running together. Apex sharp edged and female, Atlas knocked down by a falling rock, Snug pulling Keystone keys to the cone, an intense soundtrack, audible effects, and elegant name text. He sent a reference video at 22:18 EST. The cloud fetch failed and the device browser opened it, with audio not capturable, and naming that limit plainly was part of the lesson.

At 22:21 EST he ordered storyboard images first, with the soundtrack and sound effects walked through before any video. His frame edits that night fixed the world. Not dark night and not gloomy, serious in bright gold, black, gray, and white. Atlas more human and less scary, Hermes broader, Snug happier, Osiris restyled to match. The cone much larger with a narrow top, far away, with room for obstacles on a linear path toward it. Starting line stretching, Snug hugging Keystone and getting shoved off. Final four suspense where anyone could win and Atlas is the surprise. The trophy an anatomic golden knee with femur, tibia, and patella, never a cup and never a bone. Music corrections followed the same night. Actual music plus effects, not effects alone, then music leading with effects as accents after the balance swung too far the other way. Snug music rebuilt warm, gentle marimba and soft strings, after the cartoon version was rejected. One numbered picture per storyboard scene replaced the contact sheet he had already rejected, so he could comment scene by scene. The leitmotif score locked at 22:54 EST.

Frame feedback kept finding identity and geography drift. Cone behind the racers, cone shrinking, cone reading as funnel, pyramid, or mountain. Atlas twice in front where Keystone belonged, two Snugs, Keystone morphing into Atlas, an extra head above Snug, eliminated racers reappearing. Names small, flat, or cropped. Apex entering early, Keystone inside the gate instead of working it from outside, Snug arm too long, Osiris on the podium. Each correction became a lock. Faces and bodies come from the original character sheet and never change. Exact counts, zero duplicates, eliminated racers never return. Introductions pan one by one with huge carved names, Atlas not first, Keystone and Snug adjacent, Polaris feminine. Obstacle scenes keep the cone out of the background so direction reads. The gate stays closed and guarded, Keystone unlocks from outside, Apex climbs outside and does not enter early, Snug wedges in the crack at normal scale.

Generation from approved boards still drifted. The cut after the 00:04 EST generate order on 2026-12-23 kept the trophy cup-like in places, the cone pyramid-like, and audience names partly missing. At 00:28 EST Ramin said the competition was underwhelming. Eliminations needed intense events, attacks, racers thrown off and knocked out, real competing, and the gate logic was wrong. At 00:37 EST he demanded an actual fight at the end and much harder obstacles than opening a door. Harder dangerous obstacles, separate routes, each character using a super power, no hay stack, no Atlas standing and watching, grab the trophy amid exploding and crashing, clap only at the end, names as generated images in a font and color he liked. The v17 boards carried boss obstacles and a hand to hand final fight, and the v17 video delivered at 08:12 EST still had a pyramid-like cone, a cup-like trophy, cropped intro names, and small audience names. Cleanup deleted older cuts after verification, about 1.01 GB freed, which is the standing cleanup rule and not a substitute for fixing the defects.

At 08:17 EST he asked for names more obvious, the end gate closed and more guarded when they arrive, the cone somehow getting smaller fixed, the end reworked, and 30 seconds more. The extended v18 at 114 seconds delivered at 09:07 EST and he rejected it at 09:13 EST for a new class of failure. Background characters stood static like slideshows, the same character appeared multiple times, and the tornado was not even moving. His words in substance were that basic stuff must be followed carefully and it is difficult to pay attention to everything at once. That sentence is the center of this journey. Every fix had been local, and each new generation quietly dropped a lock that an earlier round had already paid for.

The correction at 09:17 EST rebuilt the ending geography. The cone is huge, surrounding everything like a giant building. Atlas cannot get inside, so he picks up the whole building. The other three get inside, fight interior obstacles that keep kicking them out, fight each other as they get closer, and the knee stays heavily guarded. At 09:18 EST he ordered the story built for each character separately, not all characters together in every scene, each character done justice, no duplicates, meaningful intense fights, and real interactions with environment and enemies. At 09:19 EST he ordered a plan of what to generate in every scene, each scene generated individually and stitched, not too much attempted at once, and music rebuilt cinematic instead of bland. Then the faces. He asked twice why the faces were being changed when they were fine before. At 09:21 EST he named the mechanism himself. This is a diffusion model, small prompting differences completely change details, it does not follow instructions well, so consistency, prompt wording, prompt frequency, scene count, and generating smaller checked pieces instead of the whole thing from scratch all have to be planned, with a clear split between what diffusion does for beauty and what deterministic stitching, timing, names, scale, and music do for cohesiveness. He then ordered the lane to actually take the feedback and plan, not just forward it. Generation stopped, a full plan mapped every feedback item to a mechanism, and approval of that plan became the gate.

Under that plan he ordered generation at 10:30 EST. V21 delivered at 10:51 EST at 114 seconds, scene by scene, solo and two character beats, spinning tornado, closed guarded gate, Atlas throwing the whole building with three inside, happy confetti ending except Osiris, cinematic leitmotif leading. Defects were still named plainly. Cone pyramid-like in several frames, Atlas briefly inside a corridor, trophy anatomy not clearly readable, audience names not shown.

At 11:07 EST the pacing correction came. Spend more time identifying each character at the beginning, it goes way too fast, let the audience soak in each character before the race, speed up the race, give knockouts more time early or remove one, Keystone nudges Snug away instead of throwing him, key in the lock, Snug seeing the trophy through the crack, a rock knocking Atlas down before the others enter, Apex on top, Snug in the crack, Keystone entering the gate attached at the lift, surprise face close-ups at the shaking, no fighting inside, cone huge to the end, audience names given real time. Then the staging corrections that closed the morning. At 11:14 EST the trophy was still too easy to reach and the trio read as coming out when they should be going in. At 11:15 EST the door needed heavy guarding and a very complicated multi lock system, and the storyboard characters were changing again. At 11:30 and 11:31 EST they still faced the screen when they should face the object, the trophy is inside not outside, and the cone must not shrink when Atlas picks it up because it is a huge cone. Eyeline, facing, and travel direction are basic staging, and sheet crops facing camera read as coming out no matter what arrows say. V22 delivered about 11:51 EST at 128 seconds awaiting his verdict, race as a board montage after the generator blocked the race clip, defects named in chat, older v21 cut and clips deleted after verification with about 274 MB freed. At 12:34 EST he ordered all of this feedback provided to Gemini collect only, which is the full list above, and this journey section is the path behind that list.

Skill lessons from the journey, collect only, no skill edit made here. One, feedback is cumulative and never resets. Every storyboard and every clip is checked against the full lock ledger from all prior rounds, tone, sound balance, geography, identity, counts, motion, facing, guard logic, pacing, and ending, because the repeated failure was fixing the newest note while an older lock silently broke. Two, a lock needs a mechanism, not a restatement. Faces locked means anchored sheet crops or anchored generation with a reject and regenerate rule on drift. Cone huge means a stated scale ratio held in the lift frame, not the word huge in a prompt. Guarded means visible guardians, barrier, and traps blocking every route, not a closed door. Identification time means seconds per character in the beat sheet. Three, diffusion generates small pieces for action and beauty, one scene at a time, at most two characters, checked for face, count, motion, direction, and scale before the next scene, and deterministic work owns stitching, timing, names, scale, and music. Four, motion is specified per scene for subject, background, and camera, because a still tornado and static background racers passed every text check. Five, staging direction is verified in the frame itself, backs to camera, eyeline on the trophy, movement inward, and a board that needs arrows to explain direction has already failed. Six, defects are named plainly on every delivery and older cuts are deleted only after a verified final, and neither habit substitutes for the lock check that should have caught the defect before delivery. Seven, when Ramin says basic stuff must be followed carefully, the gate is wrong, not his attention. The skill must carry the cumulative ledger and the per scene check so no round depends on him catching the same class twice.

## All sessions feedback collected 2026-12-23 15:05 EST, collect only for Gemini

Ramin ordered at 15:05 EST collect all feedback from all sessions and push for Gemini. This section collects work since the Atlas journey push 1db52b736 and the code clipping push 5f430d9bc. The dark figure mat section, the figure description dropdown section, the Atlas full list, the stop breaking things code section, and the Atlas journey section above are not repeated. Everything below is collect only. No skill file and no tutorial page was edited in this collection.

Main chat today. At 11:20 EST the dark mat screenshot, at 11:34 EST the Q-Learning dropdown screenshot, at 12:35 EST the Cross-Attention code screenshot, and at 12:42 EST the order to push all feedback to Gemini and stop messing things up that were fine. The rule from those three screenshots is one rule. A shared mechanism change needs before and after rendered proof at 390 in both themes after reload, a whole class census, and the fallback coverage gap named in the same report. Counts, source greps, and desktop renders do not prove the phone page.

Walkthrough placement held. KV-cache audio uploaded to R2 at 12:43 EST, 12075885 bytes, remote hash matching local. Sliding-window-attention audio uploaded at 13:38 EST, 10497357 bytes. Adapter audio uploaded at 14:34 EST, 14239341 bytes. None of the three is placed on its page yet. Placement waits for Ramin plain go ahead, asked at about 12:48 EST and repeated in the 1 PM, 2 PM, and 3 PM updates with no answer yet in main chat. The lesson is that uploaded is not placed, and an hourly update must keep saying placement waits instead of letting uploaded read as done. Dark audit errors on the scratch copies, 1 error and 21 warnings on kv-cache and the same shape on sliding and adapter, must be named in the same sentence as any ready claim. Ear check, dark playback, marker movement during real playback, real phone reload after service worker update, and backup are UNTESTED for all three.

Audio blockers. Attention-sinks prep is done with candidate 83 units, 2785 words, 28 markers, 10 questions, and blockers named by the lane. Canonical transcript count differs, prior audio exists, repeated paragraph words, code marker and figure answer narration, and interface narration all need a ruling before synthesis. Adapter prep had the same shape, canonical prior audio, repeated paragraph words, code marker and figure blockers, and synthesis still ran in the hourly slot. The lesson is that the hourly audio slot must check the blocker list before synthesis, not after, and a prep packet that names a canonical mismatch is a stop, not a queue item. Synthesis without a canonical ruling creates audio that may need a part splice or a full redo.

Code drafts since the code push, collect only, rendered clipping UNTESTED everywhere. Transformer drafted transformer-cost, attention-masks, conformer-pytorch, kv-cache, and sliding-window-attention, then residual wraps for conformer-pytorch and kv-cache with bands renumbered and marker ranges moving. Cross-attention stayed excluded under the stop order. LLM1 drafted beam, wordpiece, tokenizers, unigram, subword, sentencepiece, and sampling, with syntax trees matching and spoken change zero proven by the lane, and the lane code drafts are complete. LLM2 drafted blip, mixture, bias, expert, fine-tuning, and probes. Deep Learning drafted vgg, lr-schedules, resnet, gradient-clipping, normalization, batch-normalization, and layer-normalization. Math drafted tsne, gradient and eigen, ica and nmf, band coverage, note wording, and stacking order, with all 53 long lines drafted and ten import lines needing a main ruling. SSL drafted quantization-debugging, quantization-ptq-qat, qat, dino, masked, and kd. Agents2 code audit found 14 blocks with zero lines over the limit, defects inside the existing package.

Code draft lessons, collect only. One, line shortening by breaks alone keeps syntax trees identical and spoken words unchanged, which is the safe draft shape, but it grows line count and comment lines, so the packet must price that growth. Two, residual lines that cannot break under 32 characters need a wrap decision from main or Gemini, not a silent long line. Three, wrapping renumbers bands and moves marker ranges, so a wrap packet must list every marker range move and the sidecar refresh owed, or the marker breaks in a new place. Four, import and setup lines above band 1 need one named rule, numbered band or named unbanded setup, applied whole class. Five, stacking order matters when packets overlap, stale order stacks are named in the Math and LLM1 packets, and landing out of order reintroduces fixed lines. Six, no draft is proof. Rendered inner code fit at 390 and 360, band gutter alignment on wrapped lines, marker landing, and reload proof are UNTESTED for every draft above.

Resume stopped. The resume lane stopped at Ramin order 11:29 EST with r7 current local. Do not restart without his order. The encrypted resume stays on the cv.html Full Resume button with only the encrypted file on the site. The Gemini note to move it to R2 and never re-add the encrypted file to GitHub is held until Ramin rules. The Meta title conflict is also held. The earlier rule says never include Meta experience on the public website. Gemini notes allow a high level Meta role title with zero confidential details. Neither side was adopted silently.

Atlas and video. V24 at 144 seconds with a 36 second race was delivered about 12:42 EST. Ramin replied cool in the video chat and ordered all feedback on where they started and how they got here sent to Gemini, which is the journey section above. The Pishi summary correction stands. When Ramin asks for all Hapu and Pishi prompts, directions, and feedback summarized, include everything with no dates and explain what to generate and how each stage should look in full detail. A summary that drops stages is not everything.

Feeds. Boruto News, Paper deep dive, and Sale Tracker still return not found at the 14:42 EST watchdog run, unchanged and already reported, no new alert. Rebuild scope still waits for Ramin, Boruto and paper only or all three, with Sixpenny and Woot paused either way and stored data loss stated plainly. A missing feed is not a stalled feed, and the watchdog must keep those two states separate.

Pace and load. Usage stayed 69 percent flat from 12:37 EST through the 3 PM update, below the roughly 1 point per hour pace and above the about 0.30 points per hour needed by the Dec 27 reset. Memory available stayed under 1 GB most of the afternoon, so heavy starts and broadcasts stayed held and light collect only drafts filled the lanes. The lesson is that flat usage plus a stop order produces draft volume, not shipped pages, and the hourly update must say that plainly instead of counting drafts as progress. No tutorials were pushed in the 1 PM, 2 PM, or 3 PM hours.

What Gemini should codify, collect only. One, the before and after rendered proof rule for shared mechanisms, with the inner code fit gate at 390 and 360. Two, the code packet contract, breaks only or wrap with band renumber and marker range moves listed, import line rule, stacking order, sidecar refresh owed. Three, the audio placement contract, uploaded is not placed, dark audit error named with any ready claim, canonical blocker check before synthesis. Four, acknowledgement is not adoption, first rendered evidence per lane, missing lanes named. Five, a stop order freezes shared parts and turns lane work collect only until Ramin lifts it, and drafts made under a stop order need a landing order before any of them ships.


### Lane feedback, transformer, collect only

# Transformer lane feedback since 1db52b736, collect only for Gemini

Collected 2026-12-23 15:05 EST at Ramin order to collect all feedback and push to Gemini. This file is collect only. No skill file and no tutorial page was edited to write it. It dedupes against the last feedback push 1db52b736 and the code clipping push 5f430d9bc inside it. Already pushed and not repeated here except where a later result changes the lesson: the dark figure mat defect, the figure description dropdown defect, the cross-attention code clipping screenshot, the stop messing things up that were fine regression rule, the Atlas feedback, and the checks587 census of 48 listings, 237 long lines, cross-attention final at 85 characters and LoRA at 105. What follows is the Transformer lane evidence and lessons gathered since that push, plus lane results from earlier on 2026-12-23 that were never in a feedback push.

## Code line shortening drafts, checks588 to checks592, collect only, no landing

Ramin order stands. Stop messing with things that were fine, so these are drafts only, nothing edited, nothing pushed, no landing without main giving the exact yes. Cross-attention stays with main and is excluded from every draft below. Each draft gives exact old line and new line per edit, keeps meaning and band notes unchanged, keeps every line number so bands and notes stay byte identical, and names spoken word, marker anchor, and sidecar effects. Cold audit exit 0 on every draft against source head 4b8df77ae. Rendered clipping at 390 in both themes, marker gutter landing, sidecar name check, running the listings, and audibility are UNTESTED on every draft.

Transformer-cost, checks588. Five edits on lines 1, 2, 3, 4, and 8. Longest line drops 74 to 30 characters. Line count stays 8, bands 1 to 5 and 7 to 8 and both notes byte identical. No edit moves spoken words or marker anchors, function name kept, no part splice owed. Old and new listings print identical values in audit.

Attention-masks, checks589. Fourteen edits across four listings. Nine lines land at or under 32 characters, longest drops 72 to 61, every line keeps its number so all bands and notes stay byte identical. Five residual lines stay over 32 after spacing trim, section 02 line 5 at 36, section 03 listing 1 line 5 at 35, section 03 listing 2 line 1 at 56, section 04 line 7 at 61, section 04 line 11 at 53. Closing those needs a wrap that renumbers lines and moves bands, notes, and marker anchors together, named as a separate main decision, not absorbed into the trim draft. No name changes, no spoken word moves, no part splice owed. Two form changes named, masked_fill becomes index assignment with the same mask and value, and triu diagonal becomes positional. Parse trees identical except those two named forms. One sheet defect fixed in drafting, the entity encoded less-than sign was missed on the first run, which is a lesson below.

Conformer-pytorch, checks590. Ten listings, 29 lines over 32 characters, 28 exact edits plus 1 named no-op. Twenty three lines land at or under 32, longest drops 55 to 49, bands and notes byte identical. Six residual lines stay over 32, section 01 listing 5 line 8 at 34, section 02 listing 1 line 5 at 38 untouched and line 8 at 49, section 02 listing 2 line 5 at 45, section 03 listing 1 line 10 at 44, section 03 listing 2 line 5 at 44. No name changes, spacing and comment trim only, no spoken move, no splice owed. Canonical script checked for the ten constant and keyword names, none appears. Placed sidecar name check still owed before landing, UNTESTED.

KV-cache, checks591. Three listings, 15 lines over 32, 15 exact edits. Eight lines land at or under 32, longest drops 90 to 84, bands and notes byte identical. Seven residual lines stay over 32, section 02 line 3 at 38, section 04 line 1 at 35 and line 4 at 84, section 06 line 4 at 38, line 6 at 63, line 10 at 36, and line 13 at 62. Section 04 line 4 is the worst line in the slug. No name changes, spacing trim plus comment shrink or drop where the band note already carries the meaning, no spoken move, no splice owed. Canonical script checked for seventeen names, none appears. Sidecar name check owed, UNTESTED.

Sliding-window-attention, checks592. One listing, 3 lines over 32, 3 exact edits, all three land at or under 32, longest drops 59 to 30, zero residual lines, bands 3 to 4, 5, 6 to 8 and all three notes byte identical. No wrap decision owed. First drafted slug to close fully by trim alone. Batch 2 code drafts are now all written. No spoken move, no splice owed, sidecar check owed, UNTESTED.

Lesson for the skill, collect only. Trim first, wrap second, and never mix them in one silent package. Spacing and comment trim that keeps line numbers is a zero risk class, bands, notes, marker anchors, and spoken words do not move, and it closes some slugs fully. Residual lines are a different class. A wrap renumbers lines, so bands, notes, data-cs ranges, and marker anchors move together or the marker lands on the wrong lines while every count still matches. The draft must name residual lines exact, slug, section, listing, line, and length, and must state the wrap as a separate decision with its own proof. A trim draft reported as code fixed while residual lines still clip is partial coverage reported as done, the same failure shape as the pushed regression rule. Second lesson. Code extracted from HTML must be unescaped before length counts and parse checks. The entity encoded less-than sign hid a character on the first run. Any gate that measures code line length from raw HTML bytes will miscount lines with entities and can pass a line that clips. Third lesson. Comment trim is only safe where the band note already carries the meaning, and the draft must say so per edit. Dropping a comment the note does not repeat deletes teaching content to fit width, which trades a layout defect for a content defect.

## Residual wrap packets, checks593 and checks594, collect only

Conformer-pytorch wrap, checks593. Six wraps across five listings on top of the checks590 trim draft, every wrapped line at or under 32 characters, slug closes with zero residual if trim and wrap land as one package. Renumbered bands 3 to 6, 7 to 11, 12 to 15 and 2 to 7, 8 to 13 and 3 to 6, 8 to 14, 15 to 16, 17 to 20 and 3 to 8, 10 to 12 and 4 to 7, 8 to 9. Note text unchanged everywhere. No name or value changes, parsed code trees identical, no spoken move, no splice owed. Marker anchors do move in source terms, five data-cs ranges change, band index per code unit stays the same. Placed sidecar name and band check owed, UNTESTED. Cold audit exit 0, renumbering recomputed from wrap positions matches.

KV-cache wrap, checks594. Seven wraps across three listings on top of checks591, nine added lines, every wrapped line at or under 32, slug closes with zero residual if trim and wrap land as one package. Renumbered bands 3 to 7, 9 to 10, 11 to 12 and 1 to 3, 5 to 8 and 4 to 10, 12 to 19. Note text unchanged. No name or value changes, parsed trees identical, no spoken move, no splice owed, three data-cs ranges change, band index per code unit stays the same. Readability cost named, the two section 06 attention calls only fit by splitting after the module prefix inside grouping parentheses at a 3 space indent. An import alias would read better and is named as the separate main decision, not taken in the packet. Cold audit exit 0, renumbering recomputed matches, seventeen spoken names absent from canonical script. Rendered clipping, marker gutter landing at new ranges, sidecar check, running listings, audibility UNTESTED.

Lesson for the skill, collect only. A wrap packet must carry the renumbered bands recomputed from wrap positions, not hand edited, and a cold audit must recompute them independently. Band index per narration code unit staying the same is the invariant that keeps the marker honest, and it must be stated and checked, because data-cs ranges changing while band index holds is exactly the case source counts cannot distinguish from a broken renumber. When fitting width forces an ugly split, name the readability cost and price the alias or rename as its own decision. A rename moves spoken words if narration says the name, so it can owe a part splice, while a wrap owes none. Never let a width fix silently become a rename.

## Dark defect source audit and fix draft, checks585 and checks586, collect only

These results were not in the pushed feedback file. The pushed file covered the shared dark mat mechanism. This is the lane page level residue after that fix.

Checks585 audited the 15 lane pages in source for white panels and non-dark equations, figures, tools, and paper images. Raw hits 630, uncovered candidates 209, real hits 8 rules after cold audit removed false positives and dead copied CSS. Closest to final first, attention-masks masked chips, conformer-pytorch seg buttons, bar track and mask cells, adapter fig-2 frozen and trainable pastel boxes, conformer bar track and three token drawn canvas tools missing the adaptive marker so shared dark invert hits them again. Figures 84 of 84 adaptive. Equations, code, and tables covered by the shared dark block. Paper images 3 covered by invert. No real hit on the other 11 slugs. Existing packages already fix the rest. One new small fix package through main covers the 8 real rules. Dead copies named in the report should not be touched. Rendered proof at 390 both themes, canvas invert appearance, marker playback, synthesis UNTESTED. Nothing edited or pushed.

Checks586 drafted the exact fix text collect only, eight edits with file, selector, old value, and new token or marker fix per edit. Masks chips to fig grid. Conformer-pytorch seg-btn copied from the conformer sibling plus bar-track and mask-cell to fig grid. Adapter frozen and trainable to fig blue and amber fill with legend swatches and bold drop. Conformer bar-track to fig grid. Conformer three canvases get the adaptive canvas marker plus a MutationObserver token refresh in both scripts because tokens are captured once at load. Dead copies named untouched, causalDemo rule on nine slugs, lora frozen trainable, attnLayer, kvbar, tok, mtd-svg, conformer-pytorch blk mode frame head step copies, conformer mask-cell, paper-card, hw-chart. Proof table twelve element rows plus page rows at 390 both themes after reload, seven step canvas invert checklist, including the locSpec heat ramp screenshot row, since removing the invert exposes its hardcoded light ramp and that follow up is named, not absorbed. Cold audit exit 0 against source head ede50444c, checks585 line numbers corrected off by one on five rules. Exact yes sentence for main in the report. Rendered proof and gates UNTESTED.

Lessons for the skill, collect only. One, a source census overcounts by an order of magnitude without a cold audit pass. 630 raw hits became 8 real rules. Dead copied CSS, rules for elements the page does not render, and surfaces already covered by the shared dark block must be removed by checking the composed page, or the fix package touches dead code on nine slugs and risks breaking things that were fine. Dead copies must be named as untouched in the package, not silently skipped, so the next audit does not recount them as new hits. Two, canvas token capture at load is a dark mode defect class of its own. A canvas that reads fig tokens once and never redraws on theme change stays in the old theme after a toggle, and adding the adaptive marker alone does not fix it. The contract must require a theme change observer or redraw hook wherever tokens are captured, and proof must toggle theme after load, not only load fresh in each theme. Three, removing an invert exposes whatever the canvas hardcoded. The locSpec heat ramp is light by construction, so the adaptive marker fix can trade an inverted wrong ramp for a light ramp on dark. Every invert removal needs a screenshot row for the actual painted ramp, cells, and legend in dark, named before landing. Four, pastel category boxes and bold legend text are figure text defects too. Adapter frozen and trainable boxes carried pastel fills and bold, the same huge and bold class Ramin flagged on figures, hiding in div boxes instead of svg text. The figure text gate must census div figure boxes and legend swatches, not only svg text elements.

## Reader, schema, and adapter landing lessons, checks567 to checks579

These landed or were priced on 2026-12-23 and were not in a feedback push. Combined patch pushed at ede5044 with field refresh inside it. Reader patch rebased checks575, 6 files, gates exit 0, rendered 390 both themes overflow 0, and main put the reader fix on the site. Landed reader commit 39cf361d9, 6 files, content identical to the checks575 patch. Landed page proof is adapter only, 1 of 15. The other 14 pages have no landed page file and no page patch owed, because their schema and reader contract landed in the feedback append collect only. That distinction took three reconcile passes, checks576 to checks578, because a 15 page claim was made from a 6 file patch.

Checks576 spoken audit. Reader patch holds zero transcript files, 880 units, zero spoken word changes, 40 field or tag changes total, part splice list empty. Tag only units adapter 17 to 23 and attention-sinks 45 and 55 owe measured marker retiming, synthesis held. Cold audit compared every unit, no changed spoken line missed, no unchanged line queued. Checks579 priced retiming, adapter 7 units 321 words, sinks 2 units 60 words, total 9 units 381 words, new audio 0, part splice none. Decision sheet accepts landed proof 1 of 15 with the other 14 needing no page patch, retiming in synthesis order, refusal parks retiming and closure proof and no patch is invented for the 14. Measured timings, marker playback, synthesis, audibility, site rendered proof UNTESTED.

Adapter fig-2 lessons, checks568 to checks574. Option A page side ids resolved as already present, five div ids exist once each, empty patch, adding them would duplicate. The real gap was a counting rule that only counted svg part ids and missed div box ids, the same shape as earlier false gaps. Slot 5 Option B built the fig-2b internal bottleneck figure with six part ids exactly once, existing fig-2 ids untouched, zero duplicate ids, retag units 17 to 23 and Lily 28, spoken words unchanged. B2 stepDemo six ids was built as an alternative and later found already landed on main in ab000133b inside 4d66e6e, so its rebased patch was 0 bytes. Overlapping alternative patches, checks569, checks570, checks571, and checks572, must never be stacked blindly. Main owns landing order, and every patch built on an older head needs rebase and apply check against current main, because feedback and adapter files move under it. Schema and reader must land in the same package, never schema ahead. Attention-sinks check markers exits 1 on F2 tags until the reader lands, which is the concrete proof. 27 of 29 schema rows carry part_id null, so an old reader breaks 27 of 29 and a null guard alone leaves 27 silent missing landings.

Fresh splice prep checks567 against main 73610f8, slots 1 to 13 sequential, part only, gates exit 0 all 13, audit transcript 0 errors, check markers pre 0 errors, null paragraph_id 0, Lily real questions throughout. Stale part splice candidates total 190 units, counts per slot 9, 6, 5, 6, 16, 16, 14, 17, 15, 20, 18, 22, 22, exact unit lists in part reports, no whole regenerate proposed. Adapter units 70, 71, 72 and lora unit 78 sit on removed paragraph ids and need fresh mapping in the splice pass. Synthesis held for the heavy slot after RL audio. Synthesis, audibility, marker movement, site reload, splice execution, measured timings UNTESTED.

Lessons for the skill, collect only. One, a landed claim must name the landed file list. Reader on the site for all 15 pages was true as a contract and false as page files, and only a commit file list reconcile separated the two. Every landing report needs commit, file count, exact files, and which pages have page proof versus contract proof, or lanes will invent patches for pages that owe none. Two, part id counting must count every element kind that can carry a marker, div boxes, svg parts, tool stages, and runtime rows, parsed as elements, never substring counts and never svg only. A counting rule narrower than the marker surface manufactures missing id work and duplicate id defects. Three, alternative patches for one decision must be labeled alternatives with the pick named, and rebase must check whether the pick already landed before rebuilding it. An empty rebased patch is a result, not a failure, and must be reported as already landed with the commit. Four, schema ahead of reader is a breaking change even for one commit, and the gate that proves it, check markers exit 1 on the new tags, must run on the combined package bytes, not on each half alone. Five, tag only changes still owe measured retiming. Zero spoken change and zero new audio does not mean zero audio work, marker times must be measured from produced audio, never hand typed.

## Adaptive gate adoption and proof sheets, checks580 to checks584

Routed files read first hand at origin 26c50ac2, all 7 files, unread none, new rule CACHE-1 in feedback/FOR-MUSE.md keeps STATIC_CACHE and DL_STATIC_CACHE equal in the same commit. Routed files read first hand at dd15646cb, all 9 files, unread none, new rule in skills/tutorial-studio/tools/migrate_svg_dark.py is repo wide adaptive checking with check adaptive only and fix adaptive only modes. Meta title claim on the public site and encrypted resume upload held, not adopted, no edits. Acknowledgement is not adoption, first rendered evidence UNTESTED.

Checks582 adoption sheet, dd15646cb adaptive gate, rendered proof owed per slug for all 15 lane slugs at 390 dark and light after reload on the site, collect only, no recount of unchanged bytes, rope and architectures excluded as lane 2. Owner sheet six pieces each with owner, blocker, and exact yes main must give, including reader landed proof 1 of 15 acceptance and retiming queue, refusal parks retiming and closure. Cold audit against checks581 exit 0, 43 of 43 checks pass. Checks583 landing runbook six pieces step order, verify adaptive stop point, cache re-read at head, site 390 rollback named, retiming adapter then sinks 9 units 381 words parks if refused, cold audit exit 0. Checks584 prefilled proof log 40 rows across six pieces, piece 1 is 15 slugs times dark and light at 390 after reload, each row selector, expected paint, negative row, evidence save place, stop if proof missing. Selector defect fixed in drafting, checks583 names no adaptive attribute, so rows record figure svg matches and every matched part id instead of an invented attribute. Retiming capture sheet adapter 17 to 23 then attention-sinks 45 and 55, exact WAV and measured timing fields from produced WAV only, join checks named, failed join parks that slug and fixes that part alone, never whole regenerate. Cold audit exit 0, 22 of 22 checks pass. Rendered proof, verify exit code, marker playback, measured timings, joins, synthesis, audibility, site reload UNTESTED.

Lessons for the skill, collect only. One, never invent a selector or attribute in a proof sheet. If the contract names no adaptive attribute, the proof row records what the page actually exposes, figure svg matches and matched part ids, or the proof passes on a selector that matches nothing. A proof log row needs a negative row and a stop if proof is missing, so an empty match fails instead of passing silently. Two, cache parity is a same commit rule, not a cleanup. STATIC_CACHE and DL_STATIC_CACHE drifting is how a fixed page keeps serving old bytes after reload, which reads to Ramin as the fix not landing. Any loader or worker change must re-read both values at head in the same proof. Three, adoption sheets must name owner, blocker, and the exact yes per piece, plus what parks on refusal. Without the refusal branch, a held decision silently becomes invented work, like patches for the 14 pages that owed none.

## Standing holds and UNTESTED, plain

Meta title on the public site held, conflicts the never Meta on public website rule, collect only, not adopted. Encrypted resume upload and URL set held. No skill edits, no shared player edits, no tutorial edits in this collection. Packages one at a time through main only. Rendered proof at 390 both themes after reload on the site, marker playback and gutter landing, measured timings, synthesis, audibility, sidecar name and band checks, canvas invert appearance, and site reload after main pushes stay UNTESTED where named above. Nothing in this file claims a page is done or fully checked. Evidence folders checks567 to checks594 under ~/workspace/website-fix/transformers-2026-12-12/, each with REPORT.md, rows and audit beside it where named, checkpoint lines in CENSUS-QUEUE.md.


### Lane feedback, llm1, collect only

# LLM 1 feedback since 1db52b736

Collect only for Gemini. Nothing here was landed, edited into a tutorial, or edited into a skill. Items already pushed in earlier feedback commits, including the Atlas journey feedback at 1db52b736 and the earlier December 23 feedback pushes, are deduped out and not repeated. What remains is the code listing work done after that push under Ramin's stop order, collect only with no landing, after he reported Cross-Attention code clipped at phone width with bands and marker messed up and the lane checked the whole class in its eight pages.

## Evidence base

The lane audit counted 28 pre blocks, 27 with data-cs, 82 bands, and 82 numbered code notes, with notes equal to bands on every slug. Lines over 32 characters totaled 107. Of those, 106 are code lines of 33 to 43 characters in 25 of 27 banded blocks, and one is the sentencepiece 182 character output block with no data-cs. Per slug long code lines are subword-tokenization 31 with max 43, wordpiece 16 with max 40, unigram-tokenizer 16 with max 39, tokenizers 14 with max 41, sampling 12 with max 36, sentencepiece 9 with max 42, beam-search 8 with max 43 in its first listing only, and decoding 0 and clean. Source CSS has overflow-x auto and pre.cs at 12.5px under 560px, so a 43 character line may just fit or scroll a few pixels at 390. Whether the absolute numbered gutter and marker band stay put while code scrolls is rendered proof owed and UNTESTED.

Exact old and new reflow text was drafted collect only for wordpiece, tokenizers, unigram-tokenizer, subword-tokenization, sentencepiece, and sampling, plus the beam-search band fix. Drafted long lines sum to 98, not 106. The difference is the 8 beam-search long lines in its first listing, which no draft shortens. The lane is not clip free until main rules a beam-search shortening draft or leaves those lines. A census total and the sum of drafts against it must be reconciled in the open, or the undrafted remainder hides inside a green sounding lane total.

## Lessons

1. A band census that counts notes proves numbering, not that narration ever targets the band. Every banded block starts at line 1 except beam-search block 2, whose data-cs 3,4,5,6,7,8 leaves lines 1, 2, and 9 outside any numbered band. The drafted fix changes it to 1-3,4,5,6,7,8-9 with sidecar codeLines moving in the same bundle, segments 92, 98, 99, and 100 from 3 to 1-3 and segment 97 from 8 to 8-9. No code line changes and the six notes stay byte unchanged.

2. A 32 character threshold is a source proxy. The clip itself is a rendered fact and stays UNTESTED until the phone proof runs at 390 in both themes after reload, with gutter and marker behaviour while code scrolls read from the rendered page, not inferred from character counts.

3. Shortening by splitting moves every later band in the listing, so the sidecar and script range moves are part of the edit, not a follow-up. Keeping every identifier, string, and value is what keeps the numbered notes and the narration true without touching either. Spoken words change zero in every draft, so no synthesis, splice, or whisper is owed from the code work.

4. A draft that grows a listing must name the scroll cost beside the clip fix. Wordpiece listings grow 12 to 15, 12 to 15, and 12 to 21 lines. Tokenizers listings grow 36 to 50 lines in total. Unigram-tokenizer grows 36 to 52. Subword-tokenization grows 66 to 96, the largest in the lane, because the largest long line count also pays the largest scroll cost. Sentencepiece grows 12 to 21. Sampling grows 40 to 52. The clip fix and its price land on the same page and both must be visible to whoever approves it.

5. A syntax tree match proves a reflow kept the program, which a line count alone never proves. Unigram-tokenizer, subword-tokenization, sentencepiece, and sampling drafts carry parsed syntax tree equality old against new on every listing, and subword Code 1 to 5 plus sampling scratch runs printed identical output. Adjacent string literals and a line continuation both keep the syntax tree identical, which is what lets a reflow claim meaning unchanged instead of merely looking unchanged. Splitting a quoted string or key by concatenation keeps the value and the note true, but the split point must never break a name the note teaches. Splitting a comment across two lines keeps its words and its note true, but the second line must still read as part of the same comment at phone width.

6. A marker census that counts only the singular field misses list form targets and invents a gap. Tokenizers has 13 bands and only 6 singular codeLines marker targets, which first read as nine untargeted bands. The codeLinesList field on segments 65, 66, 67, 72, and 73 covers the Code 1 to 5 bands, so whether the player reads codeLinesList is the open question and no nine new targets are priced. The player owner must answer which field is read before any target work is scoped.

7. Ordinal fields that agree on single section pages hide a per-section convention until a second section carries code. Unigram-tokenizer practice sidecar ordinals are per-section, s7-c1 as 1 and s7-c2 as 2 against page-global blocks 2 and 3, harmless only if the player resolves by codeParagraphId before ordinal, which is UNTESTED and collect only for the player owner. Subword-tokenization listings spread over three sections and still carry page-global ordinals 1 to 7, so the ordinal convention must be read per slug, never assumed from the section count. Segment and paragraph id are the only safe keys for range moves until the player key is answered.

8. A listing that already puts two arguments per line still clips when the argument names are long, so the unit of reflow is the setting name, not the line. Wrapping at the equals sign keeps a 24 character setting name whole where no indent makes the full assignment fit. An output block with no bands still scrolls at phone width, and excluding it from a code census does not fix what the reader sees. The sentencepiece 182 character printout block stays a named exclusion with no bands, still scrolling sideways, and needs its own ruling.

9. Guard one-liners are the cheapest lines to shorten, since splitting the raise changes no band meaning and no note. The last slug in a census still needs its own cold recount, because the held repeat target makes 17 sampling code targets against 16 bands look like an error until the min-p repeat dwell is named.

10. A code draft inside an audio bundle cannot name its marker moves by segment number when the same bundle inserts and cuts segments before the code. Key every such move by paragraphId, ordinal, and note, with segment numbers as staged locators only. Segment numbers are locators that expire inside their own bundle, so paragraph keying is the draft, not a nicety.

11. A code draft and its audio bundle are one edit wearing two coats, because the compile that lands the audio can silently restore the old code ranges. Every code draft rides its own slug audio bundle in the same commit as its page, sidecar, and script moves, token changing once per slug, in bundle order wordpiece, decoding with no code draft, beam-search, unigram-tokenizer, subword-tokenization, tokenizers, sentencepiece, sampling. The combined beam-search plus wordpiece sheet splits into two slug yeses, wordpiece first and beam-search third. Code before audio spends token and fingerprints twice and the audio compile can overwrite new code ranges from pre-code staged script bytes, marker landing on wrong lines with band counts still green. Audio before code renumbers segments under the sheets by exact shifts per slug, wordpiece plus 2, beam-search plus 6, unigram-tokenizer plus 4, subword-tokenization plus 2 then plus 2 inside the code range, tokenizers plus 14 then plus 2 inside, sentencepiece zero, sampling minus 2 net. Page and sidecar halves in separate commits leave bands and ranges disagreeing on the site in between. Dark packages are free in order but void any fingerprint, loader, cache, or token value read before them.

12. Staging counts must assert both units when they differ. Tokenizers eleven range edits count segments carrying seventeen range values, and staging must assert both. Unigram-tokenizer eight range edits are seven changed plus one unchanged, and staging must assert that split. Sampling carries 14 changed range edits and 3 unchanged in each of sidecar and script across 17 code targets. Subword-tokenization carries 18 changed sidecar codeLines edits and 2 unchanged across twenty code segments, plus seven script data_cs mapping edits. Sentencepiece carries five changed sidecar codeLines edits at segments 65 to 68 and 70, plus one data_cs mapping edit each in sidecar and script.

## Open questions for main and the player owner

Whether the player reads the list form code target field codeLinesList. Which key the player resolves code targets by, codeParagraphId or ordinal. Whether the beam-search first listing 8 long lines get a shortening draft or stay. Whether the sentencepiece unbanded printout block gets a ruling. Each code draft still needs its exact yes sentence from main, written in its checkpoint, before anything lands, and the stop order means collect only until Ramin lifts it.

## Evidence files

All in ~/workspace/website-fix/llm1-transcripts-2026-12-14/. The audit is code-clip-bands-marker-audit-2026-12-23-1237.md with reproducing scripts code-band-audit-2026-12-23-1237.py and code-marker-audit-2026-12-23-1237.py. Drafts are code-beam-band-wordpiece-draft-2026-12-23-1257.md, code-tokenizers-line-shortening-draft-2026-12-23-1317.md, code-unigram-line-shortening-draft-2026-12-23-1337.md, code-subword-line-shortening-draft-2026-12-23-1357.md, code-sentencepiece-line-shortening-draft-2026-12-23-1417.md, and code-sampling-line-shortening-draft-2026-12-23-1437.md. Stacking and bundle order is code-stacking-bundle-order-2026-12-23-1457.md.

## UNTESTED

UNTESTED plainly covers rendered clip and gutter behaviour at 390 in both themes after reload, marker landing during playback, which key the player resolves code targets by, whether the player reads the list form code target field, the real tiktoken, transformers, tokenizers, and SentencePiece library calls in the drafted listings, gates and verify_site_all including its adaptive check on merged bytes, site after each push, real phone Safari, and synthesis. No tutorials were pushed from this work and no page is done or fully checked on the back of it.


### Lane feedback, llm2, collect only

# LLM2 feedback collect, 2026-12-23 15:05 EST

Collect only for Gemini. No skill edited, no tutorial edited, nothing landed from this lane in this window. Parent verifies each lesson first hand and files what is new. No number claimed by this lane.

## Scope and dedupe

Window is everything in this lane since commit 1db52b736, Atlas journey feedback for Gemini collect only, 2026-12-23 17:49 UTC. Anything at or before that commit is excluded as already pushed, including the dark readability order and patches, the diagram wave, the adaptive SVG gate adoption sheets, the checkout decision and landing runbook sheets, the dark source audit of the nine slugs, the blip plus qformer dark patch draft, and the stop messing with things that were fine order that put this lane on collect only. The one Ramin order inside the window is the 15:05 EST order to collect all feedback and push it to Gemini, which this file serves. No new Ramin page feedback reached this lane inside the window beyond that order.

What the lane did inside the window was light text only. One code listings audit across the nine slugs, then exact line shortening drafts with effects sheets and cold audits for blip, mixture-of-experts, moe-bias-balancing, moe-expert-parallelism, moe-fine-tuning, and probes, in that order. No checkout, render, build, synthesis, whisper, edit, or push ran. Held items stayed held throughout. Meta title claim held, encrypted resume R2 upload and URL held, Music Mute held.

## Evidence, code listings audit

Source read from existing repository objects at origin main 5f430d9bc, no checkout opened. Twenty three listings across the nine slugs. One hundred nineteen lines over 32 characters, with exact slug, listing, file, line, length, and text per hit in code-listings-audit-nine-2026-12-23.md. Counts per slug. Designs 0, mixture 28, bias 12, expert 3, fine-tuning 4, probes 5, blip 11, qformer 43, deepseek-r1 13. Longest lines were blip 116, deepseek-r1 106, qformer 98. Eight lines sat outside numbered bands and all eight were blank separators, zero non-blank lines outside a band. Marker target named per band as heading code id plus listing ordinal plus band note number. Cold audit confirmed all 23 pre blocks are the listings, none missed, no tab or trailing space inflates any length, note numbers match band counts on all 23, and the blip heading then had no id so the transcript code id was named instead of inventing one. That heading id note later went stale, see lesson 6.

Rank closest to final first. Designs clean and untouched. Existing wide band splits for mixture and probes and landed band splits for expert, fine-tuning, and deepseek-r1 cover band shape only and do not shorten lines. Line wrapping or shortening is new scope on every other slug. Qformer with 43 long lines and deepseek-r1 with 13 are not drafted yet and remain open collect only scope. No draft in this window was landed.

## Evidence, shortening drafts

Each draft gives old line and new line per edit, meaning and band notes unchanged, no wrapping, line counts and bands unchanged, spoken word, marker anchor, and sidecar effects named per edit, merged bytes gate list, exact yes sentence main must give before any landing, and a cold audit against source. All six drafts report zero spoken change, zero marker anchor movement, and no sidecar created, for the reasons in the lessons below. All old lines were rechecked character for character against origin main 1db52b736 in the cold audits, and new listings parse as Python where checked. Parsing is not running, see lesson 10.

Blip. Twelve changed lines of fifteen, bands 1-10, 12, 13, 14-15 unchanged. Lines over 32 fall 11 to 6, longest 116 to 46, total 766 to 406 chars. Cost named plainly. Alias imports and short names enc, dec, NP, NT, MHA spend readability to meet the threshold on paper, and six residual lines stay over. Main owns or rejects that cost.

Mixture-of-experts. Forty one changed lines across six listings. Lines over 32 fall 28 to 1, longest 41 to 35, total 2179 to 1898 chars. One residual at listing 3 line 4, set by twelve spaces of indent plus the nonzero call. A band note keeps a long name alive in one listing while sibling listings shorten it, deliberate unevenness named for main to own. Whole page occurrence check found no prose naming a renamed identifier except the slot and n_experts band notes.

Moe-bias-balancing. Twenty changed lines across both listings, bands 1-4, 5-7, 8-12 and 1-2, 3, 4-5, 6-8 unchanged. Lines over 32 fall 12 to 9, longest 75 to 58, total 837 to 629 chars, nine residuals named per line. The bias only picks comment was kept word for word because the narration quotes it in full. Gamma kept. Four logged names, including max_vio, router_entropy, and z_loss, survive only as dict keys while prose names them as variables. Check markers pre carries the 9 pre-existing MK-3 errors, named unchanged.

Moe-expert-parallelism. Seventeen lines in listing 2, three changed, all comment only, no rename, bands 1-9, 10-13, 14-17 unchanged. Lines over 32 fall 3 to 0, longest 42 to 32, total 435 to 406 chars. Comment cost named per line. Diagram redo transcript recheck owed at any future slot.

Moe-fine-tuning. Twenty lines in listings 1 and 2, four changed, spacing only, no rename, bands 1-11 and 1-4, 5-9 unchanged, listing 3 clean and untouched. Lines over 32 fall 4 to 0, longest 34 to 32, total 455 to 447 chars. The worth it judgement on spacing churn for lines one or two chars over threshold is named as the real gate.

Probes. Forty lines in listings 1 and 3, six changed, listing 2 clean and untouched, bands 1-5, 6, 7-11, 12-14, 15-17 and 1-8, 9-18, 19-23 unchanged, wide band split shape preserved. Lines over 32 fall 5 to 0, longest 36 to 32, total 897 to 876 chars. Cost is spacing on three lines, the append idiom on one line, and text renamed to txt on two lines. The quoted prompt string stays character for character. Whole section occurrence check shows text lives only on the two renamed code lines. The worth it judgement is named as the real gate. If main judges that churn as messing with something that was fine, the draft dies on that judgement, not on gates.

## Lessons, collect only

1. Line length is a listing property that band splits do not fix. Band shape and line fit need separate checks. Blank separators outside bands are correct and should not be reported as uncovered code. Wrapping renumbers a listing, so any wrap package must move bands, notes, and marker targets together or it breaks narration landing. Comments cause the longest lines, and moving a comment to the code notes often beats wrapping an expression.

2. A line length threshold can be met on paper only by spending readability, alias imports and short names, when wrapping is banned by band anchors. Shortening drafts must price the name and comment cost beside the char count and name residual lines over threshold instead of claiming phone fit. Partly already a skill rule as far as this lane has read. Code in annotated pieces and band notes are standing, pricing alias cost against a char threshold is not a rule this lane has read.

3. Prefer the edit class with the smallest blast radius first, spacing before comments, comments before renames, renames before wrapping, and say which class a draft uses. Spacing only edits make the spoken, marker, and sidecar checks trivially zero. Not already a skill rule in that ordered form as far as this lane has read.

4. Near threshold lines need a worth it judgement before a fix. Lines one to four chars over the threshold can cost spacing, an idiom change, or a plainer name, and that churn can cost more readability than the overflow. The draft should name that judgement as the gate, and price each long line by what reaching the threshold actually costs before drafting. Partly standing through default to less and stop messing with things that were fine, the named judgement in shortening drafts is new.

5. Deep indent, not long expressions, can set the floor. A line can stay over threshold because indent plus the call cannot shrink in place without cryptic names or wrapping. Drafts name the indent floor and the residual line instead of claiming the threshold is met. Some listings cannot reach a phone width target without wrapping, and the honest result is a named residual count per line, not a forced fit or an invented formula change.

6. Cold audits recheck anchors at the current head, not the audit base. The blip heading id moved between audit base and cold audit head, making an audit note stale with no listing change. Already standing in shape through recheck fresh origin before acting and stop polling unchanged bytes.

7. Next slug selection reads the rank sheet and the drafted set together. A brief guessed expert as next and the rank sheet said mixture, because blip had been drafted out of order as worst first. Closest to final first is standing, rank against drafted set bookkeeping is not a rule this lane has read.

8. Identifier renames carry a whole page or whole section occurrence check, not a listing only check, prose and band notes included, every call site checked before constructor parameters are renamed. A band note can keep a long name alive in one listing while siblings shorten it, and that deliberate unevenness must be named for main to own. Dict keys and local variables are different surfaces. Renaming a local while keeping the key preserves logged output and the spoken concept, but prose naming the variable then points at a key, so the occurrence check must separate variable references from key references before a rename is called silent.

9. Spoken surfaces are three, not one. Identifiers, quoted strings, and quoted comments need separate checks. A comment can be load bearing for the narration when a unit quotes it in full, as the bias only picks comment is quoted, so search the transcript for quoted comment text before shortening, not only for renamed identifiers. A prompt string can be quoted in narration while its variable name is never spoken, as on probes. Spoken units that name mechanisms in plain words, never identifiers, make code renames silent on the audio side, which is already standing through inline variables in plain words and narration teaches never just names.

10. Parsing is not running. A shortened listing with no torch in the environment is a reading claim, and a listing that loads a pretrained model by name cannot be run as a gate without network or cache even when it parses. Gate lists name per listing which proof is owed, parse or run, with the limit named. Partly standing through report UNTESTED when a check cannot run, the per listing naming half is new.

11. Comment arithmetic belongs in the draft. A bare line at 31 chars leaves no room for any comment under a 32 char target, so the choice is comment or fit, never both. When every long line carries a trailing comment, comment scope is the cheapest shortening, and the draft names what each comment carried, because identifiers carry prose and spoken references that comments usually do not.

12. Every count in a draft sheet gets recomputed from the lines themselves in the audit pass, never carried from the draft. A hand summed total was off by one and only the cold audit recount caught it.

## Open scope, collect only

Qformer and deepseek-r1 shortening drafts are not written. Designs needs none. None of the six drafts is landed, and each needs the exact yes sentence in its cold audit file from main, merged bytes gates exit 0, and rendered proof owed below, one package at a time through main, pull first, verify on the site. Checkout stays gated. The worth it judgement on fine-tuning and probes may kill those drafts before gates, and that is a correct outcome under the stop order.

## UNTESTED

Rendered clipping at 390 dark and light after reload and desktop 1280 for every draft. Exact phone fit threshold on current shared CSS, including whether 33 to 36 char lines already fit the phone. Marker landing per band. KaTeX contrast with KaTeX loaded. Screen reader reading of short names, txt, and the plus-equals line. Running any listing under torch, transformers, or numpy. Merged bytes gates, apply check, selector diff, rollback, real phone host rendering, and pushed site bytes. No page is done and none is fully checked.

## Source files in this lane

code-listings-audit-nine-2026-12-23.md, code-listings-rank-2026-12-23.md, code-listings-cold-audit-2026-12-23.md, and per slug draft, effects-gates, and cold-audit files for blip, mixture, bias, expert, fine, and probes, all dated 2026-12-23 in the lane folder. Read the originals before reusing exact lines, counts, or yes sentences.


### Lane feedback, deep-learning, collect only

# Deep Learning feedback since 1db52b736, collect only

This file collects Deep Learning lane feedback and lessons since commit 1db52b736 on 2026-12-23. Nothing here was landed. No page, skill, shared player, or tutorial edit ran for this collect. Rendered proof, build proof, synthesis, and push proof are UNTESTED plainly. No page in this lane is fully checked.

Ramin ordered sessions to stop messing with things that were fine, so this lane stayed collect only with no landing. The general rule for Gemini is that a shared mechanism change must prove the surfaces it touches still read correctly before and after, in both themes at phone width after reload, or fine things break quietly. A gate passing on counts alone is not that proof.

## Code listings audit, collect only

The source audit at origin 1db52b736 covered all 41 Deep Learning pages in CODE-LISTINGS-AUDIT-41-2026-12-23.md. It found 108 code listings with 320 numbered bands and 320 band notes. It found 259 lines over about 32 characters on 74 listings, with the longest line at 173 characters on group-normalization. It found 216 nonblank lines outside numbered bands on 75 listings, mostly imports and setup above band 1. Marker units bind 298 of 320 bands, and 22 bands are unmarked on the final listings of inception, efficientnet, alexnet, resnet, and efficient-cnns. One placeholder listing was reconciled in the cold audit so the listing count closes.

Existing dropdown, dark, and duplication packages cover none of line shortening, outside band naming, or unmarked band binding. Each of those three is new scope and needs an exact yes from main per slug before any landing. Rendered clipping at 390 and 360, marker movement on the band, and landing are UNTESTED.

## Line shortening drafts, collect only

Seven closest to final slugs were drafted exact, old line and new line per edit, meaning and band notes unchanged, in CODE-LINE-SHORTEN-VGG-DRAFT-2026-12-23.md, CODE-LINE-SHORTEN-LR-SCHEDULES-DRAFT-2026-12-23.md, CODE-LINE-SHORTEN-RESNET-DRAFT-2026-12-23.md, CODE-LINE-SHORTEN-GRADIENT-CLIPPING-DRAFT-2026-12-23.md, CODE-LINE-SHORTEN-NORMALIZATION-DRAFT-2026-12-23.md, CODE-LINE-SHORTEN-BATCH-NORMALIZATION-DRAFT-2026-12-23.md, and CODE-LINE-SHORTEN-LAYER-NORMALIZATION-DRAFT-2026-12-23.md. Sam needed no draft because it has zero long lines.

VGG takes 7 lines over 32 with max 41 to zero over 32 with max 31, line breaks only. LR schedules takes 13 lines over 32 with max 87 to zero over 32 with max 32 across 3 listings, line breaks only. ResNet takes 4 lines over 32 with max 34 to zero over 32 with max 32, line breaks only. Gradient clipping takes 17 lines over 32 with max 90 to zero over 32 with max 31 across 2 listings, line breaks plus import and loader parentheses. Normalization takes 8 lines over 32 with max 83 to zero over 32 with max 31, line breaks plus assert parentheses. Batch normalization takes 11 lines over 32 with max 98 to zero over 32 with max 31, breaks plus three parenthesis pairs. Layer normalization takes 12 lines over 32 with max 98 to zero over 32 with max 31, breaks plus two parenthesis pairs and one semicolon split. Together the seven drafts cover 72 of the 259 long lines on paper.

Every draft proves the parsed tree identical old against new and keeps comment words identical in order. Bands are renumbered in the same edit, notes stay unchanged, and marker band indexes stay unchanged on every drafted slug. No spoken words move and no audio splice is owed for any of the seven drafts. Fingerprint refresh and sidecar sourceFingerprint refresh are owed at landing on every drafted slug, with timings and audio unchanged. Fingerprint legs, merged bytes gates, and rendered proof at 390 and 360 in dark and light after reload are UNTESTED. Each packet names the exact yes sentence main must give for that slug, one package at a time through main.

Two pre-existing sidecar gaps were named plainly and not folded into the drafts. Batch normalization sidecar has 59 segments against a 69 unit script, and layer normalization sidecar has 55 against 60, both from the separate diagram splice work. A code draft must not silently absorb or hide a transcript gap.

## Lessons collect only, deduped

Counts matching never proved the listing fits a phone. Bands and notes matched on every Deep Learning listing while 259 lines still ran past the safe length. The gate that matters measures the inner code element at 390 and 360 and renders the marker on its band.

A padded trailing comment is most of the length on the worst lines. Gradient clipping had 90 characters of code plus comment against 31 of code alone, and normalization had max 83 of code plus comment against max 31 of code alone. Moving the comment to its own line inside the same band keeps every quoted word and the marker anchor. Deleting or shortening the comment would break the spoken quote, because the comment is content once the narration quotes it. The cost to name is listing height, not meaning. Normalization grows 8 to 24 lines, batch normalization 15 to 40, and layer normalization 15 to 46. Whether a taller listing still teaches better than a short one that scrolls sideways is a rendered judgment, UNTESTED here.

A name too long for the phone does not need a shorter name. Splitting after the dot and at existing commas keeps every spoken token while the line fits, and the only real cost is band renumbering riding the same edit. Renaming to an alias reads cleaner and silently breaks the match between shown code and spoken names, and it buys the same width at the cost of an audio splice. The smallest overage is where renaming tempts most and helps least, since the break already fits. ResNet lines only two characters over the limit needed comma breaks, not new names.

Long identifiers and deep indent set a floor no comment move can fix. A 23 character identifier and an eight space indent force after-dot breaks inside added parentheses, so the draft has to prove the parsed tree identical, not just count line lengths. At a 20 space indent a short closing call alone is 33 characters, so nested breaks need a shallower continuation indent than the nesting suggests. Indent counts as part of the line, not just the tokens. Cold audit caught a 33 character keepdim line in the layer draft and a 34 character ReLU line in the VGG draft, and caught an after-dot syntax error in the batch draft. A shortening draft needs its own cold audit against source before it is trusted, because the first pass reliably leaves one line over or one break invalid.

Band renumbering must ride the same edit as the line breaks or the marker lands on the wrong lines. Splitting at existing commas and comment spaces shortens lines without touching a single spoken token, so audio and marker anchors survive untouched only when the band ranges move with the breaks in one package.

Outside band lines and unmarked bands are separate defects from long lines. Imports and setup above band 1 are never named by a band note, and 22 final listing bands have no marker unit at all. Shortening lines does not fix either one, and a package that claims code is done after shortening alone would hide both.

## Held and gated items, unchanged

Meta title wording on the public site and any encrypted resume upload or URL set stay held for Ramin or main confirmation. Gated clearance, paper and clearance conflicts, parked ambiguous units, TR-8 execution behind ADC, LTI, and SSL heavy work plus a push slot, and NotebookLM generation beyond the clear eight all stand as before. Nothing in this collect reopens them. Diagram splice totals, dark landing order, and adaptive gate adoption were filed before 1db52b736 and are not repeated here.

## Evidence state

Evidence is source text and packet audits only. Rendered pages, phone fit, marker movement, merged bytes gates, fingerprint legs, synthesis, and push are UNTESTED. None of the 41 pages is fully checked.


### Lane feedback, math, collect only

# Math and Classical ML feedback since 1db52b736

This file is collect only for Gemini skills. Nothing in it was landed from this collection pass. No skill file, tutorial page, shared player file, transcript, or audio file was edited while writing it. Earlier lane feedback already filed is not repeated here except where a later result changes its status, and those changes are named as status changes rather than new feedback.

## What Ramin ordered in this stretch

Ramin ordered the diagram redo wave on 2026-12-22 at 22:53 EST. Left work was to be pushed correctly first with gates exit 0 and one push at a time through main. Diagrams were then to be redone in parallel across multiple tutorials, RL first, dark native matching the new style, modern and intuitive, better explaining, at a new scale. Each diagram was to update the transcript narrator and student back and forth, regenerate that audio piece, and stitch it back.

Ramin then ordered the dark unreadable class fixed going forward. His pages were to have zero white panels across equations, figures, tools, and paper images, readable in both themes at 390px after reload, with links sent as batches land.

Ramin later ordered sessions to stop messing with things that were fine. From that point this lane treated code listing, band, note, and token work as collect only drafts with no landing.

Ramin flagged cross-attention code clipped at phone width with bands and marker messed up. This lane checked that whole class in its own pages collect only.

## Evidence from the diagram waves

The diagram census on origin c568cffe8 across all 26 lane pages found 144 static figures, 0 dark-native adaptive, 22 with polygon arrowhead risk, 122 with banned hardcoded hexes, 34 canvases, 0 adaptive canvas, and every viewBox width 640. Bold figure text was 0 on the source basis at that point, so the older bold sweep list was retired as stale rather than carried forward.

Wave A built svd, gaussian, distributions, knn, naive-bayes, and kmeans in parallel. All 27 static figures plus JS tool svgs and canvas demos became dark native adaptive with figure tokens. Independent reverification found zero hardcoded hex, zero polygon elements, zero bold text, and old ids a subset of new ids everywhere. Phone text rose from about 7.5px to 11.07 to 12.31px, with desktop 13.05 to 13.96px at weight 400. Screenshots totalled 208 before and after at 1280 and 390 in dark and light, viewed with zero overlap at 390. Preflight, strict density, and dark mode audits exited 0. Build verify exited 1 on all six from a pre-existing missing walkthrough sidecar returning HTTP 404, with page build and internal audit clean each run. Wave A was pushed by main at 9697f98.

Wave B built reco, linear-algebra, gmm, tsne, probability, and random-forests in parallel. All 35 static figures became dark native adaptive. Hex, polygon, and bold counts reverified at 0, every edited svg parsed as XML, and old ids stayed a subset of new ids with missing 0. Phone rendered text was 11.04 to 12.32px at 390 and desktop effective text 13.09 to 14.0px at weight 400. Screenshots totalled 360 before and after per figure and tool at 1280 and 390 in dark and light, with zero overlap or clipping at 390 in both themes. Tsne Figure 4 is a paper image and was not redrawn. Its wrapper was reframed and its baked text stayed UNTESTED. Random-forests removed a strong tag after its final shot set and the reshoot hung under parallel load, so that label is regular weight in the page but bold in the after shots.

## Diagram and dark lessons for skills

Phone figure width is page dependent. Wave B pages render figures about 326px wide at 390 against about 358px on Wave A pages. A max-width cap copied from a prior wave silently breaks the 11px phone floor. The cap must be recomputed per page from measured content width so the phone floor and the desktop cap both hold. The adaptive rule adds padding and border around the svg, so element width overstates viewBox render width. Tool svgs inside demo padding render narrower than static figures and need their own cap.

A desktop type cap can render unreadable at phone width. A 640 viewBox label at the DIAG-14 desktop cap renders near 7px at 390. Rendered size must be measured at both widths, never trusted from authoring size. A label under 11px at 390 gets respaced or split, never bolded and never made huge. The contradiction between the desktop cap and the removed phone floor stays collect only.

Section 00 mtd class CSS carries half the figure colors on gaussian and distributions, so an inline only hex sweep ships dark ink on dark plates. Gradient stops need style stop-color to take a token. JS drawn parts must append into the same transformed group their axis uses. An unfilled link overlay rect renders black and can hide a whole panel. Translucent dark accent fills layered over another region can read olive gray. Token alpha shading needs lower alpha than legacy rgba because dark tokens are brighter. Ink strokes on small canvas points invert into white rings in dark mode, and a background halo is the safe stroke. Blended share colors need no hex because color-mix in static svgs and token interpolation in JS preserve blends in both themes.

A scripted SVG rewrite can eat text closing brackets and can drop style only fills, even filling a fill-none arrow path. XML parse checks belong after any scripted rewrite, and rendered shots are what caught both failures here.

Preserved ids can change meaning under new geometry. Id preservation needs part meaning readback, not only an id subset check.

Tokenizing page.css inside the tutorial-base block triggers the CSS-1 stale base warning, and its suggested autofix would restore hex. That contradiction stays collect only. Legacy shared base hex remains in page.css on several pages exactly as the waves left it, while diagram and tool rules are tokenized.

A port collision with another builder server silently served 404s. A unique port per builder matters, and serve identity needs a file unique to the serve directory. A fixed topnav paints into beyond-viewport clip screenshots at phone width.

Build verify exit 1 with no sidecar does not signal a diagram defect. The stderr cause must travel with the exit code or the gate result misleads the next reader.

MoCo canonical polygon arrowheads contradict DIAG-12. That stays collect only and was not copied.

## Dark sweep evidence and its limit

Dark sweep patches for all 26 lane pages were prepared, rebased, and then found already present on origin e1a9cee. All 338 patched files were byte identical there, so the exact push order for main was none. Build and dark mode audit exited 0 on all 26. Page audit exited 0 except pre-existing density findings on gradient-boosting, hmm, trees, and ica, plus an arrow finding on ica. Screenshots at 390 dark and light after reload were viewed as contact sheets with zero white panels seen in the viewed dark sheets, and pca and tsne paper images were treated.

A later source audit on origin 8976758ca found the limit of that result. Two real hits remained. The svm code-band selector in tutorials/classical/svm/page.css line 642 and the xgboost code-band selector in tutorials/classical/xgboost/page.css line 673 still used a near white background, covering twelve used panels total, with no shared dark override and no later token rule. No existing package fixed them because the landed dark sweep left this selector.

The lesson is that a landed dark sweep does not prove zero white panels. A page local panel class outside the shared list survives figure gates and known class gates. The gate needs a page local panel class sweep, not only a known selector list.

The collect only fix draft changes two files and four lines total. Background, border, and code-head colour move to figure tokens together. Keeping the old head colour on the dark panel would give contrast 2.02 to 1, so a background only fix ships unreadable heads. Light theme stays readable because the light tokens give head contrast 5.17 to 1 and dark gives 6.65 to 1. Nothing landed from that draft.

False positives removed in cold audit are worth keeping as method. Legacy light page.css on five pages was covered by shared dark rules, later token rules, or section overrides. Three selectors were dead. Canvas light hexes were token fallbacks. White figure fill was marker text on dark discs. Paper pngs invert under the shared rule, with baked text legibility still UNTESTED rendered.

## Code listing, band, and marker lessons

The code class audit on origin c4a327a30 covered all 26 pages, 134 listings, and 346 bands. Real hits were 53 lines over 32 characters in 21 listings on 9 slugs with longest 40, 10 import lines above band 1 in 5 listings, and 47 listings on 12 slugs with no pre id or wrapper id, leaving 131 bands with no source marker target name. Clean classes were proven in source. Zero bands overlapped, ran out of range, or were unsorted, and note counts matched band counts on all 134 listings. Twenty uncovered blank or comment lines were removed from the real hit count in cold audit.

Existing package cover is narrow. Batch5 code owner ids cover regression and logistic only, 9 of the 47 unnamed listings, preparation only. Long lines, imports above band 1, and the other 38 unnamed listings need a new fix or an expanded scope ruling. Runtime assigned ids are not source ids. The narration contract naming element as pre id against wrapper id practice stays collect only.

All 53 long lines now have collect only shortening drafts. The closest to final set covers svd, knn, naive-bayes, and reco. Tsne covers 16 lines. Gradient-boosting and eigen-svd cover 7. Ica and nmf cover 12. Every new line is at most 32 characters with meaning and band note wording unchanged. Spacing and indent edits keep line count and anchors unmoved. Wraps add one line each with mechanical data-cs range updates named per listing.

One count defect matters for pricing. The closest to final sheet says 19 long lines but its named edits count to 18, and 18 is the count that reconciles to the audit total of 53. Any package priced at 19 is priced wrong.

Wrapping a line renumbers line ranges inside data-cs. It does not renumber bands or notes. Band count, band order, note count, and line tags by band index do not move. An audit lessons line stating the wider claim is wrong as written and should not enter skills in that form.

Band coverage drafts extend band 1 to line 1 on the five listings with imports above band 1. Only likelihood-em note 1 already describes its imports. The other four bands would widen past note 1 wording, so note wording drafts prepend one import sentence and keep the old note whole. Because numbered code notes are spoken verbatim, those sentences move spoken words on distributions, ica, and nmf transcripts. Page notes and transcript sentences must land in the same package, in markdown and JSON together, with part headroom rechecked and part splice only if audio exists by then.

Stacking order is load bearing where drafts touch the same listing. Line shortening lands first. Band coverage and note wording land together with transcript sentences. Source owner ids come next if scope expands. Inline tags land last on final bytes. The svm and xgboost token patch is independent as its own package. Coverage then shortening silently reverts the band 1 extension on ica and the first nmf listing because shortening ranges overwrite the landed start, and no named gate catches it. Shortening then pre-shortening coverage ranges misaligns every band on those two listings. A coverage and line length reparse belongs after every package because the stale stack revert passes the named gates.

Marker anchors by band index never renumber in any of these drafts since no draft adds, removes, or reorders a band or note. Inline tags before naming point at stale element names, and marker proof before naming proves nothing on unnamed listings.

## Transcript and audio lessons

Closure packets now cover all 26 slugs closest to final first, with exact remaining edits, blockers, gates owed on merged bytes, and rendered proof rows owed per slug. The all 26 cold audit named missing proof row types anywhere. Twelve row types were then added per slug and cold audited. Paper image rows are owed only on tsne Figure 4 and pca Figure 6. WtStep rows are UNTESTED by construction on hmm, likelihood-em, em-algorithm, regression, ica, and nmf because hooks are missing there. Controls are named from packets, with enumeration from source still owed and no name invented where the packet had none.

The site verify checklist then gained the twelve proof columns per slug and cold audited clean at 26 of 26 rows. A checklist without columns for a proof type silently drops that proof, so new proof types need checklist columns in the same pass that names them.

The audio unblock order covers all 26 slugs with the exact blocker per slug. Unblock packets are written through svm as the sixteenth slug, each cold audited against earlier packets so no blocker is copied wrong. Decision sheets cover random-forests and gradient-boosting, hmm, and eigen-svd rulings with the exact yes main must give and the holding cost per ruling.

Per diagram audio read literally breaks the one heavy lane. Changed units batch into the page serial synthesis slot instead. Measured timings come from produced WAV only, with estimates barred. Fixes are part splice only, never whole regenerate. No placed audio exists in this lane to splice today, so joins and measured timings are owed per part when synthesis is granted.

Label wording changes on gmm, tsne, and random-forests from the diagram waves must be matched in transcripts before synthesis. A diagram label change is a spoken word change until proven otherwise.

Audio remains NOT READY on all 26 pages and no page is done. Synthesis stays held until main names one heavy lane free with podcast clear eight and a grant naming the page.

## Process and governance lessons

Real planning held up in this stretch. The diagram plan named every item measured, ordered, and owned, ran six adversarial rounds that changed the plan, and mapped coverage against every quoted ask and standing rule with eight gaps named. A summary plan would have missed the phone type contradiction, the id meaning gap, the per diagram audio conflict with the heavy lane, and the blocked batch grant scope question.

A site wide order may not grant blocked batch scope. Grant scope must be named per wave instead of assuming. Waves D and E against blocked batch plain yes stayed a named gap.

Census counts need their basis in the same table. Demo counts overcounted sub-elements in round 1 and would have sized waves wrong.

Redoing everything before synthesis repeats the packet pileup. Finish complete packages at the queue head before opening the next wave.

New rules read first hand in this stretch include CACHE-1 in feedback/FOR-MUSE.md at 26c50ac2, requiring the two static cache names to match in the same commit, and the adaptive only check and fix modes in skills/tutorial-studio/tools/migrate_svg_dark.py at dd15646cb. Verify site all runs before every push. Acknowledgement is not adoption and first rendered evidence is still owed.

The Meta title claim on the public site and any encrypted resume upload or URL set stay held until Ramin or main confirms. The Gemini note allowing a high level Meta title conflicts with the earlier never Meta on the public website rule. That conflict stays collect only and was not adopted.

Session replies to main stayed at most five bullets with one short plain sentence each. Long replies get sent back once for that format and are never forwarded to Ramin.

## Contradictions collect only

The DIAG-14 desktop cap against phone legibility stays collect only, with measured phone size as the working guard.

The CSS-1 stale base warning against tokenized page.css stays collect only because its autofix would restore hex.

Polygon arrowheads in canonical MoCo figures against DIAG-12 stay collect only.

The narration contract pre id wording against wrapper id practice on 87 named listings stays collect only.

Strict exactness with verbatim captions, heads, and code notes against duplicate narration cuts stays collect only until main names which basis wins per unit. Packet totals overlap and must be reparsed after whichever family lands first. Staged repairs that supersede earlier repairs at the same unit must never stack.

The Meta title allowance against the never Meta rule stays held and collect only.

## Remaining blockers named plainly

Main push routing is owed for collect only drafts, one package at a time through main. Blocked batch plain yes is owed for batches 4, 5, 6, 11, and 12 preparation scope. Exactness rulings per unit are owed. Heavy grant and podcast clear eight are owed before synthesis. Rendered cold round 6 or a waiver is owed on svd, eigen-svd, svm, and xgboost. Tier B height and Figure 5 ownership rulings are owed on random-forests and gradient-boosting, with segment 11 labels on gradient-boosting. Missing wtStep hooks are owed on six pages. Fresh stop values are owed for all 26 pages on current bytes before exact byte claims.

## UNTESTED plainly

Site bytes after push, site md5, phone reload on the site, real phone touch, rendered dark and light at 390 and 1280 after reload for collect only drafts, computed colours on the site, rendered clipping at 390 and 360, band highlight on screen, note text on screen, marker movement, dropdown auto-open, reader choice, check markers exits on tagged text, synthesis, measured timings, joins, sidecar, registry, playback, screen reader, paper image baked text on tsne Figure 4 and pca Figure 6, tool states beyond rest, and every ruling outcome stay UNTESTED.

Audio is NOT READY on all 26 pages. No page is done. Nothing in this file landed.


### Lane feedback, ssl, collect only

# SSL, Generative Models, and Model Efficiency lane feedback collect

This file collects lane feedback since commit 1db52b736 for Gemini skills. It is collect only. No skill file was edited for this collect. No tutorial page was edited for this collect. Nothing in this file is a ruling. Items already filed in the Dec 22 19:12 lane feedback file are not repeated except where new evidence changes the lesson. Marker movement, phone width after reload, and rendered proof are UNTESTED in this lane unless a line below says otherwise with evidence.

## Ramin feedback and the general rule each item teaches

- Collect only for Gemini. Ramin ordered the diagram redo wave on Dec 22 at 22:53 EST. Left work is pushed correctly first with gates exit 0, one push at a time through main. Diagrams are then redone in parallel across multiple tutorials, RL first, dark native with background matching the new style, modern and intuitive, better explaining, at the new scale. Each diagram change updates the transcript narrator and student back and forth, regenerates that audio piece only, and stitches it back. The skill lesson is that a diagram is not a picture swap. It is a page, transcript, audio piece, marker, and gate change priced together before the first edit.
- Collect only for Gemini. After midnight on Dec 23 Ramin reported equation and figure text unreadable and diagrams not dark from phone screenshots. He ordered the whole class fixed, zero white panels across equations, figures, tools, and paper images, readable in both themes at 390px after reload, feedback left for Gemini, and all sessions told. The skill lesson is that dark readability is a rendered property in both themes at phone width after reload. Served bytes, class names, and a passing static audit do not prove it.
- Collect only for Gemini. Ramin later ordered sessions to stop messing with things that were fine. This lane then stayed collect only with no landing. The skill lesson is that a broad fix order does not license touching surfaces that already pass. Every fix wave needs a named hit list, a negative control list of surfaces left alone, and a stop rule when proof is missing.
- Collect only for Gemini. Ramin flagged Cross-Attention code clipped at phone width with bands and marker messed up. This lane checked the same class in its own pages. The skill lesson is that code width, band coverage, and marker target are one check. A listing that scrolls sideways, starts bands mid listing, or leaves lines outside any band has no clean marker target for those lines.
- Collect only for Gemini. Figure text is never huge and never bold. Normal size and weight, readable at phone width, whole class checked in every tutorial, with a rendered check. New lane evidence since the last collect is in the diagram and dark sections below. The older exact sweep list is not repeated here because it was already filed.

## Diagram redo wave evidence from this lane

- Collect only. Left work was packaged in diagram-redo-wave-package-plan-2026-12-22.md in the light report folder. There was no pushable page package. Gates were honestly not exit 0. The site checkout was stale and dirty with other work and was left untouched. Collect only reports go to main one push at a time.
- Collect only. The lane figure census behind the wave plan is 172 figures, with bold text in 132 figures and huge text in 7 figures, named in the earlier sweep. Wave batches run closest to final first, with RL first stated. Per diagram the bar is dark native adaptive, font weight 400, at most 7 boxes and 10 non numeric labels, transcript narrator and student diff, and audio piece stitch only.
- Collect only. The skill gap is sequencing. A redo that lands before adoption, term wrap, divergence, and gate refresh ordering is named will stale the gate again and reprice the audio piece. The skill should require one named order per slug covering page move, transcript diff, audio piece, manifest refresh, and rendered proof before the wave opens that slug.
- UNTESTED. No redone diagram in this lane has rendered phone proof after reload in this collect. No transcript diff or audio stitch for a redone diagram is claimed here.

## Dark and unreadable evidence from this lane

- Collect only. The first lane audit covered 24 pages on served bytes, with simclr, moco, and clip stated only as main lane. Adaptive svg was 0 of 199. Canvas was 16 with adaptive 0. Paper images were 4. Inline white background was 0. Svg text with no fill attribute was 1535 of 1963. The defect read was white box fills and dark labels on the shared dark svg background. Equations were already covered by shared eq-card dark rules.
- Collect only. A generic dark patch was packaged for main at ~/workspace/website-fix/ssl-gen-eff-2026-12-11/light-2026-12-16/dark-unreadable-nav.patch, with the full audit in dark-unreadable-audit-patch-2026-12-22.md in the same folder. The patch inverts only non adaptive svg, canvas, and paper diagram pngs in dark theme. Adaptive surfaces and light theme stay untouched. A masked photo jpg is excluded. Each figure leaves the rule when its redo lands adaptive. Patch dry run against served tutorial-nav.js exited 0. Main applies it with the service worker and static cache bump in the same commit, then the dark audit across all pages at 0 errors, one push through main. Nav stays main owned. No lane page, skill, or player edit was made.
- Collect only. The later source audit at origin main 923d32c11 found svg 199 with adaptive 6 on contrastive-learning and simsiam, gate covered, and non adaptive 193 floor covered by the invert rule but gate uncovered. Canvas 15 of 16 was floor covered. Paper png 3 was floor covered. The mae jpg was excluded. Equations had 0 hits. Reports are dark-source-audit-ranked-2026-12-23.md and dark-source-cold-audit-lessons-2026-12-23.md in the light report folder.
- Collect only. Uncovered real hits ranked closest to final first are the play button class on quantization-ptq-qat, qat, and quantization, the kd demo secondary button, the quantization snr wrap, prune mode toggle button and cycle dot and disabled cycle button, the simsiam canvas inside a figure escaping the floor, and the nav toggle hover chrome on all 24 pages. Exact selectors and files are in the ranked report. They are not repeated as a second list here.
- Collect only. Cold audit removed false positives before filing. The removed classes were the bw demo, inline code, eq-card, var, cap-card, prereq chip, saturated badges, and unused rules. The skill lesson is that a dark audit must cold check its own hit list against source and name what it removed, or the fix wave will touch things that were fine.
- Collect only. The skill gap is the floor rule itself. An invert floor keeps non adaptive surfaces readable while redos land, but it is not the same as dark native. The skill should say plainly that floor covered and gate covered are different states, that a figure leaves the floor only when its adaptive redo lands, and that canvas semantic colors and inner tool panels need their own rendered read because inversion can change meaning.
- UNTESTED. Rendered proof is UNTESTED plain. Headless Playwright is absent here and this lane has no live browser route. Phone 390 and desktop 1280, dark and light, after reload, on ssl, quantization, masked-image-modeling, and one diffusion page is owed before any fixed or zero white panel claim. Inner tool panels and canvas semantic colors are included in that read.

## Rendered proof sheets prepared collect only

- Collect only. A prefilled rendered proof log holds 54 rows, 27 slugs by dark and light at 390 after reload, plus 4 negative controls. Each row carries selector surfaces, expected paint split adaptive gold against non adaptive floor, negative check, evidence save place, owner, and stop if proof is missing. The file is rendered-proof-log-prefilled-2026-12-23.md in the light report folder.
- Collect only. A failure template names the exact fields main needs on a fail, who owns the fix, and what must never be fixed inside another lane package. The file is rendered-proof-failure-template-2026-12-23.md in the light report folder.
- Collect only. Cold audit verified the gold examples moco, simclr, simsiam, and contrastive-learning exact at dd15646cb, the verify_site_all.py adaptive gate exact, and the held Meta title and encrypted resume items excluded. No sheet defects were found in counts, gold, gates, or held items. The file is rendered-proof-cold-audit-lessons-2026-12-23.md in the light report folder.
- Collect only. The skill lesson is that proof sheets must be written before the render slot opens, with negative controls and a stop rule, so a missing screenshot can never be read as a pass. Acknowledgement of a rule is not adoption. First rendered evidence is still owed.
- UNTESTED. Marker, phone, and rendered proof remain UNTESTED on all 58 rows. Pass count is 0. Blockers are the rendered grant, the push slot through main, and main rulings.

## Code clipping, bands, and marker evidence from this lane

- Collect only. The lane code audit covered 24 slugs on exact served bytes fetched twice, drift 0 on all 24, with simclr, moco, and clip stated only. Listings were 101 and bands were 268. Notes matched band count on every listing. Out of bounds was 0. Overlaps were 0. Reports are code-clip-band-marker-audit-ranked-2026-12-23.md and code-clip-band-marker-cold-audit-lessons-2026-12-23.md in the light report folder.
- Collect only. Lines over 32 characters were 235. Lines over 40 characters were 80. The worst was nas listing 3 with 14 long lines and a maximum of 63 characters. Qat, quantization-debugging, and quantization-ptq-qat were next closest to final with severe lines.
- Collect only. Nonblank lines outside any numbered band were 41. The split was quantization-debugging 13, quantization-ptq-qat 19, quantization 2, ssl 5, gan-training 1, and diffusion-guidance 1. Each hit is named by exact slug, listing, band ranges, and line numbers in the ranked report. Those lines have no band marker target.
- Collect only. No existing lane package fixes code width or band coverage. Every hit needs a new generic fix. The exact yes sentence main must give is in the ranked report.
- Collect only. The skill lesson is a single code gate with three parts measured together. Inner code width at 390 with no horizontal scroll. Every nonblank line inside a numbered band. A marker target per band that resolves on exact site bytes. Passing one part while another fails is still a fail.
- UNTESTED. Marker movement at phone width is UNTESTED. Band counts and line lengths from served bytes do not prove the marker lands or that Code notes auto open.

## Exact code shortening drafts prepared collect only

- Collect only. Quantization-debugging draft gives exact old and new for all 38 lines over 32 characters, meaning and names unchanged, with three named 34 to 35 character API exceptions. First band extends to line 1 on listings 2, 3, 5, 7, and 8, so uncovered nonblank lines go 13 to 0 with bands 24 to 24 and notes unchanged. Pricing is spoken delta 0, marker range shift only, audio splice 0 expected, plus one fingerprint and manifest refresh chain and one gate refresh on merged bytes. Files are code-shortening-band-draft-quantization-debugging-2026-12-23.md and code-shortening-band-cold-audit-lessons-2026-12-23.md in the light report folder.
- Collect only. Quantization-ptq-qat draft gives exact old and new for all 29 lines over 32 characters, with four named 33 to 35 character API exceptions. First band extends to line 1 on all 7 listings and listing 2 second band extends back over old line 12, so uncovered lines go 19 to 0 with bands 19 to 19 and notes 19 unchanged. Pricing is spoken delta 0 and audio splice 0 expected, sequenced before its split pilot synthesis turn. Files are code-shortening-band-draft-quantization-ptq-qat-2026-12-23.md and code-shortening-band-cold-audit-lessons-ptq-qat-2026-12-23.md in the light report folder.
- Collect only. Qat draft gives exact old and new for all 18 lines over 32 characters, with three named 35 character API exceptions. Band coverage was already full, so uncovered lines stay 0 to 0 with bands 9 to 9 and notes 9 unchanged. Pricing is spoken delta 0 and audio splice 0 expected, sequenced with the chunk 5 divergence ruling. Files are code-shortening-band-draft-qat-2026-12-23.md and code-shortening-band-cold-audit-lessons-qat-2026-12-23.md in the light report folder.
- Collect only. Dino draft gives exact old and new for the only line over 32 characters, listing 4 line 3 at 33 characters split into 23 and 14. Exceptions are 0. Bands stay 14 to 14 and notes 14 unchanged. Served bytes were 90833 with a different md5 from the Dec 21 refreshed gate at the same byte count, so the gate is stale on current bytes. Files are code-shortening-band-draft-dino-2026-12-23.md and code-shortening-band-cold-audit-lessons-dino-2026-12-23.md in the light report folder.
- Collect only. Masked-image-modeling needs no code edit. All 8 listings are clean, longest line 31 characters, lines over 32 characters 0, uncovered lines 0, bands 21 to 21 and notes 21 unchanged. Served bytes were 118257 against the Dec 21 refreshed gate at 118200, so the gate is stale on current bytes. Files are code-shortening-band-draft-masked-image-modeling-2026-12-23.md and code-shortening-band-cold-audit-lessons-masked-image-modeling-2026-12-23.md in the light report folder.
- Collect only. Kd draft gives exact old and new for all 4 lines over 32 characters, exceptions 0, uncovered lines 0 to 0, bands 7 to 7 and notes 7 unchanged. Cold audit caught and fixed a return continuation parse defect on the sheet only. Pricing is spoken delta 0 and audio splice 0 expected, sequenced with the adoption caption tag conversion. Files are code-shortening-band-draft-kd-2026-12-23.md and code-shortening-band-cold-audit-lessons-kd-2026-12-23.md in the light report folder.
- Collect only. Every draft was cold audited against served bytes. Old lines were exact, new listings parse as Python, bands cover every nonblank line, notes match bands, and sheet defects were fixed on the sheet only. Nothing was edited on a page. Nothing was pushed. Nothing was synthesized.
- Collect only. The skill lessons from the drafts are four. Name API exceptions instead of renaming a real API to fit a width rule. Extend the first band to line 1 instead of adding a band, so notes and spoken text stay unchanged. Price every code edit with transcript anchor check, because a unit naming a moved code line costs one splice for that unit only. Sequence the code move with adoption, divergence, term, and diagram moves on the same slug, or the gate refresh runs twice.
- UNTESTED. Transcript anchor check is UNTESTED on every draft until a page move lands. Marker, phone, and rendered proof are UNTESTED on every draft. Each draft carries the exact yes sentence main must give before landing.

## Skills and feedback reads since the last collect

- Collect only. This lane read feedback/FOR-MUSE.md section 2 and skills/tutorial-studio/contracts/diagram-contract.md first hand from origin fffb5d4f5. Proof rule is DIAG-2. Every new or redesigned figure must be dark native with the adaptive marker and figure tokens, never a white background box on a dark page. MoCo figures are the canonical dark native adaptive example in both files.
- Collect only. This lane studied final head c568cffe8 first hand. The final commit touched cv.html, one resume skill contract, and one studio gate test. Proof rule in skills/interactive-resume/contracts/plates-and-motion.md is that audio plates use real speech waveforms only, never smooth sinusoids. The same commit locks k-means labels to one fixed corner with zero flips and random to category color convergence over 60 seconds. That resume rule is stated here only as read proof. It is not lane work.
- Collect only. This lane read seven routed files first hand at commit 26c50ac2. Proof rule in feedback/FOR-MUSE.md at 26c50ac2 is run verify_site_all.py before every push. CACHE-1 also requires the two static cache names to match in the same commit. The later origin commit a0e3dd9e1 and unrouted files were not read in that pass.
- Collect only. This lane read nine routed files first hand at dd15646cb. Proof rule is that verify_site_all.py at dd15646cb gates every adaptive svg through the migrate check, not one slug. Gold SSL examples now include contrastive-learning beside moco, simclr, and simsiam in feedback/FOR-MUSE.md at dd15646cb. Unrouted files and commits after dd15646cb were not read in that pass.
- Collect only. The skill lesson is that read proof must name one new rule with its exact file and commit, and name what was not read. A summary never counts as reading. Acknowledgement is not adoption. First rendered evidence is still owed.
- Collect only. Held items stay held. The Meta title claim on the public site and any encrypted resume R2 upload or URL set wait for Ramin or main confirmation. Gemini note allowing a high level Meta title conflicts with the standing never Meta on the public website rule, so it is collected and flagged, not adopted silently.

## Contradictions and open rulings, collect only

- Collect only. Floor covered against gate covered is an open naming gap. Non adaptive surfaces can be readable under the invert floor while still failing the adaptive gate. The skill should keep both states named per figure so readable is never read as done.
- Collect only. Broad fix orders against stop messing with things that were fine is an open scope gap. The working answer in this lane was exact hit lists, negative controls, cold audit removing false positives, and no landing without a named yes. The skill should state that order of operations plainly.
- Collect only. Gate freshness against page movement is still open. Dino served md5 changed at the same byte count and masked-image-modeling served bytes moved past its refreshed gate, both found during collect only drafts. Any ruling that opens a page move must name gate refresh sequencing in the same ruling, or the refresh stale dates before synthesis.
- Collect only. Manifest bundle rulings, divergence routes, adoption routes, term color census and ordering, trap and ceiling rulings, NotebookLM title and collision rulings, heavy queue order, and push slot order remain main rulings. Recommendations in lane packets are not rulings. Exact packet names are in the lane progress log and are not repeated here.
- Collect only. Placement remains FAIL on the lane queue slugs until manifest refresh under ruled scope plus rendered marker and phone proof. Generative-models stays placed with gaps. Simclr, moco, and clip stay main lane stated only.

## Remaining lane tasks, separate from feedback

- Kurama work when routed. Forward each completed queue to main only in at most 5 bullets. Continue distinct light collect only work three deep only when main orders it. Park plainly when distinct useful work is exhausted. Do not repeat closed audits or poll unchanged bytes.
- Kurama work when routed. Rendered proof on exact served bytes at phone 390 and desktop 1280 after reload, both themes, with marker movement at several audio times, before any placement or done claim.
- Kurama work when routed. Gate refresh chains for stale slugs in synthesis order once sequencing is named, one slug at a time, with backup verified, identity rerun, plan regeneration dry, and spoken text check.
- Kurama work when routed. Heavy synthesis through parent calls one chunk at a time under the heavy slot, quantization-debugging parts 10 and 11 first in this lane after ADC and LTI unless main rules a jump, with immediate pre call double re-curl and stop on any page move.
- Collect only until routed. Diagram redo batches, dark uncovered selectors, and exact code shortening drafts land only on a named yes from main, one package at a time through main, gates exit 0, verify_site_all.py before every push.

## UNTESTED summary

- UNTESTED. Marker movement on every lane page.
- UNTESTED. Phone 390 after reload in dark and light on every lane page.
- UNTESTED. Rendered dark readability, zero white panels, canvas semantic colors, and inner tool panels.
- UNTESTED. Code marker target per band and Code notes auto open at phone width.
- UNTESTED. Transcript anchor effect of every code shortening draft until a page move lands.
- UNTESTED. First rendered evidence of adoption after the skills reads at fffb5d4f5, c568cffe8, 26c50ac2, and dd15646cb.


### Lane feedback, agents1, collect only

# Agents1 feedback since 1db52b736, collect only

Dark unreadable order, zero white panels equations figures tools paper images readable both themes, Kurama work, dark patch on the site at d990304, reasoning held DROP-OWNER-1.
Diagram redo wave, dark native modern intuitive new scale, transcript exchange and audio piece per diagram, specs filed, synthesis held.
Figure text never huge never bold, 29 figures checked, 17 svg, bold fix landed by Gemini on fresh origin.
Family card spacing defect fixed on the site, label layout rule lesson collect only.
FIG-3 chain and toolformer collect only, DROP-OWNER-1 reasoning collect only, category colors held.
Rendered proof both themes and audible playback UNTESTED plain.


### Lane feedback, agents2, collect only

# Agents session 2 feedback collect, 2026-12-23 15:05 EST

Collect only for Gemini. Nothing in this file authorizes a skill edit, a tutorial edit, synthesis, upload, or push. No F number is filed here. Main verifies skill state first hand before filing, since this lane has not read every rule at the current head.

Scope is lane work since the feedback push at 1db52b736. Pages are torl, search-rl, tool-r1, fewer-calls, judging-tools, mcp, and building-agents. Repeated generic lessons across the item sheets are deduped into one entry each below, with the item specific evidence kept.

## Ramin orders carried in this window

1. Stop messing with things that were fine. Lanes collect only and do not land fixes. Readiness is not permission. A specced and audited package still waits for the recorded yes from main, and the exact yes sentence plus its partial yes price belong in the sheet before anything is recorded.
2. Diagrams and dropdown descriptions were still messed up on Dec 23, white and dark surfaces both, with descriptions still outside on many figures. Shared fixes and table dropdowns were pushed by others, real phone proof still owed. This lane did not land anything under the stop order. Evidence is in the dark defect audit below.
3. Zero white panels across equations, figures, tools, and paper images, readable in both themes at phone 390 after reload, figure text normal size and weight 400, never huge and never bold. This is the class bar the audits below measure against.

## Dark defect class, evidence

Source files in ~/workspace/website-fix/agents2-20261211/ are DARK-DEFECT-AUDIT-2026-12-23.md, DARK-HIT-RANK-2026-12-23.md, DARK-HIT-COLD-AUDIT-2026-12-23.md, LESSONS-DARK-DEFECT-2026-12-23.md, DEMO-PATCH-DRAFT-2026-12-23.md, DEMO-PROOF-GATES-2026-12-23.md, DEMO-PATCH-AUDIT-2026-12-23.md, and LESSONS-DEMO-PATCH-2026-12-23.md.

1. Zero of 38 lane figures is dark native on the bytes read. Twenty six svg figures carry 122 white fill rects and 1500 hardcoded hex values. Bold svg text stands on 25 of 26 svg figures at 391 elements. Huge text stands on 3 figures at 18 elements. All svg hits sit inside the existing diagram packages, ranked torl first to building-agents last. New fix scope is owed only for shared css and demo surfaces.
2. White rect count is a floor, not the class count. Building-agents fig-7 and fig-8 fail dark native with zero white rects. Count the class by the adaptive attribute and use white rects only as a floor.
3. Equations, tools, and paper images could not be cleared from page bytes because their panel colors live in shared css and demo scripts this lane does not edit. UNTESTED is not clean. Shared surfaces need their own census, and a green master gate is not dark proof for tutorial sections while the dark section scan does not run in the gate.
4. Demo colors live entirely in page style rules. Twelve html demo figures on six slugs carry zero inline figure hex and zero demo script hex, so the patch is css only with no demo logic, wtStep, or transcript move. Demo prefix color rules total 151 carrying 248 color values, plus page local wt-out outside the demo prefix. Census inline, script, and style surfaces separately before pricing a color patch, and keep a named exception list beside any prefix census.
5. Pressed toggle white text breaks under a blind token swap in dark theme. Filled accent surfaces need an on-accent pair or a tinted shape. Token for token replacement is not a proof. The cold audit changed pressed toggles to tinted fill with accent text.
6. Dark code cards read as hits in a hex census and are correct surfaces. A color census needs an intentional surface list with contrast proof owed, or the fix deletes the distinction the color carries.
7. A page is readable only when page and shared surfaces land together. If only lane rules move, the shared demo frame stays near white. Report each verdict separately until both halves land, and a partial yes leaves pages not readable.
8. State only colors hide from resting screenshots. Dark proof must drive every control and narration state, including wtStep map indexes. Resting state proof clears only resting state. Small muted tag text is the contrast risk, not body ink, so enumerate contrast pairs at the smallest text size first, measured at 4.5 to 1.
9. Census gradients and rgba values beside hex. One judging-tools gradient hid inside flat background counts, and both stops need mapping or striped surfaces survive the sweep.
10. Name zero move invariants in the gate list. The css only demo patch moves zero transcript, sidecar, and wtStep state, and a stray move should stop the package.
11. Acknowledgement of new gate rules is not adoption. First rendered slug at phone 390, dark and light, after reload closes the loop. Seeded file paths mix current and stale paths, so enumeration at the frozen head is the only edit target source.

## Code listings, evidence

Source files are CODE-AUDIT-2026-12-23.md, CODE-HIT-RANK-2026-12-23.md, CODE-COLD-AUDIT-2026-12-23.md, and LESSONS-CODE-2026-12-23.md.

1. Fourteen blocks, 165 printed lines, 45 bands, 45 notes. Zero lines over about 32 characters, with the longest line per block named. A zero needs its measured maximum beside it.
2. Twenty uncovered lines split 19 furniture and 1 executable, torl s2-c1 line 17. Uncovered lines must split executable from furniture before anyone calls them defects or clean. Twenty uncovered lines held one defect, not twenty.
3. Band count equal to note count can still hide a block with no narration unit, mcp s6-c3, and a print with no band. Report bands, notes, narration units per block, and uncovered executable lines side by side.
4. Marker target per band is only as good as the player anchor test. Fifty one correct line anchors move nothing while lineAnchors stays out of the anchor test in the shared player. That omission is a shared owner item, collect only here.
5. Both real code defects already sit inside splice item 3. Existing package cover must be named before new scope is priced, so no duplicate package gets opened.
6. Closed generic Code notes dropdowns repeat the same shape on every page, with no plain words beside any line at rest. A class shape needs a class ruling, not seven page edits.

## Splice item readiness sheets, evidence

Sheets written in this window, all collect only, nothing edited, synthesized, uploaded, or pushed. Item 3 in ITEM3-READINESS-2026-12-23.md with effects, audit, and lessons beside it. Item 2 in NEXT-PACKAGE-READINESS-2026-12-23.md. Item 1 in NEXT2-READINESS-2026-12-23.md. Item 9 option A in NEXT3-READINESS-2026-12-23.md. Item 4 in NEXT4-READINESS-2026-12-23.md. Item 5 in NEXT5-READINESS-2026-12-23.md. Each has an effects and gates sheet, a cold audit, and a lessons note with the same prefix.

Item facts, for the record. Item 3 is torl band 13 to 17 plus print clause and mcp unit 81 split into an s6-c2 replacement plus an inserted s6-c3 unit, 3 synthesized units, final units plus 1 on mcp only, meaning unchanged. Item 2 is prose listener instruction fixes at judging-tools 102 and 134 and mcp 44, 3 synthesized units. Item 1 is figure fixes at tool-r1 129, judging-tools 127, and fewer-calls 7, 3 gross units and 1 net synthesized unit after overlap. Item 9 option A is the search-rl step walk, units 35, 36, and 37 revised plus three inserted step units, 6 synthesized units, and it closes the floor at 139 listed, 133 audio touched, 126 synthesized, 1055 final. Item 4 is judging-tools whole readings, seven inserted units, past floor, final units 1055 to 1062. Item 5 is duplicate shortenings at torl unit 56 and judging-tools unit 90, 2 synthesized units, final units unchanged.

Deduped generic lessons from these sheets.

1. Listed, audio touched, synthesized, and final unit counts are four different numbers. Every sheet names which one it means, gross and net both, whenever insertions ride revisions or a unit sits in two classes. Overlap check against the live manifest before any number reaches main.
2. Name the scenario that contains an item before pricing it. Floor approval cannot release an item past floor, and the last floor item must name the boundary the yes buys. Never credit one item with a scenario total that needs later items.
3. Every yes sentence needs its partial yes price beside it. A partial yes reprices totals and leaves named defects, and readiness without the exact recording sentence is not ready.
4. Identity is by kind, paragraph row, element, speaker, and opening words, never index alone. Indexes shift under cuts and insertions. Inserted units have no placed index, so their identity is anchor plus opening words, never a borrowed index.
5. Assert per page synthesized and final units, not only lane totals. Floor totals matching in sum can hide a page trade. Cold audit reads source totals, not the draft totals.
6. A shared item number never means a shared push. Both item 3 halves land in two packages in catalog order, and small two page items still route per page.
7. Exact long spoken texts retyped into a readiness sheet drift from the spec. Short exact sentences can quote. Long exact texts point at the one source file. Two candidate texts for one unit hide inside one count, so the recording names the text, not only the unit. An optional sentence inside a counted unit still needs a ruling, since same count does not mean same text.
8. State which surfaces do not move, not only which do. A spoken only fix owes no page fingerprint. Narration catching up to page text that already exists owes zero page move, stated explicitly. Separate audio scope from page scope per item.
9. Marker truth and spoken truth are separate reads. One true narration unit anchored to the wrong block for half its length passed every count gate. A narration defect can be pure anchor truth with zero teaching change, and the sheet says meaning unchanged plainly.
10. Readiness names the anchor gap closed, not only the spoken text changed. Step anchor gaps were the real defect in item 9. A closing sentence with no anchor still needs a named resting part. Insertion and revision proof includes where the marker sits, on line terms and never dropdown text, not only timing.
11. A takeaway can sit on the page and never be spoken on its figure. Census takeaway spoken on the figure itself, not only nearby. Walk order can run against visual order while every fact stays true, so audit spoken order against part order as its own read. Inventing a part id to name a missing actor is a page edit, so price the page surface before promising the anchor.
12. Page imperatives mirrored into speech lose their page anchor. Census listener instructions in prose units beside order and repeat counts. One unit can carry defects from two audits, so write the merged text before calling a package ready. Consent sentences survive descriptive rewrites verbatim, so name the sentence that must not change.
13. An option blocked on another owner is not an alternative inside the package. Item 9 option B waits on the shared player lineAnchors fix and is a held item with its owner named. A ready package and a held shared surface can coexist, and the gate list names the held half so nobody claims band stepping.
14. Duplicate fixes name which copy stays untouched. Only the second copy of each duplicate shortens in item 5. Whole readings restore parity other pages already have, and parity gaps are defects even when no single line is wrong alone.
15. Name the untested input plainly. The item 4 anchor list was the one input staging did not re-derive, so the sheet says so instead of implying full staging. Fold totals prove order, not readiness. Readiness also needs identity fields and stop points.
16. Cache and loader values from older sheets go stale between packages. Re-read at head in the same commit, CACHE-1 parity across all three cache pairs, and run verify_site_all.py on merged bytes as the stop point before any push.
17. Closest to final follows recorded fold order with specs written, not package size or ease. Rank by readiness, which ships proof sooner and de-risks the wave.

## Holds, exact

Eleven exchange rulings, dropdown cap ruling at priced 180 general and 120 mathematics as priced not ruled, Phase 0 recordings 1 to 10, five caption wording recordings, sequence choice, frozen head enumeration, four staging checks, upload approval, and heavy and push grants through main. Demo patch main yes sentence including the shared css half, shared css owner landing, and frozen head enumeration. Meta title claim on the public site and any encrypted resume R2 upload or URL set stay held until Ramin or main confirms. Shared player lineAnchors omission and fig-drop enumeration stay shared owner items, collect only.

## UNTESTED, plain

Rendered proof in both themes at phone 390 after reload for all 38 figures and 12 demos. Contrast measurement. Marker landing, marker pacing, spotlight order, step landing, and equation landing during real playback. Demo state during playback and at every wtStep map index. Code band alignment and phone gutter. Splice joins and measured timings. A real master gate run on merged bytes and any migrator run on this lane. Fresh origin bytes at execution head. Drive read-back. NotebookLM account state. Nothing in this file is verified on the site, and no page here is done or fully checked.


### Lane feedback, audio-walkthrough, collect only

# Audio walkthrough feedback since 1db52b736, collect only

This file is collect only for Gemini through main. No skill file, tutorial page, registry entry, manifest entry, loader token, or package byte was edited in this pass. Held Q-Learning work, held Dueling work, the Meta title item, and the encrypted resume item never started and stay held untouched.

Dedupe was checked against main.md, transformer.md, agents1.md, and website.md in this same collect folder. The upload summary and the placement held lesson already sit in main.md, the code draft detail and the dark census detail already sit in transformer.md, and the dark order summary already sits in agents1.md and website.md. This file adds the lane package hashes, gate exits, blockers, and lessons that those files do not carry, and it corrects one dark audit wording difference named below. Nothing already collected there is repeated here as new.

## Three packages uploaded to R2 with placement held

Kv-cache, sliding-window-attention, and adapter audio were uploaded to R2 and none of the three is placed on its page. Placement for all three waits for Ramin plain go ahead through main, and uploaded must never read as placed or done. The package reports read first hand still show upload owed inside those package passes, and main.md in this folder records the later uploads, so package pass state and later upload state must stay separate in every report. Readback proof beyond what main.md records, registry placement, manifest placement, loader token bump, canonical script placement, ear check, dark playback proof, marker movement during real playback, real phone reload after a service worker update, and backup are UNTESTED plain for all three.

Kv-cache package-final holds exactly three files. The audio is 12075885 bytes with sha256 8ba32aa40697095b1cedf71e38a004d70c8435a4099fa4125be5107da0dd3d6f. The sidecar is 52343 bytes with sha256 f87069baac7d93194bda65bd4df3e90407ccf2fe85ded2ec372ad70fbd4c3579 and totalSeconds 1006.244 across 88 segments with measured timings only and 37 interpolated words. The script is 56846 bytes with sha256 c286fe3b873c8a8aa6aba7bf523372000179807c88b7a908d15f1820f459e10a. Proof verification passed for 88 units, 2486 spoken words, 40 marker tags, and 8 questioner turns. Measured loudness is minus 16.61 LUFS integrated with true peak minus 1.37 dBTP. Gate exits were preflight 0, audit transcript 0, check markers pre 0 with 17 warnings, check markers post on the scratch site copy 0 with 128 anchors and 8 topic anchors at zero failures, sidecar schema 0, and dark audit 1 with 21 errors on the scratch site copy. Repeated paragraph_id ruling and code band metadata ruling remain owed to main beside the placement items above.

Sliding-window-attention package-final holds exactly three files. The audio is 10497357 bytes with sha256 03ff91ec74fabfbe2d9f580e1c0c1994bf6bcbd338306f512a58add936d3fcb8. The sidecar is 56848 bytes with sha256 fb60bfecc7a22913aec47a7128196d5a2588a6d47cc6e2c056057328f6b46831 and totalSeconds 874.698 across 78 segments with measured timings only and 38 interpolated words. The script is 50173 bytes with sha256 b73b97a0b8d29b8e720bb40aa48087c7c91669089134bac800f791337b88eaed. Proof verification passed for 78 units, 2171 spoken words, 31 marker tags, and 7 questioner turns. Measured loudness is minus 16.71 LUFS integrated with true peak minus 1.41 dBTP. Gate exits were preflight 0, audit transcript 0, check markers pre 0 with 17 warnings, check markers post on the scratch site copy 0 with 113 anchors and 7 topic anchors at zero failures, sidecar schema 0, and dark audit 1 with 21 errors on the scratch site copy. Repeated paragraph_id ruling and listing 1 band metadata ruling remain owed to main beside the placement items above.

Adapter package-final holds exactly three files. The audio is 14239341 bytes with sha256 fea692d80960a44dd8f735b2bac30ec184abd91c2b043a600e61defb63af9a4c. The sidecar is 77438 bytes with sha256 42c1bd02454b9ddc4402d5f5a92ea934176c63ee2c54d4ffe271cc2cabb7ac38 and totalSeconds 1186.516 across 90 segments with measured timings only and 70 interpolated words. The script is 64148 bytes with sha256 056c349ab018c232ea3b34b52f6cad292f4ec2469ca179a23a8071266b6a8d4c. Proof verification passed for 90 units, 3011 spoken words, 43 marker tags, and 7 questioner turns. Measured loudness is minus 16.60 LUFS integrated with true peak minus 1.06 dBTP. Gate exits were preflight 0 with 8 warnings and audio readiness not ready for 1 gap, audit transcript 0, check markers pre 0 with 14 warnings, check markers post on the scratch site copy 0 with 137 anchors and 7 topic anchors at zero failures, sidecar schema 0, and dark audit 1 with 21 errors on the scratch site copy. Blockers owed to main are canonical transcript home, repeated paragraph_id ruling for 24 values across 77 units, words field refresh on units 14 and 67 and 74, code band metadata refresh on listings 3 and 4, acceptance of the stepFlow and widthStats marker deviation at units 36 and 45, the figure lead in finding, and the preflight figure fig-2 readiness gap.

Rendered proof for all three packages ran on scratch site copies at phone 390 and desktop 1280, fresh and after reload, with HTTP 200 and no horizontal overflow. Dark theme proof and playback bar proof are UNTESTED plain for all three because the scratch copies rendered light under both color schemes with no theme attribute to prove. A scratch overflow pass must never be reported as dark proof or as placed page proof.

## Dark audit 21 errors on scratch copies

Each gate dark log read first hand reports 21 errors and 0 inline style warnings with exit 1 on its scratch site copy, for kv-cache, sliding-window-attention, and adapter alike. The error set is the same shared shape across the three copies and covers missing dark body ground, missing transparent dark inline code and colored font rules, missing pill and button padding, missing dark rules for reference list, worked example, diagram, demo stats, play bar, music mute, and sticky player surfaces, missing KaTeX dark remapper, figure token mismatch, adaptive SVG white mat and legacy class and text fill gaps, missing theme change event and color poisoning guard, a highlight background still present in the base sheet, and a service worker cache rule gap. Main.md in this folder words this as 1 error and 21 warnings, which disagrees with the gate logs, and that line needs correction through main so the count is never averaged away or softened. The dark failure belongs to the scratch copy state and travels with every ready claim for these three packages until main proves the placed pages in both themes at phone width after reload. Placed page dark proof is UNTESTED plain.

## Attention-sinks prep blockers with synthesis held

Attention-sinks prep is collect only and synthesis stays held. The audited candidate carries 83 units, 2785 spoken words, 28 marker tags split part 13 and term 6 and line 5 and step 4, and 10 questioner turns that are all real questions with about targets and narrator answers after. The candidate file is 56338 bytes with sha256 60d112cb3196c653368b50ef1b06471bbefd27017ab84a21dfd5879bc01da205. An earlier copy carries 89 units at 59709 bytes, so canonical transcript home is ambiguous and main must name canonical bytes by exact path and hash before any synthesis. Prior audio and part cache existence also stay main rulings, because the prep listings found no attention-sinks part cache and first synthesis of every unit and part splice into existing audio are different jobs.

Blockers for main before synthesis are canonical transcript home, prior audio and part cache existence, repeated paragraph_id ruling for 16 values repeating across 62 units, code band four metadata ruling at unit 74 where a spoken fourth band sits beside a data range list with no fourth range, acceptance of the asStep and about marker deviations, the figure lead in finding across 12 figure units with exact lead in wording counted zero, answer leak and direct answer findings at units 11 to 13 and 22 to 24 and 56 to 58 and 64 to 66, and narrated interface wording on tool units with tryIt absent on all 4 tool units. Page final proof, marker correctness against current page bytes, rendered proof, ear check, measured timings, and synthesis itself are UNTESTED plain. Attention-sinks sits at slot 6 in the order verified by the prep lane, after adapter and before grouped-query-attention, and its placement likewise waits for Ramin go ahead through main. A prep packet that names a canonical mismatch is a stop before synthesis, not a queue item, and the adapter shape in main.md shows the cost of running synthesis ahead of that ruling.

## Session check sheets

The session check sheets read first hand cover a cross-attention landing checklist, a backup and readback sheet, and a cold audit of both sheets against its package report. Those sheets are collect only for main and they mint nothing. Version tokens, loader tokens, added_at values, backup location, and rounding rules stay owed to main at slot time and guessing any of them would be false. Readback proof needs byte count plus hash beside HTTP 200, because HTTP 200 alone can hide a stale object. One slot check on unchanged bytes is enough, and two matching checks on unchanged hashes means stop and park with blockers named, with no recount loop. Upload, readback, registry placement, manifest placement, loader bump, backup, dark proof, playback bar proof, ear check, and on site verification in those sheets are UNTESTED plain.

## Lessons collect only

One lesson is that uploaded is not placed, and the hourly update must keep saying placement waits for Ramin go ahead instead of letting an R2 upload read as done. Whether the placement contract wording is already a skill rule is for the parent to verify, and adoption evidence is still owed either way.

One lesson is that a dark audit count must be copied from the gate log exactly, with errors and warnings never swapped, and the scratch copy state named in the same sentence as any ready claim. The 21 errors and 0 warnings shape here against the softer wording in main.md is the concrete case.

One lesson is that 24 kHz part audio must be resampled to 16 kHz before faster-whisper, or word timestamps scale by the sample rate ratio and short units can fail alignment. The kv-cache resampled rerun dropped interpolated words from 130 to 37, and the sliding lane carried the same route forward. Whisper can also append zero duration hallucinated tail words, seen on sliding unit 51, so word count differences need the tail checked before timing claims.

One lesson is that loudnorm needs both bars measured on final package bytes after every attempt. A single pass landed outside the bar on kv-cache and sliding, and on adapter a measured pass passed loudness while failing true peak, then a stricter peak target failed loudness. The raw stitched WAV measured correction route fixed all three, and every attempt stays named in scratch.

One lesson is that gate exit codes need their readiness lines beside them. Adapter preflight exited 0 while audio readiness still reported not ready for a figure with zero addressable part IDs, and check markers warning counts moved between a splice record and a later scratch rerun on the same script bytes, so warning counts belong to the rerun that produced them.

One lesson is that synthesis verification must lock counting bases and hash conventions. Manifest keys are 0-based while unit numbers are 1-based on kv-cache, and the synthesis script text hash includes speed 101 between voice and cleaned text while stage wording omits speed, so verification must follow the script convention that produced the parts. A running serial synthesis job must never get a duplicate process.

One lesson is that every heavy start needs its own fresh memory gate read, because memory cleared at first read on kv-cache and fell under 1 GB mid package. Gate routes also need scratch routing proof, since preflight needs user site packages, check markers post needs a served root, and one rebuild command writes outside scratch. Exact exit codes and exact reasons keep a blocked gate from reading as a pass.

One lesson is that a spliced transcript can pass every gate log beside it while the setup still states the answer before the question is asked, so a cold question triad read has to sit beside the gate logs rather than trusting a real question count alone. Code band metadata needs a three way check across spoken wording, band fields, and the data range list before sidecar work. Interface wording and the try pause need checking together, because tool units carried press and button wording with no tryIt field at all. An earlier canonical copy and a later spliced copy can both sit in lane folders with the same slug, so a synthesis order must name canonical bytes by path and hash before any piece list is trusted.

One lesson is that owed item names must be copied exactly from the package report into any landing sheet, because a loose paraphrase reads as a dropped item in a cold audit. The session check cold audit found three such sheet defects and fixed the sheet lines without touching package bytes.

## UNTESTED plain summary

Placement on the site for kv-cache, sliding-window-attention, and adapter is UNTESTED plain and held for Ramin go ahead. Registry entry, manifest entry, loader token bump, canonical script placement, backup, and ear check for all three are UNTESTED plain. Dark theme proof, playback bar proof, and marker movement during real playback for all three are UNTESTED plain. Attention-sinks synthesis, measured timings, page final proof, marker correctness, rendered proof, and ear check are UNTESTED plain. Cross-attention slot items in the session check sheets are UNTESTED plain until main runs that slot. Nothing in this file was deleted, pushed, uploaded, resynthesized, or placed in this pass.


### Lane feedback, audio-multitask, collect only

# Audio multitask feedback since 1db52b736

Collect only for Gemini. Nothing here was edited into a skill or tutorial, and nothing was pushed by this lane. Rendered proof is UNTESTED plain for every item below. Evidence records are named in each item and live in the audio multitask lane folder.

## Ramin order in this window

Stop messing with things that were fine, collect only, and no landing. Every draft below is a sheet only, with an exact yes sentence for main before any edit lands. Routing collect only.

## Lessons and evidence, deduplicated

Code listings source audit lessons collect only 2026-12-23. Record CODE-LISTINGS-SOURCE-AUDIT-2026-12-23.md at origin 1db52b736 counts 69 listings, 61 pre.cs banded, 8 bare pre with no data-cs escaping audit_page.py which only scans pre.cs, 209 bands, 262 lines over 32 characters, 107 unbanded executable lines split 54 imports on banded listings, 21 non-import semantic misses on banded listings, and 32 on bare listings. Findings are a check kind hiding a whole element class, import lines burying semantic misses in one unbanded count, and a length threshold with no contract source turning working code into 262 hits. Generic lessons are name the element kind every check scanned, split unbanded counts by import against other executable before ranking, and state threshold plus its source before a count means anything. Whether already skill rules is for main to verify. No number filed, no skill edited, Meta title and encrypted resume held, no renders, builds, synthesis, whisper, edits, or push, rendered proof UNTESTED plain.

Code band fix draft lessons collect only 2026-12-23. Record CODE-BAND-FIX-DRAFT-2026-12-23.md at origin 1db52b736 drafts 20 band widenings on 16 listings covering the 21 non-import unbanded lines with no code, note, band count, or spoken change, and 17 new bands with 17 new notes for the 8 bare listings covering 32 executable lines, allow-unbanded alternative named as a separate main ruling with no marker target. Findings are a note already describing a line its band does not cover, a widening draft that still left the def line outside, and two fixes passing the same audit check while differing in marker, spoken, and sidecar effects. Generic lessons are widen the band that already teaches the line before adding a band, recount coverage after drafting the widening, and name marker, spoken, and sidecar effects per option. Whether already skill rules is for main to verify. No number filed, no skill edited, Meta title and encrypted resume held, no renders, builds, synthesis, whisper, edits, or push, rendered proof UNTESTED plain.

Code line shortening adc draft lessons collect only 2026-12-23. Record CODE-LINE-SHORTENING-ADC-DRAFT-2026-12-23.md at origin 1db52b736 drafts 22 wraps on 5 adc listings, rank 1 closest to final, zero lines over 32 after, 22 physical lines added, parsed meaning identical, notes and spoken words unchanged, data-cs ranges moved in the same edit per listing, sidecar line anchors rebuilt with same measured timings and fingerprint refreshed at placement, no splice owed, height cost named with six lines only 33 or 34 characters over an unruled threshold. Findings are band ranges as the one real defect risk, bracket aligned continuation indents eating saved width, and width gain without height cost hiding the trade. Generic lessons are a shortening edit and its band range move are one edit, hanging indent beats bracket alignment when width is the point, and name height cost beside width gain. Whether already skill rules is for main to verify. No number filed, no skill edited, Meta title and encrypted resume held, no renders, builds, synthesis, whisper, edits, or push, rendered proof UNTESTED plain.

Code line shortening filters draft lessons collect only 2026-12-23. Record CODE-LINE-SHORTENING-FILTERS-DRAFT-2026-12-23.md at origin 1db52b736 drafts 12 wraps on 3 filters listings, rank 3 closest to final after adc drafted and lti-convolution zero long lines, zero lines over 32 after, 14 physical lines added, parsed meaning identical, comment text preserved, notes and spoken words unchanged, data-cs ranges moved in the same edit per listing, band draft order stated both ways with exact ranges, sidecar line anchors rebuilt with same measured timings and fingerprint refreshed at placement, no splice owed, height cost named. Findings are a grouping parenthesis wrap itself crossing the threshold, two drafts touching the same band ranges with sheet numbers fitting one order only, and a trailing comment forcing a three line wrap. Generic lessons are recount wrapped lines before claiming zero over threshold, state both landing orders when drafts share lines, and count comment text inside its line width budget. Whether already skill rules is for main to verify. No number filed, no skill edited, Meta title and encrypted resume held, no renders, builds, synthesis, whisper, edits, or push, rendered proof UNTESTED plain.

Code line shortening fourier draft lessons collect only 2026-12-23. Record CODE-LINE-SHORTENING-FOURIER-DRAFT-2026-12-23.md at origin 1db52b736 drafts 21 wraps on 3 fourier listings, rank 5 closest to final after adc and filters drafted, lti-convolution zero long lines, and audio-signals zero listings, zero lines over 32 after, 47 physical lines added, parsed meaning identical, seven comment texts preserved with one at column 0, notes and spoken words unchanged, data-cs ranges moved in the same edit per listing, sidecar line anchors rebuilt with same measured timings and fingerprint refreshed at placement, no splice owed, height cost named. Findings are a comment whose exact text leaves no room for indent, trailing comments that cannot stay trailing under the threshold, and an added line count off by one moving later band ranges. Generic lessons are count comment text and indent in the width budget, name comment placement as its own edit kind, and recount added lines from new text per listing. Whether already skill rules is for main to verify. No number filed, no skill edited, Meta title and encrypted resume held, no renders, builds, synthesis, whisper, edits, or push, rendered proof UNTESTED plain.

Code line shortening gradnorm draft lessons collect only 2026-12-23. Record CODE-LINE-SHORTENING-GRADNORM-DRAFT-2026-12-23.md at origin 1db52b736 drafts 6 wraps on 3 gradnorm listings, rank 6 closest to final after adc filters and fourier drafted, zero lines over 32 after, 6 physical lines added, parsed meaning identical, one comment text preserved, notes and spoken words unchanged, data-cs ranges moved in the same edit per listing, sidecar line anchors rebuilt with same measured timings and fingerprint refreshed at placement, no splice owed, height cost named against at most 3 characters of width gain per edit. Findings are long line numbers recalled from listing shape landing one line off twice, a line at exactly the threshold counted as over it, and added height buying almost no width. Generic lessons are recount line numbers and lengths from source before drafting, state over versus at least for any threshold, and name width gain per added line. Whether already skill rules is for main to verify. No number filed, no skill edited, Meta title and encrypted resume held, no renders, builds, synthesis, whisper, edits, or push, rendered proof UNTESTED plain.

Code line shortening wiener-filter draft lessons collect only 2026-12-23. Record CODE-LINE-SHORTENING-WIENER-FILTER-DRAFT-2026-12-23.md at origin 1db52b736 drafts 17 wraps on 4 wiener-filter listings, rank 7 closest to final after adc filters fourier gradnorm drafted, zero lines over 32 after, 21 physical lines added, parsed meaning identical, comment words preserved, notes and spoken words unchanged, data-cs ranges moved in the same edit per listing, band draft order stated both ways for listing 3, sidecar line anchors rebuilt with same measured timings and fingerprint refreshed at placement, no splice owed, height cost named. Findings are a continuation indent itself crossing the threshold, a printed call argument count not matching its definition one listing above named collect only, and alignment spaces inflating comment lines. Generic lessons are measure wrapped lines with indent, read neighbouring listings for call and definition agreement, and count alignment spaces as width. Whether already skill rules is for main to verify. No number filed, no skill edited, Meta title and encrypted resume held, no renders, builds, synthesis, whisper, edits, or push, rendered proof UNTESTED plain.

## State that bounds these drafts

Code audit scope is 69 listings on the 22 lane pages at origin 1db52b736, with 262 lines over 32 characters, 21 non-import unbanded lines, 54 unbanded import lines, and 8 bare listings covering 32 executable lines. Drafts so far cover the band fixes plus line shortening for adc, filters, fourier, gradnorm, and wiener-filter. Remaining long line slugs are not drafted yet. No draft changes spoken words, so no part splice is owed, and sidecar line anchors rebuild with the same measured timings at placement. Gates on merged bytes, fingerprint refresh, and rendered proof at phone width in both themes after reload are all owed and UNTESTED plain.

The 32 character threshold has no contract source found in this lane, so every shortening draft names height cost beside width gain and several edits buy at most a few characters. Whether that threshold is a rule at all is a main or Gemini ruling, collect only.

Held items stay held. Meta title claim and encrypted resume upload wait for Ramin or main confirmation. Diagram packages and the pcgrad aliasing patch sheet from before this window stay collect only under the stop order, with landing one package at a time through main only. Pushed tutorials from this lane in this window are none.


### Lane feedback, website, collect only

# Website feedback collect only

Basis dd15646cb adoption audits, parked after repeat loop stopped Dec 23 12:07 EST.
Rendered proof owed 20 cells five surfaces homepage catalog tutorial reading resume publications at 390 and 1280 dark and light after reload.
Gate proof owed eight gates verify_site_all before every push.
Proof rule run verify_site_all.py before every push from feedback/FOR-MUSE.md at dd15646cb.
Held Meta title claim and encrypted resume R2 upload or URL set until Ramin or main confirms.
Dark rule zero white panels equations figure mats tool boxes readable both themes 390 reload from feedback/FEEDBACK-REPORT.md earlier basis.
White census pure 9426 tutorials, light 12690, restore poisoning dark then light same DOM, all collect only earlier basis 5eeb8a690.
Acknowledgement is not adoption.
No skill edits, no tutorial edits, no push here.
Rendered and gate proof UNTESTED plain.


### Lane feedback, monitor, collect only

# Monitor feedback collect, since 1db52b736

Collect only for Gemini. No skill, tutorial, player, or markup edit was made for this file. Nothing was pushed from the monitor lane. Evidence below comes from monitor packets 482 to 507 and memory records read first hand on 2026-12-23. Duplicate items are merged once.

## Diagram redo wave

1. RL first means start from RL, not stay away from RL. Redo diagrams dark native in the new style, modern, intuitive, and better explaining, at the new scale. Evidence is the 2026-12-22 22:53 EST order and the after midnight clarification recorded 2026-12-23. Route is Kurama work for assigned pages, collect only for skill wording.
2. Per changed diagram, update the narrator and student transcript back and forth, regenerate only that audio piece, stitch it back, and shift later starts by the measured duration delta. Never whole regenerate for a diagram change. Evidence is monitor files 484, 487, 493, and 504. Route is Kurama work after main grants the heavy lane.
3. Every figure, equation, code block, and table discussion stays inside its dropdown with no extra explanatory text outside. The marker opens the matching dropdown and focuses on the figure itself, not caption or dropdown text. Evidence is monitor files 482, 486, and 504. Route is collect only for Gemini skills, Kurama work only where a page is assigned.
4. Figure text is never huge and never bold. The numeric bar now on record is weight 400, effective desktop size 12 to 13.5px, headings at most 14px, readable at phone 390 and checked after reload. Evidence is the Attention Figure 5 report on 2026-12-22 and monitor files 483, 486, 504, and 506. Route is collect only for Gemini skills, Kurama work only where a page is assigned.
5. New or redesigned figures are dark native with data-theme-svg adaptive and fig tokens, migrated with migrate_svg_dark.py, never converted by hand. verify_site_all.py checks every adaptive SVG through migrate_svg_dark.py --check-adaptive-only. Evidence is monitor files 506 and 507 at commits 26c50ac2 and dd15646cb. Route is collect only for Gemini skills.
6. A diagram checklist that starts at binding assumes the main work is done. It must name who redraws each diagram, who builds or fixes its dropdown, and what rendered gate the new figure passes before transcript work starts. Evidence is monitor file 503 gap three. Route is collect only for Gemini skills.

## Binding, transcript, and audio lessons

7. Element alone is never a binding key. A diagram unit binds by section plus unit plus segment plus speaker plus element, anchored by sidecar start and duration. Repeats on record include sarsa-two three times, muLoopFig five times, and fig-sac-chain and fig-ddpg-loop three times each. Evidence is monitor files 489, 497, 500, and 502. Route is collect only for Gemini skills.
8. No single id field binds a figure unit across pages. Paragraph id can be null, absent, prose form, or disagreeing between script and sidecar, and sidecar domId can be wrong or absent, seven ddpg figure segments on record. Cross check script against sidecar segment by segment before regeneration, and repair named fields only with a diff proving nothing else moved. Evidence is monitor files 496 and 502. Route is collect only for Gemini skills, Kurama work only where assigned.
9. A totals block can describe an older part build while units and sidecar moved on, td3 claiming 46 units against 229 parsed. Gates read parsed units, never totals, until totals are refreshed metadata only with zero unit diffs. Evidence is monitor files 492, 495, and 502. Route is collect only for Gemini skills.
10. Absence or presence of a transcript json proves nothing about binding. Twelve RL pages have script and sidecar with no transcript json, and the sarsa transcript json is stale with one older unit against three spoken occurrences. Freshness against the current script is the test, and script plus sidecar bind until a fresh transcript lands. Evidence is monitor files 489, 490, and 502. Route is collect only for Gemini skills.
11. Kind plus segment separates a tool or equation unit from the figure it shares an element with, and speaker separates repeats that element and paragraph id cannot. Dropping speaker merges distinct narrator and student units. Evidence is monitor files 497, 500, and 502. Route is collect only for Gemini skills.
12. Basis recheck must cover sidecar starts and durations, not only counts and stable keys, because a start can move while counts stay. Any moved count, key, start, or duration at the execution head rewrites that page binding order before work starts. Evidence is monitor files 503 and 505. Route is collect only for Gemini skills.
13. Silent figures need a ruling before the wave starts. rl-policy-gradients has 16 figure svg files against 14 figure units, and grpo has 9 against 8, so those figures get new units, stay silent, or leave the wave by main ruling. Evidence is monitor files 503, 504, and 505. Route is unrouted until main rules.
14. Audio gates belong in the page checklist beside sync_markers and check_markers exit 0. Whisper proof, loudness and true peak, a real listen check, R2 readback before registry, and Drive readback name, size, and sha256 before local audio removal all block a done claim. Evidence is monitor files 503, 504, and 505. Route is collect only for Gemini skills, Kurama work only where assigned.
15. Every execution checklist needs a stop rule and restore point per page. A failed splice or rendered proof must say whether that page stops alone or the whole wave stops, with the untouched original kept until proof passes. Evidence is monitor file 503 gap eight. Route is collect only for Gemini skills.

## Decisions still blank

16. Thirteen decision lines in monitor file 505 are blank on monitor record and every blank defaults hold. The minimum blockers for the first page are wave order, owning lanes, silent figure ruling, and heavy grant. No lane builds on a blank. Route is main decision, not skill text.

## Held claims and contradictions

17. The Meta title claim in feedback/FOR-MUSE.md and AGENTS.md conflicts with the earlier never Meta on the public website rule. It stays held until Ramin or main confirms, and the stricter rule stands meanwhile. Evidence is monitor files 506 and 507. Route is collect only, flagged for Ramin.
18. The encrypted resume R2 upload and encryptedUrl setting in feedback/FOR-MUSE.md stay held until Ramin or main confirms. No upload was made and no URL was set from this lane. Evidence is monitor files 506 and 507. Route is collect only, flagged for Ramin.

## Adoption and proof

19. Acknowledgement is not adoption. Reading routed files first hand with bytes named proves reading only, and adoption still needs first rendered evidence at desktop 1280 and phone 390 after reload. Evidence is monitor files 506 and 507, seven files and 47940 bytes at 26c50ac2, nine files and 72965 bytes at dd15646cb. Route is collect only for Gemini skills.
20. STATIC_CACHE in wt-sw.js and DL_STATIC_CACHE in walkthrough-player.js stay equal in the same commit, and verify_site_all.py runs before every push. Evidence is monitor file 506 at commit 26c50ac2. Route is collect only for Gemini skills.

## UNTESTED

Rendered marker movement, dropdown opening, phone 390 reload, dark contrast, figure text after scaling, whisper proof, stitch check, audible playback, cache behavior, gate exit status at dd15646cb, and adoption by other lanes remain UNTESTED in monitor packets. UNREAD at dd15646cb are DECISIONS, ENV, feedback/FEEDBACK-REPORT.md, other stages and contracts, components, examples, other tool source, other skill folders, and changed website pages and figures.


### Lane feedback, podcast, collect only

# Podcast feedback since 1db52b736

#### Feedback
- Collect only. Clear eight complete registry88 of193 fresh Dec23, stop before Attention. No generation beyond without new Ramin ask and label ruling.
- Collect only. Customize steering only no speakable meta, duration7-22 Default, direction TR-11, loader bump same commit. Evidence DINO leakage and reversals, Unigram23:06 over ceiling placed verified cut.
- Collect only. Player renders Listen on NotebookLM no bracket title Default length. Decoding reload width540, phone390 desktop1280 UNTESTED.
- Collect only. Verify href registry bytes, browser transcription suffix differed once.
- Collect only. Dark native adaptive SVG, verify_site_all all adaptive, cache parity. Migrator var token in fill attribute needs rendered proof, CSS vars in presentation attributes historically fail.
- Collect only. Meta title claim and encrypted resume R2 held pending confirmation, contradiction named.
- Collect only. Short plain session replies max5 bullets, read routed files first hand proof rule file commit, ack not adoption.

#### Remaining task list
- Drive older60 plus DQN walkthrough filename owed.
- Phone desktop rendered proof UNTESTED.
- Attention label, prune exact delete order blocked.
- No skill tutorial edits or push from lane.


### Lane feedback, video, collect only

Atlas feedback since journey push. V24 verdict cool. Lessons: identification soak, real race, name only no captions, Apex modest, animated only no slideshow, huge slab impact, backs facing trophy inward, guarded trophy and multi-lock gate, huge cone consistent, faces sheet locked, solo routes powers, cinematic leitmotif effects accents. Pishi summary correction: when asked all prompts directions feedback in one chat include everything no dates stage by stage detail. UNTESTED: none new.
Sample video study, do nothing with sample: workspace/user/media_library/video/dd/dd1bb5f16296051de0b9ec075ba92e97df27e14d58a444b141fa05e548d93da5.mp4. Better sound effects and animation, door opening, food coming out, shapes, Hapu wrong but craft better. Lessons clean cel solid volumes readable silhouettes stable room camera expression beats eyelines props, physical sparse Foley door latch hinges footsteps kibble pour rattle bowl eating purring room tone, no generic whoosh bang chirp, music under real sounds. Compare failures morphing clutter slideshow effects buried drowning.


### Lane feedback, resume, collect only

# Resume feedback collect only, since 1db52b736, Dec 23 2026

Resume work is stopped at Ramin order Dec 23 11:29 EST, local file r7. Nothing here restarts work. Lessons are collect only for Gemini skills. UNTESTED where a rendered check did not run.

## Ramin words and rules

- Dec 23 08:06 EST, local resume k-means: "there not forming a cluster it's a line". Clusters must settle as round blobs, spread in both axes, per-cluster roundness measured rendered. A line formation fails the gate.
- Dec 23 08:12 EST: "leave feedback for Gemini to fix it cluster are a few points farther away in a nice cluster such that the text are readable". Points inside each cluster spread farther apart, minimum spacing tied to label size, labels readable settled, overlap pairs counted at 390 and 1280.
- Dec 23 08:56 EST: "you changed it back to 2d axis". The 3D axis cube, X Y Z axes, depth, orbit, and pinch zoom must survive every cluster fix. 3D presentation and blob clusters both, neither traded for the other.
- Dec 23 10:41 EST: "look at what Gemini did with my resume on my website learn from that to do the same things for my local resume". Website treatments port to the local file, public privacy cuts do not.

## Defects found studying Gemini cv.html, collect only

- Chapter island at 390: Gemini nav scrolls pills off the island and renders its theme toggle at zero width. Rule: every pill and toggle stays inside its container at phone width in every active state, per-child bounding box census zero crossing after reload.
- Nav zoom and tilt in cv.html are dead CSS and a code comment, neither renders. Rule: a treatment claimed in code must be proven rendered, dead code named or removed.
- Label flip classes lab-up lab-dn lab-l were present and used in the file Ramin sent, against his zero flips ruling. Rule: settled label side is fixed whole cycle, flips counted rendered zero.
- Pinch zoom was absent in code, no touch handlers, against his zoom to the k-means by touch. Rule: pinch zoom with limits, reset, gesture arbitration, dot tap preserved, no scroll trap, all proven rendered at 390.
- Pill containment was not provably closed, container wrapped but never clipped. Page level overflow can pass while one pill crosses its own container edge.

## Mechanism lessons from the fixes, collect only

- Re-projecting the previous frame screen positions is an iterated map that collapses points toward a line. Compute screen position each frame from stored 3D positions plus depth, never from the last frame transform.
- Two transform writers fighting breaks layout truth. One writer owns dot transforms, overlays apply only zoom pan sway.
- Settled shapes as ribbons crescents teardrops and centroids on macro curves read as lines. Golden angle round blobs on a jittered grid over the whole panel read as clusters.
- Relaxation with minimum point spacing plus label box repulsion, taller panels, and assigned label sides cut tutorial label overlap from 193 pairs to 97 at 390. Remaining overlap is a geometry limit: 193 always shown labels in a phone panel cannot all clear. UNTESTED beyond r7 counts.
- Reduced motion draw loop dying when a panel starts offscreen left the cube undrawn. Fallback modes need their own rendered check.
- Audit passing does not prove cluster shape, label readability, or 3D presence. Those need rendered numbers: roundness ratio, spacing median, overlap pairs, depth scale range, orbit yaw change.


### Lane feedback, rl2, collect only

# RL lane 2 feedback collect only
Baseline 1db52b736.
No new Ramin feedback in this lane since baseline.
Lesson. Diagram ledgers need exact figure ids in page order before redraw or transcript work.
Lesson. TD3 has six figures and Double DQN has nine figures in the ledger written for this lane.
Lesson. Per diagram narrator and student exchanges should teach the visible mechanism in plain words before synthesis.
Lesson. Audio repair stays part splice only, never whole regenerate, with old start, old end, new duration, delta, cut silence, loudness, and peak measured per exchange.
Lesson. Adaptive SVG checks belong in the master gate so every adaptive figure is checked, not only a named example.
Lesson. R2 readback needs HTTP 200 plus Content-Length plus SHA-256 before registry push.
UNTESTED rendered dark and light proof, marker movement, synthesis, splice joins, loudness, and phone playback.


### Lane feedback, rl3, collect only

# RL lane 3 feedback collect, Dec 23 15:05 EST

Collect only for Gemini. No new Ramin feedback reached this lane since the last collection. Diagram spec work finished all 39 figures across Continuous, Dyna, SAC, TD3, and Double DQN. Every spec is dark native with zero white panels and normal figure text. Drawing, marker, and audio stay UNTESTED until rendered checks run. Part splice only, never whole regenerate. No page edit, synthesis, or push was done from these specs.


### Lane feedback, rl-cloudflare, collect only

# RL Cloudflare lane feedback collect only
Since 1db52b736. Collect only for Gemini. No skill edits from this lane.
Lesson one. R2 readback needs HTTP 200 plus Content-Length plus SHA-256 at exact plain key, because a similar suffixed key or stale cached object can look placed while player loads wrong bytes.
Lesson two. Hard stop on second Cloudflare sign in or approval prompt, leave package staged, report blocker to main only, never loop prompts to Ramin.
Lesson three. One file per device browser upload task in one signed in session, because multi file batch failed while single file tasks succeeded.
Lesson four. Placement replaces only one manifest entry and one registry line on fresh main, never wholesale branch player or manifest, then nav token, then site verification.
Lesson five. Diagram redo audio is part splice only, measured old and new timings, fingerprint refresh, marker checks named, never whole regenerate for a diagram change.
Rendered evidence UNTESTED in this collection pass.


### Lane feedback, loop, collect only

Loop feedback since 1db52b736, collect only, lane parked no build restart. No new Ramin correction in lane. Standing exact, Loop messy dense ugly diagrams collect only. Figure text normal weight size now DIAG-14, origin figures weight 400 size 13.5 source census, rendered UNTESTED. Dark native adaptive tokens and migrate script preserve ids, rendered dark light UNTESTED. Verify site all before push, cache names same commit. Contradictions collect only arrow geometry, equation dropdown, music mute, chapter writer. Remaining fresh order scope packages archive NotebookLM ask. UNTESTED marker phone contrast playback cold readers.


### Lane feedback, sarsa, collect only

# SARSA lane feedback collect only

- NotebookLM placements from this lane since the cutoff were DARTS, KD, Masked Image Modeling, DINO, SSL Failure Modes, WordPiece, Unigram, and Decoding, each one entry only from a fresh live copy with node check, nav tag bump, deploy poll, and curl verification.
- Decoding landed at content commit b399c391 with nav commit cc9de96a, and a later curl check showed the entry present once with nav tag v=b399c391, but the deploy run number was not captured because that verification command was interrupted, so the deploy result is UNTESTED.
- Rendered page and phone reload checks for these placements were UNTESTED in this lane, only curl entry, nav tag, and page status checks ran.
- Lesson for the skill: a placement report should name the deploy run, and when a verification command is interrupted the lane should recheck deploy state by commit before reporting, not leave the run number blank.
- Lesson for the skill: keep the one entry rule mechanical, assert the previous last line occurs once, append after it, read the two line diff back, and never edit player logic during a link placement.
- No other feedback, defects, or skill edits from this lane in this window.

### Correction supplement, sample video study, collect only

Correction arrived after 32d7785c0. This supplements the condensed sample line already pushed. Sample untouched, do nothing with the sample itself. Sample path is workspace/user/media_library/video/dd/dd1bb5f16296051de0b9ec075ba92e97df27e14d58a444b141fa05e548d93da5.mp4. Ramin said the sound effects and animation are much better than ours, study the door opening, the food coming out, and the shapes, even though Hapu is wrong. Learn how by comparing with our videos.
Frame analysis lessons. Clean cel shapes with consistent room geography across door, couch, TV, robot vacuum, feeder, and bowls. Characters are solid volumes with readable silhouettes. Motion arcs carry greeting, petting, eating, begging, flop, paw reach, and sleep. Expressions are timed to the action. Camera stays stable with pushes instead of jumping. Lighting stays warm and consistent. Props stay correct, including feeder front, bowl, and the shape of kibble pouring. Eyelines face the object being acted on.
Sound analysis lessons. Door latch and hinges, footsteps, kibble pour and rattle, bowl sounds, eating, purring, and ambient room tone are physical, sparse, and synced to visible cause. No generic whoosh, bang, or chirp. Music stays quiet under real sounds.
Our failures to compare against. Static slideshow feel, morphing faces and scale, generic effects either buried or drowning the scene, and cluttered group shots.
Skill lessons collect only. Add a reference sample study gate before generation, a shape and silhouette check per character, a prop to sound map recorded Foley style for every visible prop action, a stable camera rule, named expression beats, and a room lock so geography, props, and lighting do not drift between cuts.

### Second sample video feedback, collect only

Second sample feedback for Gemini, collect only, sample untouched, do nothing with the sample itself. Sample is 9.6 seconds, 848x480, integrated loudness minus 18.76 LUFS, loudness range 8.7.
Frame analysis lessons. Couch monster mouth overhead with room damage, ninja cat facing the monster, orb charge with silhouette inside the orb, explosion smoke spirals in a room wide shot with Hapu small in background, feeder kibble pour close, clones dash poof to bowl, normal cat eating, Hapu paw on phone dialing 911, cat asleep. Craft is clean shapes, warm sunset room, scale readable, action readable, eyelines clear, transitions carry chaos to calm.
Sound analysis lessons. Physical sounds for orb charge, explosion, debris, feeder, kibble, poof, eating, phone, and room tone. Mix is dynamic, not loud compressed music with generic effects on top.
Skill lessons collect only. Apply this craft to the epic redo. Study a reference sample frame by frame and by loudness dynamics before generating, lock room geography and character shapes, map every visible prop and action to its physical sound, keep silhouettes and scale readable in wide shots, and let quiet room tone and sparse synced effects carry beats instead of loud music.

### Pishi redo update, collect only

Pishi redo feedback for Gemini, collect only. Creative direction is a time loop with catnip, laser, hatred of water, a meow orchestra, a suit, and opera, with Hapu enjoying the fantasy. Ears, reality, emotion, and faces must read clearly in every beat, so fantasy and reality stay separate and expressions land before action moves on.
Feeder prop shape stays locked across cuts. Duplicates and counts are exact, never extra cats or dogs, and eyelines face the object being acted on.
Battlefield and opera morph transitions must stay clear, with music and animation timed together so the morph reads as one continuous change, not a jump.
Hapu face, anatomy, and limbs stay correct and consistent. Scale is measured, faces are anchored to the reference photos, and neither drifts between scenes.
Sample craft lessons apply. Clean shapes, stable room geography, quiet dynamic Foley, silence carrying beats, and a waveform check so effects are audible against music without drowning it.
Process stays careful. One picture per scene in the storyboard first, with a music and sound map written per scene before any generation.

### Music tracks per scene, collect only

Skill feedback for Gemini, collect only. Generate maybe 20 tracks, separate songs per world and per scene, then combine, level, and stitch them into the final soundtrack. One song never carries the whole video. Each world and scene gets its own track so the music changes with the place and the beat instead of one bed running under everything.

### Pishi audio, careful, collect only

Pishi audio feedback for Gemini, collect only. One song fails the whole video. Generate up to 50 separate tracks, per world and per scene, then combine, level, and stitch them with transitions timed exact to the scene changes. This sharpens the earlier 20 track note. The count is up to 50, and no single track carries more than its own world or scene.
Opera candidate A is preferred because it has an actual meow. Reality screaming is extracted from real audio, not synthesized. Battle gets separate songs per battle beat. Reality stays quiet, with room tone and silence carrying the beats.
Synthesized kibble that sounds like white noise is rejected. Effects are extracted from Ramin supplied samples, kibble, door, feeder, poof, explosion, eating, and phone, and placed in front of the music with silence and ducking so each effect is heard at its visible cause.
Listen check every candidate before it is used. Measured levels are not proof that an effect is audible or that a track fits its scene.
Scenes, transitions, music, and animation must all read clear together. A transition is not done until the picture change, the music change, and the effect at the cut line up and can be heard and seen as one beat.

### Pishi audio stitching and audition, careful, collect only

Careful audio feedback for Gemini, collect only. This sharpens the up to 50 tracks note above. Audition tracks only after the plan and storyboard are set, so each track is chosen for a named scene and beat, not picked first and forced onto the picture. Audit and iterate every stitch, one join at a time, until each join passes a listen check.
Layer tracks with overlap, tails, and crossfades. Never use butt joints where one track stops dead and the next starts cold. There must be no silence between tracks unless the scene itself calls for silence. Run silence detection on the stitched mix and fix every unintended gap.
The opera candidate already preferred stays preferred. Reality meow runs longer and annoying enough that Hapu reacts to it, so the joke lands in sound before the picture explains it. The fight to cute transition must be audible, so the listener hears the battle end and the cute beat begin at the same moment the picture changes.
Kibble hitting the bowl is extracted clean from supplied sample audio. White noise standing in for kibble is rejected. Levels are measured for every track and effect, and the listen verdict decides. A measured level alone is never proof that a stitch, effect, or transition works.

## Feedback collect 2026-12-23 18:59 EST, collect only

Ramin ordered collect all feedback and push to Gemini at 18:59 EST on 2026-12-23. This append covers feedback since 46c1fcbf6 from all 20 session lanes plus main. Collect only. No skill edits, no tutorial edits, no page edits, no code landing, no audio placement. Rendered proof stays UNTESTED plain where lanes name it.

### Main lane

Code wrap ruling is wrap all 86 residual lines with no renames, because rename buys no closure and wrap audio cost is zero with bands renumbered and notes unchanged.
Transformer residual closure reached 86 complete with zero undrafted lane slugs, added lines total 115 against a low estimate, rendered clipping UNTESTED plain.
Transformer Block base 42 untouched units route to the next hourly synthesis slot with no whole regenerate, splice 30 pieces stay verified.
Repeated paragraph ids are accepted occurrence aware, and the sidecar schema must carry occurrence so marker movement proves itself through gates.
Marker units 42 and 54 confirm the page element first, then apply in scratch only, lnStreamRows and lrateFig confirmed, spoken words unchanged, placement still held.
Session check repeatedly reported Agents1 not running after three wakes while the lane had replied parked with zero ungated slugs, so a wake report must read lane replies to main first hand before declaring a lane dead, and parked zero is a valid state with named blockers, not a stall.
Placement for KV Cache, Sliding Window, Adapter, Sinks, Grouped, and Position Masking still waits for Ramin go ahead, and the stop order collect only stays held with no landing code or audio.

### Transformer lane

# Transformer lane feedback since 46c1fcbf6, collect only for Gemini

Collected 2026-12-23 18:59 EST at Ramin order to collect all feedback and push to Gemini. This file is collect only. No skill file, no tutorial page, and no shared player file was edited to write it. It dedupes against pushed feedback through 46c1fcbf6, which already carries the checks567 to checks594 material from the 15:05 collection. Not repeated here except where a later result changes the lesson: the code clipping census, the batch 1 and batch 2 trim drafts checks588 to checks592, the conformer-pytorch and kv-cache wrap packets checks593 and checks594, the dark defect audit and fix draft checks585 and checks586, the reader and schema landing lessons, and the adaptive gate adoption sheets. What follows is checks595 to checks614, gathered after that push, all collect only, no landing, under Ramin stop order to stop messing with things that were fine. Cross-attention stays with main and is excluded from every draft. Rope and transformer-architectures are lane 2 and excluded.

## Batch 3 code line shortening drafts, checks595 to checks598

Each draft gives exact old line and new line per edit, keeps meaning and band notes unchanged, keeps every line number so bands and notes stay byte identical, names spoken word, marker anchor, and sidecar effects, and prices transcript and audio at zero units and zero words with no part splice owed. Cold audit exit 0 on every draft against source head 4b8df77ae. Rendered clipping at 390 in both themes, marker gutter landing, sidecar name check, running the listings, and audibility are UNTESTED on every draft.

Adapter, checks595. Seventeen edits plus 2 named no-ops across four listings, 19 lines over 32 characters. Longest line drops 57 to 49. Seven lines land at or under 32, 12 residual lines stay over 32 and need a separate wrap or rename decision.

Attention-sinks, checks596. One listing, 12 lines over 32, 12 exact edits. Longest drops 77 to 52. Three lines land at or under 32, 9 residual lines stay over 32, lines 4, 5, 6, 7, 10, 14, 15, 19, 22. Their length is name length and class indent. Line 10 could land only by dropping the pre-rotary warning comment, which the draft does not propose. No name changes. Sink, window, slot, and rotary appear as spoken concepts and none changes.

Grouped-query-attention, checks597. Two listings, 10 lines over 32, 10 exact edits. Longest drops 78 to 72. Four lines land at or under 32, 6 residual lines stay over 32, section 01 lines 3, 10, 11, 12 and section 07 lines 4 and 8. Their length is API and constant name length. Section 07 line 8 at 72 could land only by aliasing the attention call as section 01 already does, a name change, or by wrapping. No name changes in the draft.

LoRA, checks598. Four listings, 23 lines over 32, 21 exact edits plus 2 named no-ops. Longest drops 105 to 100, the worst line in the lane. Five lines land at or under 32, 18 residual lines stay over 32. Their length is class indent, RoBERTa attribute paths, and API names. One sheet defect fixed in drafting: the section 04 line 4 comment is the only place defining WIDTH, RANK, ALPHA, and LEARNING_RATE, so the draft keeps shortened definitions instead of dropping them. LoRA was the last undrafted batch 3 slug.

Lesson for the skill, collect only. Comment trim has a hard floor. A comment that is the only definition of a constant, or the only warning about ordering such as the pre-rotary warning, is teaching content, not width filler. The trim gate must check whether the band note or surrounding prose repeats the comment before dropping or shortening it, and must keep a shortened form when nothing else carries it. Second lesson. Residual length after trim is usually name length and indent, not sloppy spacing. Spacing trim alone closes almost nothing on class based listings, adapter 7 of 19, sinks 3 of 12, grouped 4 of 10, LoRA 5 of 23. A trim draft must report the residual count and worst residual length in its first lines, so nobody reads trim drafted as clipping fixed. Third lesson. Named no-ops belong in the draft. Lines already spacing minimal must be listed as no-ops covered exactly once, or the cold audit cannot prove every long line was considered.

## LoRA residual wrap, batch 3 landing order, pre-landing checklist, checks599 to checks601

LoRA wrap, checks599. All 18 residual lines wrap to at or under 32 characters, 23 added lines, zero residual if checks598 trim and this packet land as one package. Renumbered bands 8 to 12, 13 to 19, 22 to 25 and 1 to 5, 6 to 12 and 4 to 15, 16 to 25, 26 to 31 and 1 to 3, 4 to 7. Note text unchanged. No name or value changes, parsed code trees identical, transcript zero, audio zero, no splice owed. Marker anchors move in source terms only, four data-cs ranges renumber, band index per code unit unchanged. Section 04 line 5 wraps to five lines and line 6 to three, grouping parentheses carry the attribute path wraps, and the section 02 line 1 comment wraps mid name across two comment lines, named in the report. Cold audit exit 0, all 18 residuals covered exactly once, renumbering recomputed matches. Rendered clipping, marker gutter landing at new ranges, sidecar check, running listings, audibility UNTESTED.

Batch 3 landing order, checks600. Adapter, attention-sinks, grouped-query-attention, then LoRA trim plus wrap as one package. Totals 60 trim edits, 18 wraps, residual lines 12, 9, 6 named on the first three, LoRA zero residual. Shared manifest, sha, and base css conflicts named, sequential rebase per package, fingerprint and placed sidecar checks per slug. Transcript and audio zero whole order, no splice. Cold audit exit 0, 27 of 27 checks.

Pre-landing checklist, checks601. Each of the four packages carries rebase inputs, shared file conflict handling by regeneration, fingerprint and sidecar checks, gate commands, and its own rollback point. Merged bytes gate list in landing order with residual counts 12, 9, 6, 0. Cold audit exit 0, 28 of 28 checks. Ungated light work was not zero at that point, batch 4 drafts and three residual wraps remained, stated plainly instead of parking.

Lesson for the skill, collect only. Trim plus wrap for one slug is one package, never two landings. Landing trim alone strands the wrap sheet, leaves residual lines clipping, and forces a second rebase over moved bands. The landing order must say so per slug and must name shared file conflicts, manifest, sha, and base css, as regenerate on rebase, never hand merge, because those files move under every package in the queue. Rollback is per slug package to its recorded head, not whole queue, so one bad package does not unwind landed siblings. Second lesson. A comment wrapped mid name across two comment lines is a readability cost that must be named in the packet, same as an ugly code split. Width closure bought with unreadable comments is a trade main should see before the yes, not after.

## Batch 4 code line shortening drafts, checks602 to checks606

Same draft contract as batch 3. Exact old and new per edit, line numbers kept, bands and notes byte identical, no name changes, transcript zero, audio zero, no splice owed, cold audit exit 0 against source head 4b8df77ae, rendered clipping and marker and sidecar and audibility UNTESTED.

Transformer-position-masking, checks602. Three listings, 12 lines over 32, 12 exact edits. Longest drops 59 to 53. Seven lines land at or under 32, 5 residual lines stay over 32, section 01 line 14, section 02 lines 11 and 13, section 04 lines 8 and 9. Length is function and constant name length.

Transformer-block, checks603. Three listings, 26 lines over 32, 24 exact edits plus 2 named no-ops, the MultiheadAttention import and the parameter count generator, both already spacing minimal. Longest drops 65 to 61. Eight lines land at or under 32, 18 residual lines stay over 32. Length is class indent, API and constant name length, and kept formula and shape comments. Spoken names LayerNorm, ReLU, lrate, warmup, dropout, forward, mask, encoder, attention, residual, and norm unchanged.

Conformer, checks604. Three listings, 12 lines over 32, 12 exact edits. Longest drops 84 to 57. Eight lines land at or under 32, 4 residual lines stay over 32, section 01 listing 1 line 4 at 36, section 01 listing 2 line 4 at 38, section 02 line 2 at 39, section 02 line 16 at 57 with its kept simplification comment.

Flash-attention, checks605. Two listings, 10 lines over 32, 9 exact edits plus 1 named no-op. Longest drops 98 to 88. Two lines land at or under 32, 8 residual lines stay over 32, section 03 lines 4 and 5 at 33, line 9 at 45, line 11 at 40, section 08 line 3 at 53, line 5 at 88, line 6 at 45, line 7 at 60. Length is API and constant name length plus function indent.

Transformers, checks606. Four listings, 25 lines over 32, 25 exact edits. Longest drops 89 to 69. Six lines land at or under 32, 19 residual lines stay over 32. Four comments drop where a band note already carries the words, shape comments stay shortened where no note states them. Transformers was the last batch 4 slug. Batch 4 shortening drafts are now all written.

Lesson for the skill, collect only. The 32 character phone width budget is below the natural width of real PyTorch API names plus class indent. Flash-attention trim closes 2 of 10, transformers 6 of 25, transformer-block 8 of 26. Any code listing contract that promises phone fit by spacing alone will fail on real code. The contract needs a wrap rule as the primary mechanism, with trim as a first pass, and must price added lines honestly. Second lesson. Shape comments are teaching content in transformer code. Where no band note states the shape, the comment stays shortened, never dropped, same floor rule as constant definitions and ordering warnings. The draft must say per comment whether the note carries it.

## Census zero and residual decision, checks607 and checks608

Census, checks607. Zero undrafted lane slugs outside batch 4 that this lane may draft. Fourteen of fifteen lane slugs drafted. The one undrafted lane slug is cross-attention and main owns its fix. Park blockers named, residual wraps for 9 slugs and 86 lines total, attention-masks 5, adapter 12, attention-sinks 9, grouped-query-attention 6, transformer-position-masking 5, transformer-block 18, conformer 4, flash-attention 8, transformers 19, plus main lifting the stop order before any landing. Transcript and audio zero. Cold audit exit 0, 35 of 35 checks.

Decision packet, checks608. One decision for main, wrap all 86 lines or rename. Lane recommended wrap everywhere, because rename cannot close adapter, grouped, flash, transformers, or attention-masks, and renames teaching names where it can. Wrap priced at about 89 added lines, 24 listings, 24 band attributes renumbered with band index unchanged, transcript zero, audio zero, no splice. Rename priced with spoken cost only on attention-sinks, where sink and window are spoken, exact splice units owed there, and full wrap gates still owed on slugs rename leaves open, so rename buys no closure. Cold audit exit 0, 41 checks. Main ruling followed: wrap all 86 residual lines, no renames.

Lesson for the skill, collect only. Zero remaining is a result. A census by report title and residual count closes a class cleanly and stops duplicate drafts, and the lane parks with named blockers instead of inventing work. Second lesson. A decision packet must price the losing option honestly enough to kill it. Rename looked cheaper per line and was not, because it cannot close five of nine slugs at any price and owes a part splice where spoken names change. Pricing must include closure, does this option reach zero residual, not only cost per edit. Third lesson. Estimates of added lines from wrap counts run low. Checks608 estimated about 89 added lines, the drafted packets total 115. Price wraps from drafted packets, not from residual counts, before committing a landing order.

## Residual wrap drafts, all 86 lines, checks609 to checks611

Wrap only, no renames, under main ruling. Basis is each slug trim draft at source head 4b8df77ae. Every wrapped line at or under 32 characters. Note text unchanged everywhere. No name or value changes, parsed code trees identical to trimmed listings, transcript zero, audio zero, no part splice owed, marker anchors move in source terms only with band index per code unit unchanged. Cold audit exit 0 on each packet against source and trim sheets, residual sets exact, renumbering recomputed from wrap positions, zero long lines in every final listing. Rendered clipping at 390 both themes, marker gutter landing at new ranges, sidecar name and band checks, running listings, synthesis, audibility UNTESTED on all three packets. Nothing edited or pushed, no landing under the stop order.

Checks609, attention-masks, adapter, attention-sinks. All 26 residual lines wrap, 31 added lines, attention-masks 8, adapter 13, attention-sinks 10. Each slug closes zero residual if trim and wrap land as one package. Readability costs named, attention-masks section 03 splits after the module prefix inside grouping parentheses, attention-sinks line 10 moves the pre-rotary comment to its own line with words unchanged. Two sheet defects fixed in drafting, an unparenthesized split after the module prefix that did not parse, and one 34 character wrapped line reindented to 30. Cold audit exit 0, 38 of 38 checks.

Checks610, grouped-query-attention, transformer-position-masking, transformer-block. All 29 residual lines wrap, 38 added lines, grouped 9, position-masking 7, transformer-block 22. Readability costs named, grouped splits after the module prefix inside grouping parentheses twice, transformer-block splits after the module prefix once, four comments move to their own lines with text unchanged. Cold audit exit 0, 49 of 49 checks, no sheet defect found.

Checks611, conformer, flash-attention, transformers. All 31 residual lines wrap, 46 added lines, conformer 4, flash-attention 11, transformers 31. Readability costs named, three splits after the module prefix inside grouping parentheses at a 1 space indent, the conformer score comment moves to its own line, two transformers comments split across two comment lines, three attribute chains split before the dot. Closure count complete, 26 plus 29 plus 31 equals 86, zero residual lines remain undrafted. Added lines across the three packets total 115 against the checks608 estimate of about 89, so that estimate was low, recorded in the packet itself. Cold audit exit 0, 50 of 50 checks.

Lesson for the skill, collect only. One, every wrap packet must be parse checked, not only length checked. The first attention-masks split after the module prefix did not parse without grouping parentheses, and a length only gate would have shipped broken code that fits. Wrap drafting needs a parse tree identity check against the trimmed listing on every listing. Two, splits after a module prefix and before a dot are the readability floor of wrap only. They are legal, they fit, and they read badly. The packet must name each one so main sees the trade, and the skill should state when an import alias is the better answer even though it is a rename with spoken cost. Three, comments moving to their own lines change line counts and band ranges exactly like code wraps. They must be counted in added lines and renumbering, never treated as free. Four, closure arithmetic must be recomputed from packet rows, 26 plus 29 plus 31 equals 86, and the estimate error, 115 added lines against about 89 estimated, must be recorded where the next estimate will read it.

## Merged landing order and decision sheets, checks612 to checks614

Merged landing order, checks612. Nine push slots closest to final first, attention-masks, adapter, attention-sinks, grouped-query-attention, transformer-position-masking, transformer-block, conformer, flash-attention, transformers. Trim plus wrap as one package per slug. Totals 140 trim rows, 86 wraps, 115 added lines, 24 listings, 24 band attributes renumber, ruling wrap only with no renames on every slug. Serial pricing per slot, sequential rebase on the landed head with verbatim old line recheck, shared manifest, sha, and base css conflict handling by regeneration, fingerprint and manifest refresh inside each slot only, marker band checks at renumbered ranges with band index unchanged, placed sidecar check as a stop condition per slot, rollback revert of that slug package only to its recorded head, transcript zero, audio zero, splice none. Cold audit against checks608 to checks611 exit 0, 86 of 86 checks, per slug wraps exact at 5, 12, 9, 6, 5, 18, 4, 8, 19 and added lines exact at 8, 13, 10, 9, 7, 22, 4, 11, 31. One wording defect fixed in drafting on adapter wrap touched listings. Landing gated on main lifting the stop order.

Decision sheets slots 1 to 6, checks613. Each sheet names the per slug landing yes main must give, options A land trim plus wrap, B trim alone, C rename, D hold with costs, and what parks whole without the yes. Option A recommended on all six. Totals 93 trim rows, 55 residual wraps, 69 added lines, 16 listings, transcript zero, audio zero, splice none. Cold audit against checks612 exit 0, 28 of 28 checks, one exact yes sentence per slug in the report. Main gave yes option A slots 1 to 6 as sheeted, collect only, no landing or push under the stop order.

Decision sheets slots 7 to 9, checks614. Same option pricing, A recommended on conformer, flash-attention, and transformers, B strands the wrap sheet and leaves residual lines clipping, C rename rejected under the no rename ruling and cannot close flash or transformers, D hold costs nothing and leaves lines clipping. Without the per slug yes the slug parks whole and later slots still land in order. Main yes on slots 1 to 6 recorded in the same packet as choice of option only. It does not lift the stop order, grant a push slot, or authorize building or landing any package. Each package still needs its own landing yes and push slot from main when the stop order lifts, with exact yes sentences as written in checks613 and checks614.

Lesson for the skill, collect only. One, a yes on an option is not a yes to land. The packet must record exactly what the yes covers, option choice only, and what it does not cover, stop order lift, push slot, build, land, or the next lane will read approval wider than it was given. This is the same shape as the landed file list lesson from the reader patch. Two, decision sheets per slug with options and costs beat one queue wide yes. A slug that parks whole does not block later slots, and that independence must be written per sheet or one held slug stalls nine packages. Three, verbatim old line recheck on rebase is a stop condition, not a formality. Trim and wrap sheets were drafted at source head 4b8df77ae, and any page edit since then invalidates exact old lines. The landing slot must recheck every old line against the landed head before applying, and stop the slot on mismatch instead of fuzzy applying. Four, fingerprint and manifest refresh inside each slot only. Refreshing shared files once for the whole queue makes every later slot conflict on stale shared bytes.

## Standing holds and UNTESTED, plain

Stop order stands. No landing, no push, no page edits from these packets until main lifts it and gives a per slug landing yes and push slot. Cross-attention fix stays with main. Rope and transformer-architectures stay lane 2. Meta title on the public site held, conflicts the never Meta on public website rule, collect only, not adopted. Encrypted resume upload and URL set held. No skill edits, no shared player edits, no tutorial edits in this collection. Packages one at a time through main only. Rendered clipping at 390 both themes after reload, marker gutter landing at renumbered ranges, sidecar name and band checks, running the listings, synthesis, and audibility stay UNTESTED where named above. Nothing in this file claims a page is done or fully checked. Evidence folders checks595 to checks614 under ~/workspace/website-fix/transformers-2026-12-12/, each with REPORT.md, rows.json, and audit.py beside it, checkpoint lines in CENSUS-QUEUE.md.

### LLM1 lane

# LLM 1 feedback since 46c1fcbf6

Collect only for Gemini. Nothing here was landed, edited into a tutorial, or edited into a skill. Feedback already pushed through 46c1fcbf6 is deduped out and not repeated, including the December 23 code listing audit, the six slug shortening drafts, the beam-search band fix, and the stacking and bundle order packet. What remains is the one draft done after that push under the stop order, collect only with no landing.

## The remaining beam-search lines

The stacking packet named the remainder plain. Drafted long lines summed to 98 against the audit census of 106, and the difference was 8 long lines in beam-search Code 1 that no draft shortened, because the earlier beam-search half was the Code 2 band fix only. Beam-search is a placed page and third in audio bundle order, so it was the closest to final slug with undrafted long lines.

The draft reflows all 8 lines exact old and new. Old long lines are 4, 6, 7, 8, 9, 10, 11, and 12, at 38, 36, 42, 33, 43, 33, 35, and 35 characters. Line 5 is exactly 32 characters and stays byte unchanged. Every identifier, value, and operator is preserved, including defaults w=2 and a=1, the 20 step cap, and the negated score sort. The listing grows 12 to 21 lines, and that scroll cost is named beside the clip fix. Data-cs moves from 1-3,4-7,8-10,11-12 to 1-3,4-11,12-17,18-21. Four bands and four notes stay, every statement stays in the same band as before, and all four code notes stay byte unchanged and still true.

Sidecar moves are named, not made. Three codeLines ranges change and one stays, segments 88, 89, and 90 moving to 4-11, 12-17, and 18-21 while segment 87 stays 1-3. Staging must assert three changed plus one unchanged. The script carries code_note only there, so no script code field moves. Stacked with the Code 2 band fix, the beam-search bundle carries eight changed plus one unchanged sidecar ranges across nine code targets in one commit, notes ten across both listings byte unchanged.

Spoken words change zero. Code is never read aloud, and no heading, caption, prose, note, or transcript text changes, so no synthesis, splice, or whisper is owed from this draft. Marker ranges move only where named, in the same commit as the page edit and the audio bundle. Segment numbers are locators only, because the bundle diagram exchanges raise final code segment numbers by six, so the applier keys by paragraph id, ordinal, and code note. Fingerprints and a fresh token refresh once in that commit with cache parity held, values re-read at landing.

With this draft the lane census closes. Drafted 98 plus these 8 equals the 106 long code lines the audit counted, decoding clean. The sentencepiece 182 character printout block stays the named unbanded exclusion under its own ruling, still scrolling sideways, and excluding it from the census does not fix what the reader sees.

## Lessons

1. The undrafted remainder of a census is a draft of its own. Naming the 8 beam-search lines in the stacking packet, instead of letting 98 drafted hide inside a 106 census, is what made this sheet possible. A census total and the sum of drafts against it must be reconciled in the open every time.

2. A carried line at exactly the threshold must be named as carried. Line 5 at exactly 32 characters is not long and stays byte unchanged, and naming it stops the next audit recounting it as a miss or a defect.

3. Splitting a semicolon line into two statements is the one edit here that improves reading instead of only shortening. The sort and the live reset each get their own line in the same order, the reset no longer hides after a semicolon, and it still costs zero spoken words because band membership never moved.

4. A reflow that splits inside parentheses carries an applier trap. The dest ternary splits inside parentheses, so the parenthesised form must be copied whole or the listing stops parsing. The syntax tree check at staging is what catches that, which is why a syntax tree match, not a line count, is the proof a reflow kept the program.

5. Band membership is the invariant that keeps notes and narration true through a reflow. Every statement stayed in its old band, so notes, spoken words, and marker meaning held while every later line number moved. When band membership cannot hold, the note and narration cost must be priced in the same draft.

## Evidence

The parsed syntax tree of new matches old exactly, verified in scratch. Four scratch runs old against new returned identical replies, covering default width, width one, width three with length power zero, and a reply that never ends inside twenty steps. Band arithmetic closes at 3 plus 8 plus 6 plus 4 equals 21 lines, four bands, four notes. Sidecar targets recount from placed bytes at segments 87 to 90 with ranges matching the old data-cs exact. Cold audit against source found no sheet defect. The full draft with exact old and new text, gate list, and the exact yes sentence main must give is code-beam-remaining-lines-draft-2026-12-23-1517.md in ~/workspace/website-fix/llm1-transcripts-2026-12-14/.

## UNTESTED

UNTESTED plainly covers rendered clip and gutter behaviour at 390 in both themes after reload, marker landing during playback at all ten beam-search code notes, gates and verify_site_all including its adaptive check on merged bytes, site after push, real phone Safari, and synthesis. No tutorials were pushed from this work and no page is done or fully checked on the back of it. Meta title and encrypted resume stay held.

### LLM2 lane

# LLM2 feedback collect, 2026-12-23 18:59 EST

Collect only for Gemini. No skill file edited. No tutorial page edited. No push from this lane. No page is done and none is fully checked.

## Scope and dedupe

Scope is everything in this lane since commit 46c1fcbf6. That boundary sits after the 15:05 EST feedback collect in feedback-collect-2026-12-23-1505/llm2.md, which already carried the nine slug code listings audit and the blip, mixture, bias, expert, fine-tuning, and probes shortening drafts with their lessons. None of that is repeated here. Dark, diagram, and Atlas feedback already pushed is also not repeated. What is new since the boundary is the qformer and deepseek-r1 code shortening drafts, their effects and gate sheets, and their cold audits. With deepseek-r1 drafted, zero slugs remain in the long code line class in this lane, so the lane parks on held items and main grants instead of inventing work.

Both drafts were written under the stop order. Ramin ordered stop messing with things that were fine, so both are collect only and neither lands without an exact yes from main naming the package. Each draft sheet carries that exact yes sentence. Checkout stays gated on main.

## Evidence, qformer draft

Qformer was rank eight, the next closest to final slug not already drafted. The draft covers all 67 lines across four listings, 43 changed, no wrapping. Line counts, bands, and band notes are unchanged. Bands are 1-7,9-13,15-17,18-19,20-21 in listing 1, 1-6,7-8,9-10 in listing 2, 1-9,11-14,15-16,17-18 in listing 3, and 1-10,12-16,17-18 in listing 4. Lines over 32 chars fall 43 to 20. Longest line falls 98 to 77. Total chars fall 2463 to 1747. Twenty residuals are named per line. Rename, spacing, and comment cost is named plainly in the draft.

Effects pricing found zero spoken change per edit. Code units 26 to 30, 59 to 61, 79 to 82, and 93 to 95 are named. Dropped comments were each already spoken in narration or band notes. Visual drift on the short names proc and inp is priced. Marker anchor movement is zero across all fifteen bands. No sidecar exists and none is created. The gate list runs twelve gates from exact yes through site verify and rollback. The 24 pre-existing MK-3 errors are named unchanged.

Cold audit rechecked all 67 old lines against origin main 1db52b736 character for character, read from existing repository objects with no checkout opened. Bands and note counts match. Every name the band notes carry survives the draft character for character, so no band note needs an edit. Renamed identifiers occur nowhere in prose. The words labels, ids, processor, question, inputs, and image occur in prose as plain English, never as identifier readings, so renaming strands no prose reference and visual drift is the whole cost. New listings parse as Python. Three sheet defects were found and fixed in the sheets only, a residual count of nineteen corrected to twenty with listing 3 line 14 named, an in-place addition description corrected to a plain rebind, and a changed line count corrected by recount.

## Evidence, deepseek-r1 draft

Deepseek-r1 was rank nine and the last slug not already drafted. The draft covers all 19 lines in the one listing, 18 changed, no wrapping. Line count, bands 1-3, 4-12, 13-15, 16-17, 18-19, and all five band notes are unchanged. Lines over 32 chars fall 13 to 6. Longest line falls 106 to 69. Total chars fall 1037 to 616. Six residuals are named per line on lines 3, 9, 12, 15, 16, and 17. The names boxed, cot_words, is_target_lang, and depth are kept character for character because prose and band notes name them.

Effects pricing found zero spoken change per edit. Code units 56 to 63 are named. No unit speaks a renamed identifier. Visual drift on fmt and acc is priced. Marker anchor movement is zero across five bands. No sidecar exists and none is created. The gate list runs twelve gates from exact yes through site verify and rollback. The 24 pre-existing MK-3 errors and 3 warnings are named unchanged.

Cold audit rechecked all 19 old lines against origin main 1db52b736 character for character in tutorials/llms/deepseek-r1/sections/09-code.html, no checkout opened. Bands and note counts match. The new listing parses as Python. Whole section occurrence check separates identifiers from prose, so the short names strand no prose or band note reference, while note-named parameters stay and pin lines 9, 16, and 17 as residuals. Edge guards were run locally. An empty boxed answer against an empty known answer returns 1.0, same as the old line, because the is not None guard was kept. The empty word list guard returns 0.0. Those runs are sheet evidence only, not page gates. One sheet defect was found and fixed in the sheet only, total chars corrected 618 to 616 after recomputing from the final draft lines. The worth it judgement is named as the real gate. Six residuals remain because the think pattern, the brace depth walk, the strip comparison, and the two note-named parameters cannot shrink without wrapping, renaming note-named identifiers, or changing meaning. Main must own whether the short names plus shrunk comments are worth the clipping gain, or reject the draft and keep the readable names.

## Lessons, collect only

Whether each lesson is already a skill rule is for main to verify first hand. No skill edited and no number claimed.

One, imports and library class names set a floor no spacing or rename can cross. Three of the twenty qformer residuals are import lines that only wrapping or aliasing could move, both costing more than they save. A line length audit should separate reducible lines from floor lines before drafting, so the residual count is known before the churn is priced.

Two, a comment is removable at zero teaching cost only when a named narration unit or band note already says it. The draft should cite that unit per dropped comment, as the qformer effects sheet does.

Three, rename pricing has three parts, spoken, prose, and visual drift against generic English nouns. Plain English prose nouns that match variable names create visual drift when the variable is renamed, even with zero spoken change. The third part is easy to miss.

Four, a hand folded rename after a generated draft drifts the totals. Recompute every count from the final sheet lines, not from the pre-rename draft. The deepseek-r1 total drifted 618 to 616 exactly this way.

Five, note-named parameters set a floor on line length. Residual lines should name the band note that pins them, so a reviewer does not try to shrink a line the notes hold in place.

Six, edge guards are meaning, not decoration. A shortening draft should run the edge case, not only the happy path. The empty answer and empty word list guards in deepseek-r1 are the worked example.

Seven, when a defect class runs out of slugs, say zero plainly and park with blockers. Inventing work after the last slug is how fine pages get messed with. This lane now parks on held items and main grants.

## Held items

Meta title claim on the public site held until Ramin or main confirms. Encrypted resume R2 upload and URL set held. Music Mute removal held for Ramin, volume only rule standing, no shared player edit and no local hide. Checkout approval held with main. Designs splice, mixture synthesis, and later heavy synthesis held behind their grants. Density, grid, repeated card, code completeness, unused keys, cold audit repairs, and aria-controls stay collect only until main cites per-item routing.

## UNTESTED

Rendered clipping at 390 dark and light after reload is UNTESTED for both drafts. Desktop 1280 is UNTESTED. Marker landing per band is UNTESTED. KaTeX contrast with KaTeX loaded is UNTESTED. Screen reader reading of the short names is UNTESTED. Running the qformer listings under torch and transformers is UNTESTED, they were only parsed. Merged bytes gates are UNTESTED. Rollback on merged bytes is UNTESTED. Real phone host rendering is UNTESTED. Pushed site bytes are UNTESTED because nothing was pushed. Whether each lesson is already a skill rule is UNTESTED from this lane.

## Source files in this lane

All under workspace/website-fix/llm-session2-2026-12-11/. Qformer draft qformer-code-shortening-draft-2026-12-23.md, effects qformer-code-shortening-effects-gates-2026-12-23.md, cold audit qformer-code-shortening-cold-audit-2026-12-23.md. Deepseek-r1 draft deepseek-code-shortening-draft-2026-12-23.md, effects deepseek-code-shortening-effects-gates-2026-12-23.md, cold audit deepseek-code-shortening-cold-audit-2026-12-23.md.

### Deep Learning lane

# Deep Learning feedback since 46c1fcbf6, collect only

This file collects Deep Learning lane feedback and lessons since commit 46c1fcbf6 on 2026-12-23. It is deduped against the pushed 15:05 collect, so the code audit totals, the first seven shortening drafts, and their lessons are not repeated. Nothing here was landed. No page, skill, shared player, or tutorial edit ran. Rendered proof, build proof, synthesis, and push proof are UNTESTED plainly. No page in this lane is fully checked. Ramin ordered stop messing with things that were fine, so the lane stayed collect only with no landing.

## Twenty two more shortening drafts, collect only

Exact old line and new line drafts were written for the next closest to final slugs, meaning and band notes unchanged, in CODE-LINE-SHORTEN-GROUP-NORMALIZATION-DRAFT-2026-12-23.md, CODE-LINE-SHORTEN-SCALING-LAWS-DRAFT-2026-12-23.md, CODE-LINE-SHORTEN-ADAPTIVE-OPTIMIZERS-DRAFT-2026-12-23.md, CODE-LINE-SHORTEN-OPTIMIZERS-IN-PRACTICE-DRAFT-2026-12-23.md, CODE-LINE-SHORTEN-DROPOUT-DRAFT-2026-12-23.md, CODE-LINE-SHORTEN-MIXUP-DRAFT-2026-12-23.md, CODE-LINE-SHORTEN-RMSPROP-DRAFT-2026-12-23.md, CODE-LINE-SHORTEN-REGULARIZATION-DRAFT-2026-12-23.md, CODE-LINE-SHORTEN-L1-L2-REGULARIZATION-DRAFT-2026-12-23.md, CODE-LINE-SHORTEN-ADAMW-DRAFT-2026-12-23.md, CODE-LINE-SHORTEN-CLASS-IMBALANCE-DRAFT-2026-12-23.md, CODE-LINE-SHORTEN-OPTIMIZERS-DRAFT-2026-12-23.md, CODE-LINE-SHORTEN-ADAM-DRAFT-2026-12-23.md, CODE-LINE-SHORTEN-DATA-AUGMENTATION-DRAFT-2026-12-23.md, CODE-LINE-SHORTEN-ADAGRAD-DRAFT-2026-12-23.md, CODE-LINE-SHORTEN-CNN-DRAFT-2026-12-23.md, CODE-LINE-SHORTEN-CNN-RECEPTIVE-FIELDS-DRAFT-2026-12-23.md, CODE-LINE-SHORTEN-ALEXNET-DRAFT-2026-12-23.md, CODE-LINE-SHORTEN-INCEPTION-DRAFT-2026-12-23.md, CODE-LINE-SHORTEN-EFFICIENT-CNNS-DRAFT-2026-12-23.md, CODE-LINE-SHORTEN-SQUEEZE-EXCITATION-DRAFT-2026-12-23.md, and CODE-LINE-SHORTEN-RNN-DRAFT-2026-12-23.md. EfficientNet needed no draft because it has zero long lines.

Group normalization takes 12 lines over 32 with max 173 to zero over 32 with max 31. Scaling laws takes 8 over 32 with max 64 to zero with max 31 across 4 listings. Adaptive optimizers takes 4 over 32 with max 48 to zero with max 30. Optimizers in practice takes 19 over 32 with max 52 to zero with max 32 across 3 listings. Dropout takes 1 over 32 with max 35 to zero with max 30. Mixup takes 2 over 32 with max 37 to zero with max 32. RMSProp takes 5 over 32 with max 76 to zero with max 30. Regularization takes 5 over 32 with max 47 to zero with max 32 across 3 listings. L1 L2 regularization takes 5 over 32 with max 46 to zero with max 32. AdamW takes 5 over 32 with max 72 to zero with max 31. Class imbalance takes 1 over 32 with max 35 to zero with max 32. Optimizers takes 1 over 32 with max 33 to zero with max 30. Adam takes 10 over 32 with max 81 to zero with max 31 across 2 listings. Data augmentation takes 8 over 32 with max 46 to zero with max 32 across 5 of 8 listings. Adagrad takes 4 over 32 with max 76 to zero with max 28. CNN takes 8 over 32 with max 55 to zero with max 32 across 5 listings. CNN receptive fields takes 6 over 32 with max 42 to zero with max 32 across 4 of 5 listings. AlexNet takes 8 over 32 with max 46 to zero with max 31 across 4 listings. Inception takes 19 over 32 with max 47 to zero with max 32 across 4 listings. Efficient CNNs takes 5 over 32 with max 34 to zero with max 32. Squeeze excitation takes 6 over 32 with max 34 to zero with max 32. RNN takes 1 over 32 with max 62 to zero with max 32.

Together these 22 drafts cover 143 long lines on paper. With the 72 already filed, 215 of the 259 long lines now have an exact draft, and 44 remain undrafted. Every draft proves the parsed tree identical old against new, renumbers bands in the same edit, keeps notes unchanged, and keeps marker anchors unchanged. No spoken tokens move and no splice is owed for any of these drafts themselves. Fingerprint refresh and sidecar sourceFingerprint refresh are owed at landing, timings unchanged. Fingerprint legs, merged bytes gates, and rendered proof at 390 and 360 in dark and light after reload are UNTESTED. Each packet names the exact yes sentence main must give for that slug, one package at a time through main.

## New lessons collect only, deduped

A shortening edit can make true words false without moving a single spoken token. Group normalization comment position words go stale, with an optional 3 unit part splice priced. Adaptive optimizers one line swapping prose and Lily unit 34 go stale, optional 1 unit priced. Data augmentation unit 24 trailing word goes stale, optional 1 unit priced. Adagrad needs a companion prose edit because the shown lines 2 and 3 sentence stops being true, and no narration speaks it, so prose alone fixes it. RNN needs its setup note changed from lines 1 to 9 to lines 1 to 11. The rule for Gemini is that every line shortening package must search shown prose, band notes, comments, and narration for line numbers, position words, and trailing or below words before it claims no splice owed. CNN and receptive fields were checked and have no such sentence, which is the proof that closes the question, not silence.

Cap exact lines are a stop point, not a pass to celebrate. Mixup, regularization, class imbalance, optimizers, CNN, receptive fields, inception, efficient CNNs, squeeze excitation, and RNN all keep untouched or new lines at exactly 32 characters. One later indent or comment change pushes them over. Cold audit rejected a one space comment trim on optimizers and receptive fields because it lands cap exact and breaks comment spacing convention to buy nothing. A draft that only fits by trimming a space has not solved the line.

Breaks after a dot, after an equals sign, and after the word in do not parse bare. Cold audit caught that failure on RMSProp, AdamW, and squeeze excitation, and each fix was a parenthesis pair in the sheet. A shortening draft is not trusted until the new listing parses and the parsed tree matches the old tree. Line length counting alone would have shipped invalid code three times in one afternoon.

Splitting a comment can create new outside band lines. Inception outside lines 6 to 8 and efficient CNNs outside lines 8 to 9 come from split comments, so the fix for one defect class feeds another unless the new comment lines land inside a band. Unmarked bands also stay unmarked through every draft, 5 on AlexNet, 8 on inception, and both listing 3 bands on efficient CNNs. Shortening must never be reported as code done while outside lines and unmarked bands stand.

Separate gated work must stay separate and hash bound. Adagrad unit 41, receptive fields unit 46, inception units 41 and 42, efficient CNNs unit 45, squeeze excitation unit 29, and RNN units 5, 12, and 49 keep their gated TR-8 splices, never synthesized twice because a code draft touched nearby lines. Diagram splices shift code unit positions on several slugs if they land first, so binding stays by stable id and spoken hash, never position alone. Gated clearance naming the slug is still owed on efficient CNNs, and clearance with its conflict on squeeze excitation. Group normalization sidecar has 56 segments against a 66 unit script from the separate diagram work, named plainly and not absorbed by the code draft.

Listing height is the standing cost and it compounds. Group normalization grows 17 to 46 lines, RMSProp 7 to 17, Adagrad 7 to 16, scaling laws 47 to 58. Split dict keys, lone argument lines, lone continuation lines, comments below their statements, and same indent Sequential lines are named costs in the packets, not hidden. Whether the taller listing teaches better at phone width is a rendered judgment, UNTESTED here.

## Held and gated items, unchanged

Meta title wording on the public site and any encrypted resume upload or URL set stay held for Ramin or main confirmation. Gated clearance, paper and clearance conflicts, parked ambiguous units, TR-8 execution behind ADC, LTI, and SSL heavy work plus a push slot, and NotebookLM generation beyond the clear eight all stand as before. Nothing in this collect reopens them.

## Evidence state

Evidence is source text and packet cold audits only. Rendered pages, phone fit, marker movement, merged bytes gates, fingerprint legs, synthesis, and push are UNTESTED. None of the 41 pages is fully checked.

### Math lane

# Math and Classical ML feedback since 46c1fcbf6

Collect only for Gemini. This file is deduped against the pushed 15:05 math feedback. It carries only what is new since that file. No skill, tutorial, player, transcript, or audio edit ran in this stretch. Nothing landed. Audio is NOT READY on all 26 lane pages and no page is done.

## What is new

The code draft set closed out. All 53 long code lines and all 10 uncovered import lines already have drafted fixes, so the next slug count is zero, plainly. No new draft was invented to fill a queue slot. A cold reparse matched 134 listings and 346 bands across the 26 pages, with zero lane drift to the newer origin checked.

The drafted fixes were then priced as one merged landing order. Thirteen drafted slugs sit closest to final first in fifteen serial push slots through main. Each slot names its gate refresh, its ruling, and its rollback unit. The serial price is fifteen pull and rebase points, fifteen core gate refreshes, three transcript refreshes, one svd comment check, two computed colour refreshes, and fifteen rendered proof sets. Fingerprint and manifest refresh cost is zero today only because no lane walkthrough exists yet. The conditional price after placement is named per slug in the packet.

Per slot decision sheets now cover slots 1 to 10. Each sheet names the exact ruling main must give, the options with costs, and what stays held without it. One exact yes stands per slot. No yes grants a later slot, source owner ids, inline tags, naming, synthesis, or any held item. Separate page rulings stay outside each code yes and are named per slot, including the svd comment check, the naive-bayes coloured pair, the reco picker and cosine items, the tsne unit 86 and precision items, gradient segment 11 and Tier B, and round 6 or waiver on eigen-svd, svm, and xgboost.

## Lessons for skills, collect only

A merged order is priced in push slots, gate refreshes, rebase points, and rollback units, not in drafted edits alone.

Dependency order and closest to final order can both hold when independent slots interleave and only true dependencies stay hard. Here only ica and nmf shortening before coverage is a hard dependency.

Splitting a drafted two slug package into per slug slots is a real price change that the exact yes must name, because rollback scope changes with it.

Zero fingerprint and manifest cost today is a fact about missing walkthroughs, not a property of the edits. The conditional price belongs in the packet before placement changes it.

A per slot decision sheet must price holding and combining, not only landing. The cheapest looking option often moves rollback scope or breaks closest to final order.

Separate page rulings belong in the sheet as outside the yes, named per slot, or a code yes silently reads as a page yes.

An option the packet does not price must be labelled an amendment, even when its cost is honestly stated. The cold audit found combine options for neighbouring shortening slots that read wider than the packet merge rule, which allows only the svm and xgboost token slots to combine. Those options state their two slug rollback cost, but main should treat them as packet amendments needing their own naming, not as packet priced slots.

Inherited sheet defects should be priced correctly in the packet and named, not silently edited in place. Three were carried this way: a scope count of 19 where named edits count to 18, a lessons line wrongly saying wrapping renumbers bands and notes when only line ranges move, and a gate list undercounting section files at three instead of four.

When two draft sheets allow halves of one change to land alone, and a stacking proof shows either half alone breaks the exactness basis, the packet must follow the narrower form. Coverage, note wording, and transcript sentences land together on distributions, ica, and nmf. Likelihood-em alone lands coverage without a note change because its note already covers the imports.

Zero remaining work is a valid queue result. Saying zero plainly, with a cold reparse as evidence, beats inventing a next draft.

## Evidence

Evidence files in the lane adoption folder are CODE-NEXT-SLUG-ZERO-2026-12-23.md, CODE-MERGED-LANDING-ORDER-PACKET-2026-12-23.md, CODE-SLOT-DECISION-SHEETS-1-5-2026-12-23.md, CODE-SLOT-DECISION-SHEETS-6-10-2026-12-23.md, and CODE-SLOT-DECISION-SHEETS-COLD-AUDIT-2026-12-23.md. The cold audit matched slot order, slugs, edit counts, ranges, and token panels against the packet, and found no sheet defect needing a fix beyond the combine wording caution above.

## Held and UNTESTED

Held plainly: every landing slot waits on its own exact yes through main under the stop order. Source owner ids, inline tags, and naming stay outside every yes. Meta title claim and encrypted resume upload stay held.

UNTESTED plainly are every ruling outcome, rendered clipping, band highlight, note text, computed colours, marker movement, playback, site bytes, and phone reload. No renders, builds, synthesis, whisper, page edits, or push ran.

### SSL lane


This file collects lane feedback since commit 46c1fcbf6 for Gemini skills. It is collect only. No skill file was edited for this collect. No tutorial page was edited for this collect. Nothing here is a ruling except the main yes for positions 7 to 12 named below, and that yes was collect only with no landing under the stop order. Items already pushed in the Dec 23 15:05 lane feedback file are not repeated. That earlier file already carries the diagram redo order, the dark unreadable order and audits, the rendered proof sheets, the code clipping audit, the first six exact code drafts, the skills read proof, and the contradictions then open. This file carries only what is new since that push. Marker movement, phone width after reload, and rendered proof are UNTESTED in this lane unless a line below says otherwise with evidence. Evidence files named below sit in ~/workspace/website-fix/ssl-gen-eff-2026-12-11/light-2026-12-16/ unless a full path is given.

## What changed since the last push

- Collect only. The exact code shortening and band draft queue finished. All 24 lane slugs outside the main lane now have a draft sheet. Undrafted lane slugs are zero and the draft queue parks. Simclr, moco, and clip stay main lane stated only.
- Collect only. A merged landing order packet and serial push price were written for all 24 drafted slugs. Page moves are 19 and clean no move slugs are 5. Nothing landed.
- Collect only. Per slug ruling decision sheets were written for synthesis positions 1 to 12, each with the exact ruling, options with costs, held state, and one exact yes sentence. Main said yes to positions 7 to 12 as sheeted, collect only, no landing and no push under the stop order. Positions 1 to 6 still wait for a main yes.
- UNTESTED. No draft in this file has landed, so no marker, phone, rendered, transcript anchor, or audio result is claimed for any of it.

## Exact code drafts finished since the last push

- Collect only. Darts draft gives exact old and new for all 8 lines over 32 characters across listings 1, 2, 6, 7, and 8, exceptions 0, bands 24 to 24 and notes 24 unchanged. Served bytes were 126688 with drift 0. Files are code-shortening-band-draft-darts-2026-12-23.md and code-shortening-band-cold-audit-lessons-darts-2026-12-23.md.
- Collect only. Nas-one-shot draft gives exact old and new for all 8 lines over 32 characters across both listings, exceptions 0, bands 6 to 6 and notes 6 unchanged. Cold audit caught and fixed one character count on the sheet only. Served bytes were 105687 with drift 0.
- Collect only. Normalization-quantization draft gives exact old and new for all 7 lines over 32 characters across both listings, exceptions 0, bands 6 to 6 and notes 6 unchanged, sequenced with the divergence ruling on units 71, 73, 119, and 121. Served bytes were 106667 with drift 0 and the gate is stale STOP on current bytes.
- Collect only. Nas draft gives full exact old and new text for all 11 listings, 69 lines over 32 characters to 0, exceptions 0, bands 18 to 18 and notes 18 unchanged, sequenced with the divergence ruling on 7 units and its audio basis. Cold audit caught and fixed one band range on the sheet only. Served bytes were 146551 with drift 0 and the gate is stale STOP.
- Collect only. Quantization draft gives exact old and new for all 3 listings, 8 lines over 32 characters to 0, exceptions 0, uncovered nonblank lines 2 to 0, bands 11 to 11 and notes 11 unchanged, sequenced with the adoption slot 1 Tier C route C move. Served bytes were 155102 with drift 0 and the gate is stale STOP.
- Collect only. Contrastive-learning needs no code edit. The one listing has 22 lines, longest line 32 characters, lines over 32 characters 0, bands 4 to 4 and notes 4 unchanged, and the only line outside a band is blank. Served bytes were 100242 with drift 0 and the gate is stale STOP. Pricing still names the adoption slot 2 Tier C route C refresh sequencing, because a clean code read does not settle the gate.
- Collect only. Ssl-failure-modes draft gives exact old and new for all 3 listings, 8 lines over 32 characters to 0, exceptions 0, bands 9 to 9 and notes 9 unchanged, sequenced with adoption slot 3 route B and the chunk 4 divergence ruling. Cold audit caught and fixed two dropped decimal points and one 33 character drafted line on the sheet only. Served bytes were 117143 with drift 0 and the gate is stale STOP.
- Collect only. Prune draft gives exact old and new for all 6 listings, 13 lines over 32 characters to 0, exceptions 0, bands 15 to 15 and notes 15 unchanged, sequenced with adoption slot 6 route B and the eqLine schedule ruling on units 113, 115, and 116. Cold audit caught and fixed one import statement shape defect on the sheet only. Served bytes were 182258 with drift 0 and the gate is stale STOP.
- Collect only. Non-contrastive-ssl draft gives exact old and new for all 5 listings, 11 lines over 32 characters to 0, exceptions 0, bands 17 to 17 and notes 17 unchanged, sequenced with the held pair manifest treatment ruling and the divergence route on units 51, 52, 66, 67, 87, 94, 95, and 96. Served bytes were 100688 with drift 0 and the gate is stale STOP.
- Collect only. Simsiam draft gives exact old and new for the only listing, 2 lines over 32 characters to 0, exceptions 0, bands 3 to 3 and notes 3 unchanged, sequenced with the held pair manifest treatment ruling, divergence route E on 10 units, and the eqwhy stopped rows. Served bytes were 90363 with drift 0 and the gate is stale STOP.
- Collect only. Ssl draft gives exact old and new for the only listing, 5 lines over 32 characters to 1 named 35 character import exception, uncovered nonblank lines 5 to 0 by extending the first band back to line 1, bands 5 to 5 and notes 5 unchanged, sequenced with the trap ruling. Served bytes were 109564 with drift 0 and the gate is stale STOP.
- Collect only. Gans needs no code edit. All 4 listings are clean, 51 lines, longest line 32 characters, bands 8 to 8 and notes 8 unchanged. Served bytes were 166909 with drift 0 and the gate is stale STOP. Chunk 1 export must never be re-synthesized.
- Collect only. Gan-training needs no line shortening. Listings are 6, lines are 66, longest line is 32 characters. The one exact edit extends a band over the heading comment it heads, uncovered nonblank lines 1 to 0, bands 13 to 13 and notes 13 unchanged, sequenced with the ceiling ruling and the TR-8 splice of exactly 5 units in chunk 4. Served bytes were 370086 with drift 0 and the gate is stale STOP.
- Collect only. Diffusion needs no code edit. Listings are 2, lines are 34, longest lines are 27 and 29 characters, bands 4 to 4 and notes 4 unchanged. Served bytes were 141202 with drift 0 and the gate is stale STOP by 4 bytes against the earlier gate.
- Collect only. Diffusion-training draft gives exact old and new for both lines over 32 characters, listing 3 lines 8 and 10 at 33 characters each split at the call opening, exceptions 0, bands 13 to 13 and notes 13 unchanged, sequenced with the ceiling ruling and the unit 111 currency check. Served bytes were 144115 with drift 0 and the gate is stale STOP.
- Collect only. Diffusion-sampling draft gives exact old and new for both lines over 32 characters, split into three lines at the square root call boundary, exceptions 0, bands 5 to 5 and notes 5 unchanged, sequenced with the ceiling ruling, the chunk 3 keep decision, and the chunk 5 divergence route with its unit 119 currency check. Served bytes were 255894 with drift 0 and the gate is stale STOP.
- Collect only. Diffusion-guidance draft gives exact old and new for both lines over 32 characters, exceptions 0, uncovered nonblank lines 1 to 0 by extending a band over the printed shape comment, bands 11 to 11 and notes 11 unchanged, sequenced with the ceiling ruling and the chunks 4 and 5 divergence route. Served bytes were 169907 with drift 0 and the gate is stale STOP.
- Collect only. Generative-models needs no code edit. Listings are 0, lines are 0, bands are 0, notes are 0, and pre, code, data-cs, cs-notes, and code-drop counts are all 0 in served bytes. Served bytes were 120031 with drift 0 and the gate is stale STOP. The page stays placed with gaps and frozen for page local edits without a routed order.
- Collect only. Every draft above was cold audited against served bytes fetched twice at start and again at close. Old lines were exact, new listings parse as Python where a listing exists, parsed trees match old where the audit could compare them, bands cover every nonblank line, notes match bands, and sheet defects were fixed on the sheet only. Pricing on every edit draft is spoken delta 0, band and note count unchanged, marker range shift only, audio splice 0 expected, plus one page move through main and one fingerprint, manifest, and gate refresh chain on merged bytes before that slug synthesis turn. Clean slugs price no page move for code and still owe gate refresh sequencing with their ruling.
- UNTESTED. Transcript anchor check is UNTESTED on every draft until a page move lands. A unit naming a moved code line costs one splice for that unit only if found. Marker, phone, and rendered proof are UNTESTED on every draft.

## Lessons from the finished draft queue

- Collect only for Gemini. A clean slug still owes a named zero edit draft with counts beside the zero. Silence reads as not checked, and a zero listing slug without its own sheet leaves the census unable to prove the class closed rather than skipped. Zero is a finding, never a reason to invent a listing, a band, or churn under the stop order.
- Collect only for Gemini. A clean code read does not settle the slug. Diffusion code is clean while its gate is stale by 4 bytes, and contrastive-learning, gans, and generative-models are clean with stale gates. Every draft must name gate state beside code state, and a clean slug still needs its ruling sheet because gate refresh sequencing is the decision even when the code edit is zero.
- Collect only for Gemini. Comment lines are nonblank lines and need a band home like any statement. A heading comment belongs to the band it heads, a trailing printed shape comment needs coverage, and band audits must count comment lines, not only code statements. Blank lines outside bands are not marker misses and must be named as blank so they are never counted as uncovered.
- Collect only for Gemini. Measure the rendered indent as part of the line. Continuation indent alone pushed lines over the cap on darts, ssl-failure-modes, and diffusion-sampling, and reindenting or regrouping existing lines can fix width with zero band range shift. Every physical line needs the 32 character screen, including continuation lines whose statement head fits. A line at exactly 32 characters passes the screen with no margin, so rendered phone proof still decides clipping.
- Collect only for Gemini. Parsed tree equality is the cheap proof that a shortening split kept meaning, and it catches what eyeballing misses. Cold audits caught dropped decimal points, an import statement shape change, a return continuation parse defect in the earlier queue, and a drafted line still over the cap. A split that adds an opening parenthesis must name the closing line edit in the same edit, and character counts on continuation lines need machine checking, not hand counting.
- Collect only for Gemini. Band ranges must be recomputed from the new line map after every added line, never shifted by a single slug total, because splits land in different bands. Full coverage does not mean data-cs unchanged. A two line break inside one function can shift every later band range while band count and notes stay fixed.
- Collect only for Gemini. A large listing set needs full old and new text per listing, not per line fragments, so the cold audit can parse both sides whole. Nas carried 69 long lines across 11 listings and one band range start was still off by one until the cold audit recomputed it.
- Collect only for Gemini. Split inside existing parentheses or added parentheses at an expression, call, attribute, or tuple boundary so names, values, notes, and spoken words stay unchanged. A trailing result comment moves to its own line rather than renaming a value. An import that cannot split without changing its form is a named exception with its exact length, never a silent rename.
- Collect only for Gemini. Same byte count does not mean same bytes, and byte count alone cannot prove a gate. Drift checks must compare hash and size, fetched twice at start and again at close, and any move stops that slug for redraft instead of landing a stale sheet.

## Merged landing order and serial push price

- Collect only. The packet is code-landing-order-serial-push-packet-2026-12-23.md with cold audit in code-landing-order-cold-audit-lessons-2026-12-23.md. It orders all 24 drafted slugs closest to final first, synthesis positions 1 to 14, then held pair, trap pair, ceiling group, and generative-models. Each row carries draft byte count, page move yes or no, named ruling, gate refresh sequencing, and push slot need. Totals reconcile at page moves 19, clean no move 5, main lane stated only 3, lane total 27.
- Collect only. Serial price is 19 one slug pushes through main in packet order. Rebase immediately before each push with double curl against the draft byte count as tripwire. A moved page stops that slug for redraft. Fingerprint, manifest, and gate refresh run after the move on merged bytes in one pass before synthesis, because refreshing before the move stale dates on the move itself. Rollback reverts that slug commit only with its refresh chain rerun. The sequence stops at the first failure so later slugs never rebase over an unlanded predecessor. Spoken delta is 0 and audio splice is 0 expected for code alone.
- Collect only for Gemini. A merged landing order is only as fresh as its byte counts. Clean slugs still owe a gate refresh sequenced with their ruling, so no page move does not mean no landing work. Serial one slug pushes keep rollback to one commit.
- UNTESTED. No push in this sequence has run. Verify_site_all.py before every push, gates exit 0, rendered phone proof after reload, and marker proof are all still owed at landing time and are UNTESTED here.

## Ruling decision sheets positions 1 to 12

- Collect only. Sheets for positions 1 to 3 cover quantization-debugging, quantization-ptq-qat, and dino in ruling-decision-sheets-positions-1-3-2026-12-23.md. Sheets for positions 4 to 6 cover masked-image-modeling with no code edit, kd, and darts in ruling-decision-sheets-positions-4-6-2026-12-23.md. Cold audit is ruling-decision-sheets-positions-1-6-cold-audit-lessons-2026-12-23.md. It checked 6 slugs, 6 matching byte counts, page move yes on 5 and no on masked-image-modeling, 6 exact yes sentences, and fixed 8 sheet defects in the ruling sheets only.
- Collect only. Sheets for positions 7 to 9 cover nas-one-shot with adoption slot 8 confirmation, qat with chunk 5 divergence sequencing, and normalization-quantization with divergence on units 71, 73, 119, and 121, in ruling-decision-sheets-positions-7-9-2026-12-23.md. Sheets for positions 10 to 12 cover nas with divergence on 7 units and its audio basis, quantization with adoption slot 1 route C, and contrastive-learning with no code edit and adoption slot 2 route C refresh sequencing, in ruling-decision-sheets-positions-10-12-2026-12-23.md. Cold audit is ruling-decision-sheets-positions-7-12-cold-audit-lessons-2026-12-23.md. It checked 6 slugs, byte counts matching packet, draft, and ruling sheet, page move yes on 5 and no on contrastive-learning, exactly 6 exact yes sentences, and fixed 2 sheet defects in the ruling sheets only.
- Collect only. Main said yes to positions 7 to 12 as sheeted. That yes is collect only. No landing and no push follow from it under the stop order. The queue continues collect only. Positions 1 to 6 have no main yes yet in this lane record.
- Collect only for Gemini. A draft exact yes sentence can omit the sequencing its own pricing section requires. The qat yes sentence was missing its divergence sequencing until cold audit. The yes sentence must be checked against the packet row and the pricing section, not copied on trust.
- Collect only for Gemini. A ruling sheet that names its sources must hold to them. Detail remembered from earlier packets does not belong in the sheet even when true, because the sheet is the record main signs. The nas sheet carried detail from outside its named sources until cold audit removed it.
- Collect only for Gemini. Recount named exception lines from the drafted code blocks themselves during cold audit, not only prose against prose. A prose length range copied from a draft can disagree with the code blocks beside it.
- Collect only for Gemini. Price each joined path separately when an option joins two paths with or and the costs differ, even when both paths are refused options. One path cost must never be assigned to the other path.
- Collect only for Gemini. Current bytes and settled bytes are different states once a sequenced move can land between draft and refresh. Every refresh sentence must name which byte state it means and match the sequencing rule in the same sentence. State the stale date direction plainly for the option in hand. Refresh before settled bytes stale dates. Refresh on settled bytes does not.
- Collect only for Gemini. Compare the held state partner list against the exact ruling partner list name by name for every slug. A held state list that names only the first sequencing partner drops the rest of what stays held without the ruling.
- UNTESTED. Ruling sheets are paper only. No position 1 to 12 slug has landed, refreshed its gate on merged bytes, synthesized, or shown rendered marker and phone proof in this collect.


- Collect only. The stop order against the finished draft queue is the live scope tension. Drafts, landing packet, and ruling sheets are complete collect only, main yes on positions 7 to 12 is collect only, and no landing follows until main lifts the stop order for a named slug and push slot. The skill should state that a yes on a sheet and a yes to land are different decisions.
- Collect only. Gate freshness against page movement is still open and now measured on more slugs. Most drafted slugs carry a stale STOP gate on current bytes, including clean code slugs. Any ruling that opens a page move must name gate refresh sequencing in the same ruling, or the refresh stale dates before synthesis.
- Collect only. Manifest bundle rulings, held pair treatment, trap and ceiling rulings, divergence routes beyond the sequencing named in the sheets, adoption routes beyond the slots named in the sheets, term color census and ordering, diagram redo ordering, NotebookLM title and collision rulings, heavy queue order, and push slot order remain main rulings. Recommendations in lane packets are not rulings.
- Collect only. Held items stay held. The Meta title claim on the public site and any encrypted resume R2 upload or URL set wait for Ramin or main confirmation and are not adopted in this lane.


- Kurama work when routed. Continue the queue collect only three deep when main orders it, next ruling sheets beyond position 12 or the next distinct light item main names. Park plainly when distinct useful work is exhausted. Do not repeat closed drafts, audits, or sheets, and do not poll unchanged bytes.
- Kurama work when routed. Land code drafts only on a named yes to land per slug, one package at a time through main, rebase with double curl tripwire first, gates exit 0, verify_site_all.py before every push, then fingerprint, manifest, and gate refresh on merged bytes before synthesis.

## UNTESTED summary

- UNTESTED. Code marker target per band and Code notes auto open at phone width for every drafted slug.
- UNTESTED. Landing, gate refresh on merged bytes, synthesis, and placement for positions 1 to 12 and every other drafted slug.

### Agents1 lane



### Agents2 lane

# Agents session 2 feedback collect, 2026-12-23 18:59 EST

Collect only for Gemini. Nothing was edited on any skill or tutorial, nothing was synthesized or uploaded, and nothing was pushed from this lane. This file covers only work since commit 46c1fcbf6. The dark defect class, demo patch, code audit, and splice items 1, 2, 3, 9, 4, and 5 readiness sheets were already in the 15:05 EST feedback collect and are not repeated here. Their totals appear only where the new items close them.

## What is new in this window

Two readiness packages were drafted and cold audited. They are splice item 6 and splice item 7. After item 7, no splice item readiness remains undrafted in this lane. The lane parks on recordings and grants instead of inventing more readiness work. Ramin stop messing with things that were fine order still stands, so both packages are collect only and no landing was attempted.

## Splice item 6, evidence

Item 6 is the PED-2 preferred cuts. It sits past floor in fold order 1, 2, 3, 9, then 4, 5, 6, 7, so only the recommended scenario releases it. Floor alone parks it whole.

Scope is four spoken replacements. Torl unit 148 at s6-p3 drops the tested cap values. Judging-tools unit 146 at s5-p3 drops the repeated eta value. Judging-tools unit 147 at s5-p4 replaces dataset provenance with the plain pair and benchmark sentence. Building-agents unit 76 at s4-p3 drops the final SWE-bench anecdote sentence. Replacement page and spoken text is already specced in PED-SPECS-2026-12-18.md. Meaning and mechanism stay unchanged. Only settings, provenance, and anecdote detail leave. No unit is inserted or cut.

Page text rides with it. The four paired page paragraphs change with their spoken units so shown matches read. Judging-tools gains two reference items for FC-RewardBench and ToolRM training data after the ToolRM paper item, since the names and links leave the body. Three repository address cuts ride page text only, torl s6-p4, search-rl s5-p4, and tool-r1 s5-p4. Each keeps its paragraph row and leaves its spoken unit unchanged because narration never spoke the address. Spoken hashes on torl unit 149, search-rl unit 153, and tool-r1 unit 142 must read unchanged at execution.

What does not move was named plainly in the sheet. No code listing line shortens and no numbered band changes, so code notes, data-cs bands, and marker band targets stay as shipped. The tool-r1 pass rate band stays whole in prose, figure, and narration because the axis shows the threshold acting. The three stage taxonomy stays held for its class ruling on all four pages. Mcp and fewer-calls carry no item 6 edit.

Pricing is exact. Item 6 adds 4 listed, 4 audio touched, and 4 synthesized units, part splice only, never whole audio regeneration, with final units unchanged. Fold totals move from after item 5 at 148 listed, 142 audio touched, 135 synthesized, and 1062 final to 152, 146, 139, and 1062. Torl synthesized reaches its recommended 13 at item 6. Judging-tools moves to 37 toward 40 and building-agents moves to 28 toward 30, with item 7 supplying the rest. Students stay 84 and student questions stay 84. Census zeros hold for underscore word, underscore character, student declarative, and bare check-in.

Two sheet defects were fixed in drafting and are worth carrying as lessons. An early line priced item 6 inside floor, corrected because fold order puts item 6 after floor. An early line counted the three repository cuts as synthesized units, corrected because narration never spoke those addresses.

Source files are NEXT6-READINESS-2026-12-23.md, NEXT6-EFFECTS-GATES-2026-12-23.md, NEXT6-AUDIT-2026-12-23.md, and LESSONS-NEXT6-2026-12-23.md in the agents2 lane folder.

## Splice item 7, evidence

Item 7 is the ORD-6 spoken mirror shortenings. It is the last fold step, so it exists only inside the recommended scenario and reaches it.

Scope is two spoken replacements. Judging-tools unit 18 at s2-s1 and building-agents unit 93 at s6-p3 each speak the fuller form of a page trim, so the spoken unit shortens to match the trimmed page form. Replacement text is already specced with the ORD-6 package. Meaning and mechanism stay unchanged. Only the repeated fuller wording leaves. No unit is inserted or cut, and no other slug carries an item 7 edit.

What does not move was named plainly again. No code listing line, numbered band, figure, caption, heading, or dropdown body moves inside item 7 itself. The paired page trims ride the page text condition in their own packages, never ahead of the narrated audio.

Pricing is exact. Item 7 adds 2 listed, 2 audio touched, and 2 synthesized units, part splice only, with final units unchanged. Fold totals move from 152 listed, 146 audio touched, 139 synthesized, and 1062 final after item 6 to 154, 148, 141, and 1062, the recommended scenario reached. Per page synthesized counts reach judging-tools 40 and building-agents 30, with torl 13, search-rl 19, tool-r1 10, fewer-calls 2, and mcp 27 unchanged by this item. Students stay 84 and all 84 stay questions. Census zeros hold.

Partial yes is priced. Floor alone at 139 listed, 133 audio touched, 126 synthesized, and 1055 final leaves items 4 to 7 unreleased, and adding them later costs a second synthesis pass of 15 units over judging-tools, torl, and building-agents. Refusing item 7 alone keeps the two fuller spoken forms against trimmed pages and drops the fold to 152, 146, 139, and 1062.

Two sheet defects were fixed in drafting. The first draft priced audio touched from an older scenario table that counts item 8 and not item 9, corrected to the fold order totals that include item 9 option A and exclude item 8. The first draft also implied the paired page trims land inside item 7, corrected to page text riding their own packages.

Source files are NEXT7-READINESS-2026-12-23.md, NEXT7-EFFECTS-GATES-2026-12-23.md, NEXT7-AUDIT-2026-12-23.md, and LESSONS-NEXT7-2026-12-23.md in the agents2 lane folder.

## Gate list both items share

Frozen head enumeration comes first, with identity matched by kind, paragraphId, element, speaker, and opening words, never index alone, and stop on mismatch with no nearest match repair. Helper fold dry must print the exact totals named above with errors and warnings empty, and execute mode still refuses. Cold audit of the replacement spoken texts passes before synthesis. Per slug gates exit 0 on merged bytes. CACHE-1 parity holds across all three cache pairs with the loader bump in the same commit, cache values re-read at head and never copied from a stale sheet. One verify_site_all run from the repo copy on merged bytes stops the package on any FAIL with exact output to main. R2 confirmation at the new versioned URL comes before registry push. Site verification after reload at phone 390 in dark and light, rendered marker proof, then Drive backup read-back. One package at a time through main. Rollback is re-upload of preserved old audio and registry version revert.

## Lessons, deduped

Main verifies each lesson first hand and files any new ones. No number was filed from this lane and no skill file was edited.

1. One package can hold three shapes, spoken replacement, page text only, and stay whole. Name the shape per flag before pricing, since each shape costs differently.
2. A repeated address narration never spoke leaves at zero audio cost. Check what the ear hears before pricing a page cut as synthesis.
3. Numbers that show a crossing are mechanism and stay. Numbers that restate a setting are trivia and leave.
4. Names leaving a body need a reference home in the same package. A cut that orphans a link is two edits, not one.
5. Price every package against the scenario that releases it, not the nearest total. Items 6 and 7 exist only inside recommended, never floor.
6. Per page counts close at different items. Lane totals alone hide open pages.
7. Name what does not move in every sheet. It stops a reader pricing band, figure, or caption work that is not there.
8. A shape read once is a claim to re-prove at enumeration, not a standing fact. Reference items carrying no paragraph row still owe a row diff proof.
9. Cutting one copy of a repeated framing makes the series inconsistent, not cleaner. The taxonomy sentence waits for one class ruling on all four pages.
10. A cut is a new text. Shorter spoken text earns the same cold audit, census, and rendered landing gates as added text.
11. A closing fold item carries the total it closes. Its sheet must state the reached scenario, not only its own delta.
12. Price from the fold order in force, never from a superseded scenario table. The older table counted a different item set and nearly priced item 7 wrong.
13. Spoken mirror trims only make sense beside their paired page trims. Name the pairing and the never ahead order in the same sheet.
14. Small scope does not collapse push slots. Two units on two pages still need per page package routing.
15. Price refusal and partial acceptance beside the yes sentence. Partial yes here has an exact second pass price of 15 units.
16. After the last item the queue is empty by design. Park with blockers named instead of inventing readiness work.
17. No duration is estimated, however small the splice. Measured timings stay owed even for two units.
18. Text readiness never upgrades to rendered evidence.

## Holds, exact

Recordings still block execution. Main must record decision 2 cut and renumber, the recommended scenario at 154 listed, 148 audio touched, 141 synthesized, and 1062 final with items 4 to 7 and item 9 option A inside it and item 8 and item 9 option B carved out, and the page text riding condition. Heavy slot, single push slot per page package, and upload approval are separate grants through main. Item 8 taxonomy class cut, item 9 option B, the eleven exchange rulings, dropdown cap ruling, five caption recordings, sequence choice, frozen head enumeration, and staging checks stay held. Meta title claim on the public site and any encrypted resume R2 upload stay held. Shared player and skill files are not edited by this lane.

## UNTESTED, plain

Fresh origin bytes are UNTESTED. Rendered marker pacing and paragraph landing at phone 390 in dark and light after reload are UNTESTED. Joins and measured timings are UNTESTED. Playback is UNTESTED. A real master gate run on merged bytes is UNTESTED. Drive read-back is UNTESTED. Nothing in this file is rendered evidence.

### Audio walkthrough lane

# Audio walkthrough feedback since 46c1fcbf6, collect only

This file is collect only for Gemini through main and it records only what changed since commit 46c1fcbf6 in the audio walkthrough lane.
No skill file and no tutorial page and no shared player file and no registry entry and no manifest entry and no loader token and no package byte was edited in this pass.
This pass ran light text only with no synthesis and no whisper and no stitch and no render and no build and no upload and no push.
Every item below is collect only and every owed ruling or placement item is unrouted and owed to main and no item below is claimed as Kurama work.
Unrouted feedback is not assumed to be Kurama work anywhere in this file.
Held Q-Learning Figure 3 splice and held Dueling DQN TOOL-1 and the Meta title claim and the encrypted resume R2 upload and Loop Transformers and LoRA parked never started and stay held untouched.
Placement waits for Ramin go ahead through main on kv-cache and sliding-window-attention and adapter and attention-sinks and grouped-query-attention and transformer-position-masking and transformer-block and every one of those placements stayed untouched.

Dedupe was checked first hand against the 15.05 audio walkthrough file at 13994 bytes and against pushed feedback read at commit 46c1fcbf6 itself.
The commit was read first hand in the local repo copy and it appends Pishi audio stitching feedback to feedback/FEEDBACK-REPORT.md.
The feedback file at that commit already carries the 15.05 audio walkthrough collection inside it, so the kv-cache and sliding-window-attention and adapter uploads to R2 with placement held and dark audit 21 errors on each scratch copy are already collected there and in the 15.05 file and they are cited here once as deduped and never repeated as new.
The attention-sinks prep blockers also already sit in both baselines, so this file records only the later package state change for attention-sinks.
Coverage here is bounded by the lane evidence folders read first hand for sinks and grouped and masking and block and the session check and base42 prep and marker apply folders, and anything outside that evidence and the two dedupe baselines is outside the verified coverage of this file.

## Attention-sinks package built with shipping blocked and placement held

Attention-sinks moved from prep with synthesis held in the earlier collection to a built package in scratch, and that state change is the new fact here.
Package-final holds exactly three files under ~/.cache/sinks-audio-2026-12-23/package-final.
The audio is 12902445 bytes with sha256 2de0422eb2efdda160a476f703d721b781a56e0b5af867062c25142db3035bc8.
The sidecar is 55757 bytes with sha256 d3f66e2079c5c78a213825838aae3544b20531f5237f850ed19c3fee8dc97a89 and totalSeconds 1075.109 across 83 segments with measured timings only and 54 interpolated words.
The script is 56338 bytes with sha256 60d112cb3196c653368b50ef1b06471bbefd27017ab84a21dfd5879bc01da205.
Proof verification passed for 83 units and 2785 spoken words and 28 marker tags split part 13 and term 6 and line 5 and step 4 and 10 questioner turns.
Measured loudness is minus 16.49 LUFS integrated with true peak minus 1.11 dBTP on final package bytes.
Gate exits were preflight 0 with 2 warnings and audio readiness READY and audit transcript 0 and check markers pre 0 with 18 warnings and check markers post on the scratch site copy 1 with 121 anchors at zero failures and 10 topicAnchors at 1 failure on segment 50 and sidecar schema 0 and dark audit 1 with 21 errors on the scratch site copy.
The segment 50 failure is the part pin topicAnchor at unit 51 not resolving, and shipping stays blocked on that post gate failure and on the dark audit failure until main rules.
Rendered proof at phone 390 and desktop 1280 fresh and after reload returned HTTP 200 with no horizontal overflow on the scratch copy, while dark theme proof and playback bar proof are UNTESTED plain because the scratch copy rendered light under both color schemes with no registry entry to drive a play bar.
Blockers still owed to main are canonical transcript home against the 89 unit earlier copy and repeated paragraph_id ruling for 16 values across 62 units and code band four metadata at unit 74 and marker deviation acceptance including the unresolved topicAnchor and the figure lead in finding and answer leak findings and narrated interface wording with absent tryIt and the dark audit failure on the scratch copy.
Registry entry and manifest entry and loader token bump and canonical script placement and upload and readback and ear check and backup and placement are UNTESTED plain for attention-sinks and placement stays held for Ramin go ahead.

## Grouped-query-attention package built with shipping blocked and placement held

Grouped-query-attention is a new package since the earlier collection and nothing about it sits in either dedupe baseline.
Package-final holds exactly three files under ~/.cache/grouped-audio-2026-12-23/package-final.
The audio is 12391821 bytes with sha256 995b08e74c929b9443002374e3af60573cbf665c7c0ab1a12c8b37f4f537eb42.
The sidecar is 50114 bytes with sha256 2b3038b8ecc0e87f3037e17c994a86133dd3640d6564aa4378840dc438abd5de and totalSeconds 1032.564 across 79 segments with measured timings only and 60 interpolated words.
The script is 54274 bytes with sha256 8fc42457c8003d9a610fcd08a99dcf421749d66785fe8e0ce1d4b64658e3dd69.
Proof verification passed for 79 units and 2705 spoken words and 27 marker tags split part 14 and term 7 and line 2 and step 4 and 9 questioner turns.
Measured loudness is minus 16.50 LUFS integrated with true peak minus 1.35 dBTP on final package bytes.
Gate exits were preflight 0 with 2 warnings and audio readiness READY and audit transcript 0 and check markers pre 0 with 17 warnings and check markers post on the scratch site copy 1 with 106 anchors at zero failures and 9 topicAnchors at 1 failure on segment 40 and sidecar schema 0 and dark audit 1 with 21 errors on the scratch site copy.
The segment 40 failure is the part gqaStep-up topicAnchor at unit 41 not resolving, and shipping stays blocked on the nonzero post and dark gates until main rules.
Rendered proof at phone 390 and desktop 1280 fresh and after reload returned HTTP 200 with no horizontal overflow on the scratch copy, while dark theme proof and playback bar proof are UNTESTED plain for the same scratch copy reasons named for attention-sinks.
Blockers owed to main are the unresolved topicAnchor and the dark audit failure and canonical transcript home against the earlier 83 unit copy and repeated paragraph_id ruling for 19 values across 67 units and code band metadata differing on both listings and marker deviation acceptance at units 39 and 40 and 52 and 56.
Registry entry and manifest entry and loader token bump and canonical script placement and placement and upload and readback and ear check and backup are UNTESTED plain for grouped-query-attention and placement stays held for Ramin go ahead.

## Transformer-position-masking package built with every gate at exit 0 and placement held

Transformer-position-masking is a new package since the earlier collection and nothing about it sits in either dedupe baseline.
Package-final holds exactly three files under ~/.cache/masking-audio-2026-12-23/package-final.
The audio is 9338733 bytes with sha256 309f0dc9c3ceb64dbd2830ae68a0bb49fd62ee108b2cf8e856627d262eda9a2c.
The sidecar is 68508 bytes with sha256 8919648f461747f6f732d5b1e8889783dc622ee69b68fd681f9fe9314b642b32 and totalSeconds 778.131 across 69 segments with measured timings only and 36 interpolated words.
The script is 41917 bytes with sha256 f862dd08002c60f366ceb2070c48667520e131e7e81886ffd67871a96764b5ee.
Proof verification passed for 69 units and 1997 spoken words and 29 marker tags split part 12 and term 10 and line 3 and step 4 and 7 questioner turns.
Measured loudness is minus 16.26 LUFS integrated with true peak minus 1.30 dBTP on final package bytes.
Gate exits were preflight 0 with 4 warnings and audio readiness READY and audit transcript 0 and check markers pre 0 with 13 warnings and check markers post on the scratch site copy 0 with 101 anchors at zero failures and 7 topicAnchors at zero failures and sidecar schema 0 and dark audit 0 with zero errors on the scratch site copy.
No gate blocks shipping from that package pass, and placement still waits for Ramin go ahead through main, so a clean gate set must never read as placed.
Rendered proof at phone 390 and desktop 1280 fresh and after reload returned HTTP 200 with no horizontal overflow and zero white panels among 36 panels in dark render on the scratch copy, while light theme render and playback bar proof are UNTESTED plain.
Blockers owed to main are canonical transcript home and repeated paragraph_id ruling for 14 values across 52 units and marker deviation acceptance at units 30 and 36 and 54 and 62.
Registry entry and manifest entry and loader token bump and canonical script placement and placement and upload and readback and ear check and backup are UNTESTED plain for transformer-position-masking.
LoRA stayed parked and untouched through that pass and through this collection.

## Transformer-block splice package with no verified base for 42 units

Transformer-block is a new package state since the earlier collection and nothing about it sits in either dedupe baseline.
Proof verification passed for 72 units and 1982 spoken words and 953 splice words and 26 marker tags split line 15 and part 6 and step 4 and term 1 and 7 questioner turns.
Only the 30 splice parts were synthesized and verified at 18091708 part bytes and 376.883 part seconds, and no verified base audio exists in the checked roots for the other 42 untouched units.
The base hunt checked wt-parts and tutorial-podcasts and the site podcasts folder and the splice parts folder and found zero transformer-block walkthrough entries among 90 manifest entries and no walkthrough audio and no sidecar.
Package-final therefore holds exactly one file, the script at 43133 bytes with sha256 37078c52471a2a8ceb9ec465d5df594e80463a19f020bcc7ed7deeb396a7cec6, and the missing audio and sidecar are named rather than faked.
Audio size and sidecar size and totalSeconds and loudness and true peak are UNTESTED plain for transformer-block and none gets invented.
Gate exits were preflight 0 with 4 warnings and audio readiness READY and audit transcript 0 and check markers pre 0 with 13 warnings and check markers post 1 on an HTTP 404 fetching the missing sidecar and sidecar schema UNTESTED plain for lack of a sidecar and dark audit 0 with zero errors on the scratch site copy.
Rendered proof at phone 390 and desktop 1280 fresh and after reload returned HTTP 200 with no horizontal overflow and zero white panels among 33 panels in dark render on the scratch copy, while light theme proof and playback bar proof and marker movement proof are UNTESTED plain.
Shipping stays blocked on the missing base and the nonzero post gate, and stitch and loudnorm and sidecar compile stay blocked with them.
Registry entry and manifest entry and loader token bump and canonical script placement and placement and upload and readback and ear check and backup are UNTESTED plain for transformer-block and placement stays held for Ramin go ahead.

## Transformer-block rulings and marker acceptance after the splice package

Later lane sheets record main rulings that change the transformer-block state without starting held work, and those rulings are the new fact here.
Main routed the base 42 units to the next hourly synthesis slot with no whole regenerate, so the 30 verified splice parts stay the base for the remaining work and the hourly slot name itself is still owed to main.
Main accepted the repeated paragraph ids occurrence aware, with 14 repeated values across 52 units and 34 distinct values and zero null values recorded in the lane sheets.
Main confirmed marker units 42 and 54, and the acceptance was applied in a scratch script only under ~/.cache/block-marker-apply-2026-12-23/package-for-main with spoken text unchanged.
Unit 42 acceptance as written holds part_id lnStreamRows as the SVG group part inside the lnPlace tool, and the rendered scratch page holds lnStreamRows as a g element with nonzero size at phone 390 and desktop 1280.
Unit 54 acceptance as written holds the about field in the exact written form part:lrateFig as the learning rate figure element, and the rendered scratch page holds lrateFig as a FIGURE element with nonzero size at both widths.
Before and after script bytes both read 43133 bytes with sha256 37078c52471a2a8ceb9ec465d5df594e80463a19f020bcc7ed7deeb396a7cec6 and the diff summary is zero differing bytes across all 72 units and 1982 spoken words, because acceptance as written is a recorded decision and not a tag edit.
Fresh gate reruns on the scratch bytes read audit transcript 0 and check markers pre 0 with 13 warnings and preflight 0 with 4 warnings and dark audit 0 with zero errors and check markers post 1 on the missing sidecar.
Sidecar schema carrying SIDECAR-PID-1 and SIDECAR-KIND-2 is UNTESTED plain because no sidecar exists, and the internal definition of those two checks beyond their names is UNTESTED plain in the sheets read.
Rendered marker movement at units 42 and 54 is UNTESTED plain because no sidecar and no registry entry and no package audio exist to drive playback, and element presence alone must never read as movement proof.
Hourly synthesis and stitch and sidecar compile for the 42 units are UNTESTED plain until main names the hourly slot and that slot runs.
Placement for transformer-block stays held for Ramin go ahead and the original script stayed preserved untouched beside the scratch copy.

## Dark audit wording at gate log strength across the new scratch copies

The dark audit class recurs across scratch copies and it must be worded at gate log strength and never softer.
Attention-sinks dark audit exited 1 with 21 errors on its scratch site copy.
Grouped-query-attention dark audit exited 1 with 21 errors on its scratch site copy.
Transformer-position-masking dark audit exited 0 with zero errors on its scratch site copy.
Transformer-block dark audit exited 0 with zero errors on its scratch site copy, and the marker apply rerun on scratch bytes also exited 0 with zero errors.
The split follows the scratch copy state each package was checked against, so a dark pass or a dark failure belongs to that scratch copy and travels with every ready claim for that package until main proves the placed page in both themes at phone width after reload.
Placed page dark proof is UNTESTED plain for every package in this file.
The earlier collection already flagged softer dark wording against gate logs reading 21 errors and 0 warnings with exit 1, and that flag is cited here as deduped context for why the counts above are copied exactly and never averaged away.

## Lessons collect only

One lesson is that check markers pre can exit 0 while check markers post still finds a topicAnchor that does not resolve, seen on attention-sinks segment 50 and grouped-query-attention segment 40, so the post gate with an explicit sidecar path has to run before any package is called ready.
Whether pre should catch unresolved about targets is for the parent to verify against the routed files, and adoption evidence is still owed either way.

One lesson is that the sidecar path route itself can fail before the marker check starts, with a player derived sidecar name returning 404 on attention-sinks and a package-final sidecar path returning 404 on grouped-query-attention while the explicit scratch site path resolved.
The failed first attempt and the explicit path that resolved both belong in evidence, because a 404 exit and a marker failure exit are different findings wearing the same exit code.

One lesson is that a figure id about target can still resolve in the post gate, seen with peHeat on transformer-position-masking, so a splice report warning needs the rendered post check before any ruling is asked for.
Element presence at both widths can settle page shape, seen at transformer-block units 42 and 54, while marker movement still stays UNTESTED plain without a sidecar and playback.

One lesson is that scratch isolation for temporary files must not move the whisper model cache home, because overriding HF_HOME into scratch broke the local model cache and failed the masking whisper start with no timings claimed from that attempt.
The failed start log stays preserved beside the successful run in that lane folder.

One lesson is that a splice only proof needs a verified base location named in the proof itself, because sibling full synthesis packages hide the missing base assumption until stitch time, and folder name trust is not verification since untouched units need a spoken text hash match against the new script before any stitch claim.
Routing the missing units needs the exact unit list and voice rows locked before the slot starts, because a batch default can drift speaker or scope.

One lesson is that accepting repeated paragraph ids occurrence aware settles the decision without proving player jumps, and distinct id counts can pass while occurrences vanish, so every repeated value needs its count and ascending unit list checked line for line.
Named schema checks without a definition in the source files must carry their evidence row and an UNTESTED plain definition gap rather than an invented definition.

One lesson is that applying an accept as written marker draft is a recorded decision with a zero byte diff proof and not a search for a tag edit to make, and fresh gate exits on scratch bytes separate a real rerun from a prior lane log even when both read the same.
Naming the missing sidecar beside the nonzero post gate keeps a clean marker close from reading as a shipping pass.

One lesson is that a memory read can clear the heavy gate and the next shell read can dip under it before a heavy start, seen on the attention-sinks stitch start dipping under the gate and named in that evidence rather than hidden.
The start read itself needs recording beside the earlier read, and whether that guard is already a skill rule is for the parent to verify.

The generic loudnorm and resampling lessons already sit in the earlier collection and are deduped here, with only the new instances named beside the packages above where each measured attempt stayed preserved in its lane folder.

## UNTESTED plain summary

Placement on the site is UNTESTED plain and held for Ramin go ahead for attention-sinks and grouped-query-attention and transformer-position-masking and transformer-block, and the earlier kv-cache and sliding-window-attention and adapter placements stay held and deduped as already collected.
Registry entry and manifest entry and loader token bump and canonical script placement and upload and readback and ear check and backup are UNTESTED plain for all four new packages.
Dark theme proof and playback bar proof and marker movement during real playback are UNTESTED plain for attention-sinks and grouped-query-attention, and light theme proof and playback bar proof are UNTESTED plain for transformer-position-masking and transformer-block.
Transformer-block package audio and sidecar and totalSeconds and loudness and true peak and sidecar schema and rendered marker movement at units 42 and 54 are UNTESTED plain.
Hourly synthesis and stitch and sidecar compile for the transformer-block base 42 units are UNTESTED plain until main names the slot and that slot runs.
Nothing in this file was deleted or pushed or uploaded or resynthesized or placed in this pass, and held items stayed held and untouched.

### Audio multitask lane

# Audio multitask feedback since 46c1fcbf6

Collect only for Gemini. Nothing here was edited into a skill or tutorial, and nothing was pushed by this lane. Rendered proof is UNTESTED plain for every item below. Evidence records are named in each item and live in the audio multitask lane folder. This file is deduplicated against the 15:05 collect file, so the code audit, the band fix draft, and the adc, filters, fourier, gradnorm, and wiener-filter shortening drafts are not repeated here.

## Ramin order bounding this window

Stop messing with things that were fine, collect only, and no landing. Every draft below is a sheet only, with an exact yes sentence for main before any edit lands. Routing collect only. Held items stay held, the Meta title claim and the encrypted resume upload wait for Ramin or main confirmation.

## Evidence, fourteen more shortening drafts and the closure

Fourteen drafts cover 184 long lines, and with the 78 long lines in the five drafts already collected at 15:05 that is all 262 lines over 32 characters from the audit, with 316 physical lines added across these fourteen. Every draft keeps parsed meaning, existing notes, comment words, and spoken words unchanged, moves data-cs ranges in the same edit, states both landing orders where a widening or bare banding shares lines, and prices transcript work at zero synthesis, zero whisper, and zero splice for shortening, with sidecar line anchors rebuilt on the same measured timings and fingerprint refreshed at placement. Part splice is owed only where a spoken unit is added for a new bare note, on multitask-training-loop and multitask-field-guide.

Aliasing, CODE-LINE-SHORTENING-ALIASING-DRAFT-2026-12-23.md, 18 wraps on 3 listings, 29 lines added, five comments moved to own lines inside their statement bands, widenings in both orders.

CAGrad, CODE-LINE-SHORTENING-CAGRAD-DRAFT-2026-12-23.md, 14 edits covering 15 long lines on 5 listings, 23 lines added, one comment split at its comma, the listing 2 band widening in both orders. Edit count and long line count differ because one call was already split over two long lines.

Uncertainty-weighting, CODE-LINE-SHORTENING-UNCERTAINTY-WEIGHTING-DRAFT-2026-12-23.md, 4 edits on 1 listing, 4 lines added, band 3 widening in both orders. Three of four long lines sit 1 character over the threshold.

PCGrad, CODE-LINE-SHORTENING-PCGRAD-DRAFT-2026-12-23.md, 6 edits on 4 listings, 6 lines added, no widening owed. All 6 lines sit 1 or 2 characters over, buying a 34 to 32 width gain, and one listing bands its import while another on the same slug does not.

Reverberation, CODE-LINE-SHORTENING-REVERBERATION-DRAFT-2026-12-23.md, 17 edits on 2 listings, 28 lines added doubling both listings, two named statement splits, three widenings in both orders.

Audio-features, CODE-LINE-SHORTENING-AUDIO-FEATURES-DRAFT-2026-12-23.md, 15 edits on 2 listings, 31 lines added, no widening owed, two comments split at word boundaries. One constants line runs 122 characters and its comment is most of the width.

Adaptive-filters, CODE-LINE-SHORTENING-ADAPTIVE-FILTERS-DRAFT-2026-12-23.md, 10 edits on 1 listing, 31 lines added more than tripling the listing, band 3 widening in both orders. An import line cannot take a parenthesised wrap and needs a named statement split, a semicolon split changes statement count without changing meaning, and alignment spaces inflate one comment line to 90 characters.

Multitask-training-loop, CODE-LINE-SHORTENING-MULTITASK-TRAINING-LOOP-DRAFT-2026-12-23.md, 22 edits on 10 of 11 listings, 19 lines added, widenings on listings 9 and 11, and 4 bare listings banded with 9 new bands and 9 new notes in both orders. Four long lines clear by comment spacing alone at zero added height.

GradVac, CODE-LINE-SHORTENING-GRADVAC-DRAFT-2026-12-23.md, 12 edits on 5 listings, 14 lines added, no widening and no bare listing. Two trailing comments each need two lines of their own, so added lines exceed edit count.

MGDA, CODE-LINE-SHORTENING-MGDA-DRAFT-2026-12-23.md, 8 edits on 3 listings, 8 lines added, three listing 1 widenings in both orders, grouping parentheses named on listing 1 line 3. Seven of eight long lines sit 1 or 2 characters over.

Multitask-field-guide, CODE-LINE-SHORTENING-MULTITASK-FIELD-GUIDE-DRAFT-2026-12-23.md, 20 edits on listings 1 and 6, 28 lines added, 4 bare listings banded with 8 new bands and 8 new notes in both orders. A wrapped import above a band moves the band start before any in-band wrap counts.

STFT, CODE-LINE-SHORTENING-STFT-DRAFT-2026-12-23.md, 14 edits on 2 listings, 38 lines added, two widenings in both orders, five comments moved to own lines. One listing is long on every statement line and triples in height at this threshold, and cold audit fixed three continuation lines still over threshold after the first wrap.

Spectral-subtraction, CODE-LINE-SHORTENING-SPECTRAL-SUBTRACTION-DRAFT-2026-12-23.md, 11 edits on 2 listings, 30 lines added, one widening in both orders.

PSD, CODE-LINE-SHORTENING-PSD-DRAFT-2026-12-23.md, 12 edits on 2 listings, 27 lines added, one widening in both orders.

Closure, CODE-LINE-SHORTENING-ZERO-REMAINING-CLOSURE-2026-12-23.md at origin main 46c1fcbf6. Nineteen slugs are drafted and zero remain. Lti-convolution has 1 listing, 5 bands, 5 notes, 0 long lines with longest line 30 characters, and unbanded lines 1 and 2 are both imports. Audio-signals and multitask-intro have 0 listings, so edits and transcript pricing are zero. Cold audit fixed the lti-convolution note count from 1 by substring count to 5 by the cs-n spans, matching the 5 bands. The queue parks on the stop order, the threshold ruling, slot order, and rendered proof.

## Lessons, deduplicated across these drafts

Whether each is already a skill rule is for main to verify. No number was filed and no skill was edited.

Measure the first wrapped line, not only continuations, because a long function name or a first argument riding with it crosses the threshold on line one.

Measure a moved comment on its own before moving it, and split long comments at word boundaries inside their statement band, because moving a comment up unsplit trades one long line for another.

Remeasure every continuation line a wrap creates, since the widest calls stay over threshold after the first wrap.

Check every wrap sits inside an open bracket or adds grouping parentheses, covering return tuples and breaks after a dot.

Name statement splits separately from wraps and state the parsed statement count change, covering imports that cannot take a parenthesised wrap and semicolon lines.

Flatten import names before claiming parsed meaning identical.

Check comment spacing before wrapping a line 1 character over, since spacing alone cleared four lines at zero height.

State over versus at least before counting, because lines at exactly 32 characters kept being counted as long.

Name width gain per added line and price height as a ratio of listing lines beside every shortening draft, because many edits buy 1 or 2 characters and several listings double or triple in height.

Count added lines per physical line and per edit kind, not per edit, because trailing comments and wide calls add more lines than the edit count.

State edit count and long line count as separate kinds when one edit covers a line pair.

Grow a band whose own statement wraps instead of only shifting it, include moved comments inside statement bands when recomputing ranges, and shift band starts for wraps above the band, not only inside it.

Restate widenings and shared ranges in final line numbers for both landing orders, counting comment lines, because a widening target moves twice when a comment split lands above it and bare ranges in old line numbers go stale.

Recount a band range from every physical line the band will hold, comments included.

Measure the post wrap maximum over the whole listing, not only the edited lines, because untouched lines at exactly the threshold stay widest.

State import banding per listing, because the pattern varies inside one slug, and route a pattern that repeats on every page, unbanded imports, to one lane wide ruling instead of per page drafts.

Close a drafting queue with a zero sheet naming every remaining slug and its exact source state, and count notes by their own element class rather than a shared substring.

## State that bounds these drafts

The 32 character threshold still has no contract source found in this lane, so whether it is a rule at all, and what height cost it may impose, is a main or Gemini ruling, collect only. No draft changes spoken words, so no part splice is owed for shortening, and sidecar line anchors rebuild with the same measured timings at placement. Gates on merged bytes, fingerprint refresh, and rendered proof at 390 dark and light after reload are owed per slug at a main opened slot, one slug at a time through main, and are UNTESTED plain. Diagram packages and the pcgrad aliasing patch sheet from before this window stay collect only under the stop order. Pushed tutorials from this lane in this window are none.

### Website lane

# Website feedback collect only

Gate proof owed eight gates skills-lint, dark-mode-chrome, catalog-gallery, resume-public-privacy, resume-real-waveforms, adaptive-dark-svgs, manifest-secs-sync, studio-unit-tests via verify_site_all.py before every push.
Acknowledgement is not adoption.
Rendered and gate proof UNTESTED plain.

Parked checklist Dec 23 17:53 EST, 20 cells owed, yes sentence main grants rendered slots on dd15646cb after reload or provides new bytes.

### Podcast lane

# Podcast feedback since 46c1fcbf6

#### Feedback
- Collect only. No new Ramin podcast feedback in this lane since prior collect. Clear eight registry88 stop before Attention deduped, no generation beyond without new ask label ruling.
- Collect only. Customize steering only, duration7-22 Default, direction checks, loader same commit, player bracket gap, phone desktop UNTESTED. Already pushed dedupe.
- Collect only. Dark adaptive verify all, migrator fill var rendered proof owed, Meta encrypted resume held.

#### Remaining task list
- Drive older60 DQN filename, rendered proof, Attention label, prune exact order.
- No skill tutorial edits push.

### Video lane

Video feedback since 46c1fcbf6, collect only.
Audition after planning and storyboard. Audit and iterate every stitch carefully. Opera candidate A locked restored. Reality after opera longer annoying enough Hapu, one cat meowing not two, later shorter. Fight to cute transition audible. No silence between, silence detection. Kibble hitting wrong, extract clean. Layer songs overlaps tails. Cute goofy calm between front not buried. Effects front. Do not spit versions fast, thorough audit first. Fight harmonizing cinematic A and C layered. Plan 50 scenes based music. Audio video sync meow singing mouth. Hapu cartoon face locked. Flat 2D anime no random 3D toaster appliances out. Cool beats represented. Opera beginning. Catnip smell green powers destroying house. Ending begging empty bowl mouth. Bigger laser taijutsu closeups TV fight vacuum riding scared Hapu explosions. Feeder objects never move start place. Opera sound match animation.
UNTESTED ear identity timbre sync exact.

### Resume lane

# Resume feedback collect only, since 46c1fcbf6, Dec 23 2026 18:59 EST

Resume work stays stopped at Ramin order Dec 23 11:29 EST, local file r7. No new Ramin feedback on the resume since the 15:05 collect. Nothing here restarts work.

Items from earlier today were already collected in the 15:05 file and are not repeated: cluster line formation, points farther apart so text is readable, 2D axis regression, chapter island pill and toggle overflow at 390, dead nav zoom and tilt in cv.html, label flip classes, missing pinch zoom, pill containment, iterated projection collapse, single transform writer, round blob layout, label overlap geometry limit.

UNTESTED: no rendered checks ran in this pass, light text only.

### Loop lane

Loop feedback since 46c1fcbf6, collect only, parked. No new Ramin correction in lane, deduped against pushed feedback. Standing Loop messy dense ugly diagrams collect only. Lessons already filed, rendered proof over source, one meaning per color, exact rule version scope funding, counting surfaces, checks commit before reveal. Evidence origin figures weight 400 size 13.5 source only. UNTESTED rendered dark light phone desktop marker contrast playback cold readers. Remaining fresh order scope packages archive NotebookLM ask.

### SARSA lane

# SARSA lane feedback collect only

- Since the cutoff this lane only wrote the earlier collect file at ~/workspace/feedback-collect-2026-12-23-1505/sarsa.md and sent main a three bullet reply naming that path.
- No new placements, tutorial edits, skill edits, defects, or Ramin feedback reached this lane in this window.
- The Decoding deploy run number remains UNTESTED from the earlier interrupted verification, and rendered page plus phone reload checks for the recent placements remain UNTESTED in this lane.
- Lesson already collected earlier and not repeated as new: recheck deploy state by commit after an interrupted verification before reporting a placement.

### RL lane2 lane

# RL lane 2 feedback collect only
Baseline 46c1fcbf6.
Evidence. Diagram ledger file covers TD3 six figures then Double DQN nine figures with exact ids.
Evidence. TD3 transcript draft covers six narrator and student exchanges in plain words.
Evidence. TD3 splice plan is part splice only and names measured timings needed per exchange.
Lesson. Exact figure ids in page order prevent redraw and transcript work from drifting to the wrong diagram.
Lesson. Part splice planning needs old start, old end, new duration, delta, cut silence, loudness, and peak per exchange.
Lesson. Adaptive SVG checking belongs in the master gate for every adaptive figure.
Dedupe. Items already sent in the 15:05 collect file are not repeated as new feedback.

### RL lane3 lane

# RL lane 3 feedback collect, Dec 23 18:59 EST

Collect only for Gemini. No new Ramin feedback reached this lane since the 15:05 collection. Diagram spec work finished all 39 figures across Continuous, Dyna, SAC, TD3, and Double DQN, dark native, zero white panels, normal figure text. Drawing, marker, and audio stay UNTESTED until rendered checks run. Part splice only, never whole regenerate. Local site copy lagged Gemini commits 26c50ac2 and dd15646cb, so routed files at those bytes were unread here and named plainly to main. No page edit, synthesis, push, skill edit, or tutorial edit was done from these specs.

### RL Cloudflare lane

Since 46c1fcbf6. Collect only for Gemini. Deduped against pushed feedback. No skill or tutorial edits from this lane.
Evidence from this lane in window is light text prep only, no new upload, synthesis, whisper, sign in, or push.
Lesson. Keep R2 queue staged with exact plain keys, hashes, sizes, sidecar and script paths before any signed in session starts, so one session can upload back to back with one file per task.
Lesson. Verify exact key by HTTP 200, Content-Length, and SHA-256 before registry placement, and hard stop on second Cloudflare prompt.
Lesson. Placement is one manifest entry and one registry line on fresh main, then nav token, then site and phone verification, pushes one at a time through main.
Lesson. Diagram audio changes are part splice only with measured timings, fingerprint refresh, and marker checks, never whole regenerate.
Rendered evidence UNTESTED plain.

### Monitor lane

# Monitor feedback collect, since 46c1fcbf6

Collect only for Gemini. No skill, tutorial, player, or markup edit was made for this file. Nothing was pushed from the monitor lane.

## New items since 46c1fcbf6

None. Origin main was still 46c1fcbf6 when checked for this collection, and no monitor packet landed after file 507. The twenty deduped monitor items in the 15:05 collection are not repeated here.

## Still open, not new feedback

1. Thirteen decision lines in monitor file 505 stay blank on monitor record, and every blank defaults hold. Minimum blockers for the first binding page are wave order, owning lanes, silent figure ruling, and heavy grant.
2. The Meta title claim and the encrypted resume R2 upload and URL setting stay held until Ramin or main confirms. The stricter never Meta on the public website rule stands meanwhile.
3. Acknowledgement is not adoption. First rendered evidence at desktop 1280 and phone 390 after reload is still owed.

## UNTESTED

Rendered marker movement, dropdown opening, phone 390 reload, dark contrast, figure text after scaling, whisper proof, stitch check, audible playback, cache behavior, gate exit status at dd15646cb, and adoption by other lanes remain UNTESTED in monitor packets.

