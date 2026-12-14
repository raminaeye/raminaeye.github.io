## Golden rules

- Name the evidence for every verdict, as a screenshot path, an extracted text file, or measured values, because a claim without evidence is not a result. A viewport screenshot after scrollIntoView can miss the target. Element screenshots are the evidence for a component.

- Measure the rendered thing first hand, never quote the stylesheet. When a fix is gated on an element's width, measure that element's width and test one width below the gate as well as the named width. A rendered size is measured in the browser, and a stylesheet number is not a rendered measurement. A measurement difference is not a defect. Record the measurement, note the spread, and move on when all sides agree on the substance.

- Verification confirms first hand that each game discussed on a page has an image or a video before the code. The check names each game and the image or video that shows it, and the fix is not done until every discussed game has one.

- Before trusting a rendered measurement, check the fonts actually loaded. Wait for document.fonts.ready and confirm no font failed. A measurement taken with fallback fonts is a wrong measurement, not a measurement. Write the variant beside the fonts, never in /tmp where relative font paths break.

- Use three states only, verified with evidence, failed, or untested, and never round an untested item up to a pass. A claimed baseline defect that cannot be reproduced in the review environment stays a stated limitation, never claimed as fixed or as absent.

- Test only what the environment can produce, and name a feature the environment cannot produce as untested, never as verified and never as failed. Video mouse-click play is untestable in headless. Mouse-click play does not work in this headless environment, and earlier 'mouse-click play works' reports are not reliable evidence. Verify video by keyboard Space and script play(). A mouse tap on a drifting animated target can miss by timing. Retry before calling it a defect, and keyboard activation is the reliable path.

- Read your own screenshots, because automated checks support the read and never replace it.

- A fix is only fixed after a real-browser test on the live site including a reload, before telling Ramin it is fixed. A code change, a sandbox render, or a curl md5 check is not enough. Before briefing reviewers that a fix is in the file, verify the fix itself is present in the file. An md5 match proves the file is the intended file, not that the named change landed in it.

- A fix must not leave a new defect behind in the same place. Verify the fixed element itself after every fix, not just the defect named.

- Save results to disk after every page, batch, or probe, because work that exists only in chat or in /tmp does not exist.

- Settle disagreements between testers with a direct probe that measures the disputed thing, never by votes. A count disagreement between reviewers is not a defect. State the count basis beside the count. Word ledgers are measured with the canonical measurer (measure_prose.py at ~/workspace/website-fix/rl-restructure-all/measure_prose.py), never hand-counted. Hand word counts drift from the measurer by a few words, so a hand-counted ledger is not evidence.

- A repeated failure report means the previous diagnosis was wrong or incomplete. Diagnose the cause in the user's actual environment, never repeat the same explanation or declare it fixed from server-side checks alone. The fix is not done until it is confirmed working for him. Check the cause in his environment: cached old code, storage eviction, version mismatch, or quota.

- Name your persona on every finding, because a finding without a persona is not a finding and the coordinator sends it back.
- Default process, for any skills: unless he says something different, search thoroughly with multiple agents first when it is the first time, plan with multiple agents and adversarial review with fix rounds at the default of 10, then implement and review for at least 3 rounds, and communicate with the sessions that own related work without being asked. Full text: local-default-process.

- A brief that assigns player-state checks must account for async player loading. (F-1667)
- Any fixwave that edits page text moves the fingerprint and hides the player in the review serve dir until the sidecar rebuild and registry update land, so a missing player in a fixwave review serve dir must not be filed as a blocking finding against the page, and the review brief should name the fingerprint state as a precondition. (F-1668)
- A Playwright text selector for a button label can silently match prose containing the same phrase, so a click can land on a paragraph and look exactly like a dead button; probes must use role or data-attribute selectors for buttons whose labels appear in prose. (F-1671)
- A probe that captures console errors only will miss a warning the brief names as expected, so a re-check probe should capture warnings and HTTP statuses alongside errors, and a code-coloring check that depends on a CDN must be recorded as untested in the sandbox rather than passed or failed. (F-1672)
- A console 404 with an empty location is the service-worker registration failure signature; identify it by reading the registering script and curling the worker file against live before filing. (F-1685)
- Serve-dir collection must cover poster attributes, not just src and href. (F-1693)
- A claim about what is baked into the markup must be checked against the page source, not the rendered DOM in an environment where the loader never ran; and a consolidation line paraphrasing a reviewer's observation can introduce a false claim. (F-1697)
- A hold gate enforced in the page script passes by construction, but the margin should be recorded so the next round knows it. (F-1698)
- A "line N" count measured at rest misses pointers hidden inside collapsed drops; the count must state whether drops were opened. (F-1718)
- A mechanical count must state the case rule up front, or two rounds report different numbers for the same page. (F-1724)
- Playwright page.click on a disabled button waits the full 30 second timeout instead of failing fast. Probe scripts should use script clicks when checking disabled-state behaviour and reserve real clicks for enabled controls. (F-1725)
- Element screenshots of a figure under a sticky site header come back with the header overlapping the top of the figure. Element screenshots need the sticky header accounted for, or full-page screenshots used instead, before judging a clip from a screenshot. (F-1726)
- A settings-plus-run tool's settings buttons change the pressed button fill and the road scene groups but leave the readout text unchanged until Play runs. An every-button check on such a tool must inspect the SVG internals and the button styling, not only the readout text, or a working settings control reads as a dead one. (F-1727)

