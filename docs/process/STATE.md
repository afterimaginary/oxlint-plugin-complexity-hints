# Project State

**Goal:** An Oxlint plugin that keeps code written by coding agents easy for people to review: it scores cognitive complexity, and tells the agent exactly how to fix an over-complex function without reaching outside its change.

## Where We Are

`complexity/cognitive-complexity` scores every function as specified in `docs/specs/scoring.md`, matching `eslint-plugin-sonarjs` except for the documented whitepaper deviations, which differential and fuzz tests check. Over the max, it reports a single-line message, specified in `docs/specs/diagnostics.md`, that names the lines the function spans, the main contributors and one fix with the score it reaches: a guard clause when it alone brings the function to the max, or else whichever of the guard and a region to move into a new function leaves the lower score, with what stands in the way of moving it (ADR-0005). Every hint that states a score is checked against it: `tests/hint-promises.test.ts` applies each fix in the CLI fixtures, and `vp run evaluate-hints` applies all 318 on four pinned open-source repositories, where every one reaches exactly the scores it promised (`docs/evaluation/hints.md`). `vp run simulate-hints` plays the lint loop on the same code to compare how the rule chooses between a guard clause and a move (`docs/evaluation/strategies.md`): "guard if enough" reaches the max in fewer lint rounds than "guard first" (89 against 144 where they differ), at the cost of a few more extracted functions. An agent pilot (`docs/evaluation/agent-pilot.md`) gave Claude Sonnet 5.5 44 ESLint functions under this rule's message and under a bare score: every run succeeded either way, and with this rule's message the changes were about a tenth smaller. It also found that agents often edit through Bash. `complexity-hints` (ADR-0006, `docs/specs/scoped-checker.md`) runs Oxlint on a change and reports only the over-max functions the change touched, blocking when the fix points into the change too. The setup guide (`docs/setup.md`) runs it from a Claude Code `PostToolUse` hook on Edit, Write and Bash (`complexity-hints --claude-code-hook`), gates commits and CI with it, and gives guidance for agent instructions; `install.md` walks an agent through all of it. The README leads with an example and a quick start, then the evidence, the limits and how the project was built; configuration and the agent setup are in `docs/setup.md`.

The project has launched: the repository is public, `main` requires `verify`, and 0.1.0 is on npm with provenance. Releases follow ADR-0007: a GitHub release's tag is the version, CI stages it through npm's trusted publishing, and a maintainer approves it with 2FA. Next is the "After launch" milestone.

## Features

- [x] `complexity/cognitive-complexity` rule
- [x] Single-line, actionable diagnostics (#7)
- [x] `recommended` preset (#12)
- [x] Every hint kind's promise checked, in `verify` and on real code (#40)
- [x] Hint strategy chosen by simulation and an agent pilot (#41, #42, #43)
- [x] Scoped checker that reports only what a change is responsible for (#44)
- [x] Agent setup: per-edit hook, commit gate and instructions (#45)
- [x] Published to npm as `oxlint-plugin-complexity-hints` (#19)

## Recently Done

- After 0.1.0: a small published declaration, the rule's message template shared with the checker, `complexity-hints` exiting 2 on the default branch with nothing to check, a shorter README with `docs/setup.md`, and agent notes moved to `docs/process/`
- 0.1.0 released to npm, staged by CI through trusted publishing and approved with 2FA (#19)
- Repository public, with private vulnerability reporting, secret scanning and `verify` required on `main` (#20)
- The Claude Code hook is now one command, `complexity-hints --claude-code-hook`, and `install.md` walks an agent through setting everything up, linked from the top of the README
- README, package and repository descriptions lead with reviewable agent changes and the evaluations' results (#46)

## Up Next

1. Agent benchmark on feature tasks (#53)
2. Optional cleanup within a size budget (#47)
3. Performance benchmark and budget (#17)

## Needs Your Decision

Nothing right now.

## Notes

- Public-facing repository (see `CONTRIBUTING.md`): issues, PRs and commits must be presentable, with no personal identifiers.
- Work order: "Reviewable agent changes" (#38 to #46), then "Launch" (#19, #20), then "After launch" (#17, #47). Within a milestone, take the lowest-numbered issue whose dependencies (listed in each issue) are closed.
- Every hint states the score it reaches, and `tests/hint-promises.test.ts` checks that promise. A new hint kind ships only with that check.
- The agent setup (hook, guidance, pilot) targets and is tested with Claude Code only, as the README says. Other agents are to be revisited later.
- Agents stay within their change: diagnostics outside it don't block by default (#44), and refactoring goes in its own behavior-preserving commit (#45).
