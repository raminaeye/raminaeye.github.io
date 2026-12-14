# Numbered Content Rules (Pipeline)

Pipeline items 13 to 81, each keeping its number. Read the range your route
names; BUILD, REVIEW and FIXWAVE read all of them. This file states each rule
once, short. Full text is in the file each item names, by heading; measured
inventories, precedents and checker specifications are in the detail files at
the end. A bare heading means references/build.md.

Scope (item 16): feedback applies to new tutorials now; pages that already
have a walkthrough are fixed later, after everything else; items 14, 15, 17,
18 and 19 apply that way. The taught-in sweep and walkthrough phrase cleanup keep
their orders. Items 61, 72 and 81 are flagged for the parent and binding until
the parent rules; a breach is flagged, never silently kept.

## Writing and back-references, items 13 to 30

13. No back-references of any kind. State the idea directly right there, in
words and math, every time. Banned: the taught-in phrase family, numbered
pointers at an earlier equation, figure or table even on the same page,
number-only parentheticals naming a card that is not immediately following,
generic back-references ("recall from", "we saw in", "earlier", "as in"), and
a parenthetical naming another tutorial, section, chapter, figure, diagram or
tool. A concept in flowing prose keeps its link; a tutorial name stays only
naming the concept under discussion with its link, never pointing to where it
was taught. Page and audio must agree. Standing: post-figure/table citation
paragraphs, a number-only lead-in to the card immediately following (next
element after the paragraph, apart from its container), a why citing its own
card's lines shown whole-first immediately above, prereq nav aria-labels.
Clarifications: item 46. (standing-rules.md: No back-references)

14. No settings or what-goes-wrong tables. Settings tables (Value, Source,
Raising it, Lowering it) go entirely; only algorithm-specific
hyperparameters, as a list, where they help. What-goes-wrong (Symptom, Fix)
becomes an intuitive list: why each issue matters, why the fix works.
(Tables)

15. Whole first, then the breakdown, terms defined where introduced. Entire
equation first, then term by term, then how terms fit; never terms before
the whole, never a bottom legend or definition block. Same for figures,
diagrams, code. (Whole first, then the breakdown)

16. Feedback scope: see the scope note above. (Feedback scope)

17. Diagrams: colored, sensible, arrows properly drawn, not too long,
explaining something useful. Space-filling boxes are not a diagram.
(Diagrams)

18. Remaining tables get lines across rows and columns and shaded rows.
(Table readability)

19. What, Why and How are not labels. Flowing prose carries all three, with
no literal labels. (What, Why and How are not labels)

20. Brief explanations stay high level and intuitive and familiarize the
reader; no listing for the sake of listing. (Brief explanations stay high
level and intuitive)

21. Families before algorithms: on a methods page explain the families in
detail first, what value and policy methods are, how they differ, why two,
then specifics. A short earlier paragraph and families as equations do not
count. (Families before algorithms)

22. Negative numbers are numerals, "-1 to 1", never "minus 1 to 1", except
reading an equation aloud where "minus" is the operator. (Negative numbers
as numerals)

23. Signal every topic switch explicitly and name the new method or family;
never let "the network", "it" or "this" carry an unseen switch. (Signal
every topic switch explicitly)

24. Headings are plain and make sense read cold on their own, or are
rewritten. (Headings must be plain and make sense on their own)

25. Show the equation where the prose talks about it, before the explanation
that needs it. (Show the equation where the prose talks about it)

26. pi(a|s) is conditioned on s, "the chance of a given s", never "on"; the
state is not the action's location. (Conditioned on, never "on")

27. An equation explanation opens with what it says overall, then terms one
by one. (High-level picture before the terms)

28. Term readings are consistent, one term at a time, unhurried; the marker
sits on the term span being read, keyed by the walkthrough key, the player
highlights it, the equation stays visible. (Term readings are consistent,
words map visibly to symbols)

29. No invented names. Ordinary names get plain introductions; a coined word
is removed for plain words, never explained into acceptance. The seven
personas check the English every round. (No invented names)

30. Every parameter-dependent loss or equation gets one value-variation plot
right after it, before the term breakdown: value against its key parameters
sharing one plot, plain labels, what the reader learns. Key parameters only;
a non-driving parameter gets none; a second plot is clutter.
(Value-variation plots after equations)

## Tools, diagrams and Play, items 31 to 43

