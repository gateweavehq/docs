import { type CollectionEntry, getCollection, render } from "astro:content";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import mdxServer from "@astrojs/mdx/server.js";
import type { APIRoute, GetStaticPaths } from "astro";
import { experimental_AstroContainer } from "astro/container";
import rehypeParse from "rehype-parse";
import rehypeRemark from "rehype-remark";
import remarkGfm from "remark-gfm";
import remarkStringify from "remark-stringify";
import { unified } from "unified";
import { SKIP, visit } from "unist-util-visit";
import { markdownSlug } from "../markdown-page.ts";

type DocsEntry = CollectionEntry<"docs">;

const docs = await getCollection("docs", ({ data, id }) => !data.draft && id !== "404");
const astroContainer = await experimental_AstroContainer.create({
	renderers: [{ name: "astro:jsx", ssr: mdxServer }],
});
const htmlToMarkdown = unified()
	.use(rehypeParse, { fragment: true })
	.use(rehypeRemark)
	.use(remarkGfm)
	.use(remarkStringify);

function copiedMarkdown(doc: DocsEntry): string | undefined {
	const markdownUrl = doc.data.source?.markdownUrl;
	if (!markdownUrl) return undefined;
	return readFileSync(join(process.cwd(), "public", markdownUrl.slice(1)), "utf8").trim();
}

async function siteMarkdown(doc: DocsEntry, request: Request): Promise<string> {
	const { Content } = await render(doc);
	const html = await astroContainer.renderToString(Content, {
		partial: true,
		request,
	});
	const tree = htmlToMarkdown.parse(html);
	visit(tree, "element", (node, index, parent) => {
		const { className, role } = node.properties;
		// Parts that only make sense on the page: a heading's own anchor link, and a tab list.
		const pageOnly =
			"dataMarkdownExclude" in node.properties ||
			role === "tablist" ||
			(Array.isArray(className) && className.includes("sl-anchor-link"));
		if (!pageOnly || index === undefined || !parent) return;
		parent.children.splice(index, 1);
		// The next sibling shifted into the removed element's index.
		return [SKIP, index];
	});
	const markdown = htmlToMarkdown.stringify(await htmlToMarkdown.run(tree));
	const segments = [`# ${doc.data.title}`];
	if (doc.data.description) segments.push(`> ${doc.data.description}`);
	segments.push(markdown.trim());
	return segments.join("\n\n");
}

export const getStaticPaths: GetStaticPaths = () =>
	docs.map((doc) => ({
		params: { slug: markdownSlug(doc.id) },
		props: { doc },
	}));

export const GET: APIRoute = async ({ props, request }) => {
	const { doc } = props as { doc: DocsEntry };
	const body = copiedMarkdown(doc) ?? (await siteMarkdown(doc, request));
	return new Response(`${body}\n`, {
		headers: { "content-type": "text/markdown; charset=utf-8" },
	});
};
