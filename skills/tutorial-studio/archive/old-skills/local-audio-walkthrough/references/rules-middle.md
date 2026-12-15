63. Resolve table units by section ordinal, never paragraph_id. Split-table second halves load as prose with the table row id under Route A. State and check that mapping. (`references/load-load-copy-lessons-each-proven-by-a-r-opening.md, load-load-copy-lessons-each-proven-by-a-r-middle.md, load-duplicate-id-collision-known-defect.md`)

64. Make tryIt assertions shift-aware. Compare each end with template end plus that unit's start shift. (`references/synthesis-no-duplicated-paragraphid-without-di.md, synthesis-step-list-segments-carry-their-manif.md, synthesis-the-sidecar-sourcefingerprint-is-the.md`)

65. Split-table segments share element, ordinal, and paragraphId with one manifest row. Gate 2 must prove that mapping, not assume it. (`references/synthesis-no-duplicated-paragraphid-without-di.md, synthesis-step-list-segments-carry-their-manif.md, synthesis-the-sidecar-sourcefingerprint-is-the.md`)

66. Re-normalize repairs from values measured on the repaired file, never carried-over values. (`references/synthesis-no-duplicated-paragraphid-without-di.md, synthesis-step-list-segments-carry-their-manif.md, synthesis-the-sidecar-sourcefingerprint-is-the.md`, `references/cleanup-and-repair-generate-once-only.md, cleanup-and-repair-rlaif-repair-refinements.md`)

67. Copy subhead glued or spaced form from the page h3 source. Never normalize it. (`references/transcript-order-and-coverage.md, transcript-figures-tools-and-plots.md`)

68. Verify both sidecars carry the live page SHA-256 sourceFingerprint, not md5, against live bytes. (`references/verification-audio-artifact-check-opening.md, verification-audio-artifact-check-middle.md, verification-audio-artifact-check-closing.md, verification-play-never-dims-the-diagram-unreadab.md`)

69. Warn builders that Space section synthesis is cached. Repair changed sections by cut, replace, or insert, not re-synthesis. (`references/synthesis-no-duplicated-paragraphid-without-di.md, synthesis-step-list-segments-carry-their-manif.md, synthesis-the-sidecar-sourcefingerprint-is-the.md`, `references/cleanup-and-repair-generate-once-only.md, cleanup-and-repair-rlaif-repair-refinements.md`)

70. Write every Space result to the work directory at once with artifact id, call, returned values, and checked SHAs. Next steps read that file. (`references/load-load-copy-lessons-each-proven-by-a-r-opening.md, load-load-copy-lessons-each-proven-by-a-r-middle.md, load-duplicate-id-collision-known-defect.md`)

71. Reconcile speeds across the transcript calibration block, load args, and calibration file before load. (`references/load-load-copy-lessons-each-proven-by-a-r-opening.md, load-load-copy-lessons-each-proven-by-a-r-middle.md, load-duplicate-id-collision-known-defect.md`)

72. After two synthesis retries completing no new group, stop and diagnose the unfinished group by segment indices, unit count, word count, and any long unit. (`references/synthesis-no-duplicated-paragraphid-without-di.md, synthesis-step-list-segments-carry-their-manif.md, synthesis-the-sidecar-sourcefingerprint-is-the.md`)

73. Carry code segment manifest ordinals in the sidecar. Code blocks in one section resolve to different rows. (`references/synthesis-no-duplicated-paragraphid-without-di.md, synthesis-step-list-segments-carry-their-manif.md, synthesis-the-sidecar-sourcefingerprint-is-the.md`)

74. Apply spoken-form normalization in Gate 2 before comparing. Unfixable transcript FAILs from missing normalization are checker defects. (`references/verification-audio-artifact-check-opening.md, verification-audio-artifact-check-middle.md, verification-audio-artifact-check-closing.md, verification-play-never-dims-the-diagram-unreadab.md`)

75. Restore hidden walkthroughs by smallest touch-up, usually fingerprint refresh, never regeneration. (`references/gates-and-plan-the-five-gates-no-exceptions.md, gates-and-plan-plan-gate-check-the-plan-against-eve.md`)

76. Use one reusable numbered audio-cut procedure, not scattered precedents. (`references/cleanup-and-repair-generate-once-only.md, cleanup-and-repair-rlaif-repair-refinements.md`)

## Detail Files

- `references/rules-evidence.md` holds measurements, precedents, exceptions, and superseded history. Open it with `muse.read` when evidence or a dated case matters.
- `references/transcript-order-and-coverage.md, transcript-figures-tools-and-plots.md` holds full transcript procedure. Open it with `muse.read` for transcript work.
- `references/load-load-copy-lessons-each-proven-by-a-r-opening.md, load-load-copy-lessons-each-proven-by-a-r-middle.md, load-duplicate-id-collision-known-defect.md` holds full load procedure. Open it with `muse.read` for load work.
- `references/synthesis-no-duplicated-paragraphid-without-di.md, synthesis-step-list-segments-carry-their-manif.md, synthesis-the-sidecar-sourcefingerprint-is-the.md` holds full synthesis procedure. Open it with `muse.read` for synthesis work.
- `references/verification-audio-artifact-check-opening.md, verification-audio-artifact-check-middle.md, verification-audio-artifact-check-closing.md, verification-play-never-dims-the-diagram-unreadab.md` holds full verification procedure. Open it with `muse.read` for verification work.
- `references/placement-audio-storage-cloudflare-r2-not-the.md, placement-placement-guard-an-ingest-must-never.md` holds full placement procedure. Open it with `muse.read` for placement work.
- `references/player-play-bar-ramin.md, player-back-equation-visibility-and-the-mar.md, player-offline-playback.md` holds full player procedure. Open it with `muse.read` for player work.
- `references/cleanup-and-repair-generate-once-only.md, cleanup-and-repair-rlaif-repair-refinements.md` holds full repair procedure. Open it with `muse.read` for cleanup work.
- `references/gates-and-plan-the-five-gates-no-exceptions.md, gates-and-plan-plan-gate-check-the-plan-against-eve.md` holds gates and planning. Open it with `muse.read` for planning or hidden-walkthrough restoration.
