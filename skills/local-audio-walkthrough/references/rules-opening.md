# Numbered Content Rules for Walkthroughs

Items 4 to 10, 13, 15 to 20, and 22 to 76 live here. Items 1, 2, 3, 11, 12, 14, and 21 stay in the always-apply block in `SKILL.md`. Items 10 and 45 appear in both places. Keep numbers stable. Read the items your route names and open its reference for full procedure. Evidence and dated cases are in `references/rules-evidence.md`.

4. Speak inline variables in plain words where they appear, using the page's name for the term. Never drop one or read its literal name when the page names it plainly. Pi reads as pi, never pee, pie, or policy. (`references/transcript-order-and-coverage.md, transcript-figures-tools-and-plots.md`)

5. Never refer back to something shown before. State the idea directly. This bans taught-in phrases, numbered pointers to earlier equations, figures, or tables, number-only parentheticals except for the card immediately following, phrases such as recall from, we saw, you learned, as discussed, earlier, and previously, and parentheticals naming another tutorial, section, chapter, figure, diagram, or tool. A tutorial name in prose may keep its link only when it names the concept under discussion, never when it points to where it was taught. Never read a banned parenthetical aloud. Rewrite a page lead-in parenthetical with the figure lead-in. (`references/transcript-order-and-coverage.md, transcript-figures-tools-and-plots.md`)

6. Keep load payloads under the transport threshold. Reduced args drop the named keys. (`references/load-load-copy-lessons-each-proven-by-a-r-opening.md, load-load-copy-lessons-each-proven-by-a-r-middle.md, load-duplicate-id-collision-known-defect.md`, evidence in `references/rules-evidence.md`)

7. Normalize locally with two-pass ffmpeg loudnorm to -16 LUFS, true peak ceiling -1.5, and LRA 11 at 96k. Never use the Space normalize action. (`references/synthesis-no-duplicated-paragraphid-without-di.md, synthesis-step-list-segments-carry-their-manif.md, synthesis-the-sidecar-sourcefingerprint-is-the.md`)

8. Verify with the full faster-whisper transcript check. Confirm every delete or insert by standalone re-transcription before calling it real. (`references/verification-audio-artifact-check-opening.md, verification-audio-artifact-check-middle.md, verification-audio-artifact-check-closing.md, verification-play-never-dims-the-diagram-unreadab.md`)

9. After every ingest commit, confirm every previously placed walkthrough audio file remains in its store before pushing to main. New audio lives in Cloudflare R2. Legacy repo audio must stay in the tree. (`references/placement-audio-storage-cloudflare-r2-not-the.md, placement-placement-guard-an-ingest-must-never.md`)

10. Drive backup: once live, upload the audio to Google Drive folder 0AH5b9Qrvopn6Uk9PVA, confirm by reading it back and comparing SHA-256, then remove the local audio. (`references/synthesis-no-duplicated-paragraphid-without-di.md, synthesis-step-list-segments-carry-their-manif.md, synthesis-the-sidecar-sourcefingerprint-is-the.md`)

13. Edit audio in subsections. Never regenerate the whole walkthrough for a partial change. Regenerate only the affected subsection, then cut, replace, or insert it and stitch. (`references/cleanup-and-repair-generate-once-only.md, cleanup-and-repair-rlaif-repair-refinements.md`)

15. Never read structural labels aloud, including What, How, and Why. Carry content in flowing words. Intuition, Mathematics, and Example labels stand as spoken boundaries. (`references/transcript-order-and-coverage.md, transcript-figures-tools-and-plots.md`)

16. Read Intuition, Mathematics, and Example blocks verbatim. Do not paraphrase Mathematics. Spend more time explaining the equation. (`references/transcript-order-and-coverage.md, transcript-figures-tools-and-plots.md`)

17. Flag pops, clicks, distortion, dropouts, and garbled segments with what and where they are. Deferred quality fixes ride with rebuilds. Fix placed walkthroughs after missing tutorials are done. (`references/verification-audio-artifact-check-opening.md, verification-audio-artifact-check-middle.md, verification-audio-artifact-check-closing.md, verification-play-never-dims-the-diagram-unreadab.md`, `references/cleanup-and-repair-generate-once-only.md, cleanup-and-repair-rlaif-repair-refinements.md`)

18. Generate artifact-free, high-quality audio that sounds good at high playback speed. Do not push generation speed for pace. Verify a sample at high speed. (`references/synthesis-no-duplicated-paragraphid-without-di.md, synthesis-step-list-segments-carry-their-manif.md, synthesis-the-sidecar-sourcefingerprint-is-the.md`, `references/verification-audio-artifact-check-opening.md, verification-audio-artifact-check-middle.md, verification-audio-artifact-check-closing.md, verification-play-never-dims-the-diagram-unreadab.md`)

