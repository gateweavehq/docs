import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { OWNER, products } from "./products.ts";

// The home page and `llms.txt` show what the last sync wrote, not `products.ts`. A summary
// changed there reaches the site only once `src/generated/sources.json` says the same, and the
// daily sync writes it only when a product's docs changed too (WEB-277).
const sources = JSON.parse(
	readFileSync(join(import.meta.dirname, "../src/generated/sources.json"), "utf8"),
) as { key: string; name: string; summary: string; repo: string }[];

describe("src/generated/sources.json", () => {
	it("names every product in products.ts, in its order", () => {
		expect(sources.map((source) => source.key)).toEqual(products.map((product) => product.key));
	});

	it("says what products.ts says of each product", () => {
		for (const product of products) {
			const source = sources.find((one) => one.key === product.key);
			expect(source, product.key).toMatchObject({
				name: product.name,
				summary: product.summary,
				repo: `${OWNER}/${product.repo}`,
			});
		}
	});
});
