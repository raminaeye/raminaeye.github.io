# Feedback Report

Collected for the separate skills model. Sessions do not change skills. They follow `skills/tutorial-studio/SKILL.md` and record new feedback here.

_Processed through 2026-12-15 (all prior 2026-12-14 items and skill discrepancies absorbed into `skills/tutorial-studio/`, `AGENTS.md`, and automated tools; tracked tutorial content fixes moved to `feedback/FIX-BACKLOG.md`)._

## Open Feedback

### 2026-12-15 equations dropdown consistency
Every tutorial across all categories must follow same exact consistent format as RL tutorials. Every equation, figure, and code block follows dropdown procedure. Some fixed, some not. Census every tutorial every equation. Other agent works on this from feedback report.

### 2026-12-15 dueling-dqn marker and code highlight
Marker moves too fast past the audio. Code highlight is incorrect. Photo dueling-dqn code notes.
Code notes 1 2 3 do not align with code lines, highlight incorrect.
Text markers worse with math symbols or special characters in line, marker moves too fast past audio.
Dueling figure too big messy buttons everywhere, can be horizontal subplot.

## 2026-12-15 full day collection, Ramin and all sessions

Collected 2026-12-15 evening at Ramin order so the other agent can start
looking at it and fixing things. Routing is marked per group. Collect only
means the other agent works it from this file. Kurama do here means Kurama
sessions own it and it is recorded here so nothing is lost. Session lessons
are for parent verification before they become skill rules. No skill file
was edited by any session.

### Ramin feedback 2026-12-15, collect only for the other agent

1. Equation, figure, and code dropdown consistency. Every tutorial across
   all categories follows the same exact consistent format as most RL
   tutorials. Every equation, figure, and code block is checked for the
   dropdown procedure. Some are fixed and some are not. Census every
   tutorial and every equation. Policy Gradients is the reference standard
   for equation and figure dropdowns, counts verified on the site.
2. Dueling DQN marker moves too fast past the audio.
3. Dueling DQN text markers do much worse, and get worse when the line has
   math symbols or special characters. Marker timing on lines with inline
   math needs its own proof, not only plain text lines.
4. Dueling DQN code highlight is incorrect because code notes 1, 2, and 3
   do not align with the code lines they name. Per band code markers must
   land on the exact lines the notes name.
5. Dueling DQN figure is too big and messy, buttons everywhere. It can be a
   horizontal subplot. Large figures become compact horizontal subplot
   grids where the panels allow it.
6. Marker is not auto scrolling all the time. Auto scroll must follow the
   marker consistently through text, equations, figures, and code, on the
   phone, after reload.
7. Dueling DQN Figure 5 has a plain text V that should be math formatted.
   Inline symbols are math formatted with per term colour, swept across RL
   and then everywhere.
8. Marker proof standard from the RL census. Rendered marker movement at
   several audio times on exact site bytes, checking equations term by
   term, paragraph beginnings, and figures. Sidecar data or page text alone
   is not proof. Figures passed 29 of 29 RL pages, paragraph highlight
   passed 24 of 29 before the fallback fix, equations passed 18 of 29 with
   11 pages having no equation term segments at all: alphazero,
   constitutional-ai, dpo, dreamer, grpo, multi-agent-rl, reward-models,
   rl-alignment, rl-model-based, rlaif, rlhf. The equation term segment
   builder for those 11 pages is still owed.
9. Minimizing the play bar must also minimize or close the open music
   picker. Ramin reported it does not and he has to tap Music again.
   Background music has a volume option only, no mute and unmute option.
10. Cold seek marker bug found by the mrkl lane. A cold seek past a numeric
    step anchor into a later string part anchor leaves the tool at rest.
    The player should replay the latest step anchor at or before the seek
    time.
11. sync_markers hazard found by the Agents 1 lane. One sync_markers apply
    run for mrkl dropped sentence anchors from 184 to 52 and added wrong
    step tags on segments 46 to 48. That sidecar was discarded and the
    shipped sidecar was compiled from measured word timings keeping 184
    sentence anchors. The tool needs a guard that fails loudly when anchor
    counts collapse or step tags land on segments that never had them.
