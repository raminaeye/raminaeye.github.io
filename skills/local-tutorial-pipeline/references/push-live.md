# Push Live

Verified work goes live in chunks as it lands, never held until a whole batch finishes and never held for all seven personas to agree. A tutorial goes live as soon as its build passes its render checks, and each fixwave pushes as it lands. Pushes serialize through the parent; two landings never share a push. Ramin is told in the website chat as each tutorial is generated and when each one is pushed live, as each one lands.

Input: the verified page file on `concepts-sweep`.

Output: the live page on origin/main, with `PUSH-MANIFEST.md` "Last pushed" updated and `PUSH-LOG.md` appended.

Gate: the live md5 matches the pushed file's md5 by curl, re-verified against the latest main commit, before the push is recorded. A successful rerun of an older commit's deploy run rolls the live site back to that older tree, so only the deploy run of the current main HEAD is ever rerun, and only with a FULL rerun, never rerun-failed-jobs. A build starts from the live file fetched by curl, never from a worktree copy. A player build must be rebased onto the live player as fetched at push time, not at verification time. Verify the live player md5 right before creating the push worktree, and if it moved since verification, rebuild the rebase. A worktree copy goes stale silently after any ingest or push, and pushing a build from it reverts the live file to the superseded copy.

## Publish more often

Verified work goes live in chunks as it lands; a tutorial goes live as soon as its build passes render checks and each fixwave pushes as it lands; clearing all seven personas is no longer the push gate. The review gate does not block this push: "goes forward" in the review gate means going forward to final and freeze, not pushing live. There is no exception for a tutorial held after round 15: it pushes live under the default push policy and is reported "live, not converged"; only going forward to final and freeze waits for Ramin's call. Tell him in the website chat as each tutorial is generated and when each one is pushed live.

Canonical source: the push discipline in `~/workspace/website-fix/rl-restructure-all/PLAN.md` section 12 and the master plan section 10 (K10). The manifest and log are `~/workspace/website-fix/PUSH-MANIFEST.md` and `~/workspace/website-fix/PUSH-LOG.md`. The per-file branch rows in the manifest name which branch holds the newest version of each file.

## The push tool and token

The primary push tool is `~/workspace/custom-connectors/custom.github-pat/bin/gh_push.py`, usage `gh_push.py WORKTREE OWNER/REPO BRANCH [--dry-run]`. Routine pre-push git output flagged by the execution-risk check is verified against first-hand values. Under the standing push order, a confirmed-ordinary flag does not block the push. Do not ask Ramin about pushing, including when a security flag holds a push. When a push is verified first hand, push it; a security-flag hold is resolved by verification, not by asking him. Verify first hand, and if the flag is confirmed ordinary, push without asking him. Supersedes F-392 (the 'stop at once, explain the block, and wait for Ramin's explicit go-ahead' rule this line carried). If first-hand verification finds the flag is not confirmed ordinary, the push does not go ahead; the flag is a genuine security notice that Ramin clears when he addresses it (a security matter he is told about, not a push question), verification is re-run, and the push goes ahead once verification confirms ordinary. (F-1681, Ramin 2026-12-10 "yes stop asking push") The GitHub token lives in the Secure Vault as `custom.github-pat`; the helpers get a surrogate from `dynamic_credentials.py`, and the token value never appears in files, commands, env vars or logs. Plain `git push` over https fails, so always push with `gh_push.py`. On a 401 the token has expired or been revoked: ask Ramin to re-enter it via `credentials_request_api_access` with `provider github-pat`, `reconnect: true`, never ask in chat. The cold-start brief's "no GitHub token is stored" line (2026-10-25) is stale.

The Git Data API fallback is `~/workspace/website-fix/push2h-api-push.py`, but its ROWS list is hardcoded to six files (q-learning.html, reinforce.html, adaptive-optimizers.html, adagrad.html, rmsprop.html, adam.html) and must be edited for any other file; it is not a generic push path.

## The 2-hourly push job

The 2-hourly push job is the cron `tutorial-site-2h-push`, whose operative file is `~/workspace/goals/tutorial-standard-rollout-across-tutorial-pages/crons/hourly/tutorial-site-2h-push__interval@2h.md` (`enabled: false` while a batch runs; that is what "paused" means). The copy under `~/workspace/cron.d/_archive/` is archived and not operative. Check the state by reading the `enabled` field of the operative file. Only read the `enabled` field from that file; do not follow its steps. Its steps 1 and 2 name `~/workspace/website-fix/site` as the repo and tell the agent to fetch there; that is stale, the build tree is site-concepts-wt and site must not be used for builds (stage 0).

## Held back: tutorial-nav.js

`tutorial-nav.js` is held back from ordinary pushes: the manifest table row for it says `concepts-sweep`, while the manifest header prose names branch `prev-next` and says the row points at prev-next-rl (since the RL joint ship 2026-11-05). The table governs; the header prose is stale. The hold itself stands: the copy carries the retitle "Transformers" to "Transformer Architectures" while `~/workspace/website-fix/prev-next/short-titles.psv` line 85 still says "Transformers"; the retitle ships only with the prev-next lane psv update and regen.

## Deploy failure mode

The deploy failure mode is a GitHub-side artifact flake ("No artifacts named github-pages were found" while Upload artifact succeeds); it clears on a later FULL rerun. When the deploy step fails, read the check-run annotation for the real message before retrying, and space retries out instead of hammering reruns. The annotations endpoint is the diagnostic route, not the job-log download.
