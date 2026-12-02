<!--VITE PLUS START-->

# Using Vite+, the Unified Toolchain for the Web

This project is using Vite+, a unified toolchain built on top of Vite, Rolldown, Vitest, tsdown, Oxlint, Oxfmt, and Vite Task. Vite+ wraps runtime management, package management, and frontend tooling in a single global CLI called `vp`. Vite+ is distinct from Vite, and it invokes Vite through `vp dev` and `vp build`. Run `vp help` to print a list of commands and `vp <command> --help` for information about a specific command.

Docs are local at `node_modules/vite-plus/docs` or online at https://viteplus.dev/guide/.

## Built-in Commands vs Scripts

`vp <name>` runs a built-in command. `vp run <name>` runs a `package.json` script or a `vite.config.ts` task. Scripts cannot overwrite built-ins, so `vp dev` and `vp run dev` may do different things. Check `package.json` and `vite.config.ts` first, and run `vp run <name>` when the project defines a script or task with that name.

## Tool Versions

Run `vp toolchain` to show versions and relationships in the active Vite+
release. Add a tool name to select part of the graph. For example, run
`vp toolchain vite`. Use `--global` to ignore the local `vite-plus` package. Use
`vp why <package>` to show the package-manager dependency graph.

## Review Checklist

- [ ] Run `vp install` after pulling remote changes and before getting started.
- [ ] Run `vp check` and `vp test` to format, lint, type check and test changes.
- [ ] Check if there are `vite.config.ts` tasks or `package.json` scripts necessary for validation, run via `vp run <script>`.
- [ ] If setup, runtime, or package-manager behavior looks wrong, run `vp env doctor` and include its output when asking for help.

<!--VITE PLUS END-->

## Verification

- Before `/refine`: `vp run ready`
- The full suite, `vp run verify`, runs as the PR's required `verify` check. Do not run it locally unless you are changing it or reproducing a failure.

## Project notes

- **Published source imports `@oxlint/plugins`, not `vite-plus/lint/plugins`.** The package must work for consumers using plain Oxlint. A `src/**` override in `vite.config.ts` turns off `vite-plus/prefer-vite-plus-imports` and bans `vite-plus` imports, because the edit hook's `vp check --fix` otherwise rewrites them.
- **The plugin lints itself.** `vite.config.ts` loads it from local source (`./src/index.ts`), not the published package, and enables `complexity/cognitive-complexity` at the default max. The post-edit hook reports its diagnostics like any other lint error. It lists the rule rather than extending the `recommended` preset, because the preset loads the plugin by package name, which needs a built `dist/`, and `verify` lints before it builds.
- **The agent hook runs the checker from source.** `.claude/settings.json` runs `src/checker/cli.ts --claude-code-hook` after Edit, Write and Bash, as the README tells users to, so an over-max function a change is responsible for blocks like it would for them.
- **Agent notes live in `docs/process/`.** The project state is `docs/process/STATE.md` and the memories are in `docs/process/memories/`, out of the repository root, so read and update them there wherever the shared instructions say `STATE.md` or `.memories/`.
