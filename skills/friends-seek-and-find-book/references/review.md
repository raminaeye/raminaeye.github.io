# Review

## Rounds

1. Use 3 independent agents who did not build the page (Faces & Scale, Finds & Canon, Composition & Artifacts) in parallel.
2. Give each reviewer the full ultra-wide spread, saved zoomed crops (`zoomed_crop_paths`), the locked reference sheets, and the find list.
3. Collect a pass or fail verdict from each reviewer on Round 1.
4. **Hard cap — audit NO MORE THAN TWICE per spread:** If Round 1 finds real blockers, fix all blockers in **at most 1 combined surgical crop pass** (never redraw the whole spread, never burn quota on minor cosmetic nitpicks), then run **Round 2 final verification** and lock. Stop at Round 2 (never loop 3+ rounds).

## Checks

- Audit **zoomed faces side-by-side against the locked model sheet** before sending (including side characters like Janice); any ugly, creepy, distorted, caricatured, OR simplified/flattened cartoon face that drops below the model sheet's semi-realistic painterly fidelity fails the whole page. A worker's "audit passed" claim or self-reported boolean is NEVER proof without saved zoomed crop files (`zoomed_crop_paths`) and real visual inspection (`audit_art_deliverable.py --template spread --blank`).
- All 6 Friends are present and unique (zero missing Friends, zero duplicated Friends).
- Heights and body proportions match the locked ~5.5-head model sheet — including **seated scale** and equal Joey/Chandler body size (zero face or body-size drift; not realistic/creepy, not bobblehead).
- Characters have distinct outfits and activities per page, turned profile or 3/4 toward each other — nobody facing the viewer or lined up in the front row.
- The spread recreates one researched famous episode scene with its own unique prop/find set (never mixing unique props across pages), 25–40+ micro-details, and venue-scaled background people (`0–12` in apartments/hallways, `15–40` in bustling public venues, validator cap `0..45`).
- Only canon animals appear (zero random cats/dogs); Janice appears only in canon scenes or as a rare hidden find (fair-skinned white Queens woman with dark almost-black curly hair).
- The style is artifact-free human painting (cute, hand drawn, loose ink/watercolor, never glossy AI or caricature).
- The set matches canon layout, colors, and era (including door numbers and home-specific props).
- Every listed find appears exactly once (zero duplicates, zero missing finds), counted in the finished art.
- Generator failure sweep: zero duplicate special finds, zero floating props (e.g. chef hat), zero decoys copying a Friend's face (decoys share at most 1 trait), zero oversized mugs, zero real animals where plush/statue is canon, zero buried or covered faces.
- Nobody stands on furniture or on another character.
- Checklist, hints, and answers cannot spoil each other.
- Every answer names season and episode.

## Verdicts

- Use pass, fail, or untested. Never round untested up to pass.
- Name remaining failures exactly. Never oversell weak art.