31. Every interactive plot, tool, figure and diagram carries a Play button
walking its steps. Interactive means the reader advances steps (Prev/Next,
slider, staged reveals); static hover or click-to-expand needs none. (Every
interactive plot includes a Play button)

32. A tool fits one phone screen, controls visible, sticky header not
covering them; needing scrolling means shorten or split. (A tool fits on one
phone screen)

33. One visual piece at a time; each panel is a piece. Item 15 applies within
the piece. The rule governs inside one tool, not around it; a pipeline figure
is not a tool here. (One piece at a time)

34. Inline numbers in math formatting, inline code names in code formatting;
values and quantities, not structural labels. Supersedes tutorial-writing
rule 10 and the P70/P52 body-font clauses, pending the deferred refactor.
(Inline numbers and code names get distinct formatting)

35. A pipeline of three or more stages is an interactive figure: all stages
at once, whole first (15), stepping glows each stage, never dims the rest
unreadable (39), Play included (31), item 33 exempt. Prose says what the
reader learns. (A pipeline described in prose is an interactive figure)

36. Play pacing slow enough to follow: dwell set per tool (the step-timer
delay, or steps timed in the browser), measured first hand, full run watched at 1280, 390 and 360 px; a reader watching once can
name each step. Item 42 governs; P33 floors alone never pass, stepped under
3000 ms per step fails. (Play pacing: slow enough to follow; measurement in
build-checks-detail.md)

37. A push or direction change uses signed bars, never triangles: row grid or
chips, green above zero with white plus up, red below with white minus down,
stay a neutral dash, stay circles gone, rows labeled left. Direction reads
above/below, green/red and plus/minus without the legend; bar length carries
stated magnitudes; the legend shrinks to what the figure does not already
say, and captions and prose naming old marks are rewritten. Whole
class site-wide by the flip test. Out: partition, mask, filter, hull and
ternary triangles, constant-direction arrowheads. Push-arrow heads in a core
figure are in. (Signed bars for a push, never triangles; mapping in
build-diagrams-detail.md)

38. Circular step markers stay circles at 360 px: fit without flex-shrink
distortion or wrap cleanly, one or two centered rows, no orphan, numbers
readable, tool on one screen (32). Measured by getBoundingClientRect at 360,
390 and 1280 px: width and height within 1 px, radius 50 percent. Any
circular row is in; the .wt-dot pill is out by shape. (Circles stay circles
at phone widths; measured class in build-diagrams-detail.md)

39. Play never dims the diagram unreadable: every word and number readable at
every step. Glow marks the active part, with step dots and outcome line where
carried; dim is never the marker. Shapes-only dimming, words outside, passes.
Verify every step at 360, 390 and 1280 px, Play paused and Prev/Next,
screenshot-read. (Play never dims the diagram unreadable; measured class in
build-diagrams-detail.md)

40. N boxes for N items each carry own plain distinct content, not a one-word
change. Box content is banned from repeating, not a repeated header; cards
count, a label naming the item counts. Same item twice, said so, is out;
identical outcome lines are step prose, out. Replacements come from the
claimed source, stay consistent, keep the through-line, no back-reference.
Newcomer screenshot-read at 360 and 390 px tells boxes apart. (A repeated
element must not read as a repetition)

41. A method card's name line must not repeat its section heading: same text,
name line goes, unless it is the name's only place on the page. Test:
`python3 ~/workspace/website-fix/build/check-mname-dup.py <page.html>`,
against nearest preceding h2 and h3 outside .method cards, normalized.
(A method card's name line must not repeat its section heading; detail in
build-checks-detail.md)

42. Dwell classes: S stepped 3000 ms per step; C1 motion at least 10 s total,
200 ms smoothness bound; C2 visual-step at least 800 ms per step, no total
minimum; W demo 3000 ms per stage. Autoplay same dwell from load. Class
numbers govern, P33 floors do not pass. (Play pacing dwell classes)

43. Items 38, 39 and 40 carry a measured class inventory and fix template:
dots
flex:none, 22 px at max-width 480 px, 20 px at 380 px; dimming drops both
eq-dim rules and the toggle, keeps the glow. Re-measure before using counts.
(Diagram class inventory and fix template; inventory in
build-diagrams-detail.md)

## Checks, sweeps and precedents, items 44 to 59

