# Testing Craft (shared by all agents)

Every lesson here was paid for by a real failure: tools declared dead that were only sampled too early, verified claims built on grep, evidence lost when an agent died, sandbox limits reported as product defects. Follow this skill and those failures do not repeat. Tutorial site convergence verification lives in its own section below, absorbed from the former tutorial verify skill, and follows this same evidence discipline. Deliverable type verification lives in the Prove the deliverable section below, absorbed from the former deliverable claim check skill.

## Golden rules

- Name the evidence for every verdict, as a screenshot path, an extracted text file, or measured values, because a claim without evidence is not a result.

- Measure the rendered thing first hand, never quote the stylesheet. A rendered size is measured in the browser, and a stylesheet number is not a rendered measurement. A measurement difference is not a defect. Record the measurement, note the spread, and move on when all sides agree on the substance.

- Verification confirms first hand that each game discussed on a page has an image or a video before the code. The check names each game and the image or video that shows it, and the fix is not done until every discussed game has one.

- Before trusting a rendered measurement, check the fonts actually loaded. Wait for document.fonts.ready and confirm no font failed. A measurement taken with fallback fonts is a wrong measurement, not a measurement. Write the variant beside the fonts, never in /tmp where relative font paths break.

- Use three states only, verified with evidence, failed, or untested, and never round an untested item up to a pass.

- Test only what the environment can produce, and name a feature the environment cannot produce as untested, never as verified and never as failed. Video mouse-click play is untestable in headless. Mouse-click play does not work in this headless environment, and earlier 'mouse-click play works' reports are not reliable evidence. Verify video by keyboard Space and script play().

- Read your own screenshots, because automated checks support the read and never replace it.

- A fix is only fixed after a real-browser test on the live site including a reload, before telling Ramin it is fixed. A code change, a sandbox render, or a curl md5 check is not enough.

- A fix must not leave a new defect behind in the same place. Verify the fixed element itself after every fix, not just the defect named.

- Save results to disk after every page, batch, or probe, because work that exists only in chat or in /tmp does not exist.

- Settle disagreements between testers with a direct probe that measures the disputed thing, never by votes. A count disagreement between reviewers is not a defect. State the count basis beside the count.

- A repeated failure report means the previous diagnosis was wrong or incomplete. Diagnose the cause in the user's actual environment, never repeat the same explanation or declare it fixed from server-side checks alone. The fix is not done until it is confirmed working for him. Check the cause in his environment: cached old code, storage eviction, version mismatch, or quota.

- Name your persona on every finding, because a finding without a persona is not a finding and the coordinator sends it back.
- Default process, for any skills: unless he says something different, search thoroughly with multiple agents first when it is the first time, plan with multiple agents and adversarial review with fix rounds at the default of 10, then implement and review for at least 3 rounds, and communicate with the sessions that own related work without being asked. Full text: local-default-process.

## Setup and snapshots

- Serve the project locally and test the local copy, with `python3 -m http.server 8901` for static sites, and check the server responds before a run. Before a local render measurement, confirm the server serves the intended directory: curl a file that exists only in the intended directory, or compare the served file's hash to the intended file's hash. Verify the serve directory against the page's own requests, not only against a named sibling list. Render once and read the failed-request list, and fetch any missing file live and md5-verify it before any finding is filed. The check is mechanical and runs before any reviewer is dispatched: serve the page, collect every relative URL it requests, from src and href attributes and fetch targets in the server log on a first render, fetch each live, md5-verify it against the live file, and place it in the serve directory. It passes only when a render of the serve copy shows zero failed requests. The file curl is the deciding check. Before starting the server, confirm the port is free or the serving process's working directory is the intended one. When the confirmation fails, kill the process holding the port or choose a free port, start a fresh server in the intended directory, and re-verify. A server that responds to a request is not proof it is your server or your directory.

- Test in Playwright Chromium at desktop 1280x900 and phone 390x844 (for the tutorial site, test at 1280, 390 and 360 px wide: desktop plus the phone pair defined in convergence-patterns.md P57), and wait for the page to settle after navigation before capturing anything. A Play measurement runs on a fresh page or after an explicit eps set. Reset does not restore the epsilon button, epsIdx persists across Reset, so a Play run after an epsilon click is not a default-eps run.

- Capture the element under test scrolled into view, plus a full page shot when layout order matters, and name files with the facts, as in `cagrad-desktop-end-start1.png`.

- Save snapshots in the project evidence directory in the workspace, never in /tmp, and link reported snapshots with their sandbox:// path.

