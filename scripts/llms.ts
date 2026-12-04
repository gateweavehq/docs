import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fromMarkdown } from "mdast-util-from-markdown";
import { toString as textOf } from "mdast-util-to-string";
import { visit } from "unist-util-visit";
import { products } from "./products.ts";

const EXPECTED_H2 = [
	"Recommended entry points",
	"Which file to use",
	"Documentation Sets",
	"Notes",
];
const SITE = "https://docs.gateweave.com";

/** Problems in a built `dist/llms.txt`: wrong headings, or Markdown copies that are not there. */
export function checkLlms(dist: string): string[] {
	const path = join(dist, "llms.txt");
	if (!existsSync(path)) return ["llms.txt: missing from the build"];
	const source = readFileSync(path, "utf8");
	const problems: string[] = [];
	const tree = fromMarkdown(source);
	const headings: string[] = [];
	const links: string[] = [];
	visit(tree, (node) => {
		if (node.type === "heading" && node.depth === 2) headings.push(textOf(node).trim());
		if (node.type === "link") links.push(node.url);
	});

	const counts = new Map<string, number>();
	for (const heading of headings) counts.set(heading, (counts.get(heading) ?? 0) + 1);
	for (const [heading, count] of counts) {
		if (count > 1) problems.push(`llms.txt: duplicate H2 heading "${heading}"`);
	}
	for (const heading of EXPECTED_H2) {
		if (!counts.has(heading)) problems.push(`llms.txt: missing H2 heading "${heading}"`);
	}
	for (const heading of counts.keys()) {
		if (!EXPECTED_H2.includes(heading))
			problems.push(`llms.txt: unexpected H2 heading "${heading}"`);
	}

	for (const target of links) {
		let url: URL;
		try {
			url = new URL(target, SITE);
		} catch {
			problems.push(`llms.txt: malformed link target "${target}"`);
			continue;
		}
		if (!url.pathname.startsWith("/markdown/") || !url.pathname.endsWith(".md")) continue;
		let relative: string;
		try {
			relative = decodeURIComponent(url.pathname).slice(1);
		} catch {
			problems.push(`llms.txt: malformed link target "${target}"`);
			continue;
		}
		const file = join(dist, relative);
		if (!existsSync(file)) {
			problems.push(`llms.txt: linked Markdown copy is missing: ${url.pathname}`);
			continue;
		}
		const stat = statSync(file);
		if (!stat.isFile() || stat.size === 0) {
			problems.push(`llms.txt: linked Markdown copy is empty: ${url.pathname}`);
		}
	}
	for (const { key } of products) {
		const quickstart = `/markdown/${key}/quickstart.md`;
		if (existsSync(join(dist, quickstart.slice(1))) && !links.includes(`${SITE}${quickstart}`)) {
			problems.push(`llms.txt: missing Quickstart entry point: ${quickstart}`);
		}
	}
	return problems;
}