19. Write negative numbers with the minus sign in new transcripts, as in "-1 to 1", never the word minus. Existing scripts match their pages until the deferred fix. Scan all units for spelled-out plus or minus before a standalone value. Exempt subtraction operators, subscript-index readings, item 51 combination signs, and item 57 exponents. (`references/transcript-order-and-coverage.md, transcript-figures-tools-and-plots.md`)

20. Keep chapter and time text out of the play bar middle. Show only the progress track there. Previous, Play, Next, speed, chapters, and minimize stay. (`references/player-play-bar-ramin.md, player-back-equation-visibility-and-the-mar.md, player-offline-playback.md`)

22. Introduce each figure with "Let's take a look at figure N", using the page number. Keep the lead-in exact and vary only the explanation after it. (`references/transcript-order-and-coverage.md, transcript-figures-tools-and-plots.md`)

23. When minimized, show only the triangle expand button. (`references/player-play-bar-ramin.md, player-back-equation-visibility-and-the-mar.md, player-offline-playback.md`)

24. Cache audio on first play with a service worker, plus page and player files, and serve them offline. Put the download control after the music picker. It pre-caches audio, sidecar, script, and all music, or the trio alone when No music is selected. Show "Download for offline", "Downloading… N%", or grayed "Ready offline" only when every required item is cached. Failure offers download again. Never call half-saved content ready. "Saved on this device" keys on cached walkthrough audio alone and persists across reloads. State checks match stored URLs and cache. A music failure does not block Ready offline. R2 hosts new audio and Drive is backup only. Answer Range requests with cached 206 slices and never cache a 206. Version assets with `?v=<registry_version>`, the first 8 hex characters of the SHA-256 of the audio, sidecar, and script SHA-256 strings. Every versioned loader and the nav carry a version query. Bump nav to the new ingest commit with every player update. Never evict explicitly saved downloads. Browser quota is the only limit, or 10 GB if a cap is technically required, with saved files exempt from opportunistic-cache caps. (`references/player-play-bar-ramin.md, player-back-equation-visibility-and-the-mar.md, player-offline-playback.md`)

25. Signal every topic switch and name the new method or family. Never let the network, it, or this carry an unseen switch. (`references/transcript-order-and-coverage.md, transcript-figures-tools-and-plots.md`)

26. Show each equation, figure, or term before narration talks about it, and keep it on screen while explaining it. (`references/transcript-order-and-coverage.md, transcript-figures-tools-and-plots.md`)

27. Back steps by explanation block. Example goes to Mathematics, Mathematics to Intuition, and Intuition to the equation line. (`references/player-play-bar-ramin.md, player-back-equation-visibility-and-the-mar.md, player-offline-playback.md`)

28. Keep an equation line visible through its whole term expansion. (`references/player-play-bar-ramin.md, player-back-equation-visibility-and-the-mar.md, player-offline-playback.md`)

29. Move the marker at every segment. Each term segment resolves to its own term span. (`references/player-play-bar-ramin.md, player-back-equation-visibility-and-the-mar.md, player-offline-playback.md`)

30. Read pi(a|s) as "the chance of a given s" or "conditioned on s", never "on s". (`references/transcript-order-and-coverage.md, transcript-figures-tools-and-plots.md`)

31. Open equation explanations with the overall picture before walking terms. (`references/transcript-order-and-coverage.md, transcript-figures-tools-and-plots.md`)

32. Read each term consistently, keep the equation visible, mark and highlight the term span being read, and take one term at a time. (`references/transcript-order-and-coverage.md, transcript-figures-tools-and-plots.md`)

33. Introduce ordinary names in plain words. Remove coined words and invented nicknames entirely. The seven personas check that every word is understandable. (`references/transcript-order-and-coverage.md, transcript-figures-tools-and-plots.md`)

34. Put one value-variation plot after every parameter-dependent equation or loss. Cover only key parameters that drive behavior. Give new plots the figure lead-in and say what the reader learns. (`references/transcript-order-and-coverage.md, transcript-figures-tools-and-plots.md`)

35. Name the part to look at at every tool or figure step and mark its addressable element, sub-part, or term span. (`references/transcript-order-and-coverage.md, transcript-figures-tools-and-plots.md`)

36. Keep audio, marker, and visible line in agreement. Activate a stepped equation line named by elementRef before marking and scrolling, including after a tool. Never narrate a hidden line or cite a line by number. (`references/player-play-bar-ramin.md, player-back-equation-visibility-and-the-mar.md, player-offline-playback.md`)

37. Format and read numbers and important token or value names distinctly. Name an ordinary-word token as a token and an ordinary-word code name as code. Code blocks are not read aloud, but code names are spoken in converted form without underscores or brackets in all unit kinds. Verification fails numbers or important names left in plain prose. (`references/transcript-order-and-coverage.md, transcript-figures-tools-and-plots.md`)