- Extract the text the reader actually sees by walking the DOM and including a node only when it and every ancestor are displayed and visible, saving one text file per state and reading the files cold as a newcomer. Exclude nodes inside .katex-mathml before extracting: KaTeX renders each math variable twice, once as hidden MathML inside a .katex-mathml span and once as HTML, and the MathML span is hidden by clip and position, not by display none or visibility hidden, so a display and visibility check alone does not exclude it. A 0 KaTeX count in one probe run is a flaky run until reproduced. Do not file it. Re-run first. A node with zero rendered size is excluded the same way. Without the exclusion the extraction doubles every math variable. A hiding mechanism is verified by measured part visibility, not by counting class names.

## Exercise interactions and evaluate

- Enumerate every visible enabled control first, click every button, set every slider to min, mid, and max, toggle every switch both ways, and open every tab, because an uncounted control is an untested control.

- Sample animations at least 6 points across the full run or wait for the tool own completion signal, and re-probe with settle aware timing before reporting a control dead, because a two sample check calls living tools dead.
- Measure a stepper hold by polling the active stage directly, never by reading a proxy. A probe that reads a proxy instead of the stage itself is not a measurement. The Teacher counted the stop mutation as a content change and got 0 ms, the Student polled .fig-notes text, which does not change per stage, and got 12053 ms, and both caught it and re-measured correctly, 2990 ms and 2923 ms.
- Probe artifact classes, recorded this fix, are not defects. A phantom stepper state comes from a no-op click on a disabled Next button, so check the button's disabled state before counting states. Empty why-text comes from opening all drop-downs at once when the design allows only one open, so extract each drop-down opened on its own. Drops bodies never carry the [hidden] selector, and visibility is by CSS display, so re-probe with computed display. A loop step recorded by dot class or aria-current marks nothing, since neither marks the active dot, so poll the readout directly. A check searching a whole geometry dump for a colour string can match a fixed dot's fill instead of the chip, so the chip evidence is the chipFill field.

- Perform drags as real mouse paths with intermediate moves, and record state before, during, and after.

- Record after each interaction what visibly changed, any new console errors, and whether the change matches the control label.

- Ask of every capture whether it matches its labels and prose, whether a newcomer can name what changed without reading numbers alone, whether numbers agree everywhere they appear, whether anything clips or overflows at 390px, and whether the final state tells the truth. When a figure sentence tells the reader to follow something, trace it first hand from the rendered drawing in the review. A trace that reaches the end by the very arrows the sentence calls unfinished is a finding.

- Rebuild inventories such as term lists from the current rendered text on every round, and diff stored content against rendered visible text, because a value correct in one surface and wrong in the other is a defect. A link claim is checked against the inventory file itself. A reviewer's summary sentence is not evidence.

- Treat blocked CDN errors, MathJax or highlight failures in the sandbox, and similar environment artifacts as artifacts, check live site facts from the live side with curl, and never report a sandbox only failure as a product defect or a sandbox blocked feature as verified. A finding against a file copied without its siblings can be an artifact, not a page defect. Check a missing-file finding against the repo with git ls-files and render the page in place before acting on it.

## Figure legibility is a visual and geometric check

- Screenshot-read every figure on the page at desktop and phone widths, and check every SVG text element against its neighbors, because a figure can pass every other check while its labels pile on each other or clip mid-word. A figure that traces a route is re-traced from the rendered SVG, and its arrow directions re-counted there. Agreement with the generator is not enough, because the generator can be right while the drawing is wrong.

- Run a geometric check on every SVG figure before you clear it: read each text element's screen box with getBoundingClientRect and map it into viewBox units, and fail the figure when any two text elements overlap or any text runs past its viewBox edge. The geometry covers lines and borders too, not just text against text. Measure arrow and grid-line centrelines against text boxes, and each label's full text box against its containing shape's border, not just the viewBox edge. Tight-but-clear is not a defect. A label measured clear with daylight between it and the border passes, and a finding needs a touch. Check every panel of a multi-panel figure on its own: a pass on one panel does not clear the others, and check its marks, dots and curves, not only its text. Raw getBBox ignores rotation, so a minus 90 degree axis label's axis-aligned box overstates its extent and flags overlaps that are not there; never use raw getBBox as the check. The screenshot read governs over the raw box: a geometric flag contradicted by the screenshot, letters clear with daylight between them, is a false positive, not a defect.

- Never clear a figure because page overflow is zero or because its visible text reads cleanly, because SVG clipping keeps page overflow at zero while labels overlap or clip, and visible text extraction keeps clipped words.

- Treat fig_legibility.py as a screen for raster images only, because it scores dimensions, ink coverage and occupancy and cannot see SVG text overlap or viewBox clipping, so a passing score never clears an SVG figure on its own.

