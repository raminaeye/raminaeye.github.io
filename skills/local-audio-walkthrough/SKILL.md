# Audio Walkthrough

## Purpose

Build one audio walkthrough per tutorial, generated once, from a transcript that matches the final page (item 60 generates the walkthrough audio in chunks of at most 10 minutes, target 10, hard cap 12). The walkthrough is the audio with speed control and paragraph pointing on the tutorial page. It is not the NotebookLM episode; that is the local-notebooklm-episodes skill.

Provenance: the walkthrough program plan and the podcast session inventory, built from 28 placed walkthroughs and the failures that paid for each rule. A walkthrough counts as live when its mp3 is in its audio store (Cloudflare R2, bucket raminaeye-audio; the repo tree during the transition) and placed and visible on its page. A walkthrough whose mp3 is in the store but hidden on its page is not live; it is counted separately as hidden-but-present. Q-learning's mp3 is in the tree but hidden on its page pending rebuild, so it is hidden-but-present, not live. Canonical counts: 28 walkthroughs per page (27 single plus Multi-Agent RL as one walkthrough in two parts); 29 parts in the tree (27 single parts plus Multi-Agent RL's two parts); the manifest carries 28 entries, one per page; the inbox holds 29 canonical sidecars, one per part; 5 entries are visible on their pages (4 single: ppo, reinforce, reward-models, rl-alignment, plus Multi-Agent RL in two parts), 23 hidden-but-present, measured 2026-11-30; Q-learning is one of the 27 singles, hidden-but-present, in the tree and in the manifest but not visible on its page. Re-derive the visible count fresh whenever a page moves: fetch the live manifest, compare each entry's source_fingerprint against the SHA-256 of its live page, and restate the clause from that measurement (Multi-Agent RL's manifest entry carries no source_fingerprint; use the shared fingerprint from the player registry). Multi-Agent RL went live 2026-11-30 as main 23013b02, the 28th walkthrough placed (Q-learning hidden-but-present), two entries on the one page (part 1 registry 1ddf1168, part 2 registry a91ce698). Placed means in the tree and placed, visible or hidden; live means placed and visible. The placement guard still covers a hidden-but-present walkthrough: its mp3 must stay in the tree.

## Stop-checks

- The page must be final before its transcript is written. If the website side has not confirmed the page final with its live md5, stop.
- NotebookLM work is stopped. This skill never builds a NotebookLM episode.
- Never regenerate a finished Space episode without asking. Never regenerate notebook 20 or podcast 1793.
- Do not touch notebooks 19 to 27 except authorized remakes.
- If the live page md5 moves during a build, stop and tell the website side at once, then apply gate 3 (references/gates-and-plan.md): a link-only move continues after the fingerprint refresh; a diagram or tool change needs the targeted redo and re-verification; a prose change needs a full rewrite plus a fresh cold audit.

## Routes

Every route reads references/standing-rules.md first; its rules bind every phase.

- PLAN: read references/standing-rules.md first, then references/gates-and-plan.md in full, then references/constants.md. This stops transcript work starting on a plan that does not carry all of Ramin's feedback, or on a page that is not final. Items 1, 2, 3, 11, 12, 14, 21, 55 only.
- TRANSCRIPT: read references/standing-rules.md first, then references/transcript.md in full, then references/load.md lessons (a), (b) and (u) for the equation-closing prose unit and the split-table Route A mapping, then references/gates-and-plan.md. This stops a transcript that drops inline variables, names things without explaining them, or points at earlier equations by number. Items 1, 2, 3, 11, 12, 14, 21, plus items 4, 5, 15, 16, 19, 22, 25, 26, 30, 31, 32, 33, 34, 35, 37, 38, 39, 41, 49, 50, 51, 56, 57, 60, 62, 67.
- LOAD: read references/standing-rules.md first, then references/load.md in full, which carries the load-copy mapping in lessons (a) to (u). This stops a load that fails on eq-closing ids, generic equation ids, or a payload over the transport threshold. Build the reduced set with the mechanical completion step below: every distinct paragraph_id in the chunk script must have a row in the reduced set, whatever its kind. Items 1, 2, 3, 11, 12, 14, 21, plus items 6, 52, 54, 63, 70, 71.
- SYNTHESIS: read references/standing-rules.md first, then references/synthesis.md in full. This stops unnormalized or non-reproducible audio, and a build that exceeds the file and total caps. Items 1, 2, 3, 11, 12, 14, 21, plus items 7, 10, 18, 42, 43, 53, 59, 60, 61, 64, 65, 66, 69, 70, 72, 73.
- VERIFICATION: read references/standing-rules.md first, then references/verification.md in full, then references/synthesis.md for the per-family checker mapping (item 60), then references/cleanup-and-repair.md when a defect is found. This stops a defect shipping as live, and stops a Whisper artifact being called a real deviation. Items 1, 2, 3, 11, 12, 14, 21, plus items 8, 17, 18, 44, 46, 47, 48, 55, 51, 57, 59, 60, 61, 68, 73, 74.
- PLACEMENT: read references/standing-rules.md first, then references/placement.md in full. This stops an ingest that drops a live walkthrough audio. Items 1, 2, 3, 11, 12, 14, 21, plus item 9.
- PLAYER: read references/standing-rules.md first, then references/player.md in full. This stops a player change that breaks the marker or the simplified bar. Items 1, 2, 3, 11, 12, 14, 21, plus items 20, 23, 24, 27, 28, 29, 36, 40.
- CLEANUP: read references/standing-rules.md first, then references/cleanup-and-repair.md in full. This stops re-synthesizing when cutting the audio is the fix, and stops fixing live walkthroughs before the missing ones are built. Items 1, 2, 3, 11, 12, 14, 21, plus items 13, 17, 58, 66, 75, 76.

## Always apply

1. Five gates, no exceptions. (full text: references/gates-and-plan.md)
2. Generate once only; a single-segment repair is not a regeneration. (full text: references/cleanup-and-repair.md)
3. Transcript written from the final page and checked before any synthesis; nothing is generated until the tutorial and the transcript are both perfect and ready. (full text: references/transcript.md)
10. Drive backup: once live, upload the audio to Google Drive folder 0AH5b9Qrvopn6Uk9PVA, confirm by reading it back and comparing SHA-256, then remove the local audio. (full text: references/synthesis.md)
11. One walkthrough at a time; loads and syntheses one at a time; parallel load caps 6 total, 3 heavy, 2 heavy per session; load gates under 7 green, 7 to 8 hold, over 8 cut to 2 to 3. (full text: references/standing-rules.md)
12. No em dashes anywhere; short plain sentences; no label-and-colon lead-ins; default to less; verify on live data before announcing; few permission prompts; no internal jargon. (full text: references/standing-rules.md)
14. Token efficiency: generate each walkthrough only once because tokens are limited; the transcript is checked perfect before any synthesis, nothing is generated until the tutorial and the transcript are both perfect and ready, retries resume from done groups and steps, verification is local with faster-whisper, every repair is cut or splice, never a re-synthesis. (full text: references/token-efficiency.md)
21. Read naturally: every rule in this skill serves natural speech. Apply each rule with judgment so the narration flows like a teacher talking, not like a checklist being ticked off. Where a rule applied literally would make a sentence stilted or awkward, the natural phrasing wins while keeping the rule's point. (full text: references/standing-rules.md)
45. No invented closing on an equation unit: an equation unit ends with the page's equation-closing prose unit and adds no closing sentence of its own. A closing sentence that restates the claim the unit already stated, in any words, is a defect, and the Gate 2 transcript check flags any equation unit whose closing sentence has no matching page prose unit. (full text: references/rules.md, item 45)
- Reduced-set completion: when the transport threshold forces a reduced manifest set, finish it with a mechanical completion step. Every distinct paragraph_id in the chunk script must have a row in the reduced set, whatever its kind: prose, section_title, figure, table, tool, code, subhead, step_list, term, intuition, example, eqwhy, and any other kind the script carries. A row is appended from the full manifest in manifest order for any id still missing, including every row sharing a duplicated id. The only exclusion is a row no unit references, such as the References title. The self-check asserts every unit's paragraph_id, any kind, is in the reduced set, and the load simulation models every kind the same way: a non-prose segment carrying a string paragraph_id fails the load when the id has no row. Lesson (e) in references/load.md, which lists only the kinds the adapter looks up, is superseded by this rule and must not be followed as the row-selection rule. (Proven 2026-12-05 by the DDPG Part 1 load failure: the reduced set dropped 6 paragraph_ids, the load failed with "Subhead segment 8 names no manifest unit" and 0 segments loaded; across all five parts 34 ids were missing, and the corrected simulation fails 82 of 232 units against the old files while the completed files resolve 232 of 232.)
Default process, for any skills: unless he says something different, search thoroughly with multiple agents first when it is the first time, plan with multiple agents and adversarial review with fix rounds at the default of 10, then implement and review for at least 3 rounds, and communicate with the sessions that own related work without being asked. Full text: local-default-process.
Content rules, items 4 to 10, 13, 15 to 20, and 22 to 76: read the range your route names in references/rules.md. (full text: references/rules.md)

