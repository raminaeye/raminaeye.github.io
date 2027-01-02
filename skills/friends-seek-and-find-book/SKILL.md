---
name: friends-seek-and-find-book
description: Build a Friends seek-and-find book and its character art. Use for character faces, costumes, page plans, spreads, finds, answer keys, review, and the landscape PDF. Hand drawn cute cartoon, true likenesses, canon accuracy.
---

# Friends Seek-and-Find Book

## Quick Start (Run First)

```bash
python3 skills/skill-authoring-and-testing/tools/skill_guard.py start friends-seek-and-find-book
python3 skills/skill-authoring-and-testing/tools/skill_guard.py ack friends-seek-and-find-book <token>
python3 skills/friends-seek-and-find-book/tools/audit_art_deliverable.py --template <face_sheet|model_sheet|spread|comic_strip>
python3 skills/skill-authoring-and-testing/tools/skill_guard.py gate friends-seek-and-find-book --set report_json=<report.json>
```

Build a seek-and-find book that does the show justice. Beat the
published book on drawing, detail, accuracy, and cuteness.

## Stop Checks

- **Faces first:** Never build a group scene before large portraits pass.
- **Actual illustration:** Never use code drawn shapes as book art.
- **Text only on GitHub:** Never publish actor photos or derivative art.
- **No self review:** Builders never review their own pages.

## Routing Table

| Task | Read in full before acting | Done when |
|---|---|---|
| Character faces | `references/faces.md` | Large portraits pass face by face against close ups |
| Costumes and outfits | `references/costumes.md`, `references/faces.md` | Each character is full body, distinct, recognizable |
| Page plan | `references/page-plan.md`, `references/canon-locations.md` | Event, zones, finds, decoys, episodes reviewed pre art |
| Spread build | `references/spread-build.md`, `references/canon-locations.md` | Locked faces + 5.5-head model sheet, famous scene, distinct activities, every find once |
| Multi-panel comic strip | `references/comic-panels.md`, `references/faces.md` | Clear roles, bubble tails, eyelines, clean screen staging, panel-by-panel audit passes |
| Review a page | `references/review.md` | 3 non builder agents pass every check in the reference |
| PDF production | `references/pdf-production.md` | Landscape pages checked mechanically and read visually |
| GitHub sync | `references/github-sync.md` | Audit exits 0, secret scan clean, remote bytes match |

## Always Apply

1. Search memory first with 2 to 3 phrasings before any plan or build.
2. Use landscape pages. Build one test spread before the full book.
3. Draw artifact-free human painting / cute adult cartoon (~5.5 heads tall, head narrower than shoulders, natural faces, zero caricature). Loose ink, flat watercolor, paper grain.
4. Never use glossy rendering, realistic creepy style, bobblehead proportions, caricature, or code drawn basic shapes.
5. Audit zoomed faces side-by-side against the locked model sheet (including side characters like Janice) before sending; never accept wide-scene cartoon simplification below model-sheet realism; worker audit claims are not proof.
6. Lock face sheet (identity/hair only), ~5.5-head model sheet, and Joey/Chandler sheet; keep equal seated/standing body sizes while varying outfits and activities.
7. Recreate 1 researched famous episode scene per ultra-wide panoramic cutaway spread (`21:9` single-shot ultra-wide default for crisp seamless framing and low quota cost, or 2-panel stitch when requested; characters ~14–18% height across 3–4 connected depth zones, 30–45+ micro-details, venue-scaled background people: 0–12 apartments/hallways, 15–40 public venues, validator cap 0–45, 1 unique prop/find set, canon animals only, profile/3-quarter facing, all 6 Friends once).
8. Prevent first-try failures in the prompt before generating: semi-realistic watercolor eyes (visible sclera/irises/eyelids, zero dot-eyes) on all 6 Friends and named guests, sandy-brown side-part blue-eyed Chandler in non-olive shirt equal height to Joey, canon guest hair/age, zero exterior numbers on interior doors, solid cutaway floor undersides, indoor hallway backgrounds, exact 5 fingers, grounded chair legs, and exact sign spelling.
9. Audit each spread at most **2 rounds** (Round 1 cold audit → at most **1 targeted surgical crop fix** if blockers exist → Round 2 final check). Never waste quota on 3+ rounds or full-spread redraws.
10. Plan every page before drawing it. Review plans with 3 agents and audit every find count and generator failure before sending.
11. Put each prop in the right place and era. Check canon first.
12. Keep checklists, hints, and answers apart. Prevent spoilers. Explain every answer with season and episode.
13. Never edit this skill inside a book build pass. Never claim footage was watched from pages or transcripts.

## Pointer List

- `tools/audit_art_deliverable.py`: Run `--template <face_sheet|model_sheet|spread|comic_strip>` before drawing, then pass `audit_art_deliverable.py <report.json>` before delivering.
- `references/faces.md`: Read for portraits, likeness checks, face fixes.
- `references/costumes.md`: Read for famous costumes and outfit sheets.
- `references/page-plan.md`: Read for research, events, finds, decoys.
- `references/canon-locations.md`: Read for prop, place, and era rules.
- `references/spread-build.md`: Read for drawing a full spread.
- `references/comic-panels.md`: Read for multi-panel Friends comics, bubble tails, staging, and panel audits.
- `references/review.md`: Read for page review rounds and verdicts.
- `references/pdf-production.md`: Read for assembling the book PDF.
- `references/github-sync.md`: Read for publishing this skill text.

## Failure Rules

- If the image tool is busy, report it plainly. Schedule 1 retry.
- If a face fails twice, change the reference. Do not repeat the prompt.
- If audit exits nonzero, hold the push. Name the exact blocker.