38. Make pipeline or setup passages interactive figures and narrate stage by stage. Say the figure lead-in once. (`references/transcript-order-and-coverage.md, transcript-figures-tools-and-plots.md`)

39. Read the full intro before the first section, including lists and bullets. Flag skipped intro content. (`references/transcript-order-and-coverage.md, transcript-figures-tools-and-plots.md`)

40. Play selected background music below narration to mask artifacts, always at default speed. Offer volume 0 to 0.2 beside the track select, default and midpoint 0.1, clamp saved values above 0.2, and apply saved volume on every play and sync. There is no mute control. Options are MP3s in `~/workspace/tutorial-podcasts/music/`, selected at the page top or through the bar Music picker, switching and saving at once. No music is first in the picker. Gravity of the Bow, track 0, is default. Persist track and volume in localStorage `wt:music`. No music is track -1. Reset only tracks below -1 or at or above the track count. Loop music. (`references/player-play-bar-ramin.md, player-back-equation-visibility-and-the-mar.md, player-offline-playback.md`; volume-only change in `references/rules-evidence.md`)

41. Set Play dwell per tool so readers can name each step. Class S uses 3000 ms per step, C1 at least 10 seconds total with 200 ms smoothness bound, C2 at least 800 ms per step, and W 3000 ms per stage. Auto-play uses its class dwell. Measure dwell first hand from the step timer or in the browser and watch full Play at 1280, 390, and 360 px. (`references/transcript-order-and-coverage.md, transcript-figures-tools-and-plots.md`)

42. Never re-encode below 80 kbps. Above the GitHub blob limit, re-normalize at 80k and re-verify. That normalize pass is the re-encode. Split if still over the limit. (`references/synthesis-no-duplicated-paragraphid-without-di.md, synthesis-step-list-segments-carry-their-manif.md, synthesis-the-sidecar-sourcefingerprint-is-the.md`)

43. Never emit a duplicated paragraphId with differing manifest hashes. Sharing one row is allowed, including term walks sharing a math line. Use elementRef with class, section, and ordinal plus null paragraphId for duplicates. Tools resolve by domId, or elementRef without one. Fail the build when a used id has differing-hash rows. (`references/synthesis-no-duplicated-paragraphid-without-di.md, synthesis-step-list-segments-carry-their-manif.md, synthesis-the-sidecar-sourcefingerprint-is-the.md`)

44. Resolve every segment against the rendered staged page before placement. Run `resolve-dump.py` over the staged trio and compare id and ordinal in order with each sidecar segment's expected paragraphId, elementRef, or domId and manifest ordinal. Inspect single segments through the real player with `verify-fix.py` and compare element text with the fingerprint's first 64 characters. Fix mismatches from the rendered page or by item 43. (`references/verification-audio-artifact-check-opening.md, verification-audio-artifact-check-middle.md, verification-audio-artifact-check-closing.md, verification-play-never-dims-the-diagram-unreadab.md`)

45. No invented closing on an equation unit: an equation unit ends with the page's equation-closing prose unit and adds no closing sentence of its own. A closing sentence that restates the claim the unit already stated, in any words, is a defect, and the Gate 2 transcript check flags any equation unit whose closing sentence has no matching page prose unit. (`references/rules-opening.md, rules-middle.md`, item 45)

46. Never dim a tool diagram unreadable during walkthrough Play. Mark steps by glow, dots, outcome line, and narration. Verify every step at 1280, 390, and 360 px. Shape-only fading passes only when words remain readable. Fix on the page under pipeline item 39. (`references/verification-audio-artifact-check-opening.md, verification-audio-artifact-check-middle.md, verification-audio-artifact-check-closing.md, verification-play-never-dims-the-diagram-unreadab.md`)

47. Keep step dots circular at 360, 390, and 1280 px. Width and height differ by at most 1 px and border-radius is 50 percent. Page rule is pipeline item 38. (`references/verification-audio-artifact-check-opening.md, verification-audio-artifact-check-middle.md, verification-audio-artifact-check-closing.md, verification-play-never-dims-the-diagram-unreadab.md`)

48. Make repeated boxes distinct in plain text, sourced as claimed, consistent with prose and outcome, and free of back-references. A deliberate repeated item that says so is exempt. Page rule is pipeline item 40. (`references/verification-audio-artifact-check-opening.md, verification-audio-artifact-check-middle.md, verification-audio-artifact-check-closing.md, verification-play-never-dims-the-diagram-unreadab.md`)

49. Prefix each step_list unit once with its 1-based "N. " position. Strip glued page digits first. Run `check-steplist-numbers.py`. A non-position leading digit is content. (`references/transcript-order-and-coverage.md, transcript-figures-tools-and-plots.md`)

