---
name: friends-seek-and-find-book
description: Build a Friends seek-and-find book and its character art. Use for character faces, costumes, page plans, spreads, finds, answer keys, review, and the landscape PDF. Hand drawn cute cartoon, true likenesses, canon accuracy.
---

# Friends Seek-and-Find Book

## Quick Start (Run First)

```bash
python3 skills/skill-authoring-and-testing/tools/skill_guard.py start friends-seek-and-find-book
python3 skills/skill-authoring-and-testing/tools/skill_guard.py ack friends-seek-and-find-book <token>
python3 skills/skill-authoring-and-testing/tools/skill_guard.py gate friends-seek-and-find-book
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
| Spread build | `references/spread-build.md`, `references/canon-locations.md` | Locked faces, accurate set, every find present |
| Review a page | `references/review.md` | 3 non builder agents pass every check in the reference |
| PDF production | `references/pdf-production.md` | Landscape pages checked mechanically and read visually |
| GitHub sync | `references/github-sync.md` | Audit exits 0, secret scan clean, remote bytes match |

## Always Apply

1. Search memory first with 2 to 3 phrasings before any plan or build.
2. Use landscape pages. Build one test spread before the full book.
3. Draw cute adult cartoon. Loose ink, flat watercolor, paper grain.
4. Never use glossy rendering. Never use code drawn basic shapes.
5. Judge likeness face by face. Generic faces fail at any hair color.
6. Fix a failing face alone at large size. Never redraw the group.
7. Plan every page before drawing it. Review plans with 3 agents.
8. Put each prop in the right place and era. Check canon first.
9. Keep checklists, hints, and answers apart. Prevent spoilers.
10. Explain every answer with season and episode.
11. Never edit this skill inside a book build pass.
12. Never claim footage was watched from pages or transcripts.

## Pointer List

- `references/faces.md`: Read for portraits, likeness checks, face fixes.
- `references/costumes.md`: Read for famous costumes and outfit sheets.
- `references/page-plan.md`: Read for research, events, finds, decoys.
- `references/canon-locations.md`: Read for prop, place, and era rules.
- `references/spread-build.md`: Read for drawing a full spread.
- `references/review.md`: Read for page review rounds and verdicts.
- `references/pdf-production.md`: Read for assembling the book PDF.
- `references/github-sync.md`: Read for publishing this skill text.

## Failure Rules

- If the image tool is busy, report it plainly. Schedule 1 retry.
- If a face fails twice, change the reference. Do not repeat the prompt.
- If audit exits nonzero, hold the push. Name the exact blocker.
