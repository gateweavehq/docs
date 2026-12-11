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
	const file = await htmlToMarkdown.process(html);
	const segments = [`# ${doc.data.title}`];
	if (doc.data.description) segments.push(`> ${doc.data.description}`);
	segments.push(String(file).trim());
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
