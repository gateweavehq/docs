/** Fails a built site when its LLM index or Markdown discovery links are wrong. */
import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { parse } from "parse5";
import { checkLlms } from "./llms.ts";

interface Node {
	nodeName: string;
	childNodes?: Node[];
	attrs?: { name: string; value: string }[];
}

const dist = join(import.meta.dirname, "../dist");
const site = "https://docs.gateweave.com";
const problems = checkLlms(dist);

function headLinks(page: string): Record<string, string>[] {
	const file = join(dist, page, "index.html");
	if (!existsSync(file)) {
		problems.push(`/${page}: built page is missing`);
		return [];
	}
	const document = parse(readFileSync(file, "utf8")) as unknown as Node;
	const root = document.childNodes?.find((node) => node.nodeName === "html");
	const head = root?.childNodes?.find((node) => node.nodeName === "head");
	return (head?.childNodes ?? [])
		.filter((node) => node.nodeName === "link")
		.map((node) => Object.fromEntries((node.attrs ?? []).map(({ name, value }) => [name, value])));
}

for (const [page, markdown] of [
	["track", "/markdown/track/index.md"],
	["track/quickstart", "/markdown/track/quickstart.md"],
] as const) {
	const alternates = headLinks(page).filter(
		(link) =>
			link.rel === "alternate" &&
			(link.type === "text/markdown" || link.href?.includes("/markdown/")),
	);
	const expected = `${site}${markdown}`;
	if (
		alternates.length !== 1 ||
		alternates[0]?.type !== "text/markdown" ||
		alternates[0]?.href !== expected
	) {
		problems.push(`/${page}/: expected exactly one text/markdown alternate to ${expected}`);
	}
	const file = join(dist, markdown.slice(1));
	if (!existsSync(file) || !statSync(file).isFile() || statSync(file).size === 0) {
		problems.push(`/${page}/: Markdown copy is missing or empty: ${markdown}`);
	}
}

const agentAlternates = headLinks("agent-setup").filter(
	(link) =>
		link.rel === "alternate" &&
		(link.type === "text/markdown" || link.href?.includes("/markdown/")),
);
if (agentAlternates.length > 0) problems.push("/agent-setup/: unexpected Markdown alternate");

const describedBy = headLinks("").filter((link) => link.rel === "describedby");
if (describedBy.length !== 1 || describedBy[0]?.href !== `${site}/llms.txt`) {
	problems.push(`/: expected exactly one describedby link to ${site}/llms.txt`);
}

if (problems.length > 0) {
	console.error(
		`llms.txt: ${problems.length} problem(s)\n${problems.map((p) => `  ${p}`).join("\n")}`,
	);
	process.exit(1);
}
console.log("llms.txt: headings, Markdown copies, and head discovery links are valid.");
