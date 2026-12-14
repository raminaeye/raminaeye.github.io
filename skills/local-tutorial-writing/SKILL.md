# Tutorial Writing: The Canonical Standard for raminaeye.github.io

How to write, revise and plan tutorials, diagrams and interactive tools for Ramin's site. This skill is the canonical home of the writing rules, and MEMORY.md keeps project state and a pointer here.

Rules come from his feedback, dated and quoted in the reference files. A threshold that agents set to make a rule checkable is labeled "default audit threshold (agent-set), not Ramin's words", with his actual words beside it. The audit tests live in ~/workspace/website-fix/convergence-patterns.md (P1 to P93 as of 2026-11-25, plus the 2026-11-20 teaching rules in rule 19 and the 2026-11-21 equation explanation rules in rule 20 below, which the P49 note in the pattern file now also states in full), the defining home of every measured constant. A few constants are restated here for convenience and must match the patterns file.

## Stop-checks, before any route

- Installs, dataset downloads or model downloads would be needed: stop (Hugging Face stop order, 2026-11-01). Code need not be run. Check it by reading (his words, 2026-11-01 17:38: "you dont need to run codes we're just doing small toy examples").

- A bulk rename of existing label-and-colon headings is next: stop. It needs his explicit ruling. Check MEMORY.md for it before renaming existing headings in bulk. New and revised text never adds them.

