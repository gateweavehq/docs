export interface LatestRelease {
	product: string;
	date: string;
	version: string;
	url: string;
}

const heading = /^## (.+)$/;
const release = /^- (\d{4}-\d{2}-\d{2}) · \[([^\]]+)\]\((https:\/\/github\.com\/[^)\s]+)\)/;

/**
 * The newest release of each product, newest first, read from the What's new page that the sync
 * writes (`src/content/docs/changelog.md`). A product that has no release is left out.
 */
export function latestReleases(markdown: string): LatestRelease[] {
	const found = new Map<string, LatestRelease>();
	let product = "";
	for (const line of markdown.split(/\r?\n/)) {
		const title = heading.exec(line)?.[1];
		if (title) {
			product = title;
			continue;
		}
		const [, date, version, url] = release.exec(line) ?? [];
		if (!product || !date || !version || !url || found.has(product)) continue;
		found.set(product, { product, date, version, url });
	}
	return [...found.values()].sort((a, b) => b.date.localeCompare(a.date));
}