- A page-side anchor check must distinguish HTML ids from narration-side paragraph_ids. A fixwave citing a paragraph anchor should say which side it lives on. (F-1649)
- A figure-part row's ordinal follows the player's enumeration, not the manifest. Compute a figure-part row's ordinal from the full enumeration, counting unrowed parts too, or the row will not match the unit the player enumerates. (F-1650)
- A manifest row for a figure-part carries the enumeration unit's fields (domId, part, figureDomId) plus hash and fingerprint. Read the player's enumeration for that kind to get the field shape; do not guess it from other kinds. (F-1651)
- When a fix deletes a paragraph the narration still covers, leave its segments unanchored (paragraphId null) rather than re-anchoring them to the replacement. (F-1652)
- A timing block's freshness must be checked before relying on it; when the old block does not reproduce, record the staleness and the reason rather than silently leaving it or forcing a recompute with the wrong formula. (F-1653)
- After shifting later segments by the cut-point delta, check the splice-point adjacency and report any overlap or gap with its size and whether it is silence; a sub-0.05 s silence overlap at a segment boundary is inaudible and needs no repair. (F-1654)
- When a transcript edit re-anchors a unit, set the paragraph id in each file's own scheme; do not copy the id across the script/sidecar boundary. (F-1655)
- PartAnchors are not restricted to figure segments; a prose segment that walks figure parts carries partAnchors with the figure named in domId/element. (F-1656)
- A live sidecar built with the builder's method (TeX kept) will not reproduce against the live page with the player's method (TeX stripped). Report the live validation first, and separate the fixwave rows from the method-mismatch rows in the report. (F-1669)
- A manifest can carry rows for ids that do not exist in the live enumeration but do exist in the fixed enumeration with different content. (F-1670)
- An eq-card row's fingerprint input includes its eq-why divs' text, so removing labels from eq-why divs changes the parent eq-card rows too. When a fix edits eq-why divs, recompute the containing eq-card rows as well; the changed row count includes the parent cards, not just the divs. (F-1686)
- A manifest row's fp can contain non-ASCII characters stored as \uXXXX escapes in the JSON file. When doing row-scoped text replacement on a manifest, match the field value in both its literal form and its JSON-escaped form, and keep the replacement in the same form the old value was stored in. (F-1687)
- When a fix inserts a figure before existing figures, the existing figure rows are recomputed by id to the new figures, and a new row is added for the last figure; the manifest rows are not renamed to follow the content. (F-1699)
- A manifest does not row every eq-why div on the page, so a fix that reorders unrowed divs changes no manifest row. Check whether the divs carry manifest rows before counting changed rows. (F-1700)
- When a manifest carries two rows with the same fp, name the duplicate in the report and say which fixed unit each row now carries. (F-1701)
- When a rebuild drops a manifest row by text replacement, remove from the row's line start, not from its opening brace; a row drop must remove the whole line including its indent. (F-1706)
- A figure-part row's fingerprint input can be empty when the part carries no text, and its hash is then the SHA-256 of the empty string, identical for every such part. Add the row as computed and verify it reproduces. (F-1707)
- A fix that touches an element with no manifest row changes no manifest row; check whether the element carries a manifest row before counting changed rows, for any element kind. (F-1708)
- When several part sidecars share one manifest, compute the rebuild once on the shared manifest and apply the same paragraphs array text to each part, keeping each part's own segments, totalSeconds and audioFingerprint. Extract the new paragraphs array text from the part-1-derived file, which already carries the live file's exact serialization, rather than re-serializing the array from parsed JSON: re-serialization re-indents every row and the diff explodes. (F-1728)
- When a part's segments need paragraphIds nulled under the deleted-paragraph precedent, do it by text replacement on the file ("paragraphId": "s7-t1" to "paragraphId": null) and assert the count, rather than re-serializing the segments array. (F-1729)
- A row can change its hash without changing its first-64-char fp, when the text fix lands past the first 64 characters of the fingerprint input. When reporting changed rows, say how many are hash-only and how many are fp-changed, because a hash-only row is a real content change the fp alone does not show. (F-1730)