12. Manifest hash warnings and stale sidecars. Seven RL pages carried
    manifest hash warnings with sidecar hash rebuild owed: double-dqn, sac,
    grpo, reward-models, rlaif, rlhf, muzero. Pages edited after a
    walkthrough is placed leave sidecars stale with no marker timing
    recheck against the audio. Every page edit push needs fingerprint
    refresh and rendered marker movement proof in the same package.

### Ramin feedback 2026-12-15, Kurama do here

13. Dueling DQN section 7 audio still talks about a hyperparameter table
    that no longer exists. The table was removed but that audio part was
    not. Removing a page element removes its audio segment in the same
    package, with stitch and markers redone. Package reported ready, cut
    segments 1771 to 1880 plus an orphan, registry 90f1c9e5, marker proof
    untested after a browser timeout, not yet pushed at collection time.
14. Stop saying my repo, my banana collector, my my. Possessive project
    mentions stop in tutorials and audio. Concepts only, never his
    repository, never Udacity. Dueling package still had my mentions in
    segments 104 and 138 with synthesis owed.
15. Audio over text that does not exist anywhere. For basic sentences, add
    those sentences to the page so what is shown matches what is read,
    instead of cutting the audio. Audio about a removed element such as
    the table is still cut. Ramin said fix that.
16. Second narrator asks real interactive questions such as can you explain
    this or oh so does this mean that. Never does that make sense answered
    yes or no. Rejected in every transcript cold audit. The marker follows
    both voices and the question is about whatever the marker sits on.
17. Narration teaches and never just names. Explain each figure, table,
    code line, and equation term, then the whole. Chronological top to
    bottom, never skip past a table and come back, never re-walk an
    equation already walked minutes earlier. Inline variables are spoken
    in plain words where they appear, one canonical term per symbol.
18. Heavy token generation is the focus. Transcriptions, generating audios,
    and NotebookLM, as much done as possible sooner. Generate audio in
    parts, stitch and edit, fix segment parts later instead of
    regenerating whole audios or spending long fixing every detail first.
    Basic gates only before synthesis, deferred fixes named with an owner.
19. Push directly to main everything unless Ramin says otherwise. Pull
    first every push because the other agent may also work on main, resolve
    merge conflicts carefully without undoing the other agent work, push
    one at a time through main, verify on the site so he can review there.
    Old remote branches were removed, only main remains.
20. Learn from the other agent fixing work and updating skills. Never undo
    or mess up that work. Learning runs twice a day at 10 AM and 10 PM ET.
    Unknown commits are protected other agent work.
21. Feedback routing. Ramin gives most feedback in the main chat and says
    whether each item is for Kurama to do or collect only in this GitHub
    feedback file for the other agent. Unrouted feedback is not assumed to
    be Kurama work.
22. Hourly update at the beginning of each hour 8 AM to 11 PM ET from main
    only, with counts, blockers, and a table of tutorials pushed since the
    previous update, one row per tutorial with its page link and a one
    liner on what changed. If none were pushed, say so and skip the table.
23. Speed. Sessions not moving and no token used in an hour is a failure.
    Moving super slow after nothing moving is also a failure. Work keeps
    moving without waiting on approval, queues stay full, a final page
    moves straight to transcript generation.
24. Responding error and load. Be proactive so the responding error does
    not happen, or at least catch it before Ramin sees it. Stagger
    assignments one at a time, short briefs with state in files, checkpoint
    before long work, retry a failed turn once from its checkpoint, no
    duplicate coordinator, double digit load stops new broadcasts and heavy
    starts while running work continues, resume one session at a time with
    gaps. CPU gate is CPU percent sustained over 90 percent for 5 minutes,
    main monitors, pause one session only, never everyone. The old load
    average rule is out.
25. Load watch findings all day 2026-12-15. Load stayed double digit for
    hours, memory available under 1 GB, iowait 50 to 84 percent, blocked
    processes, whisper chains colliding two at a time despite the serial
    rule, Playwright probes starting despite the heavy start stop, and a
    stray rev process from a 2026-12-14 grep pipeline ate most of one core
    for 23 hours before it was killed. A watch that only reports does not
    enforce. One heavy lane at a time must be enforced, whisper one at a
    time across every queue, and stray long running processes need a
    standing sweep.
