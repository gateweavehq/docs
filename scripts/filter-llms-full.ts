/**
 * The not-found page is in the docs collection because Starlight builds the site's 404 from it,
 * but it is not documentation: an LLM reading `llms-full.txt` should never meet it. The plugin's
 * `exclude` covers only `llms-small.txt`, so after the build this drops the page's section — from
 * its `# Page not found` heading to the next page's heading — out of the built file.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const file = join(import.meta.dirname, "../dist/llms-full.txt");
const source = readFileSync(file, "utf8");
const lines = source.split("\n");
const start = lines.findIndex((line) => line === "# Page not found");
if (start !== -1) {
	let end = lines.length;
	for (let index = start + 1; index < lines.length; index++) {
		if (lines[index]?.startsWith("# ")) {
			end = index;
			break;
		}
	}
	// The blank runs around a page boundary collapse to the boundary itself.
	lines.splice(start, end - start);
	writeFileSync(file, lines.join("\n").replace(/\n{4,}/g, "\n\n\n"));
	console.log("llms-full.txt: the not-found page is out.");
} else {
	console.log("llms-full.txt: no not-found page found, nothing to do.");
}