44. Builds adding method cards get a mechanical label check:
`python3 ~/workspace/website-fix/build/newcards.py <candidate.html>
<live.html>` (exit 1 fail, 0 pass, 2 error). No new or changed .method card
opens a text block with What, How or Why plus a period in any markup; a bare
bold What, How or Why opening a block fails closed. Reviewer eyes alone do
not pass it. Hand-check what the regex cannot see: class or stylesheet hiding
or bold, computed-display block boundaries, font-weight 600, heading or
table-header bold, bold split across a block or nested in a bold container,
other scripts' lookalikes.
Open: textarea and iframe treatment, pending the parent; do not assume it
from check-mname-dup.py's inert set. (review-rounds.md: New-card label check)

45. A label strip deleting a content paragraph is a content deletion: name it
in full, report to Ramin in the website chat before landing, page holds until
he answers. Compare multisets of visible text blocks before and after;
ratios propose pairings, never decide; hand adjudication decides token by
token. (A label strip that deletes a content paragraph is a content deletion;
method in build-label-strip-detail.md)

46. Taught-in clarifications: backward pointers only, forward pointer stands;
a tutorial name as subject of "shows" goes; tables in scope, an inventory gap
is not an exclusion. Settled 2026-12-08: the ban reaches code comments.
Open, parent rules: method-source attribution (multi-agent-rl.html:1700) and
section-name parentheticals (rl-model-based.html:1082, 1084).
(standing-rules.md: No back-references)

47. Redirect stubs: JavaScript appends location.hash, meta refresh delayed
1 second so the script wins, no-JavaScript fallback loses the fragment but
lands on the page, and the plan says so. (Redirect stubs preserve the
fragment)

48. A page move rewrites every bare-filename page reference in script, router
maps and page fields included, inventoried first, not href and src alone.
(A page move rewrites page references in script data)

49. Prose-only derivation is a recorded departure from item 25: reason and
fallback (eq-card plus item-30 plot) in the plan, Teacher and Research
Scientist approve, contested goes to Ramin. (A prose-only treatment is a
recorded departure)

50. Display operators match the code exactly, verified first hand; the
builder names the code location, page tool script or cited repo file.
(Display equation operators must match the code)

51. Adding a field updates every comparison function over the structure,
found by grepping its name across repo JS; the build names each. (A
comparison function must cover every field)

52. No two sweeps edit one page at once. The parent sequences them from page
lists in each sweep's PLAN.md or BRIEF.md (the registry is
~/workspace/website-fix/*/PLAN.md and */BRIEF.md), names which are in
flight; a page move invalidates transcript clearance for
changed parts. (Sweep sequencing)

53. Cold checks render the exact push commit and name its hash; a newer
source does not verify it. Re-ingest after the last change; ingest source
hash and check commit hash match. (Verify the committed bytes, not the
source)

54. A probe that cannot see the content reports untested, never zero.
Mechanical text edits verify by textContent counts, stepped renders and a
screenshot in place. Every probe states its limits. (An empty probe result
is not a pass)

55. Read a trim whole after the cut; caps and TeX matching do not pass it.
(Cap compliance does not certify a trim)

56. Every number in a sourced claim needs its source; five sourced settings
plus a sixth unsourced number is not fully sourced. (Every number in a
sourced claim needs its source)

57. A later precedent governs over an earlier pilot ruling; the same form is
not IN on three pages and OUT on another, and the superseded ruling is named
in the sweep's adjudication record. (A later precedent governs over an
earlier pilot ruling; paths in build-precedents-detail.md)

58. A symbol defined on an earlier card is a back-reference; citation by
symbol counts as by number or name. (A symbol defined on an earlier card is
a back-reference)

59. When a cut clause carries the page's only link to a tutorial, the link
moves onto the concept term it defines; if the link exists elsewhere, it does
not move. (Link move on cut)

## Play measurement and queue, items 60 to 81

60. The last step holds a full dwell: about 0 s fails. One extra dwell delay
after the last panel, before stopping. Measure with holdtimer.py at 390 and
360 px; dwell is finalOpenHold, last text change to end of run, not
persistence to window end; run_time.py cross-checks the total. Named bug:
makePlayer tick() then stop() in one callback. (A stepped tool must hold its
last step a full dwell; detail in build-checks-detail.md)

61. One shared step mechanism carrying text and visual steps takes the
strictest class bar on every step. Flagged, binding until the parent rules.
(One shared step mechanism takes the strictest class bar)