- The height-ratio rows test misses wraps on tall math; use base-row analysis. On lines carrying tall operators (sums with limits, fractions, stacked superscripts), do not trust a height-ratio rows test; read the base rows (the top edge of each KaTeX .base span) and the screenshot. (F-980)
- A clone measurement must pair its width and its area consistently. The needed width must include the line number, or the area must subtract padding and the line number; the two must be paired consistently. A katex-only width against a raw clientWidth understates the needed width by the line number plus padding and will pass lines that visibly wrap. (F-981)
- Never use offsetParent as a visibility test where SVG nodes are reachable (it is null on SVG elements). (F-1187)
- A wrap-split count is established by same-file repeats before any base-vs-ship comparison. (F-1229)
- A visible-text diff over animated content compares sets, not multisets. Scoped to animated/cycling content, where multiplicity is noise; the existing multiset rule governs the static disappearance sweep, where a dropped count is a real deletion, so the two do not conflict. (F-1230)
- A probe that plays audio before seeding a position will overwrite its own seed on navigation. A resume leg that reads the rest label must be re-run clean before it is filed. (F-1266)
- A plan acceptance test is literal. (F-1275)
- Name every control by its runtime selector in the finding. A dead-control finding is only valid when the clicked control and the measured control are the same element. (F-1277)
- A build report's acceptance numbers are re-measured by the round. A build report's measurement is a claim to verify, not evidence. (F-1280)
- Verify a CSS claim against the live stylesheet first hand; never assume a base class carries a subclass's margin. (F-1286)
- State every attribute the render depends on, and give every claim in the plan a check in the verification section; an unchecked claim is not a claim. (F-1296)
- Every verification check must be decidable from the render; define checks over bounded sets only. (F-1302)
- Recount after every edit; a fix that changes a count must re-verify the count, because the fix itself can reintroduce the same class of defect. (F-1304)
- Baseline the live copy for every load or network finding before calling it a defect. (F-1307)
- Resolve label-attachment doubts geometrically. (F-1308)
- Punctuation next to inline math needs a render check at every phone width, since a wrap that looks fine at 360 px can break at 390 px. (F-1312)
- A probe must resume through the control the reader uses, never by direct audio.play(). A probe that drives playback around the UI must use the UI controls the reader uses; driving the audio element directly produces evidence about a state that does not exist in the product. (F-1316)
- A brief's premise about which page carries a control must be verified before dispatch. A coordinator verifies the test page's span inventory from the player manifest before naming it in a brief; a page named from memory is a guess. (F-1317)
- When a fix touches N controls, the review plan names a test page for EACH control. A control with no test page on the primary page gets its page named up front, not discovered mid-round. (F-1318)
- When the player can hold two elements for one source, a probe reads the playing (or last) element, never the first match. A first match over a list the product can append to is not the current element. (F-1319)
- For a scroll fix, the acceptance is the live follow's landing at the same moment, not an invented target. A scroll fix is judged by reproducing the live behavior's own landing, measured at the same audio moment on both bases. (F-1320)
- A verification window must assert playback actually advanced through the tested segment. A time-windowed verification asserts the clock crossed the segment under test, not only that the poll ran its course. (F-1321)
- A check must name which md5 it compares against which, and when. "Live matches the fixed file" is true only after the push, never before it. (F-1327)
- A bar that binds at 360 needs a discovery rule for what the 390-only inventory cannot see. Otherwise the first 360-only failure has no owner, no gate, and no record. (F-1332)
- A completeness check ("every stage re-measured") needs its denominator named in the plan, not discoverable only on the page. (F-1336)
- A live md5 cited in a plan is a timestamped claim, and the re-fetch rule is the live check. The citation must carry its date or be dropped. (F-1337)
- A correction applied to one section must be swept to every section that states the same fact. (F-1338)
- A field's definition is its code. A raw querySelectorAll count is not the F11-clean number, and the plan must say which fields are raw and which are judged. (F-1339)
- A build-report claim of the form "every visible X is now Y" needs a rendered visible-text check, not a source grep. A grep finds the legend; only the rendered page shows what a reader sees. (F-1343)
- A probe step that can silently skip must fail loudly when its target selector matches nothing, and a finding about a control must cite its runtime selector. A guarded click that matches nothing reports success while measuring nothing. (F-1345)
- Settle before capturing screenshots. Scroll into view, wait, confirm opacity 1, and re-probe any pale or empty panel before filing it. (F-1346)
- A stepper probe must read the visible step label, never the first matching element in the DOM. (F-1347)
- A looping Play must be sampled across a full cycle before it is called stalled. (F-1348)
- A geometric overlap check over SVG text must exclude display:none alternates. Rest/grouped variants of the same lane sit at overlapping coordinates by design; a bbox check that includes hidden groups reports false overlaps. Filter by computed display (or use getBoundingClientRect on visible texts only) before flagging. (F-1349)
- A state claim (rest vs after Play) needs screenshots or visibility-filtered text, not DOM text alone. textContent reads every variant at once, so it cannot say which state the reader sees. (F-1350)
- Staged test data must carry the ownership the real data will carry, or the probe proves the mechanism only, never sync. A mechanism probe that stages a full sentence list per segment proves the marker walks sentences, but it also produces a walk that re-reads sentences the narrator already read or has not read yet, which reads as a defect if anyone mistakes the probe for sync evidence. The data contract (per-segment sentence ownership, true times) belongs in the probe itself, and any report that cites staged evidence must say plainly that sync is not proven until the real data lands. (F-1352)
- A marker fallback with no Range is a visible state, not a neutral one. With live data every unstaged intuition segment parks the marker on the whole eq-why div, and on a tall div at phone width the triangle lands on the fixed player bar, pointing at a "Ch." button. A fallback placement must be checked against the fixed bar and the viewport at phone width before it ships; a fallback that points at a control is a defect class, not an absence of one. (F-1353)
- Check the resolved unit before counting anchors. A sentenceAnchor is an index into the sentences of the paragraph resolved from paragraphId. A segment whose paragraphId or kind names the wrong unit cannot be fixed by adding anchors; it needs reclassification first. A data audit that counts anchors without checking the resolved unit will miss exactly this class. (F-1354)
- A punctuation scan must run with drops open at phone width, not only at rest, since converted text only renders once opened. (F-1362)
- A geometric edge-overflow flag must be checked against the visually hidden KaTeX MathML annotation before filing. The annotation is not visible math, and the base flags identically. (F-1363)
- Anchor coverage is the feature itself. A marker that moves only where anchors exist is judged by its coverage, not by its code. Verification must measure parked seconds per page as a first-class check, not only whether the mechanism functions. (F-1367)
- Review-setup gaps mimic product defects. The review brief must name the environment setup (pinned routes, Range server) before any reviewer starts. (F-1368)
- A scrubber that does not scrub is a dead control. The progress track presents as a scrubber but no seek handler is wired to it. A control that presents an affordance must perform it. (F-1372)
- Persona disagreement settles by direct probe. A disagreement between personas is settled by a probe that measures the disputed thing, never by votes, and the coordinator runs it. (F-1373)
- A walkthrough that must play without stopping needs a long real-time soak. The stop at 503 seconds reproduced at the same second in two runs and only showed up past 8 minutes of playback; a 75 second sample never reaches it. (F-1375)
- A probe that selects an Audio element must select the playing one by file name. (F-1378)
- A position-fixed element reads offsetParent null; judge visibility from screenshots, not offsetParent. The Designer's poll read barVisible false because offsetParent is null for the fixed bar; the bar visibly renders in the screenshots. A known DOM fact; the probe pattern needs it. (F-1380)
- Verify the trigger exists in the live data before building the probe around it. Read the live sidecar and confirm the trigger is still there first. (F-1382)
- Never trust a serve md5 without the bind check. (F-1383)
- Verify scroll-away in the paused state too, not only while playing. The playing-state probe cannot see a state that swallows the wheel. (F-1384)
- Term-key inventory comes from the rendered DOM, never from page source. (F-1385)
- Check the resolved unit before counting anchors or reclassifying segments. (F-1386)
- A hidden walkthrough is NOT VERIFIABLE, never a pass. The fingerprint check belongs at the start of any page's verification, before any probe runs. (F-1387)
- A reload pass must assert the scroll, not just the marker. (F-1388)
- Range-server scripts and ports are shared across agents, so a serve setup must be verified by served md5 AND the server log on every use, and a sweep's server script lives in the sweep's work dir, not /tmp. (F-1398)
- When a page has a multi-part walkthrough, the player registry entry is the authority for which sidecar files the player loads; a stray unreferenced sidecar file must not be treated as the live sidecar. (F-1399)
- A bind failure is silent; a port that answers is not proof it is your server. Every reviewer and coordinator must curl the served md5 and compare it to the expected file before any render counts. (F-1411)
