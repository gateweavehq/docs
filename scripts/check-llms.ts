/** Fails a built site when its LLM index or Markdown discovery links are wrong. */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fromMarkdown } from "mdast-util-from-markdown";
import { toString as textOf } from "mdast-util-to-string";
import { parse } from "parse5";
import { visit } from "unist-util-visit";
import { checkLlms } from "./llms.ts";
import { products } from "./products.ts";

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

function elements(page: string, ...names: string[]): Record<string, string>[] {
	const found: Record<string, string>[] = [];
	const walk = (node: Node) => {
		if (names.includes(node.nodeName)) found.push(attrs(node));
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

function checkHomeMarkdown(file: string) {
	const markdown = readFileSync(file, "utf8");
	const links = new Set<string>();
	visit(fromMarkdown(markdown), (node, _index, parent) => {
		if (node.type === "link") {
			links.add(node.url);
			if (node.url === "/index.md" && textOf(node) === "View as Markdown") {
				problems.push("/index.md: leaked View as Markdown control");
			}
		}
		if (node.type === "text" && parent?.type !== "strong") {
			for (const label of ["Copy as Markdown", "Copy prompt for an AI agent"]) {
				if (node.value.includes(label)) problems.push(`/index.md: leaked ${label} control`);
			}
		}
	});
	for (const link of [
		...products.map(({ key }) => `/${key}/`),
		"https://github.com/gateweavehq",
		"/agent-setup/",
		"/llms.txt",
		"/llms-full.txt",
		"/llms-small.txt",
	]) {
		if (!links.has(link)) problems.push(`/index.md: missing content link to ${link}`);
	}
	for (const content of [
		"## What do you want to do?",
		"## How the products fit together",
		"## Connect your AI agent",
		"claude mcp add --transport http gateweave-track https://track.gateweave.com/mcp",
		"## Latest releases",
		"## More ways to use these docs",
		"**View as Markdown** and **Copy as Markdown**",
		"page-specific **Copy prompt** action.",
		"Track, Agents, Mail and Guard have MCP servers",
	]) {
		if (!markdown.includes(content)) problems.push(`/index.md: missing content ${content}`);
	}
	for (const pageOnly of ["[Section titled", "#tab-panel"]) {
		if (markdown.includes(pageOnly)) problems.push(`/index.md: leaked ${pageOnly}`);
	}
}

function checkAgentSetupMarkdown(file: string) {
	const markdown = readFileSync(file, "utf8");
	if (markdown.includes("Copy prompt for an AI agent")) {
		problems.push("/agent-setup.md: leaked Copy prompt for an AI agent control");
	}
	for (const content of [
		"# Agent setup",
		"## Read the right context",
		"## Choose the product or command",
		"| Create a Track deployment",
		"`gateweave deploy track`",
		"NO_DNA=1 npx --yes gateweave@",
	]) {
		if (!markdown.includes(content)) problems.push(`/agent-setup.md: missing content ${content}`);
	}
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
	} else if (page === "") {
		checkHomeMarkdown(file);
	} else if (page === "agent-setup") {
		checkAgentSetupMarkdown(file);
	}
	for (const control of elements(page, "div", "p")) {
		if (
			control.class?.split(/\s+/).some((name) => name === "doc-actions" || name === "source") &&
			!("data-pagefind-ignore" in control)
		) {
			problems.push(`/${page}: Pagefind includes documentation controls or source information`);
		}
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

if (elements("", "a").filter((link) => link.href === "/index.md").length !== 1) {
	problems.push("/: expected exactly one View as Markdown link to /index.md");
}
if (elements("", "button").filter((button) => button["data-agent-prompt"]).length !== 1) {
	problems.push("/: expected exactly one Copy prompt for an AI agent control");
}

const agentSetupPrompts = elements("agent-setup", "button").filter(
	(button) => button["data-agent-prompt"],
);
if (agentSetupPrompts.length !== 1) {
	problems.push("/agent-setup/: expected exactly one Copy prompt for an AI agent control");
} else if (
	!agentSetupPrompts[0]?.["data-agent-prompt"]?.startsWith(
		"Use Gateweave's official documentation at https://docs.gateweave.com/llms.txt.",
	)
) {
	problems.push("/agent-setup/: Copy prompt for an AI agent control lost its documentation prompt");
}

const describedBy = headLinks("").filter((link) => link.rel === "describedby");
if (describedBy.length !== 1 || describedBy[0]?.href !== `${site}/llms.txt`) {
	problems.push(`/: expected exactly one describedby link to ${site}/llms.txt`);
}

// A missing page is for a crawler's mistake, not for the index or an LLM's reading list.
const notFound = join(dist, "404.html");
if (!existsSync(notFound)) {
	problems.push("/404.html: missing from the build");
} else {
	const html = readFileSync(notFound, "utf8");
	const metas = (parse(html) as unknown as Node).childNodes
		?.find((node) => node.nodeName === "html")
		?.childNodes?.find((node) => node.nodeName === "head")
		?.childNodes?.filter((node) => node.nodeName === "meta")
		.map((node) => attrs(node));
	if (!metas?.some((meta) => meta.name === "robots" && (meta.content ?? "").includes("noindex"))) {
		problems.push(
			"/404.html: missing <meta robots noindex> — a not-found page must not be indexed",
		);
	}
}
// The string itself may honestly appear inside a changelog entry; what must never be
// there is the not-found page's own section, headed like any page.
for (const file of ["llms.txt", "llms-full.txt", "llms-small.txt"]) {
	const path = join(dist, file);
	if (existsSync(path) && /^# Page not found$/m.test(readFileSync(path, "utf8"))) {
		problems.push(`${file}: includes the not-found page`);
	}
}

if (problems.length > 0) {
	console.error(
		`llms.txt: ${problems.length} problem(s)\n${problems.map((p) => `  ${p}`).join("\n")}`,
	);
	process.exit(1);
}
console.log("llms.txt: headings, Markdown twins, discovery links, and copy controls are valid.");
