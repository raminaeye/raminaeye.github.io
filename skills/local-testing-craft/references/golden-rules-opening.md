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