- A join by key equality that was never verified is an assumption, not a mapping (sidecar unitIndex, sectionIndex and transcript segmentIndex disagree outright). (F-1169)
- A literal that duplicates a value the code already computes drifts silently when the index shifts; derive it from the computed value instead of typing it. (F-1173)
- The full failing-unit list must be recomputed independently; never report the checker's truncated detail as the complete list. (F-1174)
- Numbers restated in prose or docstrings must be recomputed from the artifact at rewrite time; a summary's numbers are not a source. (F-1175)
- Verify by manifest diff before assuming a renumbering cascade. (F-1176)
- Literal-replacement rewrite scripts assert every replacement and write only at the end; never write incrementally. (F-1177)
- SHAs in reports must be read from disk by the generator, never typed from a summary; verify per-row, not just "value present somewhere in the file". (F-1178)
- When regenerating a hand-wrapped block, find the width that reproduces the original exactly before accepting the output. (F-1179)
- Verify derived numbers by recomputation from the artifact, never by analogy to old numbers. (F-1180)
- A rewrite-by-literal-replacement is only as complete as the shapes it enumerates; any value that can appear in more than one prose shape needs a whole-file value sweep afterwards (every 64-hex string in the file must match a real file, or sit in a labelled history paragraph); verify doc hashes by sweeping every hash in the whole file against disk. (F-1181)
- A removal is closed only when every occurrence and near variant is gone. (F-1182)
- Attribution belongs before the confusing claim, not after it. (F-1183)
- Check the WORK dir as well as the manifest for transcripts. (F-1186)
- A count that names a file (lines, calls, units) is a current-value field like a SHA and goes stale the moment the file grows; the value sweep must cover counts, not only hex values. (F-1199)
- When prose paraphrases a formula, check the grouping against the code and the equation walk, not just the words. (F-1200)
- A page-side fix closes a defect when it restores the function that prevents the newcomer's misreading, even with different wording; the check is the misreading, not the old sentence. (F-1201)
- A rewrite script must assert its before-state up front and assert each replacement exactly once, so a stale or double replacement fails loudly instead of silently. (F-1202)
- When the walkthrough narration is playing, the page keeps scrolling back to the figure being narrated (Figure 9), so the listener cannot scroll away to look at the figure at their own pace; the scroll-follow must not fight a manual scroll. Player-side fix, applies to everything. (F-1208)
- Whenever an interactive diagram has multiple stages, the narration must drive the diagram itself, pressing play or next and naming each stage as it shows it ("one is this, two is this, three is this"), so the listener always knows which stage is being talked about; describing six stages without operating the diagram leaves the listener lost. Applies to transcripts not yet finalized or generated, per the no-audio-redo order. (F-1209)
- An order chain quoted as what the listener hears must include every segment, including short ones between landmarks (the 8.5-second intro segment was dropped). (F-1217)
- Every fixwave verification diffs the new transcript against the pre-fix backup and reports the changed-unit count; eyeballing the one changed unit is not proof the rest is untouched. (F-1240)
- Every resume path must leave the same UI state as the canonical resume path. When several controls resume the same playback, each one must also clear the pause-state UI the canonical resume clears; restarting the audio alone is half a resume. (F-1315)
- The anchor pick's pre-first-anchor state is part of the behavior. When the first sentenceAnchor sits at t=1.0 and the pick takes the last anchor at or before the playhead, the first second of every text segment shows no sentence highlight. Either the data starts its first anchor at the sentence's spoken start, or the player falls back to the first anchor when the playhead precedes it. The gap is small and data-dependent, but it is a real state, not a rounding error. (F-1355)
- A clamp on a marker position needs a floor against the target rect, not just against the viewport edge. The nav clamp keeps the triangle out from under the fixed nav by pinning it to the nav bottom, but when the target line's top sits within 10 px below the nav bottom the clamped position equals the target's top edge and the triangle covers the glyphs. A landing-dependent overlap is a clamp defect, not a one-off: the fix is generic (scroll the follow landing a line lower, or flip the marker below the target when the line below has room), never a per-segment patch. (F-1356)
- A class the player adds is only a highlight if some stylesheet styles it on every page the player serves. The player adds eqt-active to the active term on every page, but the background rule lives only in ppo.html and rl.html, so four pages show no highlight at all. A player-driven visual state belongs in the player's own injected stylesheet, not in per-page CSS that drifts. When a player adds a class, the build must check the rule exists on every page the player serves. (F-1357)
- A word anchor is a refinement on a sentence anchor, not a standalone anchor. A segment whose only anchor is a word can lose its anchor state at the segment boundary (the word lookup returns null before the word's time, clearing the state), leaving the main marker on the block while the ring carries the topic. A word anchor needs a sentence anchor underneath it. (F-1358)
- Long mathematics walks need anchors across their whole span. A single 60 second segment with six term anchors in its first 10 seconds parks the marker for 49 seconds. Term anchors must span the segment's duration, not cluster at its start. (F-1369)
- A designed pause reads as a stall to a cold reader. Playback stops at about 503 seconds into RL Basics Part 1, the button flips back to Play and a Resume/Skip row appears, with no words saying why it stopped. Any designed pause needs visible words saying what stopped and what to press, or every cold reviewer files it as a defect. (F-1370)
- Status text that never updates is a defect class. Every status label must be tied to a live value or it must not be shown. (F-1371)
- A wtStep ordinal offset must be measured first hand; never assume ordinal 0 is the first tool segment. The player's toolOrdinal counts the figure-introduction segment too, so the first tool segment arrives with ordinal 1. (F-1376)
- A 1-based clamp absorbs the offset; a 0-based full-range mapping exposes it. Check whether the offset is absorbed or exposed before choosing the mapping. (F-1377)
- A player rule keyed on unit.kind holds even when the sidecar carries old anchor data. (F-1389)
- Every fixwave that changes page text must refresh the fingerprint in the player registry AND the sidecar sourceFingerprint (multi-part: every part's registry fingerprint AND every part sidecar's sourceFingerprint), and every review round must check the walkthrough block renders, not just the page metrics. (F-1410)
- Sweep the intuition and example segments for missing resolution data as well as for removed ids; a segment with no id needs creation, not just a segment with a stale id needs rewriting. (F-1420)
- When a page form adds a leading label span inside the part div, the fingerprint gains words the narration never speaks; strip the page-only label before comparing spoken text to the fingerprint. (F-1421)
- Topical relevance is not a read; only a verbatim read of a part earns that part's id, so a re-explanation that spans parts still gets no anchor. (F-1422)
- When the parts' base manifests cover different scopes, the rebuild normalizes them to the full page; a row-count check must compare against the builder output, not against the base manifest. (F-1423)
- For an unconverted eq-why div, check each segment against its labeled part of the full block text, never against the 64-char fingerprint. (F-1424)
- Assign by spoken-text match, then use document order as a consistency check, never as the assignment. (F-1425)
- Probe a check against known-good cases before trusting it; the probe is where the bug belongs, not the verify run. (F-1426)
- A marker placement rule must be stated against the line, not the anchor character, whenever the anchor can sit mid-line. The v1 punct rule placed the triangle left of the punctuation character; the character is glued to the previous word with about 1 px between them, so the triangle landed on the word's last glyph at every comma, semicolon and colon. (F-1451)
- Never take the last rect of a Range as a line rect; group by top. getClientRects returns one rect per inline box, not per line, so in a block rich in inline markup (var, strong, KaTeX) the last rect is the last inline box before the target, not the line. The line's left edge is the minimum left among rects sharing the target's top. The single skills hit for 'group by top' is the unrelated 'group by topic' in the pipeline build doc. (F-1452)
- Apply a placement rule to the whole anchor-kind class, not the single kind that produced the finding. The v2 fix handled punct steps but not sentence steps, leaving the same defect class in place for the majority of steps (57 to 70 percent of sentence samples sat mid-line). (F-1453)
- Use the player's __wtTest.state hook for placement diagnosis. Read markedKind, markedRange and markedEl live. (F-1455)

- When replicating the player's enumeration for a sidecar rebuild, skip the eq-what prose unit when its card sits inside a figure; validate the mapping by reproducing all live hashes. (F-1594)
- When a manifest's ids do not follow page ordinals, verify the rebuild by content match, every live row's hash plus fingerprint present on the fixed page, instead of by enumeration. RL Methods section 3 ids skip s3-p5, s3-p7, s3-p9, s3-p11, s3-p13, s3-p15 and include script-style numbers s3-p73 and s3-p74, so a page-enumeration validation cannot reproduce it. (F-1595)
- When a manifest row's id is missing from the player enumeration, locate the row's element by content (hash plus fingerprint match on the live page) or by structural position (section plus data-eqline) and recompute only the hash and fingerprint from there; keep the manifest id, never rename rows to a shared id. (F-1596)
- A rebuild must not repair a dangling segment reference by renaming; the manifest ids and segments stay as they are, and the dangling reference is reported, not repaired. Segment unitIndex 23 references paragraphId s2-e1-l0, which has no manifest row in the live sidecar either, a pre-existing dangling reference the player resolves by elementRef or hash fallback. (F-1597)
- When a figure row's builder input excludes the figcaption, verify the figure's element is untouched by the diff and let the row stand, rather than recomputing it with the player's enumeration. (F-1605)
- A label removal inside an eq-card changes the parent equation row's hash too, so the rebuild must recompute every row in the card, not only the divs the diff names. (F-1606)
- A tool segment carries element, domId and ordinal from the manifest tool row and nothing else; the load-args level still carries the eqwhy paragraphIds, and the builder asserts they exist but does not ship them. The player resolves paragraphId first, so a tool segment naming an eqwhy paragraphId would land the marker on the equation div instead of the demo. (F-1607)
- Clamp clip_end to the take file duration in the splice plan. A take clip's plus 0.05 s tail edge silence can run past the take file's end when the last above-threshold bin sits within 5 bins of the file end, so the plan overstates clip durations and the assemble total assertion fails. (F-1608)
- Measure the seam count per build by transcribing the seam clips alone; a multi-word window deletion that matches seam words is a seam artifact, not an audio defect. The window-check seam drop is not always 0 words. (F-1609)
- Sidecar unitIndex is part-relative, it restarts at 0 in each section. The builder must derive the part-relative unitIndex and assert the script value is derived plus a constant per-section offset. (F-1610)
- A zero-gap cut splits no word, and a speech-level trough there is correct, not a defect. Zero-gap boundary cuts sit at speech level, about minus 37 dBFS. (F-1611)
- Window-check first-word deletions are a leak artifact; the clip-alone check decides whether the audio is complete. Whisper word-starts run about 0.05 to 0.3 s early, so a unit's first word can leak into the previous unit's window span or vanish from both comparisons. (F-1612)
- A window-check deletion is not evidence of an audio defect until the seam check and the clip check rule it out; the seam check's word list is the map from each flagged deletion to its seam. (F-1617)
- When slicing a block, assert the deleted span holds only what was intended, or replace dict literals individually. (F-1618)
- Build_spans first and last labels go stale after CORRECTIONS. The span values are what the splice plan uses; the flags are display-only after correction. (F-1619)
- Zero-gap trough readings are not meaningful. The reading is the next word's onset. Do not treat a loud trough reading at a zero-gap cut as a cut inside speech. (F-1620)
- A fixed page can be built from a stale live page. Before rebuilding, fetch the live page first hand and compare its md5 against the brief's live base; when they differ, rebase the fix's lines onto the current live page and rebuild from the rebased page, reporting the rebased page's md5 and sha. (F-1621)
- A whole-div eq-why row whose labels are removed must keep its labeled-form id, recompute only hash and fingerprint. (F-1622)
- A figure row that contains a changed eq-why div changes too. Recompute the enclosing figure row as well. (F-1623)
- The row-scoped fingerprint replacement must match the file's indent. Derive the row's closing indent from its opening line instead of hardcoding it. (F-1624)
- A brief's live md5s can be stale. Fetch the live sidecars first hand and use their actual fingerprints as the rebuild base, never the brief's. (F-1625)
- A rebuild must not drop a pre-existing dangling row. Drop only a row the live enumeration has but the fixed enumeration does not; a row in neither stands. (F-1626)
- A hash can be shared by two rows, just like a fingerprint. Replace the hash with the same row-scoped replacement used for fingerprints, never a global text replace. (F-1627)
- The changed-row count can overcount. Verify the changed count against the parsed diff of the rebuilt file, not the build log. (F-1628)
- When a fixwave adds paragraphs, the manifest gains rows for them. (F-1629)
- When a section is renumbered, a new row's hash can equal another row's OLD hash, so a global text replace with a count==1 assertion fails or corrupts rows. Hash replacement must be row-scoped, exactly like fp replacement. (F-1630)
- Whole-div eq-why rows whose live divs carry no data-eqline are kept under manifest ids and recomputed from the ordered divs inside their card, one-to-one in document order; the player's enumeration collapses their ids, so they must be located card-anchored. (F-1631)
- Check whether any segment references a dropped row before re-anchoring; an unreferenced twin row needs no re-anchor. When a tool row and its figure row carry identical hash and fp and no segment points at the tool row, the tool row is dropped with no re-anchor owed, because the figure row already carries the content. (F-1632)
- A re-anchor target can be a different kind than the dropped row when the dropped paragraph's content now lives in that element (tool to figure, prose to step list). (F-1633)
- A dropped row's re-anchor target can exist on the live page but have no manifest row; re-anchoring to it without a row leaves the segment unresolvable. Add the target paragraph as a manifest row in document order (with its recomputed hash and fp). (F-1634)
- A new figure added earlier in the page shifts the figure numbers in later prose by one ("Figure 6" became "Figure 7"). Check for an added figure earlier in the page before concluding the paragraph is gone. (F-1635)
- When a fix reorders paragraphs, two manifest rows can swap contents. When a rebuild's changed rows are a content swap, swap the segments' paragraphIds to match; recomputing the rows alone would leave each segment pointing at the wrong paragraph. (F-1636)
- Only rows in the manifest are rebuilt; a changed element without a manifest row is a pre-existing gap, not a rebuild item. (F-1637)
- Duplicate manifest ids need occurrence-aware matching. Match the k-th manifest row with a given id to the k-th live unit with that id, and make row replacement occurrence-aware. (F-1638)
- The positional rebuild leaves segments one paragraph off in renumbered ranges. A content-based segment remap is the follow-up that fixes the marker placement. (F-1639)
- When a demo div becomes a figure element (same domId, same 64-char opening), re-anchor the segment to the figure row; the kind changes but the DOM element is the same. (F-1640)
- When eq-why divs lose their data-eqline attributes, re-anchor their segments to the parent card (whose text contains the eq-why text); this keeps every segment resolving, at the cost of per-div precision; the rename-to-shared-id alternative exists. (F-1641)
- Row-span logic must be indent-aware. (F-1642)

## How the audio sounds natural and conversational

The Policy Gradients walkthrough audio is the validated standard. Ramin's words, 2026-12-02: "the audio and how the narrator talks is perfect." Hold this standard for every walkthrough after it: the same narrator, the same questioner voice, the same pacing. The ingredients below, all of them together, make the natural sound. No one ingredient does it alone.

- Two voices. The narrator teaches. The questioner asks the question a listener would ask. The narrator is male, Helio (avocado_v2:MAI_03), mean F0 111.7 Hz. The questioner is female, Lily (avocado_v2:Lily), mean F0 222.3 Hz. The separation is 110.6 Hz, nearly an octave, so the two voices are unmistakably different and the questioner reads as a natural student voice (clear, friendly, mellow, Young Adult). The selection rule: measure the narrator's mean F0 from live audio, synthesize the same sample sentence in each feminine candidate, and pick the largest pitch separation that still reads as a natural teacher voice; report both pitches and the voice id. (F-267; full text: references/constants.md)
- Turn-taking. Each voice finishes a complete thought before the other speaks. The questioner interrupts mid-explanation at a natural pause, not at a unit boundary, with the question a listener would ask at that point, and the narrator answers in more detail. No talking over mid-sentence. The questioner only speaks where it adds understanding, when the material gets complex or reaches an equation or a figure, and digs deeper until the complex thing is clear. (F-252; full text: references/transcript.md)
- Real check-ins. A check-in is a real back and forth, not a one-time exchange. The questioner raises real questions, the narrator answers, and the narrator verifies the questioner understands before moving on to the next step. Never a bare "does that make sense?" answered with "yeah." The questioner asks a real question that leads to saying more about the equations, such as asking to sum it up or what it means intuitively, and the narrator then explains more. No awkward pause, no shallow "no, can you explain again." (F-1164, supersedes the old check-in shape; extends F-1108; full text: references/transcript.md)
- Pauses are silence, not generated sound. The narration goes slow, with pauses. It pauses often when it shares a point, so the listener can catch their breath. After explaining an equation it waits at least 2 to 3 seconds. A breath after every sentence, a longer breath after every paragraph, a still longer stop after a long sentence. Inside a long sentence, silence falls at the phrase boundaries, at commas and clause breaks. A pause that breaks a phrase or a term is a defect. Complex terms are read slow, at a slower speed than the rest. The Policy Gradients audio carries 21 inserted pauses: 17 x 3.0 s lead-ins before questioner turns, 4 x 4.0 s check-ins. The big-picture pass runs slower than the detail pass, with pauses, and never dives into details right away. (F-253; full text: references/synthesis.md)
- Pacing. Speed 101 across sections, for the narrator and the questioner alike. Chunked delivery in parts of at most 10 minutes, target 10, hard cap 12, with auto-advance. (F-239; full text: references/synthesis.md)
- Tone and emotion. The voice does not sound flat or monotonic because the delivery is built from the voice, the pacing, and the pauses together, not from any one setting. The narrator is Helio (avocado_v2:MAI_03), the voice Ramin called perfect on the Policy Gradients audio. The pace is speed 101 across sections, and complex terms are read slower than the rest. The pacing is calibrated per unit: each unit's speed is set by measured duration match against its original first-word-to-last-word speech span, measured by faster-whisper word timestamps, so the pace stays even and the delivery never rushes or drags. Pauses and breaths give the voice its rhythm: a breath after every sentence, silence at the phrase boundaries, 2 to 3 seconds after an equation. The transcript gives the voice something to do with its tone: questions from the student, real check-ins, and varied sentence shapes, so the narrator is answering and explaining, not reading a list. (Full text: references/cleanup-and-repair.md for the calibration, references/synthesis.md for the pauses, references/constants.md for the speeds.) Open item: the podcast session was asked what it did to fix the usual flat AI voice; if its answer names a further mechanism, this bullet takes it in.
- Talking through the equations together. Each equation is read aloud the way a mathematician reads it, walking every operation and explaining every term in plain words. The term walk is spoken as natural explanation, not as a checklist; the phrasing flows like a teacher talking through the equation. Each term gets named and explained, what it is and what it does here, in the Mathematics block's order, with a pause after each term. The marker sits on the term span being read. (F-239; full text: references/transcript.md)
- Read or explain. Prose and section titles are read as written, verbatim. Equations, variables, code, diagrams and captions are explained intelligently, not read literally: figures get intuition in teacher words, code blocks are never read aloud and the narration explains what the code does in plain words, tables are explained by content. The narration switches from reading to explaining at non-prose elements without announcing the switch, and the listener always knows where the audio is referring to in the tutorial. (Full text: references/transcript.md)
- The question follows the marker. The questioner asks about whatever the marker is sitting on, the sentence, the term, or the figure part under the marker at that moment. When the questioner speaks, a second temporary marker appears on the thing the question is about, so the listener can see what topic the question is on. It goes away when the discussion moves on. (Full text: references/synthesis.md)
- How a sentence reads. The tone is a teacher talking, not a checklist being read. Every sentence carries a finite main verb; a verbless fragment anywhere in a unit is a defect, because a fragment reads as a label, not as speech. The check reads every sentence of every fresh unit, not just the openings. (F-203; full text: references/transcript.md) Sentences stay short and plain, one idea each. Where a rule applied literally would make a sentence stilted or awkward, the natural phrasing wins while keeping the rule's point. (Item 21; Ramin's order 2026-11-27: "you're taking a lot of my feedback literally. it needs to read naturally.") Lead-ins ease the listener in: when the narration reaches a figure, it says "let's take a look at figure N" first, using the figure's number as shown on the page, then goes into the explanation, instead of jumping straight in. Inline variables are spoken aloud in plain words at the place they appear, using the name the page itself gives them, so the sentence flows instead of stopping at a symbol. The transcript check reads every prose unit against its page paragraph and flags any inline variable missing from the spoken text. Each symbol keeps one canonical, correct technical term, used consistently everywhere, so the listener never has to re-learn what a word means mid-sentence. S is always state, never spot or step, and A is always action. The term walk is spoken as natural explanation, not as a checklist, and its sentence lengths are a guide, not a cage. The equation is never run as one flat sentence, never recited line by line, never cited by line number, never read symbol by symbol. Pauses fall where the sentence itself breathes: a breath after every sentence, silence at the phrase boundaries, at commas and clause breaks. A pause that breaks a phrase or a term is a defect.
- The marker system is a little bit finicky and needs a general cleanup, not just a Figure 9 fix; fix the markers and make sure that when playback reaches an interactive diagram, pressing play goes through all its stages. (F-1211)
- When the narration reaches an interactive diagram, the listener expects the different steps to be talked about, but the narration goes down and talks about the figure text instead, so the listener worries the steps will be skipped ("is this going to talk about step one to six"); in such cases the narration must say up front not to worry, we are going to come back and talk about the different steps. (F-1212)
- A count claim must be checked against the file it describes, not against the brief's carried-over wording; the brief is not a measurement. (F-1270)
- After any rebuild, every number in the record must be re-measured from the current files with a stated command, including derived values like maxima and line counts; a same-paragraph contradiction is the tell that a stale figure survived. (F-1271)
- When two files with the same shape live in different places, the record must name which one is authoritative, and a stale duplicate should be flagged rather than left to confuse the next verifier. (F-1272)
- When the player removes part spans after a fingerprint failure, it must remove the sibling music/download spans built with them, or an orphaned Music/Download row appears at phone widths. (F-1714)
- A text-normalization step's replacement string is part of the spec; when a hash fails, test both the space and empty variants before concluding the extraction is wrong. (F-972)
- Regexes that scan HTML for tags must demand the tag's real shape (whitespace or `>` after the name), since script and code text contains tag-like strings. (F-973)
- Comments that name specific units are part of the deliverable and go stale with renumbering; correct them in the same pass as the change they describe. (F-974)
- Keep-versus-drop for a unit whose source paragraph was deleted is a teaching judgment, not a mechanical one. (F-975)
- Every intermediate file version that a later diff proof depends on gets a backup before the next edit; a reconstruction is not a backup. (F-976)
- When a reviewer flags a verbatim unit, check the page block's symbols and TeX, not just its words, before accepting the defect. (F-977)
- A count claim must use the same counting command the verifier runs; counting newlines plus 1 gives an off-by-one when the file ends with a single trailing newline. State counts with the command that produced them, and verify a count claim with that same command. (F-1236)
- For a documentation-only fix, prove nothing else changed by reverse reconstruction, re-applying the old value to the new file and reproducing the pre-fix file byte-exactly, not by asserting it. (F-1237)
- Prose segment indices shift with insertions, so a sentence naming a segment number goes stale; paragraphId does not shift. Cite paragraphId, or name the numbering a segment index belongs to. (F-1238)
- An interpolated anchor time can land between whisper words when a word is unmatched (hyphen split, mishearing, apostrophe variant). Snap anchor times to the nearest real word time and let the verifier's word-time check catch the rest. (F-1390)
- A bare-label word tiny missed takes the next word's time by edge assignment and duplicates the next anchor. A label spoken at the segment start takes t=0.0, and a verifier must accept a t=0.0 first anchor because no word sits at the boundary. (F-1391)
- A wider snap cap can pull an anchor to a pre-start word from the padding window and produce a negative time. Never snap an anchor that is already at the segment start, and clamp after every snap. (F-1392)
- Pre-existing sentenceAnchors can be misnumbered when their builder counted sentences by periods while the player merges math-lead sentences. Audit every pre-existing anchor list against the recomputed read, not just byte-identity. (F-1393)
- A bare-label div sentence may be anchored or not; both conventions occur in live sidecars. A correctness check must allow both, or it flags correct anchors. (F-1394)
- A builder that skips segments with existing anchors cannot fix a misnumbered one. Keep a per-segment force-rebuild path, and remember the words file only covers transcribed spans, so transcribe the segment's span first. (F-1395)
- Map_spoken_to_div returns (None, False) when a sentence cannot be placed, not a bare None. Check the mapping itself for None before using it. (F-1396)
- Enumerate the affected set by the removed id, not by kind, before editing. (F-1403)
- A segment that reads no part gets no anchor; dropping a dangling id is the fix, inventing a part is a guess. (F-1404)
- When the page form changes, rebuild the manifest from the page with the existing builder. (F-1405)
- Check which blocks the conversion actually split before assuming every eq-why id needs per-part regeneration. (F-1406)
- The fingerprint is the first 64 chars of math-stripped text: it truncates mid-word and leaves dangling punctuation, so a naive spoken-text prefix check fails on correct mappings. Never compare spoken text against a fingerprint by prefix; use a punctuation-stripped subsequence check and drop the truncated final word. (F-1407)
- A rebuilt manifest changes every row whose element text the conversion touched, including parent cards; re-verify those rows resolve rather than treating a hash change as damage. (F-1408)
- Verify the verifier against a known-good case before trusting a FAIL. (F-1409)
- Check a reword clause by clause against the original per setting; a reword can look faithful while silently losing half of one setting's tradeoff. (F-1756)
- When a reword anchors to an element the page will remove, track the anchor re-point to the replacement as owed work, with the ordering stated. (F-1757)
- An opening sentence in a reworded unit must carry a setting or a direction; a sentence that only names the topic is filler and gets cut. (F-1758)
- Check each setting's raise/lower pair still ends on a consequence, not a bare mechanism; the consequence is what the listener retains. (F-1759)
- A paragraph's sidecar row id must be read from the sidecar rows, not guessed from its section number. (F-1766)
- In a reworded unit, the grammatical subject must be the thing that acts; when a reword puts a setting in subject position, check the verbs belong to the setting or move the subject to the thing that acts. (F-1767)
- A transcript fix's downstream enumeration must list every hardcoded guard, not just the file names; enumerate downstream files by grepping for the old constants across the build scripts, not by naming file categories. (F-1768)
- When a fix shifts segmentIndex, sweep the whole call list for unit ranges, not only the changed section's calls. (F-1769)
- In a "makes the [agent] [verb] but can [verb]" coordination, name the agent again before the second verb. (F-1779)
- Enumerate downstream files by the builder's regeneration scope, not by the changed units' range. (F-1780)
- When grepping for old constants, include string literals and diagnostic messages, not just asserts and assignments; a value inside an f-string print is still a hardcoded value that must move. (F-1781)
- Every plot-walk unit names its curve and states its height meaning before the consequence. (F-1785)
- Quote the full paragraph, including its closing sentences, before deciding a drop. (F-1786)
- A segmentIndex shift is global, a unitIndex shift is per-section; state which one shifts. (F-1787)
- Recompute word counts and timing from the proposed texts before the review round, not at rebuild time. (F-1788)
- Verify every flat citation by reading the cited flat, not by remembering its content. (F-1789)
- Check each walk against the page's walk paragraph direction by direction; a one-direction walk is a dropped tradeoff. (F-1790)
- Enumerate a rewrite script's literals on both sides (old and new), not just the search patterns. (F-1791)
- When a round corrects a claim, sweep the whole draft for the old wording, not just the section the finding named. (F-1792)
- Count built artifacts by listing the directory, not by adding the named subsets; record files are artifacts too. (F-1796)
- When quoting a page paragraph in a draft, mark the quote as excerpted if it is not complete, or quote it whole. (F-1797)
- Verify plot-geometry claims against the SVG coordinates in the page source; absence of the words in the prose is not evidence the claim is unverified. (F-1798)
- When a reword moves an old unit's content into a different new unit, the "replaces" label should name where the content goes, not just which new unit takes the slot. (F-1799)
- When a reword fixes a dangling reference, check the rewritten sentence states the whole claim on its own (what the height measures, on what), not just that the dangling word is gone. (F-1816)
- A walk copied verbatim from the page still needs a spoken read-through; a sentence whose pronoun has no clear antecedent must be rewritten with an explicit subject, even when the page text is the source. (F-1817)
- A specific value must be defined before its first spoken use, or dropped to match the page; a later definition does not repair the first hearing. (F-1818)
- A claim about where content went must be verified by searching the whole page, not by assuming the nearest plausible container; a location claim needs a whole-page grep, not a section check. (F-1819)
- Enumerate a rewrite script's guard lines and hash tables by grepping the file for every assert and constant, not by citing the lines remembered from a prior build; a missed guard fails the rebuild at apply time. (F-1820)
- When a reword splits an old unit's content across several new units or drops some pieces, the "replaces" label must name the destination per piece, not per unit; a unit-level label hides dropped pieces. (F-1821)
- A count-by-listing must state the number it found; naming the method without the number leaves the check unverifiable. (F-1822)
- When flat indices shift, every flat citation must say old or new, and a rebuild instruction must cite the line holding the stale value, or the builder has to hunt for it. (F-1823)
- A flat-index shift from an insertion applies to every flat after the insertion point, including flats in later sections; a list naming specific flats (student turns, pause targets) must be recomputed in full from the shift rule, not just for the flats near the insertion. (F-1824)
- A value that appears in multiple places in a draft must agree across all of them; when a number is written down, sweep the whole draft for every other place it appears and check them against each other. (F-1825)
- A "replaces" label that routes a topic to a new unit must be checked against the new unit's actual text; routing a topic is not the same as routing every sub-item in it, and a sub-item the new unit does not carry needs its own destination or an explicit drop with reason. (F-1826)
- When a numbered item is removed, re-derive every later number from the live page; a number is never "unchanged" by default after a deletion upstream of it. (F-1851)
- When verifying a fix against a live page, diff the whole section's page text against the narration's coverage, not only the units in the replaced range. (F-1852)
- Verify every section attribution in a justification against the fingerprint enumeration, not from memory of where a concept lives. (F-1853)
- State the total count first, then the breakdown; a scoped zero must not stand in for the total. (F-1854)
- Review effort belongs on rewritten sentences and carried numbers, not on re-reading verbatim copies. (F-1855)
- A rewrite instruction that enumerates changed lines per chunk must enumerate every affected chunk. (F-1856)
- Line ranges in builder instructions must be re-checked by grep, not copied from a neighbouring citation. (F-1857)
- A drop justification that names one teaching section must name every section that teaches the dropped content's parts; cite the home section per item, never per group, and verify each named item's location separately even when the items share one sentence. (F-1861)
- When a narration sentence is disclosed as rewritten, the disclosure must name every change in the sentence, not only the first. (F-1862)
- When a page sentence leaves a pronoun with no clear antecedent, the narration must name the actor explicitly rather than copying the pronoun. (F-1863)
- When the visual a sentence points at is replaced, restate what the measure means in full words; do not keep a pointer to the gone object. (F-1864)
- Out-of-scope page deltas must be recorded as tracked follow-ups, not silently dropped; disclose a page sentence added outside a fix's range as an observation for the round to adjudicate. (F-1865)
- Dropping a definition is safe only if the term was already defined earlier in the transcript; check the first-definition location before dropping. (F-1866)
- Never trust a draft's line numbers; re-derive them by grep before asserting them. (F-1867)
- When indices shift, tag every citation old/new and cross-check the same value everywhere it appears; a value that appears once is unverified. (F-1868)
- A silence claim must be checked against word timestamps, not energy alone; the claimed gap must lie strictly between the previous word's end and the next word's start. (F-1869)
- Check every "already covered" claim against the live script and sidecar, not from the page's paragraph list. (F-1870)
- Count words by code from the quoted text, never by eye; every ratio must show its counted inputs. (F-1871)
- Before new narration names a figure by number, grep the whole live script for that number; one figure number must name one figure in the whole part. (F-1872)
- Before trimming, grep the live script for each value and fact in the removed text; if it occurs only there, the trim deletes it from the audio and the draft must say so. (F-1873)
- Narration naming a figure must first say what it is, or the listener has no referent; page-verbatim text is not automatically audio-complete. (F-1874)
- Fixing one instance of a systematic off-by-one numbering error moves the collision to the next number instead of removing it; check the whole numbered series, not just the instance named in the finding. (F-1875)
- A cut's safety comes from sitting mid-silence with margin, established by RMS, not from a whisper end timestamp; a word's whisper end timestamp is not the end of its acoustic tail. (F-1876)
- A segment's end and the next segment's start must both be read from the live file; using one for the other creates a 1 ms slip that breaks the plan's own arithmetic. (F-1877)
- When a figure number changes, its element/domId anchor must change with it, or the player highlights the wrong figure while the corrected words play. (F-1878)
- "Matches the page" must be checked against the page's actual surviving text; a page can omit values while keeping the clause that names them; deleting the clause is a bigger cut than deleting the values, and the justification must say so. (F-1879)
- When a cut would delete the only statement of what a step is about, re-voice the page's clause instead of trimming to the next sentence; a trim that opens mid-topic leaves a newcomer lost. (F-1880)
- Quoted timestamps are measurements with tolerance; a cut's safety comes from sitting mid-silence with margin, not from exact timestamp agreement. (F-1881)
- Recompute a registry claim from the live files' hashes (concatenated full hex SHAs, first 8), not copied from a previous round. (F-1882)
- Every number in a splice draft must be recomputed independently (word counts, spans, paces, hashes, RMS). (F-1883)
- An F-1799 per-piece audit should name the destination of the unit's framing sentence too, not only its content pieces; a unit-level "replaces" label does not cover the framing sentence for a fully explicit audit trail. (F-1884)
- A claim that a term occurs only in certain places must be verified by a whole-page search, including the References section; a section-scoped search cannot support an "only in" claim. (F-1885)
- Pointer sentences need one setting per sentence. (F-1886)
- A page term rename forces re-voicing of retained segments using the old term. (F-1887)
- "Quoted whole" must cover every sentence. (F-1888)
- "No values" claims must be checked against word-spelled values. (F-1889)
- Recompute word counts after splitting a sentence. (F-1890)
- Quote the LIVE script's text, not the WORK transcript's. (F-1891)
- Check segment citations against live-script numbering. (F-1892)
- Qualify absolute claims when count words remain. (F-1893)
- A verbatim phrase that misparses by ear should be flagged anyway. (F-1894)
- Symbol casing consistent across units. (F-1895)
- "Quoted whole" annotations must say "adapted" when words move or drop. (F-1896)
- Changelog cross-references must resolve in-document. (F-1897)
- Provenance ids outside the live files must cite their source record. (F-1898)
- State the numbering convention once ("seg N = segmentIndex N"). (F-1899)
- When a prior repair spliced the normalized file, the unnormalized backup is gone and the F-1546 live-fetch fallback applies. (F-1900)
- Array equality, not correlation, is the decisive kept-audio check. (F-1901)
- The live script and inbox script can be different variants, check before editing. (F-1902)
- Live-script inserts renumber later b-ids in document order. (F-1903)
- A bound-exact true-peak reading is worth one TP retune with the first pass re-measured at the new target. (F-1904)
- Sub-millisecond totalSeconds rounding is format precision, not a splice error. (F-1905)
- A word-count delta must include every changed unit, including a reword outside the replaced range, not just the units in the replaced range; a delta formula that only counts the replaced units and the insertion misses a subhead reword. (F-1909)
- Sidecar staleness has two causes a fingerprint update does not fix. The manifest missed JS-populated demo text and predates a player change. A sidecar rebuild belongs with any push that changes the page or the player, and the manifest build must run the page's JS to the same settled state the runtime hash check sees. (F-1910)
- Duplicate manifest ids corrupt hash checks. Manifest ids must be unique, or hash checks must compare multisets for duplicated ids. (F-1911)
- Verify R2 audio at the exact key the player loads (the player entry audio URL / sidecar audioPath), never at a similar key; a Content-Length match on a -audio suffixed key proves nothing about playback. (F-1915)
- The shadow's rebuild brief for a converted page must state the conversion shape, because the manifest builder's row kinds change with the element shape. (F-1951)
- Sum up a two-way difference as "the only difference is which X each Y ..." rather than "differ in one X only". "One" invites a count reading, and a singular generic after a plural subject forces the listener to resolve it. (F-1990)
- A replacement check-in can ask a boundary case that follows by direct substitution into definitions just taught, instead of repeating an earlier definition question. (F-1991)
- Check a derived check-in claim by substituting the page's definitions into the case, not by searching the page for the sentence. (F-1992)
- Superlative closings such as "only", "whole", and "the one difference" need a matching superlative warrant on the page in the same scope. (F-1993)
- State manifest insertion order by what was actually done, and check page tree order before claiming document order. Manifest order is not load-bearing for the player. (F-2005)
- Diagnose a serialization delta by re-serializing both ways and diffing, never guess the cause from byte counts. (F-2006)
- Every splice brief and review checks the units immediately outside the cut span against the current page, because a page fixwave can orphan neighbours the transcript fix did not touch. (F-2007)
- A re-scope note names dedupe checks, every field taken from each side, and marker consequences of corrected rows. (F-2008)
- After any script edit, assert changed-unit indices from a parsed diff of the written file, not the in-memory structure. (F-2009)
- Combined loads keep only the last section at every section_index tested, so every multi-section chunk needs the split route, one section per artifact. A maximum section_index below 7 does not make a combined load complete. (F-2026)
- Edge silence placement is a timing decision that shifts every downstream boundary. A brief states head, tail, or both, and any deviation is flagged with its delta impact. (F-2029)
- Quote one canonical total and the sample count, and label any rounded durations sum as rounded. (F-2030)
- Save the exact normalize command with the package so the measured-values claim is auditable. (F-2031)
- Whisper first-word starts clip to 0.0. Span comparisons are valid only under one stated convention on all sides, cross-checked against the energy profile. (F-2032)
- Near a loudness bound, record both meters, because meter variation decides pass or fail. (F-2033)
- Report retained silence fragments at each splice joint so reviewers do not read them as gaps or overlaps. (F-2034)
- Judge a splice joint against the gap distribution of untouched neighbouring joints, not an absolute silence target. (F-2035)
- A pause is judged by the structure around it, lead-in, pause, and re-naming walk, not duration alone. State the structural reason wherever pause placement is specified. (F-2036)
- Verify speaker change in delivered audio by measured pitch, not by the synthesis command. (F-2037)
- Every justification in a result report names its source file or number, including precedent claims. (F-2038)
- Every number in a result report is re-derived from the files at report time, including numbers that feed no total. (F-2039)
- Resolution claims state present, resolving, and absent counts against the full total. (F-2040)
- Read the anchor id from the live sidecar, manifest, and script convention separately. Never copy one file's id form into another without checking. (F-2041)
- Backup and fallback claims name the exact artifact and generation. (F-2042)
- Sweep provenance notes and fingerprint fields in the same pass, or record why each stale field is preserved and which fingerprint is load-bearing. (F-2043)
- A splice report states pause disposition and measured turn gaps at the joins. (F-2044)
- A report names marker backtrack, direction, duration, and why the topic anchor wins. (F-2045)
- Take selection compares internal phrase gaps at punctuation as well as total span, slower first as tie-break. (F-2046)
- A check-in probes the boundary case where the distinction collapses, then where it bites, in just-taught terms. (F-2047)
- A splice report lists every deliberate deviation and not-yet-done step beside the success claims. (F-2048)
- Quote transcription evidence verbatim, whisper errors included, never cleaned up to match the script. (F-2049)
- Verification transcribes a window spanning both neighbours with measured turn gaps. (F-2050)
- Match the modal strength of a check-in opening answer to the definition, and test the coincidentally equal outcome before denying sameness. (F-2051)
- After any splice, re-derive numbering and anchor mapping per source across transcript, sidecar, and manifest. (F-2052)
- State what would make a new boundary case a repeat of a named earlier unit and verify the questioned quantity differs. (F-2053)
- Fragment checks cover short directional and negative answers, not only affirmations. (F-2054)
- Draft check-ins with repair headroom below the word ceiling. (F-2055)
- Sentence-length review counts clause joins as well as words. (F-2056)
- Verification requires an inference or restatement in new words, never a verbatim echo of the narrator's previous sentence. (F-2057)
- Template openings and affirmations count as copied wording unless explicitly exempted. (F-2058)
- Anchor review reports where the marker sits before, how far back it moves, and for how long. (F-2059)
- An accuracy fix to a spoken line is re-read as speech. (F-2060)
- Distinctness is checked at question type and exchange shape level, not only copied wording. (F-2061)
- A closing summary keeps the original subject and verb of the definition it compresses. (F-2062)
- The stated reason in a verification answer is the premise that makes the comparison true, checked by substitution, and absolute claims about a score need the same warrant as any claim. (F-2063)
- Any fix to a short answer re-runs the finite-main-verb check on the whole sentence. (F-2064)
- Headroom is part of the length check. (F-2065)
- Reuse an earlier example's concrete nouns before asking about it. (F-2066)
- Ask for a case not stated but just made derivable. (F-2067)
- Vary question type and verification type, not only topic words. (F-2068)
- Test every check-in claim against the equality case and opposite-sign case before accepting an absolute verb. (F-2069)
- When a comparison only needs ordering, cite the ordering and add no stronger claim. (F-2070)
- Derive transcript numbering, sidecar indices, and manifest anchors separately whenever a splice changes unit count. (F-2071)
- A good boundary changes one variable in a taught equation and asks for direction or the equality case. (F-2072)
- Compare openings, affirmations, and verification forms across every check-in on the page. Canonical page terms are the allowed overlap. (F-2073)
- Make the student apply the explanation to an unstated comparison or boundary. (F-2074)
- Vary the reasoning move as well as surface wording. (F-2075)
- A closing does two jobs: it settles the exchange and leaves the one sentence the section was teaching. (F-2076)
- Enumerate every transcription rendering deviation in the report, or state that punctuation renderings are grouped and only word deviations are listed. (F-2080)
- A measured gap names both endpoints and instruments when they differ from neighbouring measurements. (F-2081)
- When two live precedents conflict on a metadata convention, the report names both and states which was followed. (F-2082)
- State take-selection precedence explicitly when span and phrase gaps disagree, and list the gap values. (F-2083)
- Judge a clamped edge by measured join silence in the delivered audio, not the clip edge alone. (F-2084)
- Check field conventions per file against the live form before adding contract fields to one file of the trio. (F-2085)
- Judge a joint gap against turn type and voice change, not sentence-pause length. (F-2086)
- Verification asks about a case the answer did not state. (F-2087)
- A check-in after wrap-up prose needs an objection-signalling opening and a definition-restating close. (F-2088)
- Disclose when a millisecond-reported clip duration is not sample-exact at that rounding. (F-2089)
- A strict ordering claim needs its strictness sourced from the page example. (F-2090)
- Compare whisper receipts on normalized words. Punctuation rendering is an artifact when synthesis input is exact. (F-2091)
- A missing whisper segment is never proof of missing speech. Check energy and re-transcribe a narrow window before reporting a gap. (F-2092)
- Before flagging a repeated phrase as template copying, check whether the tutorial established it earlier. (F-2093)
- Marker and backtrack claims are verified against the sidecar segment, never the transcript unit. (F-2094)
- A 0.001 second duration-sum excess is this sidecar family's rounding pattern. Compare against live before flagging. (F-2095)
- State sample-exact starts when a bound is used for clip identity checks. (F-2096)
- A check-in after a closing digression re-anchors its topic inside the question. (F-2097)
- Joint verdicts need a silence measurement, not whisper word timestamps alone. (F-2098)
- RL walkthrough audio generation is the priority lane. Generate continuously in queue order, upload every verified audio to Cloudflare R2 as soon as it passes, hash-verify at the exact key the player loads, then place and push without waiting on approval. Preparation for later tutorials runs in parallel within load caps so synthesis never waits on paperwork. (F-2100)
- A brief templated from Intuition and Example only pages was wrong on a page whose narrations anchor on Mathematics prefixes. Enumerate spoken prefixes and anchored paragraphIds in the page's own script and sidecar before applying a sibling page's prefix mapper. (F-2102)
- A live sidecar did not round-trip byte-exact under its own serialization form because of one stray blank line. Prove serialization by round-tripping the parsed live file and naming residue bytes. The parsed diff is the proof. (F-2103)
- Worked ordinals did not shift because eqwhy ordinals are per-section. Never assert an ordinal shift from conversion shape. Recompute per section, occurrence-aware. (F-2104)
- A replaced example segment run can be short, 15 in the Reward Models case. Content-check as best match among the line's parts, use the absolute run as a floor only, and name seam replacements as exceptions. (F-2105)
- Full manifest replication, 118 of 118, coexists with standing runtime divergences. Report manifest verification and player-side resolution profiles separately, naming the pre-existing set. (F-2106)
- A fingerprint prefix is not a title source. Copying a pattern builder means its stated preconditions become asserts. (F-2107)
- Superlatives name their measure. (F-2108)
- A fingerprint length is up to 64 chars. Say so. (F-2109)
- Cite enumeration tools by full path. (F-2110)
- State the serialization a byte count was measured under. (F-2111)
- Guards in coordinator memory do not help a cold operator. Every stop condition, expected count, and id hand-off belongs in the call list once. (F-2112)
- One guard, one wording, mechanically checked. (F-2113)
- Define every path and name every file a step produces, including overwrite outputs. (F-2114)
- A fallback route needs the same completeness as the main route. (F-2115)
- A generator emitting verified numbers re-derives them or asserts input hashes. (F-2116)
- Construction without asserts is weaker than an assert. (F-2117)
- A contingency route must name the extension of every hardcoded gate script, not just the builder. An unmodified gate rerun is a false pass. (F-2118)
- Audit bare-filename root tags mechanically. (F-2119)
- State each guard once and repeat only the numbers at call sites. (F-2120)
- A verification rerun only gates the plan it enumerates. (F-2121)
- Cross-check only is not an instruction. Name compared quantities and the stop condition. (F-2122)
- Every bare filename needs its directory at first use. (F-2123)
- When a brief hands over a rebuilt artifact that may already be live, verify the artifact against the page before planning a rebuild. The deliverable may be evidence, not a new file. (F-2125)
- A registry refresh audit checks the player entry and the manifest entry separately. One can be current in every field but the version while the other is fully stale. (F-2126)
- Resolve a script URL from the page or nav loader that references it, and check the fetched file is not an HTML 404 before grepping it. (F-2127)
- Compare a fingerprint as a prefix at the row's own length, never at a hardcoded length from a tool docstring. (F-2128)
- Python urllib silently truncated R2 downloads and produced false hash mismatches. Curl with a browser user agent plus a manifest size check is the ground truth route for R2 verification. (F-2129)

