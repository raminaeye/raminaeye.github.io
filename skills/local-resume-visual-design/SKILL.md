# Making a Visually Stunning Resume or Portfolio

A resume that looks like a modern designer portfolio on screen and still reads as a complete resume, with dark-first colour, real boundaries, readable contrast, one strong idea from the person's work shaping the layout, and diagrams that prove the work instead of decorating it. Every rule here was paid for by a defect that reached Ramin on 2026-11-30, when two typography mockups and three dark directions were all rejected as ugly, generic, unreadable, messy, or wrong in font. Item numbers (item N) throughout refer to the feedback inventory at ~/workspace/resume-review/improve-2026-11-30/resume-skills-feedback-list-2026-11-30.md (items 1-27) and ~/workspace/resume-review/improve-2026-11-30/resume-skills-feedback-list-2-2026-11-30.md (second-list items 1-8, which are global items 28-35: second-list item N is global item 27+N).

## Stop-checks

- Never design from a description alone. If no live portfolio has been searched and no picture has been shown, stop. Read references/research-first.md first.
- If the owner has pointed at a live site he loves, build from that exact look and stop guessing from descriptions. See references/iterate-from-pictures.md.
- Never edit the person's resume file to test a look. Mockups are separate files; the resume file stays byte-identical until a direction is picked and a build is ordered.
- This skill covers visual craft only. Facts, wording, hook-first surfaces, print, plates, and the review gate belong to the local-interactive-resume skill. Read that skill when the work touches any of those.

## Route by task

- **RESEARCH.** Read references/research-first.md in full, then visit the live sites it names and record measured values before choosing anything. Read this before designing: the failure this prevents is a look built from a description that reads like interpretation, not like the sites the owner has in mind.
- **DESIGN.** Read references/research-first.md, then references/dark-system.md, then references/thesis-and-diagrams.md, in that order. Build two or three distinct directions as mockups with pictures, never one direction and never a description. A design is never the end of the job: close by running the VERIFY route. Read these before choosing a layout: the failure this prevents is a generic template look with no boundaries and unreadable contrast.
- **REVISE.** Read references/iterate-from-pictures.md in full, then only the topic files the verdict touches, then run the VERIFY route. Read this before touching a mockup: the failure this prevents is a revision that fixes the words of the verdict while repeating its cause.
- **VERIFY.** Read references/verify-direction.md in full first, then open the built mockups. Read this before opening a mockup: the failure this prevents is a render check reported from one width, one theme, or one frame.

## Always apply, whichever route

