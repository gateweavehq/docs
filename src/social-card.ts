/** Shared by the card endpoint (`pages/og/`) and the route middleware (`routeData.ts`). */

export const CARD_WIDTH = 1200;
export const CARD_HEIGHT = 630;

/** Starlight's own fallback for a page with no description: the one set in `astro.config.ts`. */
export const DEFAULT_DESCRIPTION =
	"Documentation for Gateweave's open-source business tools on Cloudflare: Track, Agents, ID, Mail, Guard and Backup.";

/** Where a page's card is served, relative to the site root. The home page's id is empty. */
export function cardPath(id: string): string {
	return `/og/${id || "index"}.png`;
}

/**
 * The title a page's card shows. Every product's quickstart page is titled "Quickstart", so the
 * card (and its alt text) names the product it came from, first: the product is what tells the
 * cards apart, and putting it first keeps it off an orphan line of its own. Any other page keeps
 * its own title.
 */
export function cardTitle(title: string, product?: string): string {
	return title === "Quickstart" && product ? `${product} quickstart` : title;
}

/**
 * The page's `<title>`, named the way its card is. Starlight writes "<title> | <site title>", so
 * without this every product's quickstart shares one browser and search title. `headTitle` is
 * Starlight's; it is returned unchanged when the card keeps the page's own title.
 */
export function documentTitle(headTitle: string, title: string, product?: string): string {
	const named = cardTitle(title, product);
	// The home page has the site's own title, so Starlight would write it twice.
	if (headTitle === `${title} | ${title}`) return title;
	return named !== title && headTitle.startsWith(title)
		? named + headTitle.slice(title.length)
		: headTitle;
}

/**
 * The one-line description a product's quickstart card falls back to when the page has none of
 * its own. Undefined for anything else, so the site-wide default still applies there.
 */
export function quickstartCardDescription(title: string, product?: string): string | undefined {
	return title === "Quickstart" && product
		? `Set up ${product} on your own Cloudflare account.`
		: undefined;
}

/** A description that fits under the title: cut at a word boundary, with an ellipsis. */
export function cardDescription(text: string, max = 150): string {
	const flat = text.replace(/\s+/g, " ").trim();
	if (flat.length <= max) return flat;
	const cut = flat.slice(0, max - 1);
	const space = cut.lastIndexOf(" ");
	return `${(space > max / 2 ? cut.slice(0, space) : cut).replace(/[\s,;:.-]+$/, "")}…`;
}