- Anything would be deleted or overwritten irreversibly and he has not asked for it: stop and ask (the local_irreversible_action_guard skill). A page would move between categories and he has not asked for that move: stop and ask (agent default, not Ramin's words, references/structure-and-series.md, Series 5). No approval waiver covers these (references/process.md, Plan 2).

- He set a stop or push boundary ("start the push in the next round", "stop after next round"): obey it literally, whatever the verdict at that point.

- Text would be framed as his voice, his personal take or his experience, and none of his material exists for it: stop and ask. General teaching material written from sources needs no material from him (references/writing.md, Voice 2).

## Route by task

- **PLAN or BUILD a new page or series.** Plan carefully (his 2026-11-02 12:47 words: "you need to plan this out way more carefully"). Read references/structure-and-series.md, references/writing.md, references/equations-and-code.md, references/diagrams-and-tools.md, then references/process.md. Read them before the plan. The failure this prevents is a plan that contradicts a standing rule. The route ends with the cold build reviews in references/process.md.

- **REVISE an existing page** (trim, rebalance, reorganize, add tools, fix equations). Read references/writing.md and the topic files the change touches, then references/process.md. The failure this prevents is fixing one instance while the class stays broken. The route ends with the cold build reviews in references/process.md.

- **AUDIT or REVIEW.** Follow the testing-craft skill (~/workspace/custom-skills/local-testing-craft/SKILL.md) for method and evidence, and judge against convergence-patterns.md P1 to P101. Use this skill's files to understand why a rule exists. Auditors report findings and change nothing. Fixes happen in a separate fix step (the REVISE route, or the fix step of the testing-craft convergence loop), and a fresh re-audit follows the fixes.

## Always apply, whichever route

1. Prose is the minority: every idea that an equation card, a diagram, a small toy code snippet or a tool could carry is carried by one, with one or two plain sentences around it. The prose share is a measured guide, and the rendered read decides. (references/writing.md, Balance 1, P53)

2. Not verbose: high level, intuitive, easy to read, consistent with his other tutorials. Length is fine only when the page reads easily. The 2026-10-30 "I dont mind the length" stance is superseded. (references/writing.md, Length 1, P54)

3. Not too thin either: every named method gets what it is, how it works and when to use it. A clause shared by two methods teaches neither unless the follow-up serves both. When one clause names two methods, check each method separately against P62. A follow-up that serves only one leaves the other untaught. Every section of a page made by a split is re-checked for its own intuition, with a toy snippet and a tool where they help (the intuition part is his 2026-11-02 12:45 words, extending snippets and tools to split pages is the agent's). (references/structure-and-series.md, Depth 2 and Depth 4, P62, P68)

4. Organize: the page opens with the slim "On this page" text row (a horizontally scrolling strip of text links to the page's sections), no box map at the top (his 2026-11-09 12:57 ET words: "I want those ugly block diagrams on the top each page gone", P91), each thing taught once, setup before results, concept fully taught before its tool, a step-through walkthrough on every algorithm page, each concept connected by name and link to the related concepts the site teaches (his 2026-11-02 12:51 words were about the spectral subtraction and Wiener filter sections, applying them site-wide is the agent's extension), References last with nothing after it. (references/structure-and-series.md, Skeleton and Organization, P61, P11, P38, P69, P23)

5. Series: one topic per tutorial, expanded on that page (his 2026-11-08 00:23 ET words: "I would prefer one topic per tutorial and expanding on that", P89; for RL that means one page per algorithm). An intro page maps the families before the method pages, carries no per-algorithm content, and may carry equations (the rule is order). Big topics split into several pages. Sibling titles say how they differ. A split updates index counts and links in the same pass. (references/structure-and-series.md, Series, P63, P65, P60, P28, P89)

6. Equations live only in the canonical eq-card, in real LaTeX rendered by KaTeX through the shared site-math.js include, with no MathJax and no hand-built HTML math (his 2026-11-08 00:21 ET words: "all your equations should be shown in proper latex go through all tutorials and carefully fix each one", P88). One step per line, every glyph taught where it appears, each paired with a diagram or tool, and no line wraps mid-term at 390 or 360 px. Show the equation card first, then explain it after the card. The short prep before the card says why it matters and where it fits, never the explanation of its terms. (2026-11-20, rule 19) (references/equations-and-code.md item 1, P39, P49, P58, P88)

7. Code snippets are small toy examples with real APIs. They need not be run and are checked by reading. No installs or downloads. The line cap in P55 is an agent-set default. (references/equations-and-code.md, Code, P55)

8. Tools: one insight, at most 2 knobs, visual not numbers, intuitive enough to need almost no instructions (at most one short caption: the agent's implementation of his words, kept as the standard), a result at rest, controls and visual and readout on one 844 px tall screen at 390 and 360 px wide in every state, converging gradually. Every page carries at least one substantial interactive tool at the level of the site's strongest (adc, aliasing, fourier, ctc-loss), never only a basic one (P86, 2026-11-05). Agent's generalization of his CTC remark ("the CTC loss section needs more no interactive tools", 2026-11-02 09:22), not his words: each core mechanism worth poking gets its own tool unless a static diagram teaches it fully. A page short of that is a finding, not an automatic FAIL. (references/diagrams-and-tools.md, P29, P9, P56, P36, P57, P8, P59, P86)

9. Diagrams teach one idea and never decorate. Arrows land on their boxes. SVG colors never in fill= or stroke= var(). (references/diagrams-and-tools.md, Diagrams, P66, P32)

10. Explain every term and symbol at or before first use on the page, except basic widely-known terms the audience already knows (his 2026-11-09 words: "assume that audience know GPU... some of these are really basic u dont have to spell out everything"; GPU needs no definition). The rule still covers genuinely new or ML-specific terms. No unexplained external references. Remind the reader of anything taught earlier instead of assuming they remember it from ten paragraphs ago or another tutorial. (2026-11-20, rule 19) Short concept headings with no label-and-colon in new or revised text. No em dashes. Inline numbers are colored and formatted differently from plain prose, so they stand out, inline variables in one consistent math style (P70, now rendered as KaTeX per P88). Specific example words and tokens in prose are colored like variables, never in single quotes and never gray-highlighted. Inside an equation explanation, the mathematics part renders the symbols the line uses as inline math with the display line's per-term colors; the intuition and example parts name variables in plain words only (G-t, Q-pi, s, a), never as inline math (2026-11-21 evening, rule 20, superseding the 2026-11-21 plain-words rule for the mathematics part only; the doubling in copied text is a known tradeoff Ramin accepted for the pilot look). (references/writing.md, P51, P26, P10, P16, P52)

11. Process: memory first, plan, plan review by multiple agents with three cold reviewers, adversarial review and fix rounds at the default of 10 rounds, capped at 15 rounds, build, then adversarial review rounds on the built page at 15 rounds with every round verifying every plan section against the live page and stopping early on a zero-defect round, then at least three rounds of implementation review with a fresh re-review after the last fix wave, render-based only. Every tutorial build is reviewed by all seven personas (Student, Teacher, Research Scientist, Graphic Designer, Plain English, Structural Reviewer, Software Engineer), each independently from the beginning to the end of the tutorial, and nothing goes forward until all seven give an explicit thumbs up in the same round. If a persona still withholds after round 15, the tutorial is held for Ramin's call and the fixwave builder's own render verification is the check for the fixes. Convergence follows testing-craft in full: at least 7 independent auditors, one per persona, every page covered by at least 3 personas with the Student and the Teacher always among them, no shared evidence, and fresh auditors re-audit ALL pages until a full round finds zero instances of P1 to P101. Shipping is not convergence: a page that went live after its cold build reviews is reported as "live, not converged" until such a round passes (references/process.md, Build reviews 6). Push live, and clean the docs in the same pass. (references/process.md) The persona rounds run until a full round finds zero defects, capped at 15 rounds, and Rule 2 sets the floor at 3, so at least 3 rounds unless Ramin says different. See Rule 2 in local-default-process for the floor reading and the scope.

12. When he flags one instance, fix the class everywhere and add the pattern (P70 onward) with his words, date and a test. (references/process.md, Build 2 and Ship 2)

13. The 2026-11-02 evening rules, all mandatory: one math style for every inline variable (P70), no meta fluff, explain the equation itself (P71), big picture first with a written flow outline and a cold flow reviewer (P72), real self-contained Python, framed, few comments, good practice (P73), explain figures by pointing with numbered markers, captions under the figure, and a short paragraph after each figure or table that says in a few sentences what it is, cited by number (P74 as amended 2026-11-20, rule 19), say when and how often a method runs and what it carries (P75), a practical implementation section, for multitask methods showing per-task gradients over millions of shared weights, batch averaging, where balancing applies (P76), authors credited once (P77), every knob says what raising and lowering it does (P78), numbered sections, subsections and figures (P79), code split into highlighted numbered blocks tied to equation lines (P80), plain precise wording with real terms, no coined phrases, read aloud (P81).

14. Every equation is motivated by where it is used in the field, told in words, a diagram or a tool, never by plugged-in numbers. After the equation card, the explanation follows rule 20: intuition, then the term-first mathematical reading, then an example, covering every term in the equation and only those terms. Do not restate the eq-what in prose below the card. The card is the one place the bargain is said. The eq-what is the lead-in paragraph stating the equation's plain-English bargain. It assumes no unexplained background, and it is connected to the page's other equations in dependency order (P83, 2026-11-04, narrowed by P87 on 2026-11-08). Where references/equations-and-code.md asks for "a small concrete example", read it as a field example in words, never as numbers.

15. Every page names and links its suggested prerequisites (short list near the top, each linked to the site page and section that teaches it). Sections needing extra background name it where they start, and any prerequisite with no page is a coverage gap to plan (P84, 2026-11-04).

16. Examples come from where the idea is actually applied in the field (LLMs, diffusion, audio, vision, RL), ideally a tutorial on the site, never generic toys like balls in a basket, dice or coins unless no practical example works (P85, 2026-11-04). The example is described, not computed.

17. No numeric worked examples anywhere on the site: no step or value tables, plugged-in vectors, arithmetic walk-throughs in prose, or number-stepping tool readouts (his 2026-11-08 00:20 ET words: "you have them everywhere no math examples please just explain the equations and intuition and what it means I don't need to see a bunch of numbers", P87). Explain what each equation says, its intuition and what it means. Paper results tables may stay. Do not add a replacement example for each number removed. Derivations stay banned. P87 covers numeric worked examples, including inline numbers in prose. Stated settings values are not covered, and neither are experiment setup, code constants, or paper results. A comparison result must name the variant it beat when the study compared several variants of the same name. A code constant's value needs an explicit tie to the prose number it encodes. The prose number existing nearby does not count unless a sentence or comment says the constant is that number. The clip Mathematics values 0.9/1.1 and epsilon 0.1/0.2 are stated settings values, and 12 gradient steps is experiment setup.

18. Brief builders with the rule as written in rule 17 and rule 14. Never brief "back every equation with a numeric example" or "add a worked example": that brief turned into number tables on 49 pages in the 2026-11-08 sweep. The rule 20 field example in words, never numbers, is expressly exempt from this ban and is the third part of every equation explanation. A builder brief names this skill, P87, P88 and P89.

19. The 2026-11-20 teaching rules, all mandatory on unfrozen pages. Before a new term or concept, prep the reader by saying why you are talking about it, what it is, and how it relates to where the reader was and where they are going next. Explain the thing where it appears, never much lower on the page or further up. Never assume the reader knows a new concept at first use. Prose never refers to a step or line by number. It shows the step itself. Exception, Ramin's order 2026-11-25, superseding the 2026-11-24 name-the-line rule: an explanation never writes "Equation N, line M" or any line-numbered equation pointer; it writes what that line says, in words and math, right there. The ban reaches code comments: a code comment naming an equation card's lines is the banned pointer in the same form, and the comment states the idea directly instead of pointing at the card line. A comment pointing at its own code lines is a different matter. Break a complex equation down step by step, in plain concrete words, and explain every term in the equation and only those terms. The same standard holds for interactive plots and tools. Each one says clearly what it shows, what each part does, and what the controls do. Each tutorial tells one cohesive story. Plan the order before writing and review the story after. No interactive plots or videos go in a PDF, since no one can play them there. Skip them gracefully or add a static plot that says the same thing. Rule 21 states the full PDF rule for hidden content and video traces. Every figure and table is explained in a short caption under it or in a short paragraph immediately after it. A short paragraph is 2 to 4 sentences, cited by number in its first sentence. A caption alone counts when it explains the figure in one or two short lines. No paragraph before a figure describes what it draws. The short paragraph after a figure is allowed as an alternative to its caption, which reconciles the diagrams-and-tools reference (references/diagrams-and-tools.md in the same skill) that puts the explanation under the figure as its caption. Landing page category descriptions stay one line each, in the order he approved on 2026-11-20: Math Foundations, Classical Machine Learning, Deep Learning Fundamentals, Self-Supervised Learning, Transformers, LLMs, Generative Models, Reinforcement Learning, AI Agents, Model Efficiency, Multitask Learning, Audio & Signals. Auditors check this rule directly until the pattern file gives it numbers.

20. The 2026-11-21 equation explanation rules, all mandatory on unfrozen pages and on the reopened RL pages. Every equation explanation has three parts in this order, distinguished by visible separation or by self-identifying prose, not by labels (F-1593): intuition in plain words, then the more accurate mathematical reading, then an example. The whole equation is shown first in its card, before any term is explained. The Mathematics part then expands each term first, one by one, saying what each term is, including superscripts and subscripts and the terms inside an operator, then the operator itself, then the next term inside it, then sums up the whole equation. The explanation connects to the neighboring concept through all three parts, not only the Mathematics part. The Mathematics part never opens with a literal read-through of the line. The Mathematics part never opens with a summary sentence about what the whole equation computes. Every operation the equation names is walked step by step in words: when an operation is named, such as an expectation or an average over a batch, say what the average runs over and what the return adds up, grounded in the page's running example. A why that names an operation, an average, a sum, or an expectation, must build how it is counted step by step. Naming the operation is not teaching it. Naming an operation without walking how it is built fails, and a story-only reading without the math fails. Every term in the equation is explained, and only those terms, each grounded in the running example: which state, which move, what the average runs over. The example is a separate Example part inside each line why, the third part in order; an unlabelled example fragment inside the math part still fails. The example is a field example in words, never numbers (rule 17). An Example part that restates the line is not an example. It must show a concrete case, the way the sibling whys do. Inside the explanation, the mathematics part renders the symbols the line uses as inline math with the display line's per-term colors; the intuition and example parts name variables in plain words only (G-t, Q-pi, s, a), never as inline math (the doubling in copied text is a known tradeoff Ramin accepted for the pilot look). No figure number is added where numbering would force a renumber. Keep each part short, concise and in plain English, and all existing rules still apply. A run that teaches by example must learn a followable first move. When the page asks the reader to follow arrows from a cell, the run's greedy move in that cell must lead to a cell on the floor, and the follow-through is checked by tracing the greedy path, not just the first arrow. The P49 note in the pattern file now states rules 11 to 16 in full. Piloted on RL Basics (rl.html), then scaled to the RL tutorials. RECONCILED 2026-12-10 (batch 4, parent ruling): P49's literal-reading prescription (pattern file, 2026-11-22 amendment rule 3, every mathematics part opens with the line read aloud the way a mathematician reads it) conflicts with this rule's opening. Rule 20 governs the opening: the mathematics part expands terms first, one by one, and never opens with a literal read-through. The literal read-aloud of the whole line, as a mathematician reads it, is the closing sum-up, not the opening. A why that opens with the literal reading is a defect under this rule. DQN follows this rule and is not defective.

21. Hidden content is real content in the PDF, and a round is done only against the scope that opened it. Every figure and equation behind a tab, toggle, walkthrough step, or gated card appears in the PDF as real content, not only as one rest screenshot. Inline each hidden figure and each hidden equation line, with its caption, its short paragraph after the figure, and its three-part explanation, in reading order where the tab sits, so a PDF reader sees the same teaching content as a page reader who opened every tab. No video poster, video snapshot, or video frame goes in a PDF. Remove them, and keep only a caption line that names the live page. Before a round is declared done, frozen, or shipped, build the required items inventory from the user stated scope for that round, the correction or order that opened the round, not only from convergence patterns P1 to P101 and not only from the artifact own outline. A round that passes every pattern but misses a named scope item is not done. A PDF verification lists, per page, how many hidden figures and equations the page holds, how many of them are present in the PDF as real content, and how many video traces the PDF holds, which must be zero apart from the caption line. Anything uncounted is untested, never verified.

22. Three gates that turn "introduce before use" into checks (Ramin, 2026-11-25, on rl-methods; P93). The rl-methods rewrite passed two review rounds and still shipped Atari, Enduro, Double DQN and Dueling DQN without introducing them, and a section that explains twelve algorithms in a row before the reader has the concept. Rules 10 and 19 already said to introduce before use; these gates make them checkable. First-use gate: the builder lists every named method, game, acronym, product and term on the page, with the sentence that introduces it in plain words (what it is and why to care). A preview sentence that names untaught parts is a first-lost point. Show then explain, never summarise before taught. Definitions precede use. Never show code that uses a term before the term is defined. No introduction, no pass. Reviewers re-derive the list independently instead of trusting the builder's list. Basic widely-known terms (P92, his example GPU) are not on the list. Examples gate: examples come from the page's running example first. If a page says a stage follows the form of a worked example, show that worked example on the running example. A practice version of the running example either reproduces the original split (the running line's tokenization as Figure 1 shows it) or says plainly that it never will, and why. A practice split that silently differs from the original split teaches the wrong split. Any outside example (a game, a product, a named system) is introduced in plain words (what it is, why it is here) or cut. Concept-before-algorithm gate: each method is introduced by its concept first (what it is, what problem it solves, why it exists, one or two plain sentences) before any mechanism is explained. A section summary must match the mechanism it introduces. Check every summary sentence against the equation that defines the thing it summarizes. A summary that invents a mechanism is worse than no summary, because the reader carries the wrong picture into the equation that follows. When an operation happens somewhere, say where it happens, not just that it happens. The section opens with the concept before the first algorithm. When a section describes another method's behavior, name the method in the sentences themselves, not just in the section intro. A reader who lands mid-paragraph has no anchor without it. The number of algorithms explained in sequence stays small enough that the reader is not overwhelmed; the shape per method is concept, then mechanism, then where it is used now. The gates apply to every lane from now on, including the sweep batches and the code-fix rollout, and the two pilot pages are the first pages checked against them.

23. Reviewer personas (Ramin, 2026-11-25). Seven personas review every tutorial, one reviewer takes one persona per round, and nothing goes forward until all seven give an explicit thumbs up. Student: reads as a newcomer, owns first-use and the term sweep (P1, P51, P90, P93). Teacher: concept before mechanism, owns teaching order and the three-part shape (P93, P49, P83, P62, P38). Research Scientist: claims against sources, owns correctness (P87, P88, P78, P76, P23, P77). Graphic Designer: layout and legibility, owns the visual (P47, P41, P32, P91 figure half). Plain English: reads only the words aloud, owns sentence-level readability (P54, P81, P71 fluff half, P16, P15). Structural Reviewer: page shape and story, owns order (P72, P61, P89, P63, P67, P79). Software Engineer: function, owns the every-button check (P86, P33, P34, P37, P30, P43, P42). The full definitions, the role-card template, the Student honesty controls and the feedback loop live in the testing-craft skill; the pattern-to-persona mapping lives in convergence-patterns.md appendix A. The AUDIT or REVIEW route keeps pointing at testing-craft.
24. Default process, for any skills: unless he says something different, search thoroughly with multiple agents first when it is the first time, plan with multiple agents and adversarial review with fix rounds at the default of 10, then implement and review for at least 3 rounds, and communicate with the sessions that own related work without being asked. Full text: local-default-process.

25. Coloring occurrence check (F-1563, F-1564, F-1571, F-1572). When a change colors a word everywhere in prose (algorithm names and important technical words, colored like variables), the check is mechanical and runs on the rendered page: every visible occurrence of the word outside the excluded containers must sit inside a var tag. The second and later mentions inside the same sentence, paragraph or list item are the ones that get missed, because the eye catches the first mention and moves on (F-1563). The scope check is per-occurrence (is this word inside a link?), not per-line: a word in prose that shares a line with a link is still prose, not part of the link (F-1564). The mechanical occurrence check must match whole words, or a different word reads as a miss (F-1571). Hidden KaTeX annotation nodes must be excluded from visible-occurrence counts: KaTeX's hidden annotation nodes carry the raw TeX source, so a DOM text walk finds the word in display:none nodes; a visible-only check is the right scope (F-1572).

26. Accordion dropdown checks (F-1570). Accordion dropdowns defeat an open-all recount. The eq-drops are an accordion: opening one closes the others, so "open everything, then count" silently measures only the last dropdown. A mechanical check that covers dropdown bodies must open one dropdown at a time and count in each state.

27. Stranded punctuation reword (F-1582, F-1583). A CSS orphan guard (text-wrap: pretty) is not a reliable fix for a specific stranded punctuation; the sentence itself must be reworded so the break opportunity is removed (F-1582). When fixing a stranded punctuation by rewording, the fix must remove the break opportunity (reorder so the equation does not end a line, or shift the preceding text so the break lands elsewhere), not just change the punctuation character at the same break: a reword that keeps the same break point will strand whatever punctuation lands there (F-1583).
28. A plot that replaces a table needs a lead-in sentence, not just a caption. (F-1643)
29. Direction-only schematic curves should not be copy-pasted shapes. Either differentiate the shapes honestly or accept the plot is a labelled list, not a visual. Invented slopes would fake magnitudes, so the honest choice under a no-values rule may be to name the limit. (F-1644)
30. A caption should not repeat the adjacent paragraph's opening sentence verbatim. One should carry the framing and the other start with new content. (F-1645)
31. A plot-walk sentence should name the level effect first, then the duration consequence. (F-1647)
32. When a plot mixes a training budget with rule settings, frame the budget row by its outcome (settledness), not as another knob. (F-1648)
33. A card heading must name the formula under it, not the idea the line is about. (F-1657)
34. When one word names two different quantities on a page (a code shorthand vs an equation definition), one sentence must say how they relate. (F-1658)
35. A term defined in an "in practice" spec list must match its prose definition; spec lists are definitions too. (F-1659)
36. In a sentence about a mechanism, name the quantity the mechanism acts on, not the quantity it feeds. (F-1660)
37. A replacement plot must label what each curve's height is, in words. (F-1661)
38. A replacement plot must explain why its curves differ in shape. (F-1662)
39. Removing a table must not remove its warnings. (F-1663)
40. A direction-only plot must say where the current run sits, in words. (F-1664)
41. A sentence that makes untried moves look worst must say what still tries them. (F-1665)
42. A lead-in, a caption, and a walk opening must each carry new content. (F-1666)
43. A caption that counts warnings is a promise the drawing must keep. The count must agree with the walk, and the drawing must show what the caption counts. (F-1674)
44. A walk sentence that describes a curve's shape must be checked against the drawn path geometrically (slope at start and end, rise at sample points), not just against the idea. (F-1675)
45. Removing a numbered table renumbers the tables that remain. A lone Table 2 with no Table 1 reads as a missing table. (F-1676)
46. The height label must name the effect concretely, not with a vague noun. (F-1677)
47. A caption fix that drops a false count can introduce a false promise. Check the new promise against EVERY row it covers, not just the defect being removed. (F-1682)
48. Defining a term in the sentence does not fix the sentence pointing at a figure element that is not drawn. Check the sentence's figure claims against the drawing. (F-1683)
49. A three-part explanation survives label removal only when each part is distinguished by visible separation or by self-identifying prose. (F-1684, RECONCILED 2026-12-10 (batch 4, parent ruling): the filed AND condition is superseded by the OR condition in F-1593, Ramin's F-1562 order.)
50. A label recomputed from the latest batch on every animation frame flickers whenever the data flips. A label shown during Play must describe the stable mode, not the transient data, or be debounced past the P33 bar. (F-1688)
51. A P75 check must cover all four parts: a "how often" section must state frequency, batch, carried state, AND per-step cost together. Enumerate all four P75 parts explicitly when checking a "how often" section; a section that states three is still a P75 fail. (F-1690)
52. A fixwave sentence must be checked against the first-use gate itself; every term in new text must already be taught or be taught in the same sentence. (F-1691)
53. When a page adds a second worked example, its input gets the same plain spelling as the first example's. (F-1692)
54. After every fixwave, run a mechanical grep for "line \d" and "Equation \d line" over rendered visible text, because a cold read misses pointers that state their content alongside. A pointer within the same eq-card that states its content alongside is navigation; a pointer to another section, card, or tutorial, or a bare pointer with no content, is a violation. (F-1694)
55. In a sentence that spells out feature values, "one" is ambiguous between a count and the value 1; name the strength ("full-strength") when the value matters. (F-1695)
56. A table Fix cell should say what to do, not where to look, and a Symptom cell should not end with a dangling qualifier. (F-1696)
57. An SVG text label must clear every nearby line, not just other text; measure the label's ink box against axis positions, not just its anchor point. (F-1702)
58. New nouns in a figure's row labels should be glossed before or in the figure, not one paragraph later, even when earlier verbs make them mappable. (F-1703)
59. A plot lead-in that defines curve height generically only works when each walk paragraph re-pins the height for its own row; the lead-in alone does not let a student say what any height means. (F-1704)
60. A figure-walk sentence carrying two picture states plus a pronoun that could point at two groups should split into two sentences, one picture per sentence. (F-1705)
61. A knob's mechanism word must be defined in the walk paragraph itself before it is used; a gloss that lives only in a hidden attribute does not count as a definition for the reader. (F-1709)
62. A walk opening that only reframes the lead-in's idea from curve to run reads as repetition even when the reframe is useful, so a walk opening must carry one fact the lead-in does not state. (F-1710)
63. When a table is removed, its glosses and definitions must be checked for survival, not just its warnings. (F-1711)
64. A knob definition must name the quantity's direction, not just the operation. (F-1713)
65. A sentence about a figure element belongs in the paragraph about that element's row, even when the sentence is the walk's natural opener; a misplaced first sentence strands the reader on the wrong curve. (F-1715)
66. In an equation, a letter already in use for one quantity cannot silently double as another; each symbol needs its own introduction. (F-1716)
67. A caption must carry one fact the figure and the lead-in do not state, or it is repetition. (F-1717)
68. A first-use check must match all word forms, not just the singular, in document order. (F-1719)
69. A symbol glossed twice with two meanings needs one sentence flagging the reuse. (F-1720)
70. A figure's caption and its walk paragraph must count the same stages. (F-1721)
71. A fix cell that names numbers needs the reason beside them. (F-1722)
72. A first-use gloss must carry the mechanism, not just a rename. (F-1723)
73. A control whose job is only in its aria-label is unlabeled for a sighted newcomer. (F-1264)
74. A default value that reads as a different kind of thing confuses before any interaction. The check is label-to-default-value agreement, not the value's validity. (F-1265)
75. Prose moved out of a diagram must add information. (F-1274)
76. Bars in one chart must share one footing. Traceability of each number is necessary but not sufficient; the footing must match across the bars. (F-1278)
77. A fix that adds a label must be checked against every other use of the same symbol on the page. (F-1279)
78. Before numbering a new figure, take an id census of the figures AFTER the insertion point, not just before it. A number follows the position, not the insertion order. (F-1284)
79. When reusing a figure's grid, copy the meaning of each cell (start, ledge, dock), not just the fills; verify the actor's position against the source figure's own legend. (F-1285)
80. A figure plan must give every label a row, every leader a path, and every region of the viewBox an occupant; anything unplaced is invented by the builder. (F-1289)
81. Every label in a plan carries its x-span, computed from its center AND its width; a placement without a span is not a placement, and a plan's own verification check must be run against its own placements. (F-1291)
82. No label without coordinates, a width budget, and a named clear run; a label whose spot is described only in words will collide. (F-1292)
83. Give absolute coordinates for every row and let the total follow from them; a total that needs a "padding" allowance to reconcile is not a plan. (F-1293)
84. One label, one position, stated once; when two sections describe the same label, they must agree word for word. (F-1297)
85. A row is not a position; give every label its baseline. (F-1298)
86. A leader is a drawn element; specify it like any other element (x, endpoints, stroke, width). (F-1299)
87. Specify visible attributes fully: a marker needs its units, size, ref and path; a dash needs its dasharray. "Large filled head" is not a spec. (F-1300)
88. State the svg's sizing (or its absence, with the page precedent), and size estimates must use the real rendered column width, not the viewBox width. (F-1301)
89. State every attribute the render depends on, and name where any referenced material lives. (F-1303)
90. Id groups must partition the elements; overlapping definitions need a different mechanism (here a transparent target-cell rect in the best-move group, with the ring and label staying in the score group). (F-1305)
91. A faint secondary mark must be legible at phone width on its own, on a first look. "The reader has just seen the same path in the other panel" is not a defense when the mark itself is invisible at the width the reader uses. Judge every mark at the first look at 390 px, not after a careful study or a 2x zoom. (F-1306)
92. "The figure teaches X" must be judged at the first look at phone width; a mark the reader misses on that look teaches nothing, however clear it is on a careful read. (F-1309)
93. In a symbol-by-symbol walkthrough, every mention of a random quantity must name its step (this step, a later step), because the reader tracks "given" versus "random" step by step and a bare "the move" defaults to the move in the line. (F-1310)
94. A collapsed card that holds several units plus intro and summary should be measured as a whole at phone width, not assumed to fit because each unit fits alone; the rest-state height budget needs the intro and summary counted. (F-1311)
95. One-open-at-a-time dropdowns preserve the three-part shape and cross-line comparison when each line carries an explicit "Against the..." comparison sentence and the card keeps a closing summary visible at rest. (F-1313)
96. A gate list lives in one place, and every worked example that names gates must list all of them. A second gate stated elsewhere is a contradiction, not an addition. (F-1329)
97. A role table must cover every text the inventory actually measures. Operators, symbols, and joiners are figure text too, and a role the builder cannot map is a bar the builder cannot apply. (F-1330)
98. A symbol-collision fix must sweep the figure's rendered demo cell contents, not just its legend or gloss. The same symbol in a different part of the same figure is the same defect. (F-1342)
99. A bridge sentence is not a fact. The check that a moved paragraph adds information needs its positive half enforced: the paragraph must carry a named new fact, not just avoid restating its figure. (F-1344)
100. A collapsed multi-unit card must be measured as a whole at BOTH phone widths, not 390 alone. (F-1360)
101. A drop's prose that uses a diagram's own language cannot be judged for sign correctness from the drop alone. The check must read the page's definition of that visual first, before deciding the prose is inverted. (F-1361)
102. When two standing rules conflict, the conflict is the finding. A rule conflict is recorded as an open ruling, never silently passed and never resolved by one persona alone. (F-1374)
103. Any markup change that splits or re-wraps a unit the walkthrough resolves by text hash must be checked against the player's hash resolution, not only against the rendered text. (F-1397)
104. A collapsed card can exceed one screen at rest; the one-screen bar needs a card-content budget at build time. Collapsing the drops does not bring a card under the bar when the card itself holds several display lines plus a figure. (F-1400)
105. A "no bold titles" order needs its title inventory built from the rendered page, including SVG text, not from CSS selectors. The .fignum and .eq-drop-head change landed, but bold survives inside SVG figures. A selector-built inventory misses figure-internal titles by construction. (F-1401)
106. An audit for bare variables must read each candidate paragraph, not just extract standalone tokens; phrase-embedded variables are the common shape. (F-1414)
107. An equation card must tell one consistent direction story across its line, its why, its walkthrough step, and its code. RLHF Eq 3 calls itself "the loss the update minimizes" while its why and walkthrough step 11 tell an upward push story ("past the right edge the capped score is smaller, so the push stops there") and the code carries no minus (ppo_loss = torch.min(...).mean()). If the code has no minus sign, the card cannot call it a loss to minimize. (F-1584)
108. A tool's step-text box must size to the current step, not reserve the height of the longest step, so the tool fits one phone screen. RLHF walkthrough core 936 px at 390 and 994 px at 360 against an 844 px screen, because the step text box is 538 px at 390 and 615 px at 360 even on step 1 (four lines), reserving the longest step's height. (F-1585)
109. A summary must not teach a mechanism the equation does not show. RLHF Eq 1 summary says "Each token pays its own small penalty" under a card showing only one whole-reply log ratio; the per-token split arrives only at Eq 2. The same sentence correctly sits in the Eq 2 Intuition. (F-1586)
110. When a break strands punctuation after inline math, remove the punctuation (the comma) rather than rewording around it. The comma directly after inline KaTeX is the break opportunity. (F-1587)
111. A P49 fix must sweep the WHOLE pre-card prose for term meanings, not just the quoted sentences; the remaining prose must be re-checked. (F-1588)
112. Splitting a long sentence by re-anchoring inside it does not fix it. The sentence must actually be broken into shorter sentences. (F-1589)
113. A label that is the only role marker. Removing it without any replacement visible break deletes the role, not just the words. A label removal must be paired with a visible separator (spacing, border, or margin) or the role is gone. (F-1590)
114. Check every part seam for identical or near-identical openings, and reword where they collide. The label was masking the repeat. (F-1591)
115. A cold-reader disagreement is evidence, not a tie to break by seniority. When one cold reader flags a seam as a repeat and another reads straight through it, carry both readings and let the parent decide. Do not resolve a reviewer disagreement by seniority or by majority; report both readings with their evidence. (F-1592)
116. Rule 20 says equation explanations have three parts "with visible labels". That wording is superseded by Ramin's F-1562 order; see Rule 20.
117. Exact-fit sizing alone does not guarantee fit. When a step's text is long, trim the text itself, not just the box. The box sizing and the text length are two separate levers, and the text length is the one that closes the last gap. (F-1598)
118. When a label is the only role marker, the replacement does not need to name the role. A plain visible break between blocks carries the shape, because a beginner reads breaks before opening words, and a border carries the note's separate role even when its opening words match the example's. One CSS rule (.eq-why-part + .eq-why-part{margin-top:1rem}) and a border-top on .eq-card-note carry the role, no labels reintroduced, no prose changed. The drawn move mathematics ("a is drawn from") sits as its own paragraph under a blank line, the McTd note below a visible rule. (F-1600)
119. When two adjacent parts open with the same words, the fix is a one-sentence reword at the seam (an anaphor pointing back at the thing just named), not a label. (F-1601)
120. A fix to a why must sweep every copy of that text on the page, including copies inside tools, checked by stepping the tool. (F-1603)
121. A Rule 20 order check must cover EVERY why on the page, not just each card's first why. A check that samples the first why of each card misses the second whys. (F-1613)
122. Splitting a sentence is not enough if the short sentences still use untaught shorthand names; the names themselves must be taught before use (or replaced with plain words). Section 10 opens with 8 short sentences previewing fixes; three use names never taught yet ("the length division", "the spread division", "the upper clip edge"), defined only later via Dr. GRPO and Clip-Higher. (F-1614)
123. A pronoun or vague referent at a section opening must name its referent. (F-1615)
124. A figure's internal labels must not precede their definitions, and prerequisites hidden behind a toggle are not visible prerequisites. (F-1616)
125. An ordinal presupposes a first; a sentence that calls a thing 'second' must have named the first, or the ordinal must go. (F-970)
126. A required break is not automatically a KEEP; P58 judges where the break falls. F38 governs whether a break may exist; P58 governs where it falls. A break that is F38-required but lands mid-term is still a P58 finding, and the fix is a deliberate aligned break at a term boundary or shorter notation that fits. (F-979)
127. A procedure that cannot see the defect's own case is not a procedure for that defect (the clearance rule measured to the next element and could not see the next line of a wrapped paragraph). (F-1168)
128. "the build picks it" for a class-wide value is a drift risk, not a judgment call (the 0.9rem dropdown size is now picked in the plan). (F-1171)
129. When a page sentence scopes an attribution ("In X's notation"), check every item in its list against the tutorial's own usage, and check that the scope clause actually covers each item; a scope clause attached to the last item does not cover the earlier ones. A fix that adds a scoping phrase is only a fix if the phrase states the series' own mapping. A notation-summary paragraph must be checked against the equations' actual notation, not merely read verbatim; a verbatim read passes the transcript but the page defect still reaches the listener. (F-1239)
130. A pattern's "with a link" must name the link's target. (F-1252)
131. A figure inserted mid-document takes the number its position earns, not the next free number; renumbering after the insertion point is part of the insertion. (F-1760)
132. A figure's aria-label is part of its teaching text and must be checked against the walk paragraphs word for word, including direction words (more/less). (F-1761)
133. When prose that enumerated a set is removed, the surviving pointer sentence must still name the set's members or its rule for membership, or the reader guesses which code lines belong. (F-1762)
134. When a fix removes a value recitation, name where the same values are allowed to remain (sourced list heads, teaching code) or the next reviewer re-flags them. (F-1763)
135. A figure caption that justifies its selection ("one per setting that is a knob") is a completeness claim and must be checked against every earlier use of the selection word on the page. (F-1771)
136. When a walk sentence adds a causal mechanism for a curve's shape, the mechanism must be taught before the figure, not introduced inside the walk; and a curve's vertical label and the walk's outcome claim must name the same quantity, with the curve's endpoint geometry checked against the claim. (F-1772)
137. A figure label is a first use too; a term must be taught before its label appears, not only before its walk paragraph. (F-1776)
138. A walk paragraph's opening sentence must carry content, not restate the figure's premise. (F-1777)
139. When a fix answers a reviewer question with a factual claim about the page ("only in X"), the claim must be checked against the whole page, not just the changed lines; a pointing word like "below" and an exclusivity word like "only" each need their own check. (F-1782)
140. When a fixwave introduces a mechanism, check every noun in the new sentence against the page's existing vocabulary, not just the sentence's headline claim. (F-1793)
141. An aria-label is teaching text, not a summary: it must carry both ends of every curve, checked word for word against the walk including every direction word. (F-1794)
142. A pointer's section numbers are re-verified first hand in the fixwave that writes them, never carried from a prior round's note. (F-1795)
- When a fix corrects a pointer's targets, re-check the sentence's framing words ("first", "only", "every") against the whole page too. (F-1800)
- Replacing an untaught metaphor with a defined term only works if the replacement term's referent is unique on the page. (F-1805)
- For a pointer, the newcomer needs the setting's value and meaning, not its code name. (F-1806)
- Two near-identical phrases in one sentence force the reader to hold a distinction the sentence never marks. (F-1807)
- When a fixwave bans a sense of a word, sweep the whole page for that sense, including tables, or name the tables as out of scope. (F-1808)
- A direction sentence must name the direction for the setting it is about. (F-1828)
- A figure subtitle is a first-use site; first-use checks should cover SVG subtitle text, not just prose. (F-1829)
- A curve subtitle's word must not collide with another curve's word when the walk uses it for a different mechanism. (F-1830)
- When a fixwave removes a bounded value, the replacement sentence must still name the bound's target in words. (F-1831)
- In-place split vs eq-drop for stepped pages: a page whose eq-why divs are shown by eq-active stepping needs the show/hide mechanism preserved (CSS display rules + the stepping selector), not the dropdown pattern. (F-1835)
- Unlabeled worked divs need no conversion: a conversion's scope is the labeled divs; unlabeled divs that already have a unique id (one per card) need no conversion, and a mixed page (.eq-why + .eq-why-part) is acceptable. (F-1836)
- A duplicate line's second group needs a re-anchor: when two divs explain the same line, removing the labels removes the only visual marker that a new explanation group starts; the second group's opening words must re-anchor the reader. (F-1837)
- An unlabeled chunk merged into a part div needs a boundary: it needs a bridge sentence or a boundary marker. (F-1838)
- A fix that names a measure as its setup must define the measure at first use; the gloss must travel with the fix sentence. (F-1842)
- A figure's accessible name must carry the same state information the visual encodes; a faded/dropped element listed flatly in an aria-label teaches the opposite of the figure. (F-1858)
- When a fix corrects a pointer's targets, re-check the sentence's framing words against the whole page; a count word like "1" in a framing sentence is a factual claim about every figure, and it must be checked against the figures, not just the changed line. (F-1859)
- When a figure series shows the same component across methods, omitting it from one figure reads as a deliberate removal; every shared component must appear in every figure in the series, faded if dropped, live if kept. (F-1860)
- Sweep the soft restatement in the same paragraph. A fixwave that rewrites a framing sentence should sweep the scene-setting sentence in the same paragraph that states the same claim in softer words. (F-1906)
- A fixwave that shortens a verb phrase must not drop the verb that carries the direction. (F-1916)
- A clause carried verbatim from a deleted list item into new teaching prose must be re-taught in its new home; a carry-over is not automatically taught. (F-1917)
- Label removal exposes restatements within a group. After removing labels, check part openings for near-duplicates within a group, not just re-anchors between groups. (F-1926)
- Borrowed terms are the first-use failure mode. A link to the teaching page is not an introduction; each borrowed term still needs one plain clause at first use. (F-1927)
- An unnumbered figure breaks the reader's count even when its caption names what it shows. (F-1928)
- When a demo extends a cited source's values, say so. (F-1929)
- A paraphrase test is the check that closes a "never taught" finding, not a gloss count. (F-1932)
- A value-free grounding can be verified against the paper's trial list, not just against the live text. (F-1933)
- A carried-over clause that names measures must be re-taught with its causes, not just its names; when two quantities share one because-clause, the reader must do the dominance reasoning herself. (F-1934)
- A fixwave restoring a dropped verb should be checked by grepping the replacement phrasing whole-page, not just in the fixed section. (F-1937)
- Label-free equation explanations need the claim/symbols/case shape, or duplicate-pair grouping becomes unreadable. (F-1942)
- For a duplicate-line second group, the re-anchor and the kind marker can conflict; the re-anchor wins and the kind is carried by the second sentence. (F-1947)
- A cross-card "line N" pointer that states its content is a borderline case where the rule's letter and its navigation clause disagree; it needs a ruling, not a silent pass or a silent block. (F-1948)
- Before converting an old-form page, check which attribute the page's stepping JS reads and which the player reads; when they differ, add the player's while keeping the page's, or unit ids collapse and stepping breaks. (F-1950)
- F-1591's seam check is within-group; repeated openings across groups can be the self-identification mechanism itself after label removal, so a cross-group repeat is not automatically a seam defect; judge whether the repeat carries the role before flagging. (F-1958)
- A builder's seam read is not a cold read, and a named-sign opening does not clear a restated claim; the seam test is whether the mathematics opening restates the intuition's claim, whatever it opens with. (F-1961)
- A label-removal check should read the last trio's example part for a merged summary chunk and judge its first sentence as a seam, not only the first trio's openings. (F-1962)
- A shared seam reword needs an anaphor for the shared object and a seam read at both copies, including what is visible at the walked stage. (F-1967)
- Check attribute presence per div, not per page, before converting, and read the player's unit-id derivation when any div lacks the attribute the id is built from. (F-1970)
- The seam sweep must read the whole mathematics opening sentence, including the clause after the colon, not only the first words; symbol-first openings can hide a restatement after the colon. (F-1973)
- A summary mathematics part should borrow its glosses from the main card verbatim rather than coin a shorter paraphrase, because the paraphrase is what collides with the intuition. (F-1975)
- A gloss that repeats the intuition's definition of the main symbol, after an equation-read opening, is not the F-1961 restatement; the failure shape is the opening itself restating the claim. (F-1977)
- The seam sweep must include the figure lead-in versus intuition pair, not only trio intuition/mathematics and figure closings. (F-1980)
- Whole-part duplication across cards is pre-existing and not exposed by label removal, distinct from the within-group seam restatement and the cross-group opening repeat. (F-1983)
- A seam reword that lists items in teaching order still leaves the mapping to the reader unless it names which item belongs to which case. (F-1984)
- A seam sweep reads every neighbour of a reworded part, including the eq-what above the display line inside the same card. A reword keeps the part's new-content clause and deletes the repeating clause. (F-1987)
- A seam reword that removes an eq-what restatement can trade it for a mechanism-stating intuition that echoes its own example. Read intuition against example as well as against eq-what and the mathematics opening. (F-1989)
- An eq-why-ln chip surviving conversion at the intuition part's head does double duty as the capitalised pointer and the visible role anchor for the trio. On a multi-line card, a later chip re-anchors its group without any reword. (F-1994)
- A literal read-aloud mathematics opening can be what self-identifies the mathematics role after label removal, in tension with the terms-first opening rule. The tension is a parent ruling item, not a page fix inside label-removal scope. (F-1995)
- A symbol gloss opening does not clear a seam when the gloss predicate carries the intuition claim. The seam test reads the predicate, not the presence of a symbol. (F-1998)
- Read the trio as three claims in a row, intuition, mathematics, and example, because an example can repeat the claim a third time instead of showing a concrete case. (F-1999)
- A seam reword passes only when the new opening carries content none of its neighbours already states. Deleting the repeating clause is not enough when the remaining clause is itself the repeat, and the figure closing immediately above the parts is a full seam neighbour. (F-2000)
- Role visibility and seam value are separate tests. A paragraph can be identifiable as the intuition and still fail because a newcomer cannot tell why it exists. Student comprehensibility governs that second test. (F-2001)
- When every neighbour already names the operation, the intuition's new content is a consequence or distinction the operation creates, not a shorter naming of it. (F-2003)
- Added mechanism later in a gloss does not cure a repeating predicate at its head. When personas split on a seam, settle it by quoting the predicate against the intuition, not by weighing overall gloss value. (F-2012)
- A reword sweep checks the form rules of the part it touches, including part-role typography, not only claim repetition and neighbours. (F-2013)
- An example echoing its intuition can earn its place when a figure neighbour carries the concrete case, so a third-repeat finding reads the figure neighbour first. (F-2016)
- Judge a gloss predicate by the claim it makes, not by shared verbs with the intuition. (F-2018)
- One-line card closings and Together closings need the same predicate test as openings. A closing that restates one intuition is not a synthesis. (F-2024)
- Example concreteness is swept batch-wide in the builder sweep, including pages with no flagged trio, because a page that passes a round still carries unexamined seam risk. (F-2027)
- A pointer phrase in an example part, such as "Take the batch section", is a concreteness failure marker because it names a place, not a case. (F-2028)
- A named-count example closes a concreteness block only when the closing predicate is a consequence of the counts, not a restatement of the intuition. (F-2077)
- A "Take the running example" opening passes when the same sentence names the case. The failure marker is a bare pointer with no case in the sentence. (F-2078)
- When a formula carries a parameter like k, the prose must answer the values above the simplest case, k above 1 included, not only the one-pick case. (F-2124)
- Prose traces only what every width shows. Responsive figure crops need prose written against the smallest crop, never a wide view phone readers cannot see. (F-2133)
- Toy code lines are sized to the phone measure, about 44 characters, so code never clips mid-token at phone width with no scroll cue. (F-2134)
- A cases equation breaks before the condition at phone width, not mid-term. (F-2135)
- Phone code needs a smaller phone font plus lines near 40 characters. Lines at 46 characters still clip at 360 px in the site code style. (F-2140)
- Accumulating history inside a stepper is the phone-fit failure. Showing only the current step with the question or context pinned is the generic mechanism. (F-2143)
- Trailing equation note sentences are a fourth part after the three-part explanation. Audit them against the next card, not only their own. (F-2146)
- Decorated symbols slip through term inventories because the base letter is listed. Glyph inventories list decorated symbols separately. (F-2147)
- A term defined inside the equation explanation still fails when prose above the card uses it first. (F-2148)
- A caption describing a slider trend describes the whole range, rise then shrink included. (F-2149)
- Equation lines fit phone width as rendered with KaTeX. Stranded fragments count as defects. (F-2150)
- Measure section lengths against siblings. A map told twice and a name list before its use are length fighting story. (F-2153)
- Batch sentence-shape sweep with named shapes. Headings are renamed to page content and meta talk about checking leaves teaching text. (F-2155)
- The page's own method name belongs first on the first-use list. (F-2157)
- Keep a glyph ledger across cards. A symbol meaning can flip between neighbouring cards. (F-2160)
- Naming a tool by one branch of a piecewise form fails at the domain end. (F-2161)
- Card height and page proportion are usually repetition, not missing compression. A height census drives cuts of fourth parts and duplicate tellings before shrinking type or splitting teaching. (F-2165)
- A tool that trains the opposite intuition is cut. A disclaimer does not save it. (F-2166)
- An empty prerequisite list is honest when the page defines its terms. Nickname chips are not prerequisites. (F-2167)
- A consent rule stated in prose must be obeyed by the demos themselves, exact call shown before approval and button state matching the answered state. (F-2168)
- Captions need the same phase check as prose. A caption can conflate handshake with operation while prose separates them. (F-2169)
- A practice section with no code fails the toy code expectation, even on a protocol page. (F-2170)
- Summary sentences are checked against every pattern they summarize. (F-2176)
- A picker whose simplest outcome is unreachable teaches the wrong lesson. Every outcome needs a reachable task. (F-2177)
- Dimmed stepper titles are a contrast check, not a styling detail. (F-2178)
- On a page whose thesis is a safety rule, audit every interactive state including rest state against that rule. Result-at-rest tools disable or relabel the action button in the rest state. (F-2180)
- Every count claim about a set names its members where made. (F-2181)
- Tool axis labels are teaching claims and must agree with the prose. (F-2182)
- A penalty example must not claim more than the term mathematically buys. (F-2183)
- Claim-map every number to its stage, every code line against the paper tool it teaches, and test failure advice against the source. Headline method passing does not clear the seams. (F-2186)
- Count colon and term patterns page wide before editing. Sentence-level fixes leave colon batches and cold terms standing. (F-2188)
- A method name sentence is a per page gate. The method is named in its first section. (F-2204)
- Corrected or fixed code claims need the differing output shown. (F-2205)
- A stepper Next button is not consent. Consent state is drawn in the walk itself. (F-2209)
- Caption vocabulary matches tool vocabulary for the same bar or element. (F-2210)
- Practice sections carry toy code on every page. A practice section without code is a defect class to sweep. (F-2211)
- Repeated equation cards in a walkthrough break phone fit and show terms for designs without them. Show active lines only. (F-2213)
- An auto-cycling tool with no pause cannot be inspected. Cut auto-cycle. (F-2214)
- Shared expert accounting reconciles added-on-top versus carved-out in one sentence. (F-2215)
- Copied family template sentences carry defects to every copy. Sweep the template, not only the pages. (F-2217)
- Numeric checks cover code lead-ins, not only prose and captions. (F-2218)
- Seam checks run inside stepped states, box plus readout read as one screen. (F-2219)
- Glyph ledger inside one line. Duplicate legend entries flag a glyph collision. (F-2220)
- Caption new fact and after-paragraph explanation are separate census checks. (F-2221)
- Section 1 training-shape sentences are checked against later objectives. (F-2222)
- Figure labels and captions are first-use sites for terms and acronyms. (F-2223)
- Class sweeps include pages that already passed. (F-2224)
- Stepper probes drive through mid-sequence consent gates before reporting coverage. (F-2225)
- Code near 40 characters still clips because the code band gutter eats width. Safe target measured about 32 characters. (F-2226)
- A chip row capped by max-height clips mid-row when chip line-height is inherited. Set it explicitly. (F-2227)
- A toy corpus in a figure is named in prose, not only in the aria-label. (F-2228)
- A target size with no chooser reads as magic. State who chooses it and when. (F-2229)
- Scale claims name their scope when each column has its own scale. (F-2230)
- Code band ranges recount after every line split, import split included, and bands are checked against the notes line by line. (F-2233)
- Removing a table removes its prose promise in the same edit. (F-2234)
- An average line drawn above every bar is impossible geometry. Check the mean against the bars. (F-2235)
- Equation numbers wrap at 360 and are pointers. Remove them. (F-2236)
- A slider with no numeric value cannot land on a named range. Show the value. (F-2237)
- An Expert Choice balance claim needs its mechanism and its cost. (F-2238)
- A stepped walkthrough step with no active line shows an empty card. Every step lights a line. (F-2239)
- A tool rebuilding forever off screen wastes work and rewrites its live region. Rebuild only when visible or changed. (F-2240)
- Readout plural must match bar geometry. Equal busiest bars are not one busiest bar. (F-2241)
- Equation intuition parts are first-use sites. Terms there need teaching before the card. (F-2242)
- Removing a duplicated equation card must rewire step line and term highlighting, verified rendered per step. (F-2243)
- A label census includes inline Cause, Symptom, Fix forms in failure sections, not only bold label spans. Plain sentences carry the same content. (F-2244)
- Walkthrough verification measures the highlighted equation line against the viewport while the step controls are in use, so the highlight is never below the fold while stepping. Active term marks are scoped to the active line and never leak to non-active lines. (F-2245)
- Vague count words in a ranking rule get a concrete count. Few highest scoring is unsized; name how many. (F-2246)
- A term defined in a card is bridged where its meaning narrows later on the page, so the shift is stated where it happens. (F-2247)
- Animated dots get lanes clear of labels, checked at the rest phase and under reduced motion, where a covering dot is permanent. (F-2248)
- The prerequisite chip list is diffed against the terms the page actually uses. A used term missing from the chips and a listed term never used are both defects. (F-2249)
- Eq-card part census runs source-wide before rounds, counting intuition, mathematics, and example parts, so a gloss-only rebuild programme is sized once, not rediscovered per batch. (F-2255)
- Verdicts beside random bars are computed from the displayed counts, never from a hidden sample. (F-2256)
- Return arrows land on the state the step produced, not the state it started from. (F-2257)
- Control groups are explained before the controls appear, not after the reader meets them. (F-2258)
- One operator hiding two switches is split into its two switches, each named. (F-2259)
- Clearing the input is a state of the tool. It is drawn and read out like any other state. (F-2260)
- Identity claims are conditioned at every restatement, not only where first made. (F-2261)
- A chooser switch either holds the prefix or restarts the shared part. It never mixes the two. (F-2262)
- A beam drawing shows the kept partials, not only the finished sequences. (F-2263)
- Redraw controls are pressed repeatedly in verification. The second press is a state too. (F-2264)
- Disabled controls need a disabled look, not only a disabled attribute. (F-2265)
- Bar labels are checked against their sums before the figure ships. (F-2266)
- Cumulative quantities are checked at depth two, where the accumulation first shows. (F-2267)
- Verdicts come from the result object the tool computed, never recomputed beside it. (F-2268)
- Illustrative data gets a tie audit. Ties in toy data teach the wrong winner. (F-2269)
- A walkthrough final answer is derived from the same search function the tool runs. (F-2270)
- Order claims are split per mechanism. One order sentence never covers two mechanisms. (F-2271)
- Stepper captions are checked state by state against what each state shows. (F-2272)
- Candidate truncation is named where it happens, with how many were cut. (F-2273)
- A halo is not a fix for a crossing line. Move the line or the label. (F-2274)
- Every scripted edit asserts the file tail, section ids, and line count before writing. A truncated render is a build defect, never a page verdict. (F-2275)
- A walkthrough highlight can die in three places at once, stylesheet id, DOM nesting, and step data, each rendering fine alone. Verification asserts the highlight changes on stepping and sits in the viewport, or the dead mechanism is removed whole. (F-2276)
- Section chip checks run at desktop width with a settled wait, short sections included. A chip click suppresses scroll-spy briefly. (F-2277)
- A central name is taught before the list that uses it. Two names for one group are tied where the second first appears. (F-2278)
- A practice section introduces its libraries, dataset, and code names, or says plainly the snippet is a fragment. (F-2279)
- Reduced-motion overrides come after the state rules they cancel, verified in the open state under reduced motion, not only at rest. (F-2280)
- A readout number must be countable in the picture beside it, with the counting unit named. A readout saying 3 of 24 steps beside six outlined boxes fails even when each number is true alone. (F-2291)
- The page subtitle is a first-use site. Terms in it need plain meanings before it, same as captions and legends. (F-2292)
- Phone-fit code uses implicit continuation and short aliases, never backslash splits, and is read at desktop width as code, not only measured at phone width. (F-2293)
- Label lead-ins hide in tool readouts and figure labels in every state, not only in prose. A label census exercises every tool state and reads every figure label, not only paragraph text. (F-2294)
- Label removal can leave verb-less fragments when the removed label carried the verb. Every converted sentence is read whole after removal and given its verb back in plain words. (F-2296)
- A tool rest state must not announce an approved or completed result before the reader acts. Readout tense is a state check: rest wording says what will happen or what is waiting, never what already passed. (F-2302)
- Aria labels on interactive figures and tools carry the current state and update with it. A label frozen at the rest state teaches the wrong state after every change. (F-2303)
- A lead-in verb must be true of the figure controls it introduces. If the sentence says drag, step, or approve, that control exists and does that thing in the figure beside it. (F-2304)
- A method is named before its first figure, not only in the opening section. A figure that shows a method the nearby prose has not named yet fails first use at the figure. (F-2305)
- P47 one phone screen binds demos, tools, and figures. Eq-cards are exempt when their height comes from the open trio legend, with all equation lines visible together and each why in an eq-drop under its line. Never hide an equation line to fit. Report measured heights when claiming the exemption. (F-2306)
- Under reduced motion, Play can jump straight to the end state while the status line still carries start wording. The reduced-motion end state status text is checked against the readout it sits beside. (F-2298)
- One page carries one Stop and Reset convention. Where Stop and Reset land is the same behaviour at every demo on the page, never a different landing per demo. (F-2299)
- Demo height is measured in every Play stage, not only at rest. A demo that fits at rest can collapse mid-Play, and min-height holds the final stage so the demo still fits one phone screen without jumping. (F-2300)
- Bar scale is checked per row at phone width, not only on desktop. Track widths that are uniform on desktop can change by row at phone width and quietly change what each bar means. (F-2301)
- Code names enter prose only at or after the code that defines them. Prose and equation explanations before the snippet teach the idea in plain words, never borrowing an unseen code identifier the reader has not met yet. (F-2307)
- Demo height has two separate gates, the operable core and the container. The core the reader operates, controls plus visual plus readout, fits one phone screen at every stage. A container made tall only by an equation card inside it is judged under the eq-card exemption, with both heights measured and reported, never by container height alone. (F-2308)
- A data cleaning timeline states where the cleaner came from, in order. Each cleaning step names what produced the cleaner or filter it applies and when, so no step uses a cleaner whose origin the reader has not been told yet. (F-2309)
- A variant name is a first use. Naming a variant, such as a causal variant, before its mechanism is taught fails first use at the name; the mechanism or its plain meaning lands at or before the variant is named, never after. (F-2313)
- Code is traced against any prose sharing claim. When prose says two parts share weights, an encoder, or state, the code is traced object by object to prove it reuses the same thing and does not quietly copy, rebuild, or re-initialise it. (F-2314)
- An acronym expansion does not go in a heading. The heading keeps the short form so the navigation pill built from it stays readable; the expansion lands in the prose under the heading instead. (F-2315)
- A page subtitle claim must be plain and true of the mechanism, not only glossed. A subtitle that masks the distinction the page teaches, such as implying the model learns to write retrieved words when it only reads them, fails even when every term in it is plain. (F-2316)
- A name borrowed from a sibling topic must not name a different mechanism here. Calling a search trajectory a code rollout teaches the sibling mechanism; the name on this page matches the mechanism this page shows, checked wherever a sibling term is reused. (F-2317)
- A Results heading triggers a presence check, not only an order check. Where a page carries a Results heading, the experiment setup, what was trained, on what data, what each task was, and what was measured, must be present before the findings under it; findings with no setup anywhere before them fail even when nothing is out of order. (F-2319)
- A key fact or name change belongs in the caption itself, not only in the paragraph after the figure. A skim reader reads captions and skips paragraphs, so a fact carried only by the after-paragraph, such as a name changing between stages, is hidden from the skim path; the caption carries it and the paragraph explains it. (F-2320)
- A stepped card is checked by diffing consecutive steps. Each step is compared with the step before it, so a step that changes nothing visible, changes the wrong line, or leaves a stale highlight or readout from the previous step fails, even when the first and last states each look right alone. (F-2321)
- Equation and figure explanations are dropdowns, required, like rl-policy-gradients.html, the reference standard for all RL tutorials (Ramin order 2026-12-14). F-2322 permitted never required is reversed. Open inline why text with no dropdown is a defect. All equation lines stay visible together, explanation text sits in the dropdown under its line or figure.
- Label removal is checked in the figure number caption slot too. Removing a label can leave its artifact behind in the .fignum caption slot, where a prose-only census never looks; caption slots are read rendered after every label sweep. (F-2341)
- A paper figure caption reconciles the paper's terms and numbering in the caption itself. A term or count carried from the paper, such as its isolation strategy wording or a 2N numbering, is restated in plain words and tied to what the page calls it, inside the caption, not only in prose elsewhere. (F-2359)
- An indexed slider carries aria-valuetext with the printed value. When a slider's input value is an index into printed values, aria-valuetext states the printed value at every position, never the bare index. (F-2360)
- Continuous Play advances in chunks that hold the pacing floor per visible change. A fast redraw loop is chunked so each visible change stays up for the floor; speeding the redraw never shortens what the reader sees. (F-2361)
- A method taxonomy is checked across heading, figure, and prose together. When one method is classified in a heading, grouped in a figure box, and grouped again in explanation, all three groupings agree; a method that bridges two groups is named as a bridge where it first appears, never silently filed under one side in one place and the other side elsewhere. (F-2362)
- A selected result is read off its dot with both rates, and rival names come before Results. When a Results section picks a winner, the winning point is read numerically with both of its rates, not only the losers; rival variant names are introduced before the Results heading, extending the F-2319 setup presence check. (F-2363)
- A tool threshold that shifts an equation threshold states the shift in one sentence. When the same rule carries one threshold in the section equation and a different one at the tool tick, the page reconciles the two in one sentence where the reader meets the shift; two unreconciled thresholds for one rule fail. (F-2364)
- A selected configuration gets one picture sentence combining its parts. When a deployed or chosen combination of parts is the result, one sentence pictures the combination whole, parts together, not only each part where it was introduced. (F-2365)
- A named objective gets its deciding quantity and threshold before any tool uses its verdict. An objective named with no equation, head output, or threshold, while later sections depend on its verdict, fails; the quantity that decides it and the threshold it is judged against land before the first tool or section that relies on the verdict. (F-2366)
- A toy code lead names what the snippet omits when the figure shows more. When a lead-in promises shared parts the snippet does not contain, or the figure shows parts the code leaves out, the lead says what is omitted, so the reader never reads an omission as the mechanism lacking that part. (F-2367)
- A variant pairing is named per figure when a model family has pairings. When pictured configurations swap encoder, backbone, or language model variants between figures, each figure names the pairing it shows; an unnamed swap reads as one configuration. (F-2368)
- Code note numbering is checked rendered, not in source. When list numbering and a numbered span both render, a note can show its number twice; the rendered notes are read and each number appears once. (F-2369)
- When toy example numbers match a named model's numbers elsewhere on the page, the toy setting is named at first example use, so the toy count is never read as that model's choice. (F-2370)
- Why a count is above one and why a model picks its exact count are separate reasons, stated separately; one never stands in for the other. (F-2371)
- When a walkthrough panel's scope changes, one token versus all tokens, the scope is named where it changes. (F-2372)
- Play pacing is measured from the first beat; starting Play stamps the clock, so the first text state holds past the floor like every later beat. (F-2373)
- Notation trivia is cut, or every symbol in it is named; a letter-choice aside explained by an unintroduced symbol fails. (F-2374)
- When prose leans on a source paper, the paper is named in section 1, never first as the paper or the team sections before References. (F-2375)
- A part introduced in a walkthrough sits in the taught shape where it is introduced; no part exists only in walkthrough text. (F-2376)
- Every mathematics part closes by reading the whole line in words, bringing the term walk back to the full product or sum. (F-2377)
- A definition sits in the line that first uses the term, never in card preparation for a later line. (F-2378)
- Prerequisite chips are diffed across the strip; every chip anchors to its section, none links only the whole page while neighbours link sections. (F-2379)
- When a named variant and its owner design both appear, one sentence links them; two names for one trick never sit unlinked. (F-2381)
- A named system's role is settled in its first sentence, judge or tapped model, never left for the reader to infer. (F-2382)
- A numbered step reference names the steps at the reference; the same three steps with no steps given fails. (F-2383)
- When one quantity recurs at different settings, toy, validation, tick, cascade, results, one joining sentence reconciles the settings. (F-2384)
- Card text tense matches its first visible step; a card visible at step 1 never claims the walkthrough was already shown. (F-2385)
- When guidance diff is checked across a method list; a method with no when guidance among neighbours that have it fails. (F-2386)
- A shifted scale or tick states why it shifted at the tool where the reader meets it. (F-2387)
- A section point comes first; a pairing catalog never opens the section ahead of its point, and pairings are glossed at each figure. (F-2388)
- On a page with two head kinds, head is qualified by kind at first use; a bare matching head never reads as an attention head. (F-2389)
- A library name is connected to its import name before code, and the library and each loader call are taught at the first code block that uses them, not in a later practice section. (F-2390)
- A gloss lands at first naming, never promised for later; a promised gloss that figures never deliver fails. (F-2391)
- Code shape comments use plain words, or every shape symbol in them is defined in the notes. (F-2392)

Where things live:

- Site repo raminaeye/raminaeye.github.io, main clone ~/workspace/website-fix/site. Cold agents start at ~/workspace/website-fix/COLD-AGENT-BRIEF.md.

- Pattern register and every measured constant: ~/workspace/website-fix/convergence-patterns.md. Pattern IDs (P1 to P101) in the reference files point there. Walkthrough spec: ~/workspace/website-fix/walkthrough-standard.md.

- LaTeX conversion tools and the shared math CSS block: ~/workspace/website-fix/p87-sweep-2026-11-08/. Render tests serve pinned KaTeX through ~/workspace/testing-tools/katex_route.py.

- In the reference files, "Source:" dates are when Ramin set the rule and quotes are his words.

- Prose-share measure: ~/workspace/website-fix/eq-code-pass-2026-11-01/words.py SITE_DIR page ... (prints total visible words, prose words, eq-cards, code blocks, svgs).

- Feedback harvest, cold review and fix log behind this skill: ~/workspace/website-fix/tutorial-standard-2026-11-02/ (HARVEST.md, REVIEW-1.md to REVIEW-3.md, FIX-1.md to FIX-3.md).

## Pointer list

- references/structure-and-series.md: read this when you plan a page's skeleton or teaching order, judge its depth (including each section of a split page), connect a concept to related pages on the site, or create, split, retitle or place pages in a series.

- references/writing.md: read this when you write or trim prose, headings, terms or formatting, or decide whose voice a passage is in.

- references/equations-and-code.md: read this when you add, rewrite or check an equation card or a code snippet. Its item 7 (no numeric examples) wins over any older wording in the same file that asks for a concrete example.

- references/diagrams-and-tools.md: read this when you add, redraw or check a diagram, a paper figure or an interactive tool, its caption, its animation or its phone fit.

- references/process.md: read this when you plan, review, build, re-review, converge or push any tutorial work.

## When something fails

- Report which step failed (plan, review, build, re-review, push) in plain words with the evidence path.

- Report a page as built only when its built file exists and rendered. A plan, however revised, is reported as a plan.

- Never call a page converged or reviewed when its last fixes had no fresh reviewer.

- Fix the class, not the instance, and update this skill, the pattern file and the brief in the same pass, deleting superseded text.

## Available connectors

- Use `muse.connector_search` to find other connectors and `muse.skill_search` to find related skills.

- If nothing here fits, look on the web for a maintained API or MCP server and set it up with [Custom Connectors and MCPs](/opt/muse/skills/custom-connector-setup/SKILL.md), or build a custom connector.

## Alternatives for better results

- Read the actual paper or source page before planning a tutorial section, since search snippets are scouting, not planning.

- Pilot a site-wide rule change on two pages and get a cold review before sweeping every page, as the LaTeX change did on eigen-svd and cagrad.