50. A gist starting "So " must not share over 3 consecutive words with an eq-closing or last-section closing unit. Run `check-gist-echo.py`. (`references/transcript-order-and-coverage.md, transcript-figures-tools-and-plots.md`)

51. State term signs as the display line does and manually scan all sign-bearing sentences. Check operator signs against the TeX operator and value signs against the page. Verbatim reads pass against their source. Flag misstating source blocks to the website side, never reword them in the transcript. Full sign taxonomy is in the reference. (`references/transcript-order-and-coverage.md, transcript-figures-tools-and-plots.md`)

52. Measure TTS-CLI calibration pace on intelligible words only. A garbled final clause is positional. Space synthesis is unaffected. (`references/load-load-copy-lessons-each-proven-by-a-r-opening.md, load-load-copy-lessons-each-proven-by-a-r-middle.md, load-duplicate-id-collision-known-defect.md`)

53. finalizeWalkthrough is resumable. Call it again after interruption and read progress. Do not restart the join. (`references/synthesis-no-duplicated-paragraphid-without-di.md, synthesis-step-list-segments-carry-their-manif.md, synthesis-the-sidecar-sourcefingerprint-is-the.md`)

54. Verify load args by deep equality and re-serialization in the file's own form. State which serialization a SHA names. (`references/load-load-copy-lessons-each-proven-by-a-r-opening.md, load-load-copy-lessons-each-proven-by-a-r-middle.md, load-duplicate-id-collision-known-defect.md`)

55. Re-derive counts, SHAs, and fingerprints at each step. Never carry numbers from briefs or reports. State SHA form. (`references/verification-audio-artifact-check-opening.md, verification-audio-artifact-check-middle.md, verification-audio-artifact-check-closing.md, verification-play-never-dims-the-diagram-unreadab.md`)

56. Write compounds closed, as in "n-step". Scan single-letter or number compounds. Exempt subtraction, ranges, and word-first hyphens. Adjudicate uppercase-letter forms by hand. Variables stay spaced, compounds such as K-means close, and lowercase prefixes close. Flag spaced page compounds to the website side. (`references/transcript-order-and-coverage.md, transcript-figures-tools-and-plots.md`)

57. Read scientific notation as one phrase, as in "two point five times ten to the minus four". Standalone decimals stay digits. Enumerate page forms, including code e-notation and TeX powers. Words or digits pass if the phrase shape holds. (`references/transcript-order-and-coverage.md, transcript-figures-tools-and-plots.md`)

58. Splice repairs and whole-section replacements take no synthesis slot. Whole regeneration takes one, including re-voicing every section in sequence or under gate 3. (`references/cleanup-and-repair-generate-once-only.md, cleanup-and-repair-rlaif-repair-refinements.md`)

59. Map consecutive step_list units to section manifest rows in order and carry row paragraphIds, except item 43 nulls. Cross-check the first unit fingerprint as `references/rules-evidence.md` specifies. Fail on count or fingerprint mismatch. Cite segments by sectionIndex and unitIndex, never flat position. (`references/synthesis-no-duplicated-paragraphid-without-di.md, synthesis-step-list-segments-carry-their-manif.md, synthesis-the-sidecar-sourcefingerprint-is-the.md`)

60. Generate chunks targeting 10 minutes, hard cap 12. Plan at 150 words per minute or the slowest realized whole-build rate, whichever is slower. Split at section boundaries, then unit boundaries, never mid-sentence. Each chunk has its own script, sidecar, mp3, load, synthesis, and timings from its start. Chunks share the live page fingerprint. Keep the 60 MiB file cap, grant no cap exception, and never trim the page to fit. Verify each chunk by ffprobe at 12 minutes or under and record its duration and item 60 verdict. (`references/synthesis-no-duplicated-paragraphid-without-di.md, synthesis-step-list-segments-carry-their-manif.md, synthesis-the-sidecar-sourcefingerprint-is-the.md`, exceptions in `references/rules-evidence.md`)

61. sourceFingerprint in the sidecar, per-slug manifest, and registry is the 64-hex SHA-256 of live page bytes, never the 32-hex page md5. Prove it against live bytes, not form alone. Gate 2 uses the per-slug expected SHA. After the page move, fetch the tutorials path, not the redirect stub, and use manual comparison until a page-path argument exists. Manifest fp fields are truncated text, not hashes. (`references/synthesis-no-duplicated-paragraphid-without-di.md, synthesis-step-list-segments-carry-their-manif.md, synthesis-the-sidecar-sourcefingerprint-is-the.md`)

62. Split units over 200 words before load. Split prose near the midpoint sentence boundary and tables by rows into halves under 200. Load the second table half as prose with the table row id under Route A and make the transcript check expect that mapping. (`references/transcript-order-and-coverage.md, transcript-figures-tools-and-plots.md`)
