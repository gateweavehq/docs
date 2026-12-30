import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import sources from "../src/generated/sources.json" with { type: "json" };
import { latestReleases } from "../src/latest-releases.ts";

describe("latestReleases", () => {
	it("takes each product's first release and sorts by date", () => {
		const page = [
			"## Example One",
			"",
			"- 2026-12-01 · [v2.0.0](https://github.com/example/one/releases/tag/v2.0.0)",
			"- 2026-11-01 · [v1.0.0](https://github.com/example/one/releases/tag/v1.0.0)",
			"## Example Two",
			"- 2026-12-05 · [v0.3.0](https://github.com/example/two/releases/tag/v0.3.0)",
			"## Example Three",
			"Not released yet.",
		].join("\r\n");
		expect(latestReleases(page).map(({ product, version }) => `${product} ${version}`)).toEqual([
			"Example Two v0.3.0",
			"Example One v2.0.0",
		]);
	});

	it("reads the real page: every released product, at the version its pages describe", () => {
		const page = readFileSync(
			join(import.meta.dirname, "../src/content/docs/changelog.md"),
			"utf8",
		);
		const versions = Object.fromEntries(latestReleases(page).map((r) => [r.product, r.version]));
		expect(versions).toEqual(
			Object.fromEntries(
				sources.filter((s) => s.version !== "main").map((s) => [s.name, s.version]),
			),
		);
	});
});
