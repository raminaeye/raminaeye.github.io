# Freeze

After the section's PDF ships and passes verification, the section is recorded as frozen. Frozen pages are never re-audited or edited by agents; only Ramin reporting a problem reopens a section. Future sweeps, audits and fix waves skip frozen sections entirely.

Input: the shipped and verified PDF and the freeze gate evidence.

Output: one line per frozen section in the frozen record (section name, frozen tip SHA, PDF file, date), and the guard passing.

## Freeze stop check

Frozen pages are never re-audited or edited; only Ramin reporting a problem reopens a section. Ramin's freeze order takes precedence over the fix-every-instance rule for a frozen section: a new pattern found in a frozen section's pages is logged as a known exception in the frozen record, not fixed by editing the pages. The contrast lane is the standing named exception for the LLMs and Transformers freezes (contrast does not gate a freeze).

## Push freeze

A push freeze stops pushes, not fixes. Build, generate and verify continue so everything is ready to push when the freeze lifts. A publish that adds a walkthrough to a page with none is safe any time, even inside a push freeze.

## Gate: the in-flight lane catch

The in-flight lane catch runs before the freeze: no open branch or worktree carries commits after the frozen tip touching the section's pages, and no open todo item touches them (PDF plan section 6); `check-frozen.py --inflight` fails on such commits. Neither the catch nor the guard names a check for uncommitted working-tree edits, so the freeze check also includes a manual working-tree scan for uncommitted edits on the section's pages.

The scan covers the working trees of the open lane branches named by the parent for this freeze. Run it from the site repo at `~/workspace/website-fix/site`: list the working trees with `git worktree list`, match each parent-named branch to its worktree path, then in each worktree run `git -C <worktree> status --porcelain` and compare every modified path against the section's page list in `category-pages.json`; any modified path that is one of the section's pages blocks the freeze until it lands or is recorded in the frozen record as a named exception with its owner and expected landing. A worktree with no modified paths passes. The freeze guard passes.

Canonical source: `~/workspace/website-fix/FROZEN-CATEGORIES.md` (canonical; `~/MEMORY.md` carries only a pointer line, which is non-canonical). The mechanical guard is `~/workspace/website-fix/check-frozen.py` (mode 1 takes bare page names and exits 1 for frozen pages; `--inflight` fails if a branch carries commits after a frozen tip touching frozen pages). The guard's own docstring still cites the PDF plan as rev 6, as does `FROZEN-CATEGORIES.md` line 3; both are part of the stage 10 revision muddle. Resolution: rev 8 governs (the plan's fix logs run through rev 8: section 15 fix log rev 7 at ~/workspace/pdf-sections-scratch/PLAN.md:182, section 16 fix log rev 8 at line 186; ~/memory/2026-11-23.md:1516 records the plan amended to rev 8; FROZEN-CATEGORIES.md line 5 says "PDF built under rev 8"), and the two rev-6 citations should read rev 8. The guard reads the section-to-page mapping from `~/workspace/website-fix/category-pages.json`. A recorded REOPENED line in the frozen record is the exception authorizing work; the guard still exits 1 for the page and that is expected.
