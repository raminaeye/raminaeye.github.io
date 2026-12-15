- A serve dir must include every file the player registry references (part sidecars, scripts, audios, music), not just the page's href list; and a probe must check the part spans, not the "Walk through with audio" button string, on a multi-part page. (F-1412)
- A DOM text check must use the rendered text and must survive KaTeX's tripled textContent; match on a stable substring that does not contain the token, never on the token itself. (F-1413)
- Every eq-drop conversion needs an open-body render read of every drop at 390 AND 360, because the narrower drop-body measure re-wraps punctuation next to inline math and strands it at line starts. A static or geometric check cannot see it; only a screenshot read of each open drop body does. (F-1415)
- An orphan scan must reconstruct visual lines ACROSS text nodes, because inline KaTeX splits prose into small text nodes and the break falls at a node boundary. (F-1416)
- A conversion that changes the text measure moves orphans in both directions; this build introduced three and removed two live ones. An orphan count must be reported as a before/after pair (introduced vs removed), not as a single number, or the net effect is misread. (F-1417)
- A stepper finding needs a live-base comparison before filing. (F-1418)
- A playback probe that cannot seek must stop and say so, not fight the custom player bar. (F-1419)
- Pin the spec to a measurable criterion in the review brief, or reviewers judge different bars. (F-1454)

- Count the controls from the rendered page, not from the plan. (F-1602)

