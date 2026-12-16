# Feedback Report

Collected for the separate skills model. Sessions do not change skills. They follow `skills/tutorial-studio/SKILL.md` and record new feedback here.

_Processed through 2026-12-15 evening: fixed in shared player (`walkthrough-player.js?v=20261216b`) and `skills/tutorial-studio/`:_
- _Inline-math spoken-weight timing in `sentenceTextMap`, `derivedSentenceUnit`, and `punctAnchorFor` (fixes fast marker racing on math-heavy lines like `dueling-dqn`)._
- _Exact DOM-Range code-band measurement + `step_list` ordinal band stepping (fixes `dueling-dqn` code notes 1, 2, 3 alignment)._
- _Mobile auto-scroll fix (tapping no longer kills `state.following`; only vertical drags >14px outside `.wt-ui` pause following)._
- _Music picker Mute/Unmute toggle (and minimize closes music picker)._
- _Cold-seek replay of latest numeric `toolStep` before highlighting later string `partAnchors` (`mrkl`)._
- _Fail-closed anchor-collapse guard in `build_sidecar.py` (preserves `sentenceAnchors` / fails loudly on >20% drop)._
- _`refresh_fingerprint.py` now updates `podcasts/manifest.json` (`source_fingerprint` + `sidecar_sha256`)._
- _`audit_transcript.py` `TR-PERS` rule banning possessive `"my repo"` / `"my banana collector"` / Udacity mentions._
- _Stage 09 `09-publish.md` aligned with single-branch `main` + `git pull --rebase` workflow._

## Open Feedback (Still To Do)

### Collect-only for Skills / Site-wide Sweeps
1. **Equation & figure dropdown consistency sweep across all 193 tutorials:** `rl-policy-gradients`, `ppo`, and the 7 `agents` tutorials are Gen-4 `.eq-drop`; 184 legacy tutorials still need `autofix_page.py --apply` + `refresh_fingerprint.py --apply` (tracked in `feedback/FIX-BACKLOG.md`).
2. **Dueling DQN page-local visual fixes:** Figure 5 plain-text `V` -> math-formatted with per-term color; large messy figure -> compact horizontal subplot grid (tracked in `feedback/FIX-BACKLOG.md`).
3. **11 RL pages missing equation term segments:** `alphazero`, `constitutional-ai`, `dpo`, `dreamer`, `grpo`, `multi-agent-rl`, `reward-models`, `rl-alignment`, `rl-model-based`, `rlaif`, `rlhf` (tracked in `feedback/FIX-BACKLOG.md`).
4. **7 RL pages needing manifest/sidecar hash refresh:** `double-dqn`, `sac`, `grpo`, `reward-models`, `rlaif`, `rlhf`, `muzero` (run `refresh_fingerprint.py <slug> --apply` once content lane pauses).

### Kurama / Content & Audio Lanes (Owned by Content Agent)
- Dueling DQN section 7 removed-table audio cut + remove `"my"` mentions in segs 104, 138; push & verify.
- Heavy token generation queues (LLM lane, SSL/Generative/Efficiency lane, Audio/Multitask lane, NotebookLM episodes, Cloudflare R2 batch uploads, load/whisper serial queue enforcement).
- Agents 1 round 12 verification & fingerprint refresh on 5 edited pages.
- Coordination protocol (`RESPONSIBILITIES.md`, claim files, learn-run attribution ledger).