26. Whisper on this host. The small model runs out of memory, base.en in a
    serial queue is the working route, and transcription needs the
    site-packages path set. Toolformer loudness was fixed without
    resynthesis by loudnorm from the joined wav and reuploaded with hash
    verified.
27. Space synthesis route. Depth 2 workers lack the artifact invoke action
    for Research Notebook Space synthesis calls, confirmed twice. The
    parent session runs Space call lists itself or uses another route.
    Prepared argument files arrived as base64 text and loaded zero
    segments, so Agents batch 3 synthesis ran through the local TTS route
    with the same voices and exact audited text.
28. Quantization transcript went stale because the page moved after the
    transcript was written. Synthesis stopped with no exports. A page hash
    check before synthesis caught it, and the transcript was rebuilt
    against the moved page with 180 units. SSL synthesis was blocked by a
    missing manifest row. Existence and hash checks per slug belong before
    every generation start.
29. NotebookLM. Keep only the latest generated episode per tutorial, delete
    older copies only on Ramin order with an exact list checked first.
    Short shape, seven minute floor, hosts never read equations or code
    aloud, episode size is not a decision to bring back, keep one verified
    cut and push it. Links atop pages read Opens in NotebookLM with no
    sign-in phrase, verified before placement and on the site after.
    Census 2026-12-15 counted 54 tutorials with episodes and 139 missing,
    none new placed that day, generation needs the signed in browser route.
30. Cloudflare uploads stay in one signed in browser session, batched,
    never repeated sign-in prompts, token free connector route first, any
    sign-in blocker goes to main only. Ramin offered a token and was told
    none was needed while uploads hash verified.

### Session feedback collection 2026-12-15 11:38 EST, all sessions

31. Monitor session. Equation and figure explanation dropdowns missing and
    marker instructions not done across almost several if not all RL
    sections, so a rendered census with exact counts per class and page,
    generic mechanism first, dropdowns required, rendered marker movement
    proof. Follow tutorial-studio, do not change skills, collect feedback
    here, read skills carefully, focus transcripts, clear issues, and audio
    content, share a plan at least 5 minutes per session with a routing
    probe and acknowledgement. Push to main now, pull first, merge
    carefully, one push at a time, heavy token generation, hourly update
    with counts and blockers.
32. Website session. Equation and figure dropdowns like Policy Gradients
    for all RL, counts verified on the site. Rendered marker proof at
    equations, paragraph beginnings, and figures, highlight never passing
    into the previous sentence. Dueling Figure 5 plain text V. Section 7
    removed table audio. Stop my repo and my banana collector. A question
    from Ramin means plan properly with multiple agents and 5 to 10
    adversarial rounds, no jumping in or patching. Do not change skills.
33. Audio walkthrough shadow session. Do not mention his repository in
    audio walkthroughs, concepts not specific things, sweep transcripts,
    touch-up only for placed audio. Second narrator real questions, never
    bare check-ins, rejected in every transcript cold audit.
34. Podcast session. No new feedback.
35. Resume session. No new feedback.
36. No active skills batch was found, so the session list was reported to
    main for the next batch. No skill file was edited.

### Agents 1 round 10 lessons, 2026-12-15, for parent verification

37. A pick whose lead paragraph states both outcomes is not a pick. Every
    pick, toggle, and stepper needs a rest state check listing every
    answer, total, or outcome visible before the reader acts, and the
    readout must not pay the same answer again in walk, verdict, and
    summary.
38. The one screen test runs in the exercised state, not at rest, under one
    stated height definition used everywhere. Demo alone, figure plus
    caption plus dropdown head, and stack plus fixed header are different
    numbers and a round mixing definitions cannot settle a dispute.
39. A heading is a promise audited against section content after every cut.
    Cutting numbers while keeping the heading leaves a promise with no
    content. Cost and setup sections need counts for every half they
    promise before the cells that depend on them.
40. A combined method claim names the mechanism and direction attached to
    each cell, because best can flip by benchmark and the condition flips
    with it. Each comparison sentence is checked cell by cell against the
    paper.
41. When a table is cut or never placed, prose keeps pointing at cells that
    are not shown. A mechanical sweep for cells, table, row, and figure
    references against what is shown belongs in every fixwave that cuts or
    moves a table.