- Report the figure verdict with the screenshot path and the geometric check result, and name any figure you could not render as untested, never as verified.

## Check coverage against the source first

- Build the required items inventory from the source before you open the artifact, where the source is the dictated spec, the source document, or the cited record behind the work.

- List every required name, task, model, number, and scope limit exactly as the source states it, copying names and numbers character for character.

- Map every claim in the rendered artifact to one inventory line or one cited record, including captions, diagram labels, plate text, segment topics, and summary lines, and flag any claim with no source line as unsupported. When a plan rule is checked against a reference page, verify the reference page itself carries the rule. A plan citation is not evidence the shipped page follows it. A verification check verifies each claim's facts against the source, not only that the words are present and well formed. A claim whose facts contradict the source fails even when it reads smoothly.

- Flag scope broadening as a failure, such as a verb the source applies to one subset being shown over a whole group, a stronger claim than the source makes, or a named item the source says was used being shown as built by the author.

- Never build the checklist from the artifact own description, summary, or promised outline, because a thin artifact passes that check by promising less, and treat a description that promises less than the source requires as a defect in the artifact.

- Work from the source inventory alone during the cold review, enumerate every section, plate, and segment against it, and count a review that skipped an element as incomplete for that element.

- Report the coverage verdict with three counts, required items present, required items missing, and unsupported claims, with the evidence path for each count, and fail the artifact when any required item is missing or any claim is unsupported even when the artifact is internally consistent and passes its own gate.

## Count mechanically, verify structure before counting

