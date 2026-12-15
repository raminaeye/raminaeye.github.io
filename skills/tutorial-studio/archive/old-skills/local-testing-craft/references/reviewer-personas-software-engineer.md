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
7. A settings-plus-run tool's slider must be judged from SVG internals and aria-valuetext, not readout text alone. (F-1764)
8. A band/step view can remove the elements the previous step drew; measure paths at step 0 and the band rect at step 1, or the measurement reads as empty data. (F-1765)
9. A probe that hashes only SVG `d` attributes and text will report a live tool as dead; judge figure changes on full attribute sets including `style`. (F-1773)
10. A mode toggle can be alive without changing its diagram at click time; check pressed-state styling plus the parameterized action's behaviour. (F-1774)
11. The console line "A bad HTTP response code (404) was received when fetching the script" traces to the walkthrough player's `wt-sw.js` service-worker registration missing from the minimal serve dir; attribute it there before treating it as a page defect. (F-1775)
12. Do not assume every drop group on a page is an accordion; check each drop group's behaviour separately. (F-1778)
13. A review staging directory must include every data file the page fetches at load, or the review cannot tell a missing feature from a missing fixture; silent failure on fetch is a review-setup gap to close before the round starts, not discovered mid-review. (F-1784)
- A review round's playback check needs a fingerprint-matched staging copy, or playback is verified live after push; the brief must not promise the player bar will render on a fixwave page. (F-1801)
- A mechanical count of a phrase must exclude code identifiers and proper names that contain the substring, and report the substring counts alongside so a 0 is believable. (F-1802)
- Any claim that a word or phrase is gone from a page must be checked in the raw source, including attribute values, not in the tag-stripped text. (F-1803)
- A mechanical count needs its case rule AND its exclusion classes stated up front in the brief, or two rounds report different numbers for the same page. (F-1809)
- A measurement finding should be re-measured from the page's own arithmetic before it is carried forward. (F-1810)
- A tool probe must set the control after reset, not just reset and read, or it measures the default state and reports a working tool as broken. (F-1811)
- A mechanical count must state the walk-step state alongside the drop state, or two rounds report different numbers for the same page. (F-1812)
- A brief's standing F-1694 counts are per-page; a brief should name the page its standing counts came from. (F-1827)
- Probe a selector tool at a fixed update count, not right after the click. (F-1832)
- Read the control's restart semantics before calling a timing result a defect. (F-1833)
- Fixed-header and xref-highlight boxes in element screenshots are artifacts until proven otherwise; check position: fixed and the computed style across all matching elements before filing. (F-1834)
- Staging must include files the page's own JS loads, not just files the HTML references. (F-1839)
- A control count must state its timing or be taken after the page settles. (F-1840)
- A figure check must measure subtitle width against node-box width at phone width, not just text-text overlap and viewBox edge. (F-1841)
- Count baselines don't transfer across pages; baselines must state the element they assume. (F-1843)
- Staging "verified" must separate bar-render from playback; a fingerprint match renders the bar, but R2 media can still fail in the sandbox, so playback needs its own network evidence. (F-1844)
- A Playwright page.click scrolls the target into view first, so a scroll-drift probe that clicks Play measures the click's own scroll, not Play's; measure drift with el.click() after a settled pre-scroll, and compare scrollY at end against scrollY after the pre-scroll, not against the page top. (F-1845)
- A recorder whose clock starts before the click inflates the first dwell by the setup time; report steady-state dwells separately from the first. (F-1846)
- The walkthrough bar is built on demand; a playback probe that looks for .wt-bar at load finds nothing even when validation passed; the live button is the validation signal, and the bar appears only after clicking it. (F-1847)
- SVG "escape" flags against the element box are false positives when the SVG uses a stepped viewBox window; check text getBBox against the current viewBox, not the element rect. (F-1848)
- Joining DOM text nodes with spaces inserts a space before punctuation that follows a KaTeX node; normalize space before punctuation, or check against innerText with the MathML copy removed. (F-1849)
- The player validates by sidecar fingerprint plus a fresh hash of the served page, and logs "Walkthrough hidden: ..." on failure; the live button rendering is the positive validation signal, and its absence plus a warn names the reason. (F-1850)
- Hash-mismatch triage needs a live-page control. Running the same check against the live page separates the fixwave-caused mismatches from pre-existing ones. Always run the control before attributing a mismatch to the fixwave. (F-1912)
- A height claim must name the element it measures. (F-1913)
- A count baseline must state whether the walkthrough bar is present. (F-1914)
- A geometry flag over multi-line SVG text needs the screenshot before it becomes a finding. (F-1922)
- A toggle probe must name the toggle's actual target. (F-1923)
- A 390 px equation wrap on a fixwave page is settled by the live-vs-fixed eq-line diff, not by re-rendering live. (F-1924)
- Runtime-generated readouts need boundary-value exercise. Exercise demo readouts at their minimum value, not only at rest and max. (F-1925)
- A fixwave's inline CSS can be silently overridden by a player-injected rule the builder never sees in the file. Conversion reviews must measure the computed style of converted elements in the render, not just confirm the added rules exist in source; build reports should name the effective rendered size. (F-1930)
- A control inventory must record the measurement that proves a no-op is correct (rest state before the click). (F-1935)
- A probe comparing a rendered trail against a full-run helper must truncate the helper to the current completed count. (F-1936)
- Visible-at-rest counts undercount eq-why labels on stepped pages; a label count must state the state it was taken in. (F-1938)
- A serve dir's shared JS must be fetched live (or from a fresh worktree), never copied from the stale site tree; any expected console line that depends on shared scaffolding must be checked against the staged tree's loader, not assumed from the live site. (F-1939)
- When a brief asserts a console string, the probe that loads the emitting script directly settles whether the mechanism works, even when the staged loader is stale. (F-1940)
- Verify stepped-card math on the active step, never from the at-rest hidden DOM (hidden KaTeX innerText looks raw). (F-1941)
- A single-script click failure that contradicts its own DOM polls is a harness intermittency, not a page defect; re-prove with an independent script shape before calling it a finding. (F-1944)
- Layout and spacing measurements require typeset math via the pinned KaTeX cache route; a 0-KaTeX render produces spacing artifacts that read as findings. (F-1945)
- Label removal shortens explanation blocks via reflow even when the gap above the first part is pixel-identical; measure block height, not only the gap, before calling a conversion layout-neutral. (F-1946)
- On a fingerprint-mismatched staging copy, the walkthrough-bar text is the one expected visible-text delta; a rendered diff that does not account for it exactly cannot prove "nothing else changed". (F-1952)
- A serve dir is a snapshot; before the push, re-check the shared files against live, because a concurrent push moves them. (F-1953)
- An F-1694 "line N" count needs its boundary rule stated as well as its case rule; a substring probe counts "line 7" inside "baseline 7" across a text-node join, while the word-boundary count is 0. (F-1954)
- A brief instruction to copy a shared JS file from the stale site tree recreates the stale-shared-JS artifact even when another shared script is fetched live; fetch-live must cover every shared script in the serve dir with no brief carve-outs. (F-1955)