## Where things live

- Research Notebook Space: slug research-notebook, space_id 70ea8d05-2843-4eda-bba2-b7de8a0043f9; walkthroughs load into notebook 32.
- Work directory: ~/workspace/goals/tutorial-podcasts-in-the-research-notebook/hidden_files/work/
- Inbox: ~/workspace/tutorial-podcasts/inbox/
- Transcripts output: ~/workspace/transcripts/
- Whisper model: ~/workspace/models/whisper-small/; helper /opt/muse/assets/audio/transcribe_chunks.py
- Walkthrough program plan: ~/workspace/tutorial-podcasts/walkthrough/WALKTHROUGH-PROGRAM-PLAN.md
- Player: walkthrough-player.js on the tutorial site.
- Audio storage going forward: Cloudflare R2, bucket raminaeye-audio. Walkthrough mp3s live in R2 and the player loads them from the R2 public URL, not from the repo. The repo must stay under the 1 GB GitHub Pages artifact limit; audio is the first thing out when it approaches the limit. Full text: references/placement.md, "Audio storage: Cloudflare R2, not the repo."
- Drive backup folder: 0AH5b9Qrvopn6Uk9PVA; CLI /opt/hatch/bin/hatch_gws_cli drive.
- Caps live in ~/workspace/tutorial-podcasts/ingest.py: PER_FILE_CAP 60 MiB, TOTAL_CAP 900 MiB, TOTAL_WARN 810 MiB.
- Related skills: local-tutorial-writing (writing standard), local-tutorial-pipeline (page final, placement), local-notebooklm-episodes (NotebookLM episodes), local-testing-craft (verification method), local-parallel-load (subagent caps).

