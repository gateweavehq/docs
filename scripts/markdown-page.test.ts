import { describe, expect, it } from "vitest";
import { markdownPath, markdownSlug } from "../src/markdown-page.ts";

describe("Markdown page twins", () => {
	it("maps collection ids to public Markdown slugs", () => {
		expect(markdownSlug("")).toBe("index");
		expect(markdownSlug("index")).toBe("index");
		expect(markdownSlug("track/index")).toBe("track");
		expect(markdownSlug("track/quickstart")).toBe("track/quickstart");
		expect(markdownSlug("track/automation/index")).toBe("track/automation");
	});

	it("adds the .md extension to the public page path", () => {
		expect(markdownPath("")).toBe("/index.md");
		expect(markdownPath("index")).toBe("/index.md");
		expect(markdownPath("track/index")).toBe("/track.md");
		expect(markdownPath("track/quickstart")).toBe("/track/quickstart.md");
	});
});