1. Research live portfolios first; visit at least four sites live and write the steal and not steal lists before any mockup exists; never design from a description alone. (full text: references/research-first.md)
2. When the owner points at a live site he loves, build from that exact look, reproduce its measured values in the mockup, name the source site in the mockup notes, and ask for the link if he sends a screenshot with no link. (full text: references/iterate-from-pictures.md)
3. Dark first: ground #1C1D20, deepest #141517, elevated #2A2B2F, one accent #455CE9 for large text, fills, rules, borders, and indicators only, never for small text; small accent text in dark is #A9B8FF at 6.31 to 1 or better on every dark tone. The Editorial set governs: ground #08090C, panel #1A2027, tile #2E3742. The Snellenberg steps in this item are the starting point only, and V3A uses the Editorial set. (full text: references/dark-system.md)
4. Body text #F2F4F7 at 17px with 1.6 line height on ground #08090C at 18.07 to 1; muted #B8C0CC at 10.86 to 1 is metadata only; measure every text token. (full text: references/dark-system.md)
5. Boundaries are solid 1px #7A8899 borders in dark at 3.34 to 1 or better on every dark tone and solid 1px #66788A borders in light at 3.86 to 1 or better on every light tone, plus flat colour steps, with no gradients; hairlines alone at 1.38 to 1 are not enough; never remove a divider without a replacement boundary. A list of bullets never reads as one block of text. Each bullet is numbered in the job era colour, with a visible gap between points. This is a screen rule. Print keeps the dot. The boundary tokens are prescribed by feedback-list item 19 but unbuilt: no mockup has ever rendered #7A8899 or #66788A (the chosen V3A fixed build uses #4A5768 everywhere), so they have passed no cold read; either the resume session rebuilds the chosen mockup with these boundaries and cold-reads it, or the unbuilt status stands. (full text: references/dark-system.md)
6. Work Sans carries headings, numbers and body, IBM Plex Mono carries labels and data only; no Inter anywhere. Space Grotesk is rejected and must not be prescribed. Show the font name on each mockup. (item 28; full text: references/dark-system.md)
7. No short link or single word gets its own full line; contact links sit in one compact inline row at 12px with dot separators, one line at 1280 and two lines at 390; the hook is 72ch and the name fits one line at 1280. (full text: references/dark-system.md)
8. One strong idea from the person's work shapes the layout; one playable diagram per role, each with one insight nameable in under 20 words and drawn from the owner's own work; era colour per role: Meta blue #A9B8FF, Precision teal #7FE3D0, UnitedHealth plum #D9B8FF, CurieAI ember #FFB59E, later roles ochre #F0C979. (full text: references/thesis-and-diagrams.md)
9. No stat tiles in the Summary. A number appears only where it belongs, in the role or panel that gives it context on what he did and where.; tutorials are shown as categories only, never a full list with every tutorial linked. (full text: references/thesis-and-diagrams.md)
10. Never steal a click to enter gate, a loader, an audio gate, a 3D world as navigation, a whole page bento, an acid green identity, glassmorphism, a purple blue glow, or an unmodified Brittany fork. (full text: references/research-first.md)
11. Show two or three distinct directions as pictures at 1280 and 390 in dark and light, with wording and numbers byte-identical across directions, and take the owner's pick before revising. (full text: references/iterate-from-pictures.md)
12. No em dashes anywhere in the skill. (full text: When something fails, below)
13. When a fix lands, fix the class not the instance: sweep every direction, every width, and every theme for the same defect before closing the fix. (full text: When something fails, below)
14. A flat dark page fails the look bar: a dark resume must have visible boundaries, contrast steps, and a distinct structure. A flat dark page with one colour and no divider fails, even if every rule about fonts and spacing passes. Judge the look from pictures, never from palette names. (item 1, his words 2026-11-30: "it's ugly; it's all the same color there's no boundary ... not attractive to look at; everything about it look generic; and not modern UI".)
15. One type scale, six steps, used everywhere with no exceptions. Audit every heading, label, number, pill, and link by computed size and fix every straggler. A scale that lives in a note but not in the file is not a scale. The six steps are 48px name desktop and 28px phone, 28px section headings, 22px job titles and the standfirst hook, 17px body and hook/outcome lines, 14px labels, 12px metadata and contact row. The steps are pinned by the V3A fixed mockup's computed-size audit (look-mockups-v2/README.md 'Type scale' section, which says 'six steps' but lists seven sizes; the 32px numbers step is dropped, six is the count): .rail .name 48px desktop and 28px phone, .sec-head h2 28px, .co and .rail .hook 22px, body and .sec-hook/.outcome 17px, labels 14px, metadata and contact row 12px, all !important overrides in the fix section (lines 838-1000). Section headings are 28px, not 22px; 22px is job titles and the standfirst hook. The 19px hook/outcome and 12.5px contact steps in the earlier text were pre-fix base-CSS values, overridden by the fix section (19px survives only as a phone override at line 955, not a scale step); they are dropped. The parent ruled six steps maximum, and the 32px numbers step is dropped, per the corrections file 2026-11-30 18:52 CET. (item 3)
16. No outline nav on a short resume. Short means seven or fewer sections: this resume has seven, Summary through Education. If the page is not long enough to need an outline, the index is wasted space. Remove it instead of wrapping it into three rows. (item 7, his words 2026-11-30: "you dont need to add these indexes on top it just takes space and it's not that long tov need an out line".)
17. A resume is not app chrome. Theme, copy, and print controls do not belong in the resume itself. Remove them, do not restyle them. (item 8, his words 2026-11-30: "whatever this is doesn't belong in my resume" for Dark, Copy email, Print.)
18. Visual look only, never wording: a wording-only brief is out of scope for this skill; route it to the local-interactive-resume skill. A wording-only brief reaching this skill on any query is a ranking-overlap warning, and the description is the fix. (item 25)
19. Default process, for any skills: unless he says something different, search thoroughly with multiple agents first when it is the first time, plan with multiple agents and adversarial review with fix rounds at the default of 10, then implement and review for at least 3 rounds, and communicate with the sessions that own related work without being asked. Full text: local-default-process.

## Where things live

- This skill: `~/workspace/custom-skills/local-resume-visual-design/`.
- The companion skill, which governs facts, wording, hook-first surfaces, print exactly 3 pages, plates, and the three cold agent gate: `~/workspace/custom-skills/local-interactive-resume/SKILL.md`. Reference it, never restate it.
- The evidence this skill distills: the deep research report at `~/workspace/research_notes/modern-dark-designer-portfolios-resume-20261130-0828/report.md` (20 sites, 8 deep dives, 4 visited live); the mockups at `~/workspace/resume-review/improve-2026-11-30/look-mockups-v2/` (direction-editorial, direction-index, direction-visual, plus Editorial revisions v2a, v2b, v3a, v3b); the adversarial review at `~/workspace/resume-review/improve-2026-11-30/plan-review-adversarial.md`.
- The built research page: the artifact named modern-dark-designer-portfolios.

## Pointer list

- references/research-first.md: read this when you must find what to steal before designing anything.
- references/dark-system.md: read this when you set colour, type, boundaries, spacing, or compactness.
- references/thesis-and-diagrams.md: read this when you choose the layout idea, the diagrams, or the era colour.
- references/iterate-from-pictures.md: read this when the owner has seen pictures and given a verdict.
- references/verify-direction.md: read this when you check a direction before showing it.

## When something fails

- Never present a direction the owner has already rejected as if it were new. A rejected direction stays rejected until the verdict that killed it is fixed and named.
- Never report a look as verified from a description, a palette name, or a single screenshot. Verification is a cold read of rendered mockups at 1280 and 390 in dark and light. A plan states its supported viewport floor, or pins geometry at every width down to the narrowest phone it claims. A ledger claim about another width is checked against the CSS, not asserted.
- Never let a revision reintroduce a defect a previous verdict named. Each verdict stays in the record until a fresh cold read shows it gone.
- When a fix lands, fix the class not the instance: sweep every direction, every width, and every theme for the same defect before closing the fix, and update this skill in the same pass, deleting superseded text.
- No em dashes anywhere in the skill. Short plain sentences.
