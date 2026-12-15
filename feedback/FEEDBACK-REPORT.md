# Feedback Report

Collected for the separate skills model. Sessions do not change skills. They follow tutorial-studio and record feedback here.

## 2026-12-14 Ramin

- Markers must work. Never go past text while reading a previous sentence. Marker follows sentence start, commas, semicolons, colons. Works with figures and equations, each term separately, figures explained. Marker moves with audio carefully, never jumps. Chronological order, never talk about a thing before explaining it. Highlight sentences using markers.
- Equation dropdown under each equation, minimized by default. Figure dropdown the same. Policy Gradients is the reference.
- Second narrator real conversation based on topic and complexity, never yes or no check-ins. Marker clear about what the question asks.
- Skills clear, structured, references, not giant, not story paragraphs, no contradictions. Plan properly with multiple agents and adversarial rounds. No patching, unified cohesive design.
- Whenever Ramin asks a question it means plan properly.
- Do not change skills. Collect feedback into this report in the repo. Separate model handles skills.
- No pushing until Ramin tells us.
- Sessions take their time and read new skills and structure carefully.

## Skill discrepancies found reading tutorial-studio
- Page contract MOD-1 names demo folder tools/*.js, SKILL.md and stage 03 name scripts/*.js.
- ENV.md repo root is a macOS path, not this VM.

## 2026-12-15 equations dropdown consistency
Every tutorial across all categories must follow same exact consistent format as RL tutorials. Every equation, figure, and code block follows dropdown procedure. Some fixed, some not. Census every tutorial every equation. Other agent works on this from feedback report.

## 2026-12-15 Agents 1 fixwave 11 collect only

- Reasoning-models Equation 1 term spans carry no data key while Equation 2 terms do. This matters once a sidecar exists for that page. It was left for the equations and dropdown consistency work and was not changed in fixwave 11.
- Retool Equation 3 wraps awkwardly at phone width, with a tiny expectation subscript and the clip term pushed to a second line. It was left for the equations and dropdown consistency work and was not changed in fixwave 11.
- Shared chrome stands on all seven Agents 1 pages. The Before you start and On this page toggles sit above every page with On this page starting expanded, the section strip scrolls sideways with the second pill cut at rest, several touch targets sit under the 44 pixel dropdown head standard, stepper aria labels stay static without the current step count, figure dropdowns mostly give the whole before naming parts, several captions restate their figure, and dropdown body type and the smallest SVG text stay small at 360 pixels wide.
- Mrkl loads KaTeX and typesets none. Agents-intro omits the highlight pair and has no code block, which matches its content. Both were carried in fixwave 11.
