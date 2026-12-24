// The built pages: every table in a page's content sits directly in its scroll wrapper, and no
// table carries a role of its own. A table with role="region" is no longer a table to a screen
// reader.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../dist/", import.meta.url));
const problems: string[] = [];
let tables = 0;

function pages(dir: string): string[] {
	return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
		const path = join(dir, entry.name);
		if (entry.isDirectory()) return pages(path);
		return entry.name.endsWith(".html") ? [path] : [];
	});
}

for (const page of pages(root)) {
	const html = readFileSync(page, "utf8");
	for (const match of html.matchAll(/<table\b[^>]*>/g)) {
		const at = match.index ?? 0;
		tables += 1;
		if (/\srole=/.test(match[0])) problems.push(`${page}: a table has a role of its own`);
		if (!html.slice(Math.max(0, at - 40), at).endsWith('<div class="table-scroll">')) {
			problems.push(`${page}: a table is not in its scroll wrapper`);
		}
	}
}

if (tables === 0) problems.push("no table found: the check is reading the wrong pages");
if (problems.length > 0) {
	console.error(problems.join("\n"));
	process.exit(1);
}
console.log(`tables: all ${tables} are in a scroll wrapper and carry no role.`);