## Pointer list

- references/gates-and-plan.md: read this when you start a walkthrough, or when you must decide whether a page is final.
- references/transcript.md: read this when you write or check a walkthrough transcript.
- references/load.md: read this when you load a transcript into the Space.
- references/synthesis.md: read this when you synthesize, finalize, export, normalize, or back up audio.
- references/verification.md: read this when you verify a built walkthrough.
- references/placement.md: read this when you hand a walkthrough to the website side for placement.
- references/player.md: read this when you change or fix the walkthrough player.
- references/cleanup-and-repair.md: read this when you repair a live walkthrough, or when a verification finds a defect.
- references/token-efficiency.md: read this when you plan a walkthrough build, or when you must decide whether a regeneration, a retry, or a re-synthesis is worth the tokens.
- references/rules.md: read this when you need a numbered content rule; read the range your route names.
- references/standing-rules.md: read this when you need the rules that bind every phase.
- references/constants.md: read this when you need a number, threshold, cap, or exact string and its single home.

## Failure rules

- If the live page md5 moves during a build, stop. Tell the website side at once. Do not keep synthesizing against a moved page. Then apply gate 3 (references/gates-and-plan.md): a link-only move continues after the fingerprint refresh; a diagram or tool change needs the targeted redo and re-verification; a prose change needs a full rewrite plus a fresh cold audit.
- If a load fails, do not change the transcript to fit the load. Fix the load-copy mapping.
- If re-synthesis returns the same defect, cut the defective audio out instead of re-synthesizing again.
- If an ingest drops a live walkthrough audio, restore it from the previous commit before pushing to main.
- If verification finds a real deviation that is not trivial and meaning-preserving, fix it. Do not ship it.
- If a check cannot prove a claim, name it UNTESTED. Never round it up to a pass.

## Available connectors

- Use `muse.connector_search` to find other connectors and `muse.skill_search` to find related skills.

- If nothing here fits, look on the web for a maintained API or MCP server and set it up with [Custom Connectors and MCPs](/opt/muse/skills/custom-connector-setup/SKILL.md), or build a custom connector.

## Alternatives for better results

- Cut and splice only the changed subsection when a repair touches part of a walkthrough instead of re-synthesizing the whole audio.