62. Assert served file md5 against the worktree before every measurement run;
restart the local server after a reboot. A stale-server render is not
evidence. (A stale render server invalidates renders; command in
build-checks-detail.md)

63. An observation a batch does not fix gets a written adjudication with
reasons, never a silent pass; the cold check verifies its claims. (An
observation a batch does not fix gets a written adjudication)

64. A superseded artifact is removed from the branch tree in a cleanup
commit. The inbox copy goes only if the podcast session confirms it no
longer needs it. (walkthrough-handoff.md: A superseded artifact is removed
from the branch tree)

65. Re-inventory a moved page fresh before editing; old line numbers do not
govern. (Fresh re-inventory governs, not old line numbers)

66. The watch corrects the follow-test key: written from prose, fixed to the
watched end state. The watcher answers what moves, where it ends, what the
end shows, from watching Play at 390 and 360 px alone. (The watch corrects
the key; key locations in build-checks-detail.md)

67. Rest state never shows the end state; reset builds the start and names
nothing of the end. (A tool's rest state must not show its end state)

68. Play stays pausable mid-run, button never disabled while playing;
Reset-only stopping is a defect. (A Play button stays pausable mid-run)

69. Canvas-painted labels are screenshot-read legible at 360 px in every
state, not by overflow alone; sliced or covering letters fail. (A
canvas-painted label is checked legible at 360 px by screenshot)

70. The caption describes the step showing; frozen for half the run fails.
(The caption must describe the step showing)

71. The button label marks run state and the end; the same label throughout
fails. (The button label must mark the run state and the end)

72. Labels are checked against neighbors at 390 and 360 px; crowding the box
edge fails even if desktop is clean. Gap under 1 px, touching or overlapping,
by getBoundingClientRect, fails. Proposed and flagged, the source pins no
wider clearance; binding until the parent rules. (Labels are checked against their neighbors at phone widths)

73. The readout describes the run so far, not the end in advance; rest-state
verdict held through the run fails. (The readout must describe the run so
far)

74. Default sliders visit the zones the tool teaches; a default run never
leaving the usable band fails. (The default sliders must visit the zones the
tool teaches)

75. After a timer change, 12 quick Play toggles on each touched run leave no
stuck state and end readouts agree with the visual. (Timer-change regression)

76. Count badges in a full-width flex row pin right with margin-left auto,
never space-between, which zigzags them. (Count badges are pinned to the
right edge)

77. A modern container's inner rows get the same treatment; restyling only
the container leaves the inside old. (Inner rows match a modern container)

78. Read the governing skill before acting on a brief; skill governs any
disagreement, named in the build note, never silently followed either way.
(A brief is checked against the skill)

79. A map URL swaps only as the ordered replacement of a regenerated,
verified episode when Ramin ordered the old notebook deleted; a failing link
alone is reported, never swapped. (A map URL swaps only as an ordered
replacement)

80. An interrupted baseline re-runs in full on resume; partial screenshots
are only a record of the killed run. (Screenshots alone are not measurements)

81. A phone-reported live defect jumps scheduled batches; the batch pauses
safely, not closed, and resumes after the fix. Flagged, binding until the
parent rules. (A live defect jumps the queue)

## Detail Files

- `references/build.md`: full text of most items, by the heading named. Open
  with `muse.read` when building, reviewing or fixing a page.
- `references/standing-rules.md`: items 13 and 46 in full, with sweep method.
  Open with `muse.read` before a taught-in or parenthetical sweep.
- `references/review-rounds.md`: item 44 in full, the checker specification.
  Open with `muse.read` before a build adding method cards.
- `references/walkthrough-handoff.md`: item 64 in full. Open with `muse.read`
  when removing a superseded artifact.
- `references/build-diagrams-detail.md`: items 14, 37, 38, 39, 40, 43 detail,
  table inventory, mapping and measured classes. Open with `muse.read` for
  triangle swaps, dots, dimming or class lanes.
- `references/build-checks-detail.md`: items 36, 41, 47, 48, 49, 50, 60, 62,
  66 detail, checkers, page moves, Play measurement. Open with `muse.read`
  before those checks.
- `references/build-label-strip-detail.md`: item 45 method and calibration.
  Open with `muse.read` before a label strip.
- `references/build-precedents-detail.md`: items 19, 29, 30, 57 precedents and
  stale lines. Open with `muse.read` when a precedent decides a boundary.