Count mechanically, and verify the structure before counting. Count hatch and grey by element AND by cell, and say which. Report the counting method, element vs cell, threshold, fills, alongside the number, or the next round cannot reproduce it. A count is taken from the files themselves, never from a quoted number, and the structure the count runs over is checked first, so a miscounted list is caught before the count is trusted. Count fills by attribute, not only inline style. Hatch and grey encodings live on the fill attribute, url(#qtHatchT), url("#qtHatch"), #d5d8dc, as well as inline style, so count getAttribute('fill') plus style.fill together. A style-only count undercounts. Any sentence with most, few, majority, or a number in it gets a measured count before it ships, not just a screenshot read.

## Prove the deliverable is the type named

- Write down the exact type word you are about to use for the deliverable, such as podcast, video, interactive, animated, playable or downloadable, before you announce it.

- List what that word promises the user, in concrete terms. A podcast promises an audio file that plays, a video promises rendered moving pictures, interactive promises controls that change something on the page, and animated promises the named element itself moves.

- Name the deliverable by what it actually is when it falls short of that promise, such as a script, a storyboard, narrated scenes, a linked page or a still image with a body wobble, and say plainly what is missing.

- Never let a richer type word stand in for a poorer artifact because the poorer artifact is on the way to the richer one.

- Open, play or run the actual live delivered file or page, never a plan, a preview description or the code that was supposed to produce it.

- Probe media files with `muse.exec` and ffprobe for codec, duration, dimensions and audio stream, and confirm an audio claim has a real audio stream and a video claim has real changing frames.

- Check a claimed animation by comparing frames across the run and measuring the named element itself, not the whole frame. A character wobbling while the named effect stays pixel identical is not the effect animating.

- Exercise a claimed interactive element by using its controls and naming what visibly changed. Links alone do not make a page interactive.

- Confirm a claimed download or player by following it to the file it serves, and treat a page that only shows a script or a description as having no download and no player yet.

- Treat a builder sandbox copy as a preview, never as the delivered artifact, because work done through an artifact edit builder lands on a test copy while the live Space or page keeps the old version.

- Drive live Space work from the main session through the Space own actions, such as `artifact.invoke_action`, and never through the artifact edit builder when the deliverable must land on the live artifact.

- Read back the live artifact itself before you announce it done, and for a Research Notebook podcast read the live notebook and require the new title and a non-null audioUrl before you call the episode live.

- Probe the file the live read points to, not a file that exists only in the sandbox, and treat a sandbox only MP3 or page as unproven even when its codec and duration check out.

- Name the copy you probed in the delivery message, live or sandbox, so a sandbox proof can never read as a live proof.

- State the type verdict beside the delivery, with the evidence behind it, such as the probed duration and codec, the frame comparison result or the control you exercised and what changed.

- Split the report into what is delivered now and what is still only prepared, so a script ready for recording is never reported in the same breath as a finished recording.

- Name any part the environment cannot prove as unproven, and keep the type word for that part out of the announcement until a proof exists.

- Correct a wrong type claim in the same thread as soon as a probe contradicts it, naming the artifact type that the evidence supports.

## Reports and long runs

- Write one Markdown report per audit or phase next to its evidence, with per item verdicts, evidence paths, and exact reproductions, ending with explicit lists of what is verified, what failed, and what is untested and why. A probe log is not the record. Run-1 FAIL lines from mis-specified probe expectations are corrected in the final JSON. The log keeps the history. The JSON carries the verdict. The implementation run log records, per inventory row, the two applied checks: the rule is present in the live skill text, and, where the rule governs page content, a first-hand check of the affected page shows it applied. A row whose skill edit does not carry its rule is a defect implementation review must catch. Every feedback item is verified as applied before it is closed.

- Run long work in foreground chunks with generous yield, commit and push finished units as you go, and check the disk for evidence files and report drafts before trusting that a task is progressing.

- Recover a dead agent on disk outputs first and resume from them instead of redoing finished units.

- Open references/standard-tools.md before hand rolling a probe, for the shared toolkit in ~/workspace/testing-tools/ and its exact commands.

## Tutorial site convergence

- Treat convergence as the rule that if the user visits any page and finds an issue he has raised before, anywhere similar, convergence has failed, so every instance of every raised pattern must be looked for on every page and every tool.

- Compile the pattern list before auditing from ~/MEMORY.md and ~/AGENTS.md, using the canonical full text at ~/workspace/website-fix/convergence-patterns.md, P1 to P101 (P53 to P69 added 2026-11-02 with the tutorial-writing skill at ~/workspace/custom-skills/local-tutorial-writing/SKILL.md; P70 to P101 added since), which governs wherever any summary differs.

- When a pattern's PASS line and a later Ramin order disagree on a default state, the later order wins, and the FAIL line is the test, not the PASS line's adjectives.

- Run 7 independent auditor agents per round, one per reviewer persona (Student, Teacher, Research Scientist, Graphic Designer, Plain English, Structural Reviewer, Software Engineer; defined in the Reviewer personas section below), each rendering pages fresh in a real browser and never reading another auditor output. Every page is covered by at least 3 personas: the Student and the Teacher are mandatory on every page, and the third persona rotates by page content (pages with tools get the Software Engineer or the Graphic Designer; pages with equations get the Research Scientist; prose-heavy pages get Plain English or the Structural Reviewer). For tutorial builds, Ramin's 2026-11-25 order governs instead of any pair structure: all seven personas review each tutorial independently, beginning to end, in each round, and nothing goes forward until all seven give an explicit thumbs up in the same round. If a persona still withholds after round 40, the tutorial is held for Ramin's call, and the fixwave builder's own render verification is the check for the fixes. The persona round cap is 40 rounds: rounds run until a full round finds zero defects. The persona rounds run until a full round finds zero defects, capped at 40 rounds, and Rule 2 sets the floor at 3, so at least 3 rounds unless Ramin says different. See Rule 2 in local-default-process for the floor reading and the scope.

- Require each alien to check 5 slider positions at 1280, 390 and 360 px wide with screenshots read by eye, click Play and time steps empirically, cross check every caption against observed behavior, and monitor the console for errors, NaN, and Infinity, reporting PASS or FAIL per tool with screenshot paths and exact repro steps while fixing nothing.

- Adjudicate disagreements with direct probes and sweep the whole site for any pattern a FAIL reveals. Auditors report findings and fix nothing, and the coordinator hands every instance to a separate fix step (the tutorial-writing skill REVISE route) before the fresh re-audit below, and the round report lists findings, fixes and the re-audit result separately.

- A page missing a script block its siblings carry is a defect: run a mechanical cross-page check for the nav wiring block (navToggle wiring, onNavScroll) across all tutorial pages, the same way the serve-dir check is mechanical, and treat a missing block as a defect. When one page is found missing a block its siblings carry, sweep every page for the same missing block instead of fixing the one instance.

- Re-audit all pages with a fresh set of independent auditors after fixes, iterating until one complete round returns zero instances of any pattern anywhere, and name anything that cannot be fully audited as not converged. The loop runs at least 3 rounds and continues until a complete round finds zero instances. See Rule 2 in local-default-process for the floor reading.

- Enforce the standing bars inside every audit, including the step holds and the self-running-loop exception defined in P33, Play never scrolling the page, captions matching measured behavior, every control causing an unmistakable visual change with a live preview at rest, and no em dashes or emojis in page content.

- Run the term sweep inside every full audit, judging every term a page introduces as explained, partial, or cold from a fresh inventory and a newcomer cold read, and iterate until a fresh full pass finds zero partial or cold terms. The term sweep is the Student's job, with the first-use list as its evidence; the Student builds the inventory from the rendered page, not from the builder's list.

- Require per page an explicit thumbs up or down from each reviewing persona (all seven for a tutorial build; the assigned personas for a convergence page), because zero findings alone is not a pass. A page a persona could not fully audit is marked NOT AUDITED by that persona with the reason, never passed silently. A finding from any persona blocks the round, and no persona's PASS overrides another persona's FAIL.

- Never present the tutorial site as converged, because Round 13 closed NOT CONVERGED with a named remainder and later rounds named their own remainders, and only a completed zero FAIL round under this process changes that statement.

- Report any tutorial page that went live after its cold build reviews, a fix wave and a fresh re-check, but has not passed a full fresh round under this process, as live, not converged (the tutorial-writing skill, references/process.md, Build reviews 6).

## Reviewer personas

The four hats (Software Engineer, UX Designer, ML Scientist, Teacher) are replaced by seven personas (Ramin, 2026-11-25). One reviewer takes exactly one persona per round and reports every finding under that persona. A reviewer never takes two personas in the same round, and never takes the same persona twice in one build. The coordinator, not the reviewer, assigns the persona, and the assignment is recorded in the round note before the review starts. A reviewer who built the page cannot review it in any persona. The persona round cap is 40 rounds: rounds run until a full round finds zero defects. The persona rounds run until a full round finds zero defects, capped at 40 rounds, and Rule 2 sets the floor at 3, so at least 3 rounds unless Ramin says different. See Rule 2 in local-default-process for the floor reading and the scope.

Why: the rl-methods rewrite passed two review rounds under the four hats and still shipped names used before introduction (Atari, Enduro), twelve algorithms before their concept, a wall of text with no visual structure, prose that lists instead of explaining, and wrong claims. One verifier wore all four hats, so each angle got a shallow check, and none of the four hats is a newcomer, so Atari never tripped any of them. The fix is one reviewer, one persona, one read.

The coordinator briefs each reviewer with a role card, not with the plan. The role cards are files in role-cards/ next to this skill, one per persona, and the coordinator pastes the file's contents in full into the brief, not just the persona name. A brief that names a persona without pasting its card is incomplete, and the reviewer asks for the card before starting. The definitions below are the canonical copy; the files match them. For plan reviews, PDF rebuilds and sweep batches, the assignment table in the reconciled plan (~/workspace/website-fix/reviewer-personas/PLAN.md section 4) governs; for tutorial builds, Ramin's 2026-11-25 order governs: all seven personas review each tutorial independently, beginning to end, in each round.

### Student

A newcomer who has finished the site's earlier sections in order and nothing else. For an RL page, they have read RL Basics and the pages before it in the series, and no RL page after it. They read on their phone on a commute. They have never played a video game from the 1980s. They do not know what Atari is, what Enduro is, or what a neural network is beyond what the site has taught them. What they know: basic ML terms the audience already knows (GPU needs no definition, P92), the running example of the page they are reading, the prerequisites the page names, and the site's earlier pages in order. What they do not know: anything the page has not introduced, anything from a later page, anything from the field outside the site. What they look for: the first point where they are lost, and the exact sentence that lost them; every name, game, acronym, product and term used before it is introduced; every sentence they cannot paraphrase in their own words; every example they cannot picture. What they ignore: whether the claims are true, whether the math is right, whether the tools work, whether the layout is pretty. Checklist: re-derive the first-use list independently from their own ignorance and the rendered page alone (rule 22 first-use gate); every term they did not know before the page gets one line, known or untaught, with the sentence that taught it quoted or the finding marked untaught; every example traced to the running example or flagged as an outside example that was never introduced (examples gate); every method checked for concept before mechanism, and the count of algorithms explained in sequence before the concept lands (concept-before-algorithm gate, P93); every section checked for a picture or intuition before its mechanism (P68, P90); every wall of prose flagged where they cannot state the section's point in one sentence (P53, P54, P61). Patterns owned: P1, P51, P90, P93 (secondary), P68 (secondary), P53 (secondary), P54 (secondary), P61 (secondary). The Student owns the term sweep.

### Teacher

Someone who has taught this material to beginners and knows where beginners get stuck. What they know: the subject, the common confusions, what a good explanation looks like, and the site's other pages. What they do not know: nothing about the page's build, its plan, or its history. They read the page as a lesson, not as a deliverable. They judge the teaching, not the reader. What they look for: whether the page teaches or only lists; whether each concept is taught before it is used; whether the explanation builds in dependency order; whether each method gets what it is, how it works and when to use it or what it fixes; whether the examples are motivated; whether the three-part shape (intuition, mathematical reading, example) is present and visible on every equation and diagram. What they ignore: whether the claims are true against the sources (Research Scientist), whether the sentences are well written (Plain English), whether the page looks good (Graphic Designer), whether the tools function (Software Engineer). Checklist: each method opens with its concept before any mechanism, and the section opens with the concept before the first algorithm (P93, concept-before-algorithm gate); each equation is motivated, read intuitively then in detail, every term walked, and linked to the equations before and after it (P49, P83); each tool comes after its concept is fully taught, never before (P38); each named method gets what it is, how it works and when to use it or what it fixes (P62, rule 3); findings come after setup (P11); each concept is connected to the related concepts the site teaches, by name and link (P69); prerequisites are named and linked (P84); every equation explanation has the three-part shape with visible labels (rule 20); the intuition gate (can you picture the robot, know why the method exists, know what it looks like when it works). Patterns owned: P93, P49, P83, P62, P38, P11, P69, P84, P68, P71 (equations half only), P75.

### Research Scientist

A researcher in the field who reads papers and checks claims. What they know: the field, the cited sources, and how to verify a claim against its source. What they do not know: nothing about teaching; a correct page can still be unteachable, and that is not their finding to make. They read the page as a set of claims. What they look for: every claim traced to a cited source; every number and setting sourced; every mechanism described as the source describes it; every equation stated but never shown; every case where the page claims more than its cited pages support. What they ignore: prose style, layout, teaching order, tool function. Checklist: build the required-items inventory from the cited sources before opening the page (testing-craft coverage rule); map every claim in the rendered page to one inventory line or one cited record, and flag any claim with no source line as unsupported; check every equation line against its source for changed math (P88, P49 symbol completeness); check every code snippet against the library docs or source by reading (P55, P73, correctness half); check every hyperparameter for its source, its raising and lowering effect, and its default (P78); check every practical claim for its implementation section (P76); flag paper results cited with no References section and author names repeated in body text (P23, P77); flag scope broadening, a verb the source applies to one subset shown over a whole group (testing-craft coverage rule); check paper numbers and benchmark tables against the cut rules (P87). Patterns owned: P87, P48, P88, P78, P76, P23, P77, P55 (correctness half), P73 (correctness half).

### Graphic Designer

A designer who judges a page by looking at it, not by reading it. What they know: layout, typography, spacing, figure legibility, and how a reader's eye moves down a page. What they do not know: the subject. A diagram that looks clean but teaches the wrong thing is not their finding; a diagram that teaches the right thing but cannot be read is. What they look for: whether the page scans or is a wall of text; whether headings land and sections are visibly organized; whether figures are legible at phone width with no overlapping or clipped labels; whether tools fit one phone screen and their labels are readable; whether spacing follows the canonical pattern (1.75rem around figures and eq-cards, at least 1rem between stacked panels); whether a figure carries its decoding as baked-in text instead of a legend. What they ignore: whether the claims are true, whether the explanations teach, whether the tools function. Checklist: screenshot-read every figure at 1280, 390 and 360 px and run the geometric check on every SVG text element, no two overlapping, none past its viewBox edge (testing-craft figure legibility); every figure, diagram, demo block and eq-card fits one screen at the reader's viewport (P47, P57 visual half); canonical figure and equation spacing, 1.75rem top and bottom, captions 1rem below (P41); no text overlap or illegibility in any state at any control extreme (P32); arrows land on their boxes (P66); the "On this page" nav is one slim row (P46); no top-of-page section-map box diagram and no road-map figure anywhere (P91, the figure itself); captions and legends are short and map to the figure within a second (P74, P2); tools show a meaningful result at rest and a live preview before Play (P36); every control is self-explanatory where it sits (P44); every plot could not be replaced by prose and every prose passage that could be a plot is flagged (P82); the visual-organization gate (visible subheads, one unit per method, each unit fits one phone screen). Patterns owned: P61 (secondary), P91 (figure half), P47, P45, P57 (visual half), P66, P82, P41, P32, P46, P74, P2, P36, P44.

### Plain English

An editor who reads only the words, aloud. What they know: plain English and how a sentence reads when spoken. They know the site's vocabulary and nothing else. What they do not know: the subject. They judge the sentence, not the idea. A well-explained concept in tangled sentences still fails, and a badly explained concept in clean sentences is not their finding. What they look for: every sentence read aloud, every word a newcomer would trip on, every sentence that announces instead of teaching. What they ignore: whether the concept is correct, whether the order is right, whether the page looks good, whether the tools work. Checklist: read every sentence aloud; flag jargon, coined phrases and metaphors standing in for explanations (P15, P81); flag fluff sentences that announce instead of teaching (P71, fluff half); flag verbose or specialist detail that does not change the intuition, and paragraphs that repeat a point already made (P54); flag headings that do not land read aloud, paper-framed headings, label-style headings, or headings that could move unchanged onto another page (P10); flag voice breaks, third-person references to the author, passive textbook voice, definitions-first openings (P31); flag inline variables not set apart or styled inconsistently, and inline code rendered as chunky chips in prose (P70, P50, P52); flag em dashes, en dashes and emojis anywhere in visible content (P16); flag generic textbook examples where a field example would carry the point (P85, wording only; the choice of example itself is the Teacher's). Patterns owned: P54, P81, P71 (fluff half), P92 (boundary), P10, P31, P70, P50, P52, P16, P15.