42. Gloss checks are per page and order sensitive inside the sentence. A
    term glossed on a sibling page is not glossed on this page, and a gloss
    after first use in the same sentence is still after. First use lists
    include model names, sizes, and equation symbols.
43. Caption verbs match the rendered state. Lighting, growing,
    accumulating, and staying readable are claims checked against a
    screenshot of the exercised state. Definition sentences get a read
    aloud pass.
44. Repeated payment is judged payment by payment on one phone screenshot.
    The test is whether each payment adds a new fact. Code beside the
    thing it implements can still break the teaching path by weight, so
    placement and proportion are separate checks.
45. Raw TeX checks at rest do not cover labels rewritten by script when a
    control moves. Tool labels carrying mathematics are screenshot read
    after typesetting settles and after every control move. A disputed
    render finding is settled by one probe with a stated method, never by
    majority vote.
46. Inner code excess numbers are comparable only under one measurement,
    scrollWidth against clientWidth inside the pre after fonts settle,
    with the widest line named. Page overflow zero already hid inner
    excess once.
47. A tool that hides the thing the page teaches teaches the opposite.
    Dropdown and caption claims about what stays, grows, or accumulates
    are checked against exercised states, and the fix changes the tool to
    show the concept before it changes words to excuse the tool.
48. A tally handed between agents is data, not a result. The consolidator
    recounts vote by vote from the reports and reports any mismatch
    plainly, because a wrong count repeated into status becomes the
    progress story. Round 10 handoff said chain-of-thought 4 of 7, reports
    give 5 of 7.

### Agents 1 round 11 lessons, 2026-12-15, for parent verification

49. A fixed example number inside a dynamic tool is a state claim true in
    every state the control can reach, not only at rest. Shortening a stale
    sentence is not fixing it. The fixwave gate for a tool note with a
    number is a screenshot in each exercised state reading the note beside
    verdicts and counts. Safest wording states the rule with no fixed
    number or updates the number with the control. Toolformer slider note
    was the deciding case, named minor in round 10, reported fixed in
    fixwave 11, still false at 1.5 and 3.0.
50. When one sentence carries two counts, each count needs its own
    mechanism and source check. Aggregate recipe sentences are where a
    correct count picks up a wrong source. Reasoning-models stage three
    attached rejection sampling to non-reasoning samples that came from
    reuse of another supervised dataset.
51. Caption against render and equation against paper are different
    checks. An equation can be internally consistent and still teach a
    different objective. Every equation line is checked against the paper
    equation term by term, including sums, expectations, and what each is
    taken over. Retool Equation 3 added a sum over steps the paper does
    not have.
52. A review round needs its byte set frozen, or any push during the round
    announced before the next persona starts. Harmless drift, visible
    markup identical with script marker hooks added, still breaks
    comparability. First and last md5 checks catch drift and the catch
    triggers a named decision about the round.
53. An absence claim is a claim. Saying a paper does not give a count needs
    the same source check as stating the count, including the appendix,
    because appendix captions carry denominators the main text omits.
54. A measurement definition names the element, the moment, and the residue
    it leaves. Pre against code element and before fonts settle against
    after are different numbers on the same page. Report the deciding
    definition and the residue beside the verdict.
55. A tool at its height budget is full, and the fixwave record says so
    where the next editor will see it. Any edit inside a zero margin tool
    remeasures the stack in the exercised state before the edit is called
    done, shaped to the same line count first.
56. A rest state leak check that reads only the screenshot misses the text
    layer. Picks built from hidden alternatives need extracted text and
    assistive order checked at rest, because a spoiled pick for one reader
    is still a spoiled pick.
57. A tally is a count of lenses, not a verdict on a finding. Disputes
    settle by the strongest evidence type for that claim, exercised state
    for a tool note, paper read for a count source or an equation, naming
    why passing reads could not see it. Majority agreement on internal
    consistency does not outweigh one source check.
58. Round 11 tally up of 7 was intro 7, chain 7, react 7, mrkl 7,
    reasoning 6, retool 6, toolformer 3. Three deciding findings were the
    toolformer slider note, reasoning stage three sample source, and
    retool Equation 3 sum over steps. Fixwave 12 landed on the site
    2026-12-15 evening, round 12 starting, marker untested, fingerprint
    refresh owed for the five edited pages.

