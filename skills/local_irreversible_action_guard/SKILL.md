# Irreversible Action Guard

## Decide whether the action can be undone

- Treat deletion, permanent removal, overwriting the only copy, and sending or publishing that cannot be recalled as irreversible whenever no restore path has been shown to exist.

- Check for a real restore path before acting, such as a trash folder, a version history, a backup, or an undo in the same tool, and name the restore path you found.

- Treat an action as irreversible when you cannot name a restore path, even when the tool makes the action look routine.

- Count emptying a list, a folder, a space, or a collection as irreversible when its contents were created over time and cannot be regenerated from a source.

## Read the instruction literally

- Match the verb the user used to the object they named, and do nothing broader than that pairing.

- Treat short phrases such as clean up, tidy, clear, sort out, or get rid of the mess as ambiguous, because each one can mean organising a view, archiving, renaming, or deleting.

- Never let a broad reading of an ambiguous phrase authorise deleting created work, records, files, notebooks, drafts, or media.

- Obey a do not regenerate or do not replace instruction literally, and leave the space empty rather than refilling it with new generated material.

- Carry an earlier clarification forward, so a phrase the user has already explained once is never read the destructive way again in that workstream.

## Stop and name the targets

- Stop before the action and list the exact items the destructive reading would remove, with counts and names the user can recognise.

- State in plain sentences which reading you are unsure about and what the safer reading would do instead.

- Ask which reading the user means and wait for an answer that names the action and the targets before deleting anything.

- Do the safe part while you wait, such as organising, labelling, or preparing a list of candidates for removal, and leave every item in place.

- Accept a general keep going or yes as approval only when your question named the exact action and the exact targets.

## Act and prove it afterwards

- Delete only the items the confirmed instruction named, and leave anything outside that list untouched even when it looks similar.

- Prefer a reversible route when one reaches the same result, such as archiving, moving to trash, hiding, or renaming, and say which route you used.

- Read the surface back after acting and report what remains, what was removed, and whether a restore path still exists.

- Stop at the first sign that the result is broader than the instruction, report the exact scope of what happened, and never minimise a loss or present it as the requested cleanup.
Default process, for any skills: unless he says something different, search thoroughly with multiple agents first when it is the first time, plan with multiple agents and adversarial review with fix rounds at the default of 10, then implement and review for at least 3 rounds, and communicate with the sessions that own related work without being asked. Full text: local-default-process.

## Available connectors

- Use `muse.connector_search` to find other connectors and `muse.skill_search` to find related skills.

- If nothing here fits, look on the web for a maintained API or MCP server and set it up with [Custom Connectors and MCPs](/opt/muse/skills/custom-connector-setup/SKILL.md), or build a custom connector.

## Alternatives for better results

- Offer an archive, hide, or move to trash option beside the delete option when you ask, so the user can clear a surface without losing the work.

- Prepare a written candidate list for removal and let the user strike items from it, which turns a vague cleanup into a reviewed list.

- Split a large cleanup into one small reversible batch first, show the result, and continue only after the user confirms the reading was right.
