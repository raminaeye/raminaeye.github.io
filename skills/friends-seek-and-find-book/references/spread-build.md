# Spread Build

## Workflow

1. Pass and lock the face sheet (identity and hair only), the full-body model sheet (~5.5 heads tall, heights and proportions locked), and the Joey/Chandler face sheet; pass all three on every page.
2. Research exact episode settings first (for example, The Routine is Dick Clark's New Year's Rockin' Eve taping). Build 1 test spread — Monica's apartment goes first, recreating a famous episode scene with 1 unique episode prop/find set (never mixing unique props across pages).
3. Use ultra-wide double-page panoramic landscape framing (`21:9` single-shot ultra-wide default, ~2.33:1; default `20in × 8.5–9.5in` printable PDF) so readers zoom in to discover rich micro-details across 3–4 connected rooms, balconies, staircases, or street blocks in **1 generation call** with zero stitch seams.
4. **Single-shot wide landscape default (low-waste workflow):** Attach the exact 3 locked reference sheets (`six-faces-locked.jpg`, `model-sheet-locked.jpg`, `joey-chandler-faces.jpg`) using the widest supported single-shot landscape ratio (`21:9` where supported, `16:9` when capped by tool schema) and bake all first-try failure guards directly into the prompt (below) so spreads pass Round 1 without wasting regeneration calls. Phrase every listed find explicitly as **strictly 1-of-a-kind (`ONE ... — ZERO duplicates`)** so naturally plural scenery (extra guest booklets, background stethoscopes, multiple stanchions) never triggers false multiplicity fails. Use 2-panel stitching (`stitch_panorama.py` with strict Left/Right character/find partition + zero-character seam heal) only when an explicit multi-panel stitch is requested.
5. **First-try mistake-prevention checklist (bake into EVERY spread prompt):**
   - **Semi-realistic eyes on everyone:** Explicit sclera, irises, eyelids, and sculpted noses on all 6 Friends AND named side characters (never black dot-eyes or squint slits).
   - **Chandler & outfit lock:** Warm medium sandy-brown side-parted hair (never dark brown), visible blue eyes, strictly equal adult height & shoulder width to Joey, never wearing Ross's olive shirt; vary Phoebe off her model-sheet sage cardigan.
   - **Canon guest hair/age:** Specify exact hair/age/pose for side characters (e.g., Gunther = early-30s thick bleached-platinum hair in 3/4 working pose; Stephanie Schiffer = Chrissie Hynde dark brunette shaggy hair with bangs, never blonde Phoebe lookalike).
   - **Clean architecture & doors:** Interior door faces NEVER show exterior door numbers (interior Door #20 = yellow peephole frame only; interior Door #19 = Magna Doodle only); interior apartment hallways NEVER show outdoor sky behind open doorways; cutaway floor undersides show clean solid plaster/wood cross-section fading to paper (zero garbled downstairs clutter, zero wedged phantom figures under stairs).
   - **Anatomy & scale parity:** Exact 5 distinct fingers per hand (especially open/balancing/high-five hands), visible grounded chair/armchair legs on rugs/floors, and uniform ~14–18% panoramic character scale across all room zones (never oversized foreground heroes vs tiny side zones).
6. Pack every shelf, counter, windowsill, stairwell, balcony, and background zone with 30–45+ authentic era micro-details, hidden visual gags, and the planned finds/decoys (zero large blank walls or empty floors except canon empty-room finale spreads). Scale background people to the venue (`0–12` in apartments/hallways; `15–40` in bustling public venues like Central Perk, casinos, airports, or street crowds; validator cap `0..45`).
7. Give every character a distinct era outfit, expression, and active task on every page — turned profile or 3/4 toward each other, never facing the viewer in a front-row lineup.
8. Inspect the full ultra-wide panorama AND zoomed crops of faces and micro-finds before review.
9. Send the spread and zoomed crops to cold review (`review.md`) — **audit at most 2 rounds** (Round 1 cold audit → at most **1 combined surgical crop fix** if blockers exist → Round 2 final check; never waste quota on 3+ rounds or full-spread redraws).
10. Build remaining spreads cleanly in order once the test spread passes.

## Drawing rules

- Cute adult cartoon / refined editorial watercolor illustration, about 5.5 heads tall, head narrower than shoulders (artifact-free human painting look — not bobblehead, not caricature).
- **Model-sheet face fidelity parity (CRITICAL):** Spread faces MUST match the exact semi-realistic facial detail, eye/nose/cheekbone shading, and painterly hair strands of the locked face sheet and ~5.5-head model sheet. NEVER let a wide panoramic cutaway downgrade character faces into flat simplified dot-eyes or cartoon lines.
- Preserve zoom-in portrait sharpness by generating two stitched high-resolution halves (~2200–3600px wide master) and running a surgical zoomed face-crop refinement pass whenever a distant Friend's face softens below model-sheet realism.
- Loose ink outlines, painterly watercolor washes, visible paper grain.
- Calm natural expressions, normal-sized eyes, tidy hair (never manic, wild, ugly, or distorted).
- Never glossy rendering. Never code drawn basic shapes.
- Faces, heights, and equal body proportions (including seated scale — never shrink Chandler or Joey) stay locked from the model sheet; outfits, poses, and activities vary on every page.
- Only canon animals appear (Marcel, chick, duck); zero random cats or dogs.
- Verify all 6 Friends appear exactly once (no missing character, no duplicated Friend).
- Characters stand and sit naturally on floors and furniture, engaged in scene activities, never staring at the viewer.
- Nobody stands on tables, couches, or other characters.
- Props never float. Props never cover faces.
- No find reads as a plain star or generic shape.
