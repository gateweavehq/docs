/** Fails a built site when its LLM index or Markdown discovery links are wrong. */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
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

function htmlPages(directory = dist, prefix = ""): string[] {
	const pages: string[] = [];
	for (const entry of readdirSync(directory, { withFileTypes: true })) {
		if (entry.isDirectory()) {
			pages.push(
				...htmlPages(join(directory, entry.name), prefix ? `${prefix}/${entry.name}` : entry.name),
			);
		} else if (entry.name === "index.html") {
			pages.push(prefix);
		}
	}
	return pages;
}

function parsePage(page: string): Node | undefined {
	const file = join(dist, page, "index.html");
	if (!existsSync(file)) {
		problems.push(`/${page}: built page is missing`);
		return undefined;
	}
	return parse(readFileSync(file, "utf8")) as unknown as Node;
}

function attrs(node: Node): Record<string, string> {
	return Object.fromEntries((node.attrs ?? []).map(({ name, value }) => [name, value]));
}

function headLinks(page: string): Record<string, string>[] {
	const document = parsePage(page);
	const root = document?.childNodes?.find((node) => node.nodeName === "html");
	const head = root?.childNodes?.find((node) => node.nodeName === "head");
	return (head?.childNodes ?? [])
		.filter((node) => node.nodeName === "link")
		.map((node) => attrs(node));
}

function elements(page: string, nodeName: string): Record<string, string>[] {
	const found: Record<string, string>[] = [];
	const walk = (node: Node) => {
		if (node.nodeName === nodeName) found.push(attrs(node));
		for (const child of node.childNodes ?? []) walk(child);
	};
	const document = parsePage(page);
	if (document) walk(document);
	return found;
}

function markdownCopies(directory = join(dist, "markdown"), prefix = "markdown"): string[] {
	if (!existsSync(directory)) return [];
	const copies: string[] = [];
	for (const entry of readdirSync(directory, { withFileTypes: true })) {
		const path = `${prefix}/${entry.name}`;
		if (entry.isDirectory()) copies.push(...markdownCopies(join(directory, entry.name), path));
		else if (entry.name.endsWith(".md")) copies.push(path);
	}
	return copies;
}

function canonicalTwin(copy: string): string {
	const page = copy.slice("markdown/".length, -".md".length);
	return page.endsWith("/index") ? `${page.slice(0, -"/index".length)}.md` : `${page}.md`;
}

for (const copy of markdownCopies()) {
	const twin = canonicalTwin(copy);
	const copyPath = join(dist, copy);
	const twinPath = join(dist, twin);
	if (!existsSync(twinPath)) {
		problems.push(`/${copy}: canonical Markdown twin is missing: /${twin}`);
	} else if (readFileSync(copyPath, "utf8").trim() !== readFileSync(twinPath, "utf8").trim()) {
		problems.push(`/${twin}: canonical Markdown twin differs from /${copy}`);
	}
}

for (const page of htmlPages()) {
	const markdown = page ? `/${page}.md` : "/index.md";
	const alternates = headLinks(page).filter(
		(link) => link.rel === "alternate" && link.type === "text/markdown",
	);
	const expected = `${site}${markdown}`;
	if (
		alternates.length !== 1 ||
		alternates[0]?.type !== "text/markdown" ||
		alternates[0]?.href !== expected
	) {
		problems.push(
			`${page ? `/${page}/` : "/"}: expected exactly one text/markdown alternate to ${expected}`,
		);
	}
	const file = join(dist, markdown.slice(1));
	if (!existsSync(file) || !statSync(file).isFile() || statSync(file).size === 0) {
		problems.push(`${page ? `/${page}/` : "/"}: Markdown twin is missing or empty: ${markdown}`);
	}
	const copyButtons = elements(page, "button").filter(
		(button) => button["data-doc-markdown"] === markdown,
	);
	if (copyButtons.length !== 1) {
		problems.push(
			`${page ? `/${page}/` : "/"}: expected exactly one Copy as Markdown control for ${markdown}`,
		);
	}
}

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
console.log("llms.txt: headings, Markdown twins, discovery links, and copy controls are valid.");