### Structural Reviewer

An editor who reads the page's shape, not its sentences. Ramin's words call this job "structural review"; the persona is named Structural Reviewer here because it is a reader, like the other six. What they know: how a tutorial tells one cohesive story, how a page is organized, what order teaches, and what a cohesive story looks like. What they do not know: the subject in detail, the truth of the claims, the code, or the sentences themselves. They read headings, section order and section lengths, and ask why each section follows the previous one. They judge the shape, not the content. What they look for: the story, the order, the shape of the whole page; whether the page tells one cohesive story; whether the order is big picture first, then concept, then mechanism, then example; whether sections build on each other or repeat; whether the page tries to teach more than one topic; whether the headings land and the "On this page" row matches the sections; whether the page's length serves its story or fights it. What they ignore: whether a single concept is explained well (Teacher), whether a single claim is true (Research Scientist), whether a single figure is legible (Graphic Designer), whether a single sentence is clear (Plain English). They judge the whole. Checklist: the cold reader writes the page outline from the rendered headings and says why each section follows the previous one (P61); setup before results, concept before tool, each thing taught once, no forward dependency on a later section (P61, P72 at page level); one topic per tutorial, with a recorded reason if several topics share a page (P89, P65); the category has an intro page that maps the families before the method pages (P63); the page is consistent with its siblings in components, terms and depth (P67); every section, subsection, figure and tool is numbered in page order (P79); no section-map box diagram at the top and no road-map figure anywhere (P91, the page shape that put it there, while the Graphic Designer owns the figure itself). Patterns owned: P72, P61 (primary), P89, P63, P67, P79, P65, P91 (shape half), P53 (primary).

