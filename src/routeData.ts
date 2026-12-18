/** Adds social card tags and the page's Markdown alternate to each page's head. */
import { defineRouteMiddleware } from "@astrojs/starlight/route-data";
import { markdownPath } from "./markdown-page.ts";
import { CARD_HEIGHT, CARD_WIDTH, cardPath, cardTitle, documentTitle } from "./social-card.ts";

export const onRequest = defineRouteMiddleware((context) => {
	const { head, entry } = context.locals.starlightRoute;
	for (const item of head) {
		if (item.tag === "title" && typeof item.content === "string") {
			item.content = documentTitle(item.content, entry.data.title, entry.data.source?.product);
		}
	}
	const image = new URL(cardPath(context.locals.starlightRoute.id), context.site).href;
	head.push(
		{ tag: "meta", attrs: { property: "og:image", content: image } },
		{ tag: "meta", attrs: { property: "og:image:type", content: "image/png" } },
		{ tag: "meta", attrs: { property: "og:image:width", content: String(CARD_WIDTH) } },
		{ tag: "meta", attrs: { property: "og:image:height", content: String(CARD_HEIGHT) } },
		{
			tag: "meta",
			attrs: {
				property: "og:image:alt",
				content: cardTitle(entry.data.title, entry.data.source?.product),
			},
		},
		{ tag: "meta", attrs: { name: "twitter:image", content: image } },
	);
	head.push({
		tag: "link",
		attrs: {
			rel: "alternate",
			type: "text/markdown",
			href: new URL(markdownPath(context.locals.starlightRoute.id), context.site).href,
		},
	});
});
