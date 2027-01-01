import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { satteri } from "@astrojs/markdown-satteri";
import rehypeParse from "rehype-parse";
import rehypeRemark from "rehype-remark";
import remarkGfm from "remark-gfm";
import remarkStringify from "remark-stringify";
import { unified } from "unified";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { checkLlms } from "./llms.ts";
import { entryPoints, entryPointsMarkdown, llmsNotes, products } from "./products.ts";
import {
	type Context,
	convert,
	type Repository,
	rewriteHtml,
	rewriteUrl,
	slugOf,
	titleFor,
} from "./transform.ts";

const track: Repository = {
	owner: "gateweavehq",
	repo: "track",
	key: "track",
	ref: "v1.2.0",
	pages: new Set(["README.md", "CHANGELOG.md", "docs/self-hosting.md", "docs/architecture.md"]),
	assets: new Set(["docs/images/board-light.webp"]),
};
const id: Repository = {
	owner: "gateweavehq",
	repo: "id",
	key: "id",
	ref: "main",
	pages: new Set(["README.md", "docs/connect-an-app.md", "docs/recipes/gitea.md"]),
	assets: new Set(),
};
const at = (path: string, from = track): Context => ({ from, path, all: [track, id] });

function cardsIn(page: string): string[] {
	return [...page.matchAll(/release\("([^"]+)"\)/g)].map((match) => match[1] ?? "");
}

function missingCards(page: string, keys: string[]): string[] {
	const cards = cardsIn(page);
	return keys.filter((key, index) => cards[index] !== key);
}

describe("the landing page's product cards", () => {
	it("covers every configured product", () => {
		const page = readFileSync(new URL("../src/content/docs/index.mdx", import.meta.url), "utf8");
		const missing = missingCards(
			page,
			products.map((product) => product.key),
		);
		expect(
			missing,
			"Update the hard-coded landing-page cards when scripts/products.ts gains or loses a product.",
		).toEqual([]);
		for (const { key } of products) {
			expect(page).toContain(`href="/${key}/"`);
		}
	});

	it("fails when a product is added without regenerating the cards", () => {
		const page = readFileSync(new URL("../src/content/docs/index.mdx", import.meta.url), "utf8");
		expect(missingCards(page, [...products.map((product) => product.key), "newproduct"])).toEqual([
			"newproduct",
		]);
	});
});

describe("llms.txt entry points", () => {
	it("lists five to eight entry points with unique paths", () => {
		const paths = entryPoints.map(({ path }) => path);
		expect(paths.length).toBeGreaterThanOrEqual(5);
		expect(paths.length).toBeLessThanOrEqual(8);
		expect(new Set(paths).size).toBe(paths.length);
	});

	it.each(entryPoints)("links to a canonical Markdown twin at $path", ({ path }) => {
		expect(path).toMatch(/^\/[a-z0-9/.-]+\.md$/);
		expect(path).not.toMatch(/^\/markdown\//);
	});

	it.each(entryPoints)(
		"serves an existing synced Markdown copy at $copyPath",
		({ path, copyPath }) => {
			expect(copyPath).toMatch(/^\/markdown\/.*\.md$/);
			expect(existsSync(new URL(`../public${copyPath}`, import.meta.url))).toBe(true);
			const page = copyPath.slice("/markdown/".length, -".md".length);
			const canonical = page.endsWith("/index")
				? `/${page.slice(0, -"/index".length)}.md`
				: `/${page}.md`;
			expect(path).toBe(canonical);
		},
	);

	it("renders the heading and a line with an absolute link and use for each entry", () => {
		const origin = "https://x.test";
		const lines = entryPointsMarkdown(origin).split("\n");
		expect(lines[0]).toBe("## Recommended entry points");
		for (const { path, title, use } of entryPoints) {
			expect(lines).toContain(`- [${title}](${origin}${path}): ${use}`);
		}
	});

	it("mentions the small and full files in the notes", () => {
		expect(llmsNotes).toContain("llms-small.txt");
		expect(llmsNotes).toContain("llms-full.txt");
	});

	it("does not reuse the integration's own Notes heading", () => {
		expect(llmsNotes).not.toMatch(/^## Notes\s*$/m);
	});
});

describe("checkLlms", () => {
	const headings = [
		"## Recommended entry points",
		"## Which file to use",
		"## Documentation Sets",
		"## Notes",
	].join("\n");

	let dist: string;
	const writeBuilt = (path: string, contents: string) => {
		mkdirSync(dirname(join(dist, path)), { recursive: true });
		writeFileSync(join(dist, path), contents);
	};

	beforeEach(() => {
		dist = mkdtempSync(join(tmpdir(), "llms-"));
	});
	afterEach(() => rmSync(dist, { recursive: true, force: true }));

	it("accepts the expected headings in another order and an existing Markdown link", () => {
		const reordered = [
			"## Notes",
			"## Recommended entry points",
			"## Documentation Sets",
			"## Which file to use",
		].join("\n");
		writeBuilt(
			"llms.txt",
			`${reordered}\n- [Track overview](https://docs.gateweave.com/markdown/track/index.md)\n`,
		);
		writeBuilt("markdown/track/index.md", "# Track\n");

		expect(checkLlms(dist)).toEqual([]);
	});

	it("reports an indented duplicate heading, as Markdown parses it", () => {
		writeBuilt("llms.txt", `${headings}\n   ## Notes\n`);

		expect(checkLlms(dist)).toContain('llms.txt: duplicate H2 heading "Notes"');
	});

	it("reports a missing and an unexpected heading without depending on order", () => {
		writeBuilt("llms.txt", `${headings.replace("## Notes", "## Other")}\n`);

		expect(checkLlms(dist)).toEqual([
			'llms.txt: missing H2 heading "Notes"',
			'llms.txt: unexpected H2 heading "Other"',
		]);
	});

	it("reports a missing linked Markdown copy", () => {
		writeBuilt(
			"llms.txt",
			`${headings}\n- [Track overview](https://docs.gateweave.com/markdown/track/index.md)\n`,
		);

		expect(checkLlms(dist)).toEqual([
			"llms.txt: linked Markdown copy is missing: /markdown/track/index.md",
		]);
	});

	it("reads the destination apart from a link title", () => {
		writeBuilt("llms.txt", `${headings}\n- [Track overview](/markdown/missing.md "Title")\n`);

		expect(checkLlms(dist)).toEqual([
			"llms.txt: linked Markdown copy is missing: /markdown/missing.md",
		]);
	});

	it("reports an empty linked Markdown copy", () => {
		writeBuilt("llms.txt", `${headings}\n- [Track overview](/markdown/track/index.md)\n`);
		writeBuilt("markdown/track/index.md", "");

		expect(checkLlms(dist)).toEqual([
			"llms.txt: linked Markdown copy is empty: /markdown/track/index.md",
		]);
	});
});

describe("slugs", () => {
	it("maps the README, the changelog and docs/ to pages, and nothing else", () => {
		expect(slugOf("README.md")).toBe("");
		expect(slugOf("CHANGELOG.md")).toBe("changelog");
		expect(slugOf("docs/self-hosting.md")).toBe("self-hosting");
		expect(slugOf("docs/recipes/gitea.md")).toBe("recipes/gitea");
		expect(slugOf("docs/images/board.webp")).toBeNull();
		expect(slugOf("apps/web/README.md")).toBeNull();
	});
});

describe("links", () => {
	it("keeps links between a product's pages on this site, with their anchors", () => {
		expect(rewriteUrl("architecture.md#webhooks", at("docs/self-hosting.md"))).toBe(
			"/track/architecture/#webhooks",
		);
		expect(rewriteUrl("../CHANGELOG.md", at("docs/self-hosting.md"))).toBe("/track/changelog/");
		expect(rewriteUrl("docs/self-hosting.md", at("README.md"))).toBe("/track/self-hosting/");
		expect(rewriteUrl("../../README.md", at("docs/recipes/gitea.md", id))).toBe("/id/");
		expect(rewriteUrl("../connect-an-app.md", at("docs/recipes/gitea.md", id))).toBe(
			"/id/connect-an-app/",
		);
	});

	it("sends links to code to GitHub, at the version the page was copied from", () => {
		expect(rewriteUrl("../apps/web/src/server/sync.ts", at("docs/architecture.md"))).toBe(
			"https://github.com/gateweavehq/track/blob/v1.2.0/apps/web/src/server/sync.ts",
		);
		expect(rewriteUrl("packages/protocol/", at("README.md"))).toBe(
			"https://github.com/gateweavehq/track/tree/v1.2.0/packages/protocol",
		);
		expect(rewriteUrl("LICENSE", at("README.md"))).toBe(
			"https://github.com/gateweavehq/track/blob/v1.2.0/LICENSE",
		);
	});

	it("serves copied images from here and others from GitHub", () => {
		expect(rewriteUrl("images/board-light.webp", at("docs/self-hosting.md"))).toBe(
			"/track/images/board-light.webp",
		);
		expect(rewriteUrl(".github/logo.svg", at("README.md"))).toBe(
			"https://raw.githubusercontent.com/gateweavehq/track/v1.2.0/.github/logo.svg",
		);
	});

	it("turns a link to another product's docs on GitHub into its page here", () => {
		expect(
			rewriteUrl(
				"https://github.com/gateweavehq/id/blob/main/docs/connect-an-app.md#add-it",
				at("docs/self-hosting.md"),
			),
		).toBe("/id/connect-an-app/#add-it");
		// Code in another product's repository, and a doc that isn't copied, stay on GitHub.
		const code = "https://github.com/gateweavehq/id/blob/main/apps/web/src/index.ts";
		expect(rewriteUrl(code, at("README.md"))).toBe(code);
		const other = "https://github.com/someone/else/blob/main/docs/x.md";
		expect(rewriteUrl(other, at("README.md"))).toBe(other);
	});

	it("leaves anchors, other sites, mail and paths outside the repository alone", () => {
		for (const url of ["#deploying", "https://gateweave.com", "mailto:a@example.com", "../../x"]) {
			expect(rewriteUrl(url, at("docs/self-hosting.md"))).toBe(url);
		}
	});

	it("rewrites links in raw HTML, including each candidate of a srcset", () => {
		expect(
			rewriteHtml(
				"<source srcset=\"docs/images/board-light.webp 1x, docs/images/board-light.webp 2x\"><a href='LICENSE'>",
				at("README.md"),
			),
		).toBe(
			'<source srcset="/track/images/board-light.webp 1x, /track/images/board-light.webp 2x"><a href="https://github.com/gateweavehq/track/blob/v1.2.0/LICENSE">',
		);
	});
});

describe("pages", () => {
	it("takes a README's name and tagline from its HTML header and drops the logo and badges", () => {
		const readme = [
			'<p align="center">',
			'  <img src=".github/logo.svg" width="96" height="96" alt="">',
			"</p>",
			"",
			'<h1 align="center">Gateweave Track</h1>',
			"",
			'<p align="center">',
			"  <strong>An issue tracker on one Worker.</strong><br>",
			"  It opens at once.",
			"</p>",
			"",
			'<p align="center">',
			'  <a href="LICENSE"><img src="https://img.shields.io/github/license/x" alt="License"></a>',
			"</p>",
			"",
			"<picture>",
			'  <img src="docs/images/board-light.webp" alt="A board">',
			"</picture>",
			"",
			"Track keeps every workspace in a Durable Object. See [self-hosting](docs/self-hosting.md).",
			"",
		].join("\r\n");
		const page = convert(readme, at("README.md"), "fallback");
		expect(page.title).toBe("Gateweave Track");
		expect(page.description).toBe("An issue tracker on one Worker. It opens at once.");
		expect(page.body).toBe(
			[
				"<picture>",
				'  <img src="/track/images/board-light.webp" alt="A board">',
				"</picture>",
				"",
				"Track keeps every workspace in a Durable Object. See [self-hosting](/track/self-hosting/).",
				"",
			].join("\n"),
		);
	});

	it("takes the first heading as the title, and leaves code as written", () => {
		const doc = [
			"# Self-hosting",
			"",
			"Read the [architecture](architecture.md 'How it works') and ![the board](images/board-light.webp).",
			"",
			"Use `[x](architecture.md)` to link. See [the code][code].",
			"",
			"```md",
			"[a link](architecture.md)",
			"```",
			"",
			"[code]: ../apps/web/src/server/sync.ts",
			"",
		].join("\n");
		const page = convert(doc, at("docs/self-hosting.md"), "fallback");
		expect(page.title).toBe("Self-hosting");
		expect(page.body).toBe(
			[
				"Read the [architecture](/track/architecture/ 'How it works') and ![the board](/track/images/board-light.webp).",
				"",
				"Use `[x](architecture.md)` to link. See [the code][code].",
				"",
				"```md",
				"[a link](architecture.md)",
				"```",
				"",
				"[code]: https://github.com/gateweavehq/track/blob/v1.2.0/apps/web/src/server/sync.ts",
				"",
			].join("\n"),
		);
	});

	it("falls back to a title when the file has no heading", () => {
		expect(convert("Just text.\n", at("docs/self-hosting.md"), "self-hosting").title).toBe(
			"self-hosting",
		);
	});
});

describe("the description", () => {
	it("falls back to the first paragraph when the page has no tagline", () => {
		const doc = [
			"# Self-hosting",
			"",
			"Run Track on your own Cloudflare account. One Worker does the board, the API and the mail.",
			"",
			"## Before you start",
			"",
		].join("\n");
		const page = convert(doc, at("docs/self-hosting.md"), "fallback");
		expect(page.description).toBe(
			"Run Track on your own Cloudflare account. One Worker does the board, the API and the mail.",
		);
	});

	it("cuts the first paragraph at a word within 160 characters", () => {
		const sentence =
			"Alpha beta gamma delta epsilon zeta eta theta iota kappa lambda mu nu xi omicron pi rho sigma tau upsilon phi chi psi omega. ".repeat(
				2,
			);
		const long = `# Guide\n\n${sentence}And a tail that is over the line.\n`;
		const page = convert(long, at("docs/guide.md"), "fallback");
		const description = page.description ?? "";
		expect(description.length).toBeLessThanOrEqual(160);
		expect(description.length).toBeGreaterThan(0);
		// Whole words only: the cut never ends inside one, and what follows in the source is a space.
		expect(sentence.startsWith(`${description} `)).toBe(true);
	});

	it("keeps the page's own tagline over the first paragraph", () => {
		const readme = [
			'<p align="center"><h1>Gateweave Track</h1></p>',
			"",
			'<p align="center"><strong>An issue tracker on one Worker.</strong></p>',
			"",
			"This paragraph must not win over the tagline.",
			"",
		].join("\n");
		const page = convert(readme, at("README.md"), "fallback");
		expect(page.description).toBe("An issue tracker on one Worker.");
	});

	it("skips headings, html blocks and empty paragraphs when falling back", () => {
		const doc = [
			"# Guide",
			"",
			"<table><tr><td>layout</td></tr></table>",
			"",
			"## Setup",
			"",
			"The first real paragraph says what the page is about.",
			"",
		].join("\n");
		expect(convert(doc, at("docs/guide.md"), "fallback").description).toBe(
			"The first real paragraph says what the page is about.",
		);
	});

	it("stays undefined when no paragraph has text", () => {
		expect(convert("# Only a heading\n", at("docs/x.md"), "fallback").description).toBeUndefined();
	});
});

describe("titleFor", () => {
	const trackProduct = { name: "Gateweave Track" } as never;
	it("keeps the existing disambiguated titles as they are", () => {
		expect(titleFor("Architecture", trackProduct, new Set(["Architecture"]))).toBe(
			"Track architecture",
		);
		expect(titleFor("Self-hosting", trackProduct, new Set(["Self-hosting"]))).toBe(
			"Self-hosting Track",
		);
	});
	it("puts the product in front of any title two products share", () => {
		const shared = new Set(["Invariants", "Working with Bun", "MCP reference", "Conventions"]);
		expect(titleFor("Invariants", trackProduct, shared)).toBe("Track invariants");
		expect(titleFor("Working with Bun", trackProduct, shared)).toBe("Working with Bun in Track");
		expect(titleFor("MCP reference", trackProduct, shared)).toBe("Track MCP reference");
		expect(titleFor("Conventions", trackProduct, shared)).toBe("Track conventions");
	});
	it("leaves a title only one product has alone", () => {
		expect(titleFor("Invariants", trackProduct, new Set())).toBe("Invariants");
	});
});

describe("Next cards", () => {
	const repository = { ...track, pages: new Set([...track.pages, "docs/mcp.md"]) };
	const context = at("docs/quickstart.md", repository);
	const pageTitles = new Map([
		["/track/self-hosting/", "Self-hosting Track"],
		["/track/mcp/", "MCP reference"],
	]);
	const next = [
		"## Next",
		"",
		"- [self-hosting.md](self-hosting.md): your own domain, GitHub or single sign-on, email, who may",
		"  sign up, updating and backups.",
		"- [mcp.md](mcp.md): connect an AI agent to your Track, once `BETTER_AUTH_URL` names your address.",
		"",
	].join("\n");
	const withSiteLinks = (source: string) =>
		source
			.replace("(self-hosting.md)", "(/track/self-hosting/)")
			.replace("(mcp.md)", "(/track/mcp/)");

	it.each([
		{
			name: "with page titles",
			titles: pageTitles,
			selfHostingTitle: "Self-hosting Track",
			mcpTitle: "MCP reference",
		},
		{
			name: "without page titles",
			titles: undefined,
			selfHostingTitle: "self-hosting.md",
			mcpTitle: "mcp.md",
		},
	])("renders two soft-wrapped links as cards $name", ({ titles, selfHostingTitle, mcpTitle }) => {
		const page = convert(`# Quickstart\n\n${next}`, { ...context, titles }, "fallback");
		expect(page.body).toBe(
			[
				"## Next",
				"",
				'<ul class="link-cards">',
				'<li class="link-card">',
				`<a class="link-card-title" href="/track/self-hosting/">${selfHostingTitle}</a>` +
					'<span class="sr-only">: </span><span class="link-card-description">Your own domain, GitHub or single sign-on, email, who may sign up, updating and backups.</span>',
				"</li>",
				'<li class="link-card">',
				`<a class="link-card-title" href="/track/mcp/">${mcpTitle}</a>` +
					'<span class="sr-only">: </span><span class="link-card-description">Connect an AI agent to your Track, once <code>BETTER_AUTH_URL</code> names your address.</span>',
				"</li>",
				"</ul>",
				"",
			].join("\n"),
		);
		expect(page.markdown).toBe(withSiteLinks(next));
	});

	it("converts Next cards to separate llms Markdown bullets with inline code", async () => {
		const page = convert(`# Quickstart\n\n${next}`, { ...context, titles: pageTitles }, "fallback");
		const renderer = await satteri().createRenderer({});
		const { code: html } = await renderer.render(page.body);
		const markdown = await unified()
			.use(rehypeParse, { fragment: true })
			.use(rehypeRemark)
			.use(remarkGfm)
			.use(remarkStringify)
			.process(html);

		expect(String(markdown)).toBe(
			[
				"## Next",
				"",
				"* [Self-hosting Track](/track/self-hosting/): Your own domain, GitHub or single sign-on, email, who may sign up, updating and backups.",
				"* [MCP reference](/track/mcp/): Connect an AI agent to your Track, once `BETTER_AUTH_URL` names your address.",
				"",
			].join("\n"),
		);
	});

	it("handles an ordered list, anchors, explicit labels, and escaped text", () => {
		const page = convert(
			[
				"## Next",
				"",
				'1. [mcp.md](mcp.md#tools&more) – **read** & "try" &lt;tools&gt; with `x < y`.',
				'2. [Architecture & "details"](architecture.md)',
			].join("\n"),
			{
				...context,
				titles: new Map([
					["/track/mcp/", 'MCP & "tools"'],
					["/track/architecture/", "Track architecture"],
				]),
			},
			"fallback",
		);
		expect(page.body).toBe(
			[
				"## Next",
				"",
				'<ul class="link-cards">',
				'<li class="link-card">',
				'<a class="link-card-title" href="/track/mcp/#tools&amp;more">MCP &amp; &quot;tools&quot;</a>' +
					'<span class="sr-only">: </span><span class="link-card-description">Read &amp; &quot;try&quot; &lt;tools&gt; with <code>x &lt; y</code>.</span>',
				"</li>",
				'<li class="link-card">',
				'<a class="link-card-title" href="/track/architecture/">Architecture &amp; &quot;details&quot;</a>',
				"</li>",
				"</ul>",
				"",
			].join("\n"),
		);
	});

	it.each([
		["three links", `${next}- [Other](https://example.com)\n`],
		["Next is not the last section", `${next}\n## Appendix\n\nMore information.\n`],
		["a paragraph before the list", next.replace("## Next\n\n", "## Next\n\nRead on.\n\n")],
		["a paragraph after the list", `${next}\nRead on.\n`],
		["a subheading before the list", next.replace("## Next\n\n", "## Next\n\n### More\n\n")],
		["two links in an item", next.replace("your own", "[your own](https://example.com)")],
		["a nested list", next.replace("updating and backups.\n", "updating and backups.\n  - More\n")],
		["a hard line break", next.replace("who may\n", "who may\\\n")],
		["a task checkbox", next.replace("- [self-hosting", "- [ ] [self-hosting")],
		["a heading called Next: launch", next.replace("## Next", "## Next: launch")],
	])("preserves the Markdown with %s", (_name, source) => {
		const page = convert(source, context, "fallback");
		expect(page.body).toBe(withSiteLinks(source));
		expect(page.markdown).toBe(page.body);
	});

	it("preserves a Next list in a fenced code block", () => {
		const source = `\`\`\`md\n${next}\`\`\`\n`;
		const page = convert(source, context, "fallback");
		expect(page.body).toBe(source);
		expect(page.markdown).toBe(page.body);
	});
});
