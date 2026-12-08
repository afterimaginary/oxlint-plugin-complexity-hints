# oxlint-plugin-complexity-hints

Keep code written by coding agents easy for people to review. An [Oxlint](https://oxc.rs/docs/guide/usage/linter) rule scores each function's cognitive complexity, and when one goes over the max, its one-line message names a change to make, almost always with the score the function reaches; a checker, [`complexity-hints`](docs/setup.md#for-agents), holds the agent only to what its own change is responsible for.

> **Status:** early development: the API may change before 1.0.

## Example

```js
export function shippingCost(order, rates) {
	let total = 0;

	for (const item of order.items) {
		if (item.shippable) {
			if (item.weight > rates.heavyLimit && !order.freeShipping) {
				total += rates.heavy;
			} else if (item.fragile) {
				total += rates.fragile;
			} else {
				total += rates.standard;
			}

			for (const extra of item.extras) {
				if (extra.insured && extra.value > rates.insuranceFloor) {
					total += extra.value * rates.insurance;
				}
			}
		}
	}

	if (order.express) {
		total *= order.international ? rates.expressInternational : rates.express;
	}

	return total;
}
```

`oxlint --format agent` with the `recommended` preset:

```text
src/shipping.js:1:17: error complexity(cognitive-complexity): Function 'shippingCost' at lines 1-27 has cognitive complexity 20, over the max of 15; main contributors: 'if' at line 15 (+4, nested 3 deep), 'if' at line 6 (+3, nested 2 deep), 'for...of' at line 14 (+3, nested 2 deep); fix: move lines 6-18 (the body of the 'if' at line 5) into a new function; it reassigns 'total', which the code around it reads, so have it return the new 'total' and assign it from the call; this one drops to 6 and the new one scores 8.
```

Once the agent makes the change, the next run scores the function again and suggests the next one.

Here it is in a terminal with the published package: the hint, the change it names, and the rule passing ([recording script](docs/demo/demo.tape)).

![Oxlint reports shippingCost at 20 with a hint to move lines 6-18 into a new function; the change is applied as a diff, and Oxlint then passes](docs/demo/demo.gif)

## Quick start

It requires Oxlint 1.83.0 or later, and Node.js `^20.19.0 || >=22.12.0`.

```bash
npm install --save-dev oxlint oxlint-plugin-complexity-hints
```

With [Vite+](https://viteplus.dev), which bundles Oxlint, run `vp add -D oxlint-plugin-complexity-hints` instead.

Turn on the `recommended` preset in `.oxlintrc.json` (the [setup guide](docs/setup.md#configure) shows `oxlint.config.ts`, `vite.config.ts` and the options):

```json
{
	"extends": ["./node_modules/oxlint-plugin-complexity-hints/recommended.json"]
}
```

For Claude Code, add a `PostToolUse` hook to `.claude/settings.json` that runs the checker after each edit, so the agent sees only what its own change is responsible for:

```json
{
	"hooks": {
		"PostToolUse": [
			{
				"matcher": "Edit|Write|Bash",
				"hooks": [
					{
						"type": "command",
						"command": "\"$CLAUDE_PROJECT_DIR\"/node_modules/.bin/complexity-hints --claude-code-hook"
					}
				]
			}
		]
	}
}
```

The [setup guide](docs/setup.md#for-agents) covers what the hook does, gating commits and CI, and what to tell the agent. [`install.md`](install.md) is the same setup written as steps for Claude Code to follow in your project; read it first, then ask Claude Code to follow it.

This repository runs its own checker from source as its agent hook ([`.claude/settings.json`](.claude/settings.json)), so the agents working on it are held to the same rule.

## Evidence

- **The hints keep their promise.** On ESLint, Prettier, Vite and Excalidraw, each of the 318 fixes that states a score was applied mechanically, and every one reached exactly that score ([hint evaluation](docs/evaluation/hints.md)).
- **Following them reaches the max.** Applying the hints one at a time brings 301 of the 319 over-max functions in those codebases to the max; for the rest, the hint ends at a general direction ([simulation](docs/evaluation/strategies.md)).
- **In a pilot, agents made smaller changes with them.** Asked to fix 44 over-max ESLint functions, once under this rule's message and once under a bare score, Claude Sonnet 5.5 succeeded in all 88 runs, so success doesn't tell the two apart; with this rule's message its changes were about a tenth smaller. That is a direction from one run per function, not an effect size, and the run records aren't published, so it can't be checked from this repository ([agent pilot](docs/evaluation/agent-pilot.md)). A benchmark that can separate the messages is [#53](https://github.com/afterimaginary/oxlint-plugin-complexity-hints/issues/53).

## Why

Every function an agent changes still has to be reviewed by people, and the more complex a function, the longer people tend to take to understand it ([Muñoz Barón et al., 2020](https://arxiv.org/abs/2007.12520)). Cognitive complexity measures how hard a function is to read: each `if`, loop or `catch` adds a point, plus one more for each level it is nested. Scores match `eslint-plugin-sonarjs`, which is also what SonarQube reports for JavaScript, so they are the numbers SonarQube users already know; differential and fuzz tests compare the two. Like it, this rule departs from SonarSource's [Cognitive Complexity whitepaper](https://www.sonarsource.com/docs/CognitiveComplexity.pdf) in three main ways: `||` and `??` sequences aren't counted, recursion isn't counted, and closures and other nested functions are scored on their own instead of adding to the function around them. The [rule docs](docs/rules/cognitive-complexity.md#deviations-from-the-whitepaper) list every difference, including one rare case, a function used directly as a branch, where this rule keeps the whitepaper's score because SonarJS miscounts it; [ADR-0002](docs/decisions/0002-scores-match-sonarjs.md) gives the reasoning. It's a proxy, with the [limits](#limits) that implies.

Oxlint gives a plugin's diagnostic one line: no help text, no docs URL. A bare "complexity 20 > 15" leaves an agent guessing which part to change, so this rule's message names the main contributors and one concrete change, with the score the function reaches once it's made.

## Limits

- **Cognitive complexity is a proxy.** Across about 24,000 understandability evaluations of 427 snippets, it correlates with how long people take to understand code and how understandable they rate it, with mixed results for whether they understand it correctly ([Muñoz Barón et al., 2020](https://arxiv.org/abs/2007.12520)). It predicts understandability about as well as older measures such as lines of code and cyclomatic complexity, not better ([Lavazza et al., 2023](https://doi.org/10.1016/j.jss.2022.111561)). A function under the max isn't necessarily easy to read, and one over it isn't always worth changing.
- **Moving code has a cost.** Moving a region into a new function leaves both functions scoring less than the original, but the reader now follows the logic across two of them. A guard clause has no such reading cost, so the rule suggests one whenever it alone brings the function to the max.
- **The score is checked, not the behavior.** The hint evaluation checks that each fix reaches the scores it states and still parses. Whether the change preserves behavior is up to the agent and the project's tests.
- **The agent setup targets Claude Code.** The hook and the instructions in the [setup guide](docs/setup.md#for-agents) are tested only with Claude Code.
- **Oxlint's JS plugin API is in alpha.** Oxlint's [JS plugins](https://oxc.rs/docs/guide/usage/linter/js-plugins.html) are under active development and not subject to semver, so an Oxlint upgrade can break the plugin before a fix ships here.

## How this was built

Coding agents (Claude Code) wrote most of the code and tests, working through a roadmap of [issues](https://github.com/afterimaginary/oxlint-plugin-complexity-hints/issues?q=is%3Aissue) one pull request at a time; their commits name the agent as co-author. The maintainer wrote the brief and made the design decisions, recorded as [ADRs](docs/decisions/); read the plans, the review agents' findings and the riskier code; and stepped in on anything hard to undo. Most pull requests record a review by a separate agent and what was done about its findings, the maintainer merged every one, and each npm release waits for a maintainer's 2FA approval.

## Development

Requires [Vite+](https://viteplus.dev) (`vp`).

```bash
vp install
vp run ready
```

`vp run ready` formats, lints, type-checks and runs the tests. `vp run verify` adds the build and checks on the built package, and runs on every pull request.

See [CONTRIBUTING.md](CONTRIBUTING.md) for how to propose changes, the [setup guide](docs/setup.md) for configuration and the checker, the [specs](docs/specs/) for exactly how scores and messages are produced, and [`docs/decisions/`](docs/decisions/) for the reasoning behind the project's scope.

## License

[MIT](LICENSE)
