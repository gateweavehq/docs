/** The public Markdown slug of a docs entry: `/track/` is `/track.md`, and `/` is `/index.md`. */
export function markdownSlug(id: string): string {
	if (id === "" || id === "index") return "index";
	return id.endsWith("/index") ? id.slice(0, -"/index".length) : id;
}

export function markdownPath(id: string): string {
	return `/${markdownSlug(id)}.md`;
}