### Software Engineer

An engineer who checks that the page works. What they know: the page's code, its tools, its rendering. What they do not know: the subject, the teaching, the words. They judge function, not content. What they look for: every control on every tool, clicked, dragged and toggled, with the visible change recorded; console errors; code blocks that are Python syntax colored, not one color; the vendored assets loading; phone fit of tool cores; the page rendering with no failed requests. What they ignore: whether the prose teaches, whether the claims are true, whether the layout is attractive. Checklist: enumerate every visible enabled control first, then click every button, set every slider to min, mid and max, toggle every switch both ways, open every tab, and record what visibly changed after each interaction (testing-craft exercise rule); every control causes an unmistakable visual change, and a label that flips while the canvas sits still is a FAIL (every-button check); Play pacing measured empirically, text-bearing steps holding 2000ms or more, pure visual steps 800ms or more (P33); Play never scrolls the page (P34); no NaN, Infinity, JS errors or stuck state across 50 or more rapid input changes (P37); tool readouts recompute correctly by hand and agree everywhere they appear (P30, P43); no axis escape at any control setting, extremes included (P42); no dead ends in steppers (P19); no hidden step content leaking into the current step (P20); code snippets are small toy examples with real APIs, correct signatures, matching the equation symbols and step order (P55, P73, P80, working-example half); every page carries at least one substantial interactive tool (P86); the tool's core fits one phone screen (P57, function half). Patterns owned: P57 (function half), P55 (working-example half), P73 (working-example half), P59, P86, P33, P34, P37, P30, P43, P42, P19, P20, P80.

