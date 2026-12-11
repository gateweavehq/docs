import { cpSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
	buildIndex,
	checkAgentSkill,
	pack,
	skillFiles,
	untar,
	WELL_KNOWN,
	writeAgentSkill,
} from "./agent-skill.ts";
import { llmsNotes, products } from "./products.ts";

const root = join(import.meta.dirname, "..");

describe("agent skill", () => {
	const files = skillFiles(root);

	it("has SKILL.md with the gateweave name and one reference per product plus the CLI", () => {
		expect(files.get("SKILL.md")).toMatch(/^---\nname: gateweave\ndescription: .+\n---/);
		for (const { key } of products) expect(files.has(`references/${key}.md`)).toBe(true);
		expect(files.has("references/cli.md")).toBe(true);
	});

	it("pins each reference to the version the docs were synced at", () => {
		expect(files.get("references/track.md")).toMatch(
			/Written against (release v\d|the `main` branch)/,
		);
		expect(files.get("references/backup.md")).toContain("`main` branch");
	});

	it("names the CLI's actual confirmation failure code", () => {
		for (const file of ["SKILL.md", "references/cli.md"]) {
			expect(files.get(file)).toContain("`not-confirmed`");
			expect(files.get(file)).not.toContain("needs-confirmation");
		}
	});

	it("packs deterministically and round-trips through the CLI's reading rules", () => {
		const a = pack(files);
		expect(pack(files).equals(a)).toBe(true);
		expect(untar(a)).toEqual(files);
		expect(a[0]).toBe(0x1f);
		expect(a[1]).toBe(0x8b);
	});

	it("builds an index in the 0.2.0 shape", () => {
		const index = buildIndex(files, pack(files));
		expect(index.$schema).toBe("https://schemas.agentskills.io/discovery/0.2.0/schema.json");
		expect(index.skills).toHaveLength(1);
		expect(index.skills[0]).toMatchObject({
			name: "gateweave",
			type: "archive",
			url: "gateweave.tar.gz",
		});
		expect(index.skills[0]?.digest).toMatch(/^sha256:[a-f0-9]{64}$/);
	});

	it("passes the check when written, and fails on a bad digest or a missing file", () => {
		const dist = mkdtempSync(join(tmpdir(), "skill-"));
		cpSync(join(root, "public/markdown"), join(dist, "markdown"), { recursive: true });
		writeAgentSkill(root, dist);
		expect(checkAgentSkill(dist)).toEqual([]);
		const index = join(dist, WELL_KNOWN, "index.json");
		writeFileSync(index, JSON.stringify({ $schema: "x", skills: [] }));
		expect(checkAgentSkill(dist).length).toBeGreaterThan(0);
	});

	it("is mentioned in llms.txt notes", () => {
		expect(llmsNotes).toContain("npx skills add docs.gateweave.com");
	});
});
