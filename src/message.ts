// The `cognitive-complexity` message, defined once: the rule fills in the template, and
// the checker reads its output with the pattern built from that same template, so a
// change of wording can't silently stop the checker from finding the spans it needs.
// See docs/specs/diagnostics.md.

/** The rule's message template, one line. */
export const TOO_COMPLEX =
	"{{label}} at {{lines}} has cognitive complexity {{total}}, over the max of {{max}}; main contributors: {{contributors}}; fix: {{fix}}.";

// What each placeholder matches when the message is read back. The label is free text,
// so it is greedy: the lines are the last `at line(s)` before the stable part.
const FIELDS: Record<string, string> = {
	label: ".*",
	lines: String.raw`lines? (?<first>\d+)(?:-(?<last>\d+))?`,
	total: String.raw`\d+`,
	max: String.raw`\d+`,
	contributors: ".*?",
	fix: "(?<fix>.*)",
};

function field(name: string): string {
	const pattern = FIELDS[name];

	if (pattern === undefined) {
		throw new Error(`no pattern for the message placeholder {{${name}}}`);
	}

	return pattern;
}

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);

/** Matches a message the template produced, capturing the function's lines and the fix. */
export const TOO_COMPLEX_PATTERN = new RegExp(
	`^${TOO_COMPLEX.split(/\{\{(\w+)\}\}/)
		.map((part, index) => (index % 2 === 0 ? escape(part) : field(part)))
		.join("")}$`,
);
