# Spread Build

## Workflow

1. Pass and lock the face sheet (identity and hair only), the full-body model sheet (~5.5 heads tall, heights and proportions locked), and the Joey/Chandler face sheet; pass all three on every page.
2. Research exact episode settings first (for example, The Routine is Dick Clark's New Year's Rockin' Eve taping). Build 1 test spread — Monica's apartment goes first, recreating a famous episode scene with 1 unique episode prop/find set (never mixing unique props across pages).
3. Use wide double-page panoramic landscape framing (~2:1 to 2.4:1 aspect ratio, >=2200px wide) so readers zoom in to discover details across multiple connected rooms, balconies, staircases, or street blocks.
4. Build each spread as a seamless 2-panel stitched panorama (Left Half + overlapping Right Half continuation sharing a 15–20% seam reference, blended into one wide master via `stitch_panorama.py`) or 2K+ ultra-wide canvas so small characters keep full model-sheet portrait sharpness at 200–400% zoom.
5. Pull the camera back to an elevated high-angle architectural cutaway or wide panoramic diorama: place the 6 Friends at ~12–18% of frame height across 3–4 depth zones instead of a foreground sofa lineup.
6. Pack every shelf, counter, windowsill, stairwell, balcony, and background zone with 25–40+ authentic era micro-details, hidden visual gags, and the planned finds/decoys (zero large blank walls or empty floors except canon empty-room finale spreads). Scale background people to the venue (0–12 in apartments/hallways; 15–40 in bustling public venues like Central Perk, casinos, airports, or street crowds).
7. Give every character a distinct era outfit, expression, and active task on every page — turned profile or 3/4 toward each other, never facing the viewer in a front-row lineup.
8. Inspect the full panorama AND zoomed crops of every face and micro-find at 100–250% before showing it.
9. Send the spread and zoomed crops to review. Read `review.md`.
10. Fix every failure (using targeted zoomed crop edits if a small face softens). Review again.
11. Build other spreads only after the test spread passes.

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
