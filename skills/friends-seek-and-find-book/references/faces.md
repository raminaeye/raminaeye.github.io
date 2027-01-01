# Character Faces

## Workflow

1. Pull 1 close up reference photo per character.
2. Look at each reference. Reject group crops and small faces.
3. Generate large head and shoulders portraits before any group scene.
4. Name exact features in the prompt for each face.
5. Inspect the result face by face against the references.
6. Fix a failing face alone at large size.
7. Lock approved faces. Reuse them as image references after that.

## Feature anchors

| Character | Anchors |
|---|---|
| Monica | Dark layered hair, blue eyes, arched brows, narrower face |
| Rachel | Honey brown layers, forehead sweep, full lips, soft pout |
| Phoebe | Long straight blonde hair, oval face, tilted toothy smile |
| Joey | Handsome broad grin, swept-back dark hair, warm heavy lidded eyes |
| Chandler | Side-parted hair (never curly/creepy), visible blue eyes, cute sarcastic half smile, sweater vest energy |
| Ross | Earnest puppy dog face, dark hair, long face |
| Janice (side character) | White Queens woman, fair skin, dark almost-black big curly hair (never red, never Black skin), strong nose, wide laugh, leopard print |

## Pass and fail

- Pass needs correct face shape, eyes, brows, nose, lips, and hair — natural faces, zero caricature, artifact-free human painting look (never ugly, creepy, distorted, or AI-glossy).
- Keep cute simplification calm and natural: normal-sized eyes, tidy hair, natural brows. Wild hair, huge eyes, or manic brows fail even when anchors are present.
- Hair color alone never passes a face.
- Three women with one face in 3 hair colors fail.
- Regenerating a group scene never counts as a face fix.
- Audit zoomed faces before sending (including side characters like Janice). Any ugly, creepy, or distorted face fails the whole page; a worker's "audit passed" claim is never proof without zoomed inspection.
- The locked face sheet defines identity and hair only, never outfits, poses, or positions.
- Lock a full-body model sheet (~5.5 heads tall, head narrower than shoulders, soft cute cartoon — not realistic/creepy and not bobblehead/oversized head) and pass it alongside the locked face sheet and Joey/Chandler face sheet on every page so faces, heights, and body proportions never drift.
- Keep Joey and Chandler equal body size (never shrink Chandler or Joey); audit seated scale as well as standing heights.
- Keep approved sheets and photo references in local storage only.
- Never publish actor photos or derivative art to a public repo.
