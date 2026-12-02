# Setup

How to configure the rule, and how to set up the checker for a coding agent. The [README](../README.md#quick-start) has the short version.

## Configure

The `recommended` preset turns on `complexity/cognitive-complexity` at its default max of 15, and Oxlint's `max-params` at 5. Use whichever config file the project already has.

`.oxlintrc.json`:

```json
{
	"extends": ["./node_modules/oxlint-plugin-complexity-hints/recommended.json"]
}
```

`oxlint.config.ts`:

```ts
import { defineConfig } from "oxlint";
import recommended from "oxlint-plugin-complexity-hints/recommended";

export default defineConfig({
	extends: [recommended],
});
```

`vite.config.ts`, for `vp lint`:

```ts
import { defineConfig } from "vite-plus";
import recommended from "oxlint-plugin-complexity-hints/recommended";

export default defineConfig({
	lint: {
		extends: [recommended],
	},
});
```

To use the rule without the preset, load the plugin and turn the rule on:

```json
{
	"jsPlugins": ["oxlint-plugin-complexity-hints"],
	"rules": {
		"complexity/cognitive-complexity": "error"
	}
}
```

The plugin registers itself as `complexity`. If a project already loads another JS plugin under that name, load this one under an alias, and use the alias as the rule's prefix. The preset loads the plugin under its own name, so use this form instead of the preset, and turn on `max-params` yourself if you want it:

```json
{
	"jsPlugins": [{ "name": "complexity-hints", "specifier": "oxlint-plugin-complexity-hints" }],
	"rules": {
		"complexity-hints/cognitive-complexity": "error"
	}
}
```

## Options

| Option | Type               | Default | Meaning                                              |
| ------ | ------------------ | ------- | ---------------------------------------------------- |
| `max`  | integer, 0 or more | `15`    | A function is reported when its score is over `max`. |

To change it, set the rule after `extends`:

```json
{
	"extends": ["./node_modules/oxlint-plugin-complexity-hints/recommended.json"],
	"rules": {
		"complexity/cognitive-complexity": ["error", { "max": 20 }]
	}
}
```

What counts toward the score, how it differs from the whitepaper, why there is no cyclomatic rule, and what the preset leaves out: see the [rule docs](rules/cognitive-complexity.md).

## For agents

**Claude Code only, for now.** The hook, the guidance below and the agent pilot that informed them are written for and tested with Claude Code. The checker is a plain command that any agent or hook can run, but other agents' setups aren't documented or tested yet.

**Check each change as the agent makes it.** The package's `complexity-hints` command runs the project's Oxlint on what changed since the branch left the default branch, and reports only what the change is responsible for: a function the change touches, when the change also touches the code the diagnostic's fix points at. Functions the change didn't touch aren't reported, so the agent isn't pulled into refactoring code outside its task. In Claude Code, a `PostToolUse` hook in `.claude/settings.json` runs it after each edit:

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

With `--claude-code-hook`, the checker:

- checks the file an `Edit` or `Write` call changed, or the files a `Bash` command changed, when they're in the project; any other call passes;
- exits 2 when something blocks, which passes the diagnostics back to the agent;
- fails with another exit code when the check can't run, for example with no default branch to compare against or the package not installed: the user sees the error, and the agent isn't blocked;
- runs `vp lint` in a Vite+ project, and `oxlint` otherwise.

Claude Code lists the files a `Bash` command changed from version 2.1.269, and without any setting only in auto and `bypassPermissions` modes. For every mode, set `"bashEditDiffEnabled": true` in your user settings (`~/.claude/settings.json`), since a `true` in a project's settings doesn't count, or `CLAUDE_CODE_BASH_EDIT_DIFF=1` for a session. [The spec](specs/scoped-checker.md) has the checker's options and output.

**Gate the commit too.** Run `npx --no complexity-hints` before each commit or in CI: it exits 1 when something blocks, and `--no` keeps `npx` from fetching a package of that name when the project's own isn't installed. In a `pull_request` workflow, CI needs the history back to the merge base, the project's dependencies, and the base named:

```yaml
- uses: actions/checkout@v7
  with:
    fetch-depth: 0
- uses: actions/setup-node@v7
- run: npm ci
- run: npx --no complexity-hints --base origin/${{ github.base_ref }}
```

**Tell the agent how to respond.** For example, in `CLAUDE.md` or `AGENTS.md`:

- Keep refactoring within the change. Leave over-max functions outside it alone unless the task covers them.
- When the change pushes a function over the max, or touches one already over it, first restructure that function in a behavior-preserving commit of its own, then make the change, so each can be reviewed on its own.
- Don't raise `max` or add `oxlint-disable` comments. Each diagnostic names a change to make instead: almost always a concrete one, with the score it reaches, and otherwise a general direction, such as splitting the code around a line into smaller functions.

By default, a function the change touches isn't blocked when its fix points at lines the change didn't touch: run by hand, the checker lists it as a note. `--strict` blocks it too.

**Parallel agents need their own worktrees.** The change is everything in the working tree since the base, whoever made it, so agents editing one checkout at once are each held to the others' edits.