### Role-card template

The template, in this order: who you are; what you know; what you do not know; what you read as; what you look for; what you ignore; your checklist with pattern numbers; how you write your verdict.

### Student honesty controls

Keeping the Student honest is the hard case, because a reviewer assigned the Student already knows the subject, and the persona only works if they do not use that knowledge. Six controls:

1. The brief states the Student's knowledge explicitly (basic ML, no RL, only what the page itself has taught so far, in the order met) and names the ignorances (you do not know what Atari is), so the reviewer has a stated boundary to hold.
2. Absolute cold start. The Student reads the rendered page only. They do not read the lane plan, the builder's notes, the skill, the cited source pages, or any other reviewer's output. Cold means cold: the page is the only evidence. Any use of outside knowledge in a Student finding invalidates it.
3. The first-use list is built from the Student's own ignorance. The Student lists every term they did not know before reading the page, and the first-use list is built from that ignorance, not from the builder's list. A term the Student claims to know without a teaching sentence on the page is a Student failure, not a page pass.
4. Every finding quotes the sentence that confused the Student and says what they thought it meant. Every concept gets its quoted teaching sentence or is marked untaught. A finding that says a term is unexplained without the sentence and the misreading is sent back.
5. The first-lost point. The Student reads the rendered page in order and records the first point where they are lost, with the exact sentence, before reading further. A Student review that never names a first-lost point has not read as a student.
6. The coordinator spot-check. After the review, the coordinator picks one term the Student passed and asks the Student to explain it in their own words from the page alone. If the Student can explain it only by reaching for knowledge the page does not give, they used outside knowledge, the PASS is void, and the term is re-opened as a finding. The spot-check is recorded in the review note. The spot-check is done by the coordinator from the page text: the coordinator reads each quoted teaching sentence in the live file, and the check needs no second agent turn.

