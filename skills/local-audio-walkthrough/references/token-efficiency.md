# Token efficiency

Ramin's order of 2026-11-26: generate each walkthrough only once because tokens are limited, so the foundation has to be solid enough that no redo is needed.

The discipline that makes one generation enough:

- The transcript is checked perfect against the final page before any synthesis, so no generation is wasted on a wrong transcript.
- Nothing is generated until the tutorial and the transcript are both perfect and ready.
- Synthesis retries resume from done groups and never re-synthesize a done section. The Space cache returns byte-identical durations for a done section anyway, so a re-synthesis cannot repair a defect and only wastes the call.
- Finalize retries resume from done steps.
- Calibration runs at speed 100 and 108, and if the speed 100 run is corrupt it is excluded and speeds derive from the clean speed 108 measurement alone, no re-run (Double DQN precedent). Full procedure: references/load-load-copy-lessons-each-proven-by-a-r-opening.md, load-load-copy-lessons-each-proven-by-a-r-middle.md, load-duplicate-id-collision-known-defect.md lesson (m).
- Verification is local with faster-whisper, not token costly, and a deviation is confirmed by standalone re-transcription before acting on it.
- Every repair is cut or splice, never a section or whole walkthrough re-synthesis.
- A splice repair takes no synthesis slot: when a transcript fix changes units after the audio is built and the repair re-voices only the changed units and splices them into the existing audio, the item does not take a synthesis slot, whatever the count; a repair that regenerates the whole audio takes a slot (Ramin's order of 2026-11-30 06:35 CET). A repair that re-voices every section one by one is a regeneration in substance and takes a slot. A targeted redo under gate 3 that re-voices every section takes a slot the same way. A synthesis slot is one scheduled full-walkthrough synthesis run; a whole-section replacement takes no slot either, as a splice at section scale. (full text: references/cleanup-and-repair-generate-once-only.md, cleanup-and-repair-rlaif-repair-refinements.md)
- The taught-in cleanup is by cutting the phrase out of the audio, no re-synthesis.
- The deferred rewrite program for the six tutorials with generated audio stays parked until the remaining tutorials are done and only if tokens allow.
- Never regenerate a finished walkthrough.
- One walkthrough at a time, loads and syntheses one at a time.

Every agent brief for walkthrough work must name the skill.
