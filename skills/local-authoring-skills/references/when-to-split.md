# When to Split

## Measure first

- Measure size in words, counted mechanically. Never use line counts for a size claim: a file with very long single lines breaks every line-based projection. In the pilot, the plans projected a 105 to 110 line index and an 85 line verification file; the shipped files are 55 and 29 lines, with the word counts preserved.
- Anthropic's only hard ceiling is a SKILL.md body under 500 lines. A file can break no ceiling and still need splitting. The pilot file was 122 lines and 3,726 words, far under the ceiling, and its real problem was load shape, not size.

## The deciding test

- Split when the skill serves three or more distinct task types whose rule subsets differ materially. The pilot served four (produce, repair, verify, operate) from one file; after the split, the operate route reads about 6 percent of the tree instead of all of it.
- Run the test when any two of these investigation triggers are present:
  - One file over roughly 2,500 words whose sections map to different tasks.
  - Some task type routinely needs under half the body.
  - A global precondition, or a whole topic, is read by only one task type.
  - Edits to one topic keep colliding with unrelated text in the same file.

## Do-not-split verdicts

- One task type, everything always needed: leave the file whole. tutorial-verify (1,461 words) is one job executed as one flow; splitting it would let an auditor load a subset and certify the rest.
- A small single-purpose file stays whole: keepa (377 words) and manga-animate (697 words) are read in one pass, and splitting buys nothing.
- Under roughly 500 words with a single flow, check the metadata instead: frontmatter present, and a description that states what the skill does and when to use it. keepa's real defect was no frontmatter at all, not length.
- Audit-only is a valid outcome: a single-flow skill under roughly 2,000 words gets a written verdict with reasons, filed like an audit record. These thresholds are this fleet's calibration, not law.

## Boundaries follow co-reading

- Merge candidate files that are always opened together into one file. Split apart topics with disjoint audiences.
- The pilot merged figures with teaching diagrams (judged in the same pass) and gates with repair (the gates are always open during repair), and isolated operations (one route only).
- Splitting for symmetry adds navigation cost and buys nothing. Every boundary must name the two read patterns it separates.
- Fleet exemplars: manga-animate is a correct small split; tutorial-verify is a correct non-split; keepa is the metadata-only branch.

Related: designing a new skill's structure, references/no-loss-refactor-roles.md, no-loss-refactor-creation-path.md, Creation path.