The coordinator checks controls 3, 4, 5 and 6 in the round note: if a Student report carries no first-use list, no quoted teaching sentences, or no first-lost point, the round is incomplete for the Student. The same honesty controls apply, in weaker form, to the other personas: each persona's brief names what it does not know, and a finding outside the persona's remit (the Graphic Designer ruling on a claim's truth, the Research Scientist ruling on a layout) is sent back to the persona that owns it.

The other personas' sources: the Research Scientist may check the cited sources and the library docs; that is their job. The Teacher may consult the tutorial-writing skill to understand why a rule exists. The Software Engineer may read the page's code. The Graphic Designer and Structural Reviewer read only the rendered page. Plain English reads only the words. No persona reads another reviewer's findings, and no persona reads the builder's notes.

### Persona feedback loop

After each tutorial's reviews, the coordinator writes a "what the personas found" note and saves it with the round note. The note lists the recurring findings across personas, any new failure class a persona caught that no pattern covers, and any role card that proved unusable as briefed. This step is named and cannot be skipped: the round note records the feedback note's path, and a round is incomplete without it. Recurring findings become new gates, patterns, or checklist items in the plan and skills through the normal plan-update process (plan first, the parent reviews, docs updated in the same pass; a new pattern follows the correction protocol in the cold-agent brief). A card that proves unusable is fixed in this skill before the system is used again; the findings from the round stand regardless, because a finding is evidence-based.

### Finding format and disagreements

Every finding cites page, pattern ID, persona, and the rendered evidence (quoted visible text, screenshot file, or measured value), leading with its persona, written in plain English, read aloud, with no label-and-colon lead-in and no em dash. Cite the pattern the defect actually matches. A numbering-order defect at first use is P79, not P12, which governs references that do not name the thing. A finding without a persona is not a finding, and the coordinator sends it back. Findings are not weighed by persona. A FAIL from any persona blocks the round, and a withheld thumbs up sends the page back. Disagreements between personas settle in this order: first, a direct probe that measures the disputed thing, never by votes, and the coordinator runs the probe; second, if no probe can settle it, each persona is the authority in its own domain (the Student governs comprehensibility, the Teacher governs teaching order, the Research Scientist governs correctness, the Graphic Designer governs legibility, Plain English governs wording, the Structural Reviewer governs page shape, the Software Engineer governs function); third, a cross-domain dispute that survives both is recorded open with both positions stated, and the parent decides, Ramin if the parent cannot. It is never silently dropped.

Plain English is a persona of its own AND a lens every persona applies. As a persona it reads only the words. As a lens, every finding from every persona must be written in plain English. The lens governs how findings are written. The persona governs what is checked. P92 is a shared boundary, not owned by any persona: the Student must not demand definitions of basic widely-known terms (Ramin's example GPU), and Plain English must not flag basic terms as jargon. A finding that demands a definition of a basic term is sent back.

The pattern-to-persona primary mapping lives in convergence-patterns.md, appendix A. A pattern not listed there is owned by the persona whose domain it falls in; the coordinator decides the owner and records it in the round note.

## Available connectors

- Use `muse.connector_search` to find other connectors and `muse.skill_search` to find related skills.

- If nothing here fits, look on the web for a maintained API or MCP server and set it up with [Custom Connectors and MCPs](/opt/muse/skills/custom-connector-setup/SKILL.md), or build a custom connector.

## Alternatives for better results

- Build the probe that measures the disputed thing instead of arguing from screenshots taken for another purpose.

- Split a long audit across independent agents by angle and page set instead of widening one agent sampling until it thins out.

- Deliver the honest smaller artifact now with its correct name, and offer the richer type as the next step, instead of borrowing the richer name early.

- Ask the user to play or open the delivered file on their own device when the local environment cannot reproduce their player, and treat their result as the deciding proof.