### Other session and lane feedback 2026-12-15

59. Tutorial-studio discrepancies recorded, not fixed in skills. Page
    contract names the demo folder tools, SKILL.md and stage 03 name
    scripts. ENV.md repo root is a macOS path, not this VM. Stage 09 push
    approval wording conflicts with Ramin standing push to main order.
60. Responsibilities split. Kurama owns token heavy generation, transcripts,
    audio in parts, NotebookLM, feedback collection, and learning other
    agent updates. Skills, studio tools as code, site structure, page
    markup and format, shared player and chrome, and cross tutorial
    consistency sweeps stay with the other agent. Proposed other agent
    ownership is not yet confirmed by that agent. Coordination through
    RESPONSIBILITIES.md and coordination claims and inbox on GitHub, one
    claim file per claim, no generation before the lock lands.
61. Learn run gates. Baseline and 10 AM learn runs were read only, nothing
    undone. Attribution is unseeded, so every commit at or below the
    watermark is protected unknown. Level A dispatch artifacts are still
    missing: seeded attribution ledger, proven secret and prompt
    instruction scanner, fencing token source and validator identity, stop
    owner, per branch watermarks. Cleanup, sharing, feedback append, and
    push stay gated until proof exists. Other agent commits protected
    include code dropdowns with per band code markers and LaTeX math span
    protection in build_page.py.
62. Heavy generation inventory. 87 scoped transcripts counted as 32
    launchable, 16 needing one basic fix, 1 quantization rebuild, 38 with
    audio already existing. Segment repair atom still unproven, chunk is
    the fallback repair atom with new chunks targeted at 5 to 7 minutes.
    Deferred work is named UNTESTED with owner and expiry and blocks done,
    never the next synthesis.
63. LLM lane. 15 transcripts through cold audit with blip segment 196 and
    moe-fine-tuning touch-ups owed, each needing a fresh audit round.
    LLM1 seven transcripts audit pass, 715 units.
64. SSL, Generative, and Efficiency lane. 27 pages page complete and fully
    checked page local, every transcript done and synthesis ready, not
    done until walkthroughs are on the site and backups complete. Shared
    figure dropdown and tool stage mechanisms still owed.
65. Audio and Multitask lane. Audio-signals fully checked page local at
    round 13 with transcript and joined audio ready, not pushed and not
    done. ADC stepper wording and SNR instruction direction were wrong
    and recovery stayed active. Multitask fixwave and aliasing packages
    stayed branch only and not fully checked.
66. Feed watchdog. Boruto News stalled since 2026-12-13, repair refreshes
    started and did not finish. Paper edition inside its window with
    caption markup already reported. Sale Tracker artifact missing.
    Sixpenny and Woot Watch stay paused at Ramin order. Already reported
    stalls are not re-alerted as new.
67. Update wording. Never bare live, finished, or converged. On the site
    means pushed and verified there but still being checked. Done means
    page fixed totally with walkthrough on the site and backup done. Fully
    checked means a fresh review round found zero issues. Shipping is not
    convergence. No em dashes in anything Ramin reads, no label and colon
    lead-ins, default to less, every line earns its place.
68. Planning standard. Plan each item one by one, review the plan, check
    coverage against every quoted ask and standing rule, then execute.
    A note sent to sessions is not a plan and a summary is not reading.
    Sharing a plan with sessions means at least 5 minutes per session, one
    at a time, routing probe, and acknowledgement before work.
69. Verification standard. Render in a real browser, click every
    walkthrough step and tool control, read visible text cold, view
    screenshots. Grep is only a secondary sweep. Auditors judge whether
    headings land and whether a tool point comes through visually. An
    auditor who cannot name what changed after using a tool fails it.
    Phone facing fixes are tested on the site at phone width including
    after reload before Ramin is told they are fixed.
70. Marker and narration standing rules restated by sessions. Marker walks
    sentence by sentence and at commas, semicolons, and colons, triangle
    at the left of the line being read, equation and figure markers
    centered, reading highlight from current marker to next marker moving
    with narration, page scrolls with the marker, pressing Play scrolls to
    the part being narrated. One generic mechanism in the shared player,
    never hard coded for one tutorial.
