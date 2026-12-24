import { describe, expect, it } from "vitest";
import { TABLE_SCROLL_CLASS, wrapTables } from "./table-scroll.ts";

const wrapper = `<div class="${TABLE_SCROLL_CLASS}">`;

describe("wrapTables", () => {
	it("puts each table in a wrapper of its own and gives the table no role", () => {
		const html = "<p>a</p><table><tr><td>1</td></tr></table><table class=x></table>";
		expect(wrapTables(html)).toBe(
			`<p>a</p>${wrapper}<table><tr><td>1</td></tr></table></div>${wrapper}<table class=x></table></div>`,
		);
		expect(wrapTables(html)).not.toMatch(/<table[^>]*role=/);
	});

	it("leaves escaped tables in code alone and does not wrap twice", () => {
		const code = "<code>&lt;table&gt;&lt;/table&gt;</code>";
		expect(wrapTables(code)).toBe(code);
		const once = wrapTables("<table></table>");
		expect(wrapTables(once)).toBe(once);
	});
});
