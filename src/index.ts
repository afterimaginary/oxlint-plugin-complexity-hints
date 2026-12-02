import type { Plugin } from "@oxlint/plugins";
import cognitiveComplexity from "./rules/cognitive-complexity.ts";

/**
 * The plugin as its published declaration types it. Oxlint loads it by name, so the full
 * rule types (`Plugin` in `@oxlint/plugins`, a devDependency) are left out: inlined, they would
 * add about 145 KB to the declaration.
 */
interface ComplexityHintsPlugin {
	meta: { name: "complexity" };
	rules: { "cognitive-complexity": object };
}

const plugin = {
	meta: { name: "complexity" },
	rules: { "cognitive-complexity": cognitiveComplexity },
} satisfies Plugin;

export default plugin as ComplexityHintsPlugin;
