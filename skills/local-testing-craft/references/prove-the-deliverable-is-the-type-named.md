## Prove the deliverable is the type named

- Write down the exact type word you are about to use for the deliverable, such as podcast, video, interactive, animated, playable or downloadable, before you announce it.

- List what that word promises the user, in concrete terms. A podcast promises an audio file that plays, a video promises rendered moving pictures, interactive promises controls that change something on the page, and animated promises the named element itself moves.

- Name the deliverable by what it actually is when it falls short of that promise, such as a script, a storyboard, narrated scenes, a linked page or a still image with a body wobble, and say plainly what is missing.

- Never let a richer type word stand in for a poorer artifact because the poorer artifact is on the way to the richer one.

- Open, play or run the actual live delivered file or page, never a plan, a preview description or the code that was supposed to produce it.

- Probe media files with `muse.exec` and ffprobe for codec, duration, dimensions and audio stream, and confirm an audio claim has a real audio stream and a video claim has real changing frames.

- Check a claimed animation by comparing frames across the run and measuring the named element itself, not the whole frame. A character wobbling while the named effect stays pixel identical is not the effect animating.

- Exercise a claimed interactive element by using its controls and naming what visibly changed. Links alone do not make a page interactive.

- Confirm a claimed download or player by following it to the file it serves, and treat a page that only shows a script or a description as having no download and no player yet.

- Treat a builder sandbox copy as a preview, never as the delivered artifact, because work done through an artifact edit builder lands on a test copy while the live Space or page keeps the old version.

- Drive live Space work from the main session through the Space own actions, such as `artifact.invoke_action`, and never through the artifact edit builder when the deliverable must land on the live artifact.

- Read back the live artifact itself before you announce it done, and for a Research Notebook podcast read the live notebook and require the new title and a non-null audioUrl before you call the episode live.

- Probe the file the live read points to, not a file that exists only in the sandbox, and treat a sandbox only MP3 or page as unproven even when its codec and duration check out.

- Name the copy you probed in the delivery message, live or sandbox, so a sandbox proof can never read as a live proof.

- State the type verdict beside the delivery, with the evidence behind it, such as the probed duration and codec, the frame comparison result or the control you exercised and what changed.

- Split the report into what is delivered now and what is still only prepared, so a script ready for recording is never reported in the same breath as a finished recording.

- Name any part the environment cannot prove as unproven, and keep the type word for that part out of the announcement until a proof exists.

- Correct a wrong type claim in the same thread as soon as a probe contradicts it, naming the artifact type that the evidence supports.

