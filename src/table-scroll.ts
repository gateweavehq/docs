// A wide table scrolls inside a div of its own, and that div is the region a keyboard can focus
// and a screen reader can name (public/scroll-regions.js). The table itself keeps no role: a
// table given role="region" stops being a table to a screen reader.

export const TABLE_SCROLL_CLASS = "table-scroll";

const OPEN = /<table\b/g;
const CLOSE = /<\/table>/g;

/** Wraps every table in a page's rendered content in its scroll wrapper. */
export function wrapTables(html: string): string {
	if (html.includes(`<div class="${TABLE_SCROLL_CLASS}"><table`)) return html;
	return html
		.replace(OPEN, `<div class="${TABLE_SCROLL_CLASS}"><table`)
		.replace(CLOSE, "</table></div>");
}
