import { mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import { markdownPath } from "../src/markdown-page.ts";
import {
	buildIndex,
	CLI_VERSION,
	checkAgentSkill,
	pack,
	SITE,
	skillFiles,
	untar,
	WELL_KNOWN,
	writeAgentSkill,
} from "./agent-skill.ts";
import { llmsNotes, products } from "./products.ts";

const root = join(import.meta.dirname, "..");

function writeCanonicalTwins(source: string, dist: string, prefix = ""): void {
	for (const entry of readdirSync(source, { withFileTypes: true })) {
		const path = prefix ? `${prefix}/${entry.name}` : entry.name;
		const full = join(source, entry.name);
		if (entry.isDirectory()) {
			writeCanonicalTwins(full, dist, path);
		} else if (entry.name.endsWith(".md")) {
			const target = join(dist, markdownPath(path.slice(0, -".md".length)).slice(1));
			mkdirSync(dirname(target), { recursive: true });
			writeFileSync(target, readFileSync(full));
		}
	}
}

describe("agent skill", () => {
	const files = skillFiles(root);

	it("has SKILL.md with the gateweave name and one reference per product plus the CLI", () => {
		expect(files.get("SKILL.md")).toMatch(/^---\nname: gateweave\ndescription: .+\n---/);
		for (const { key } of products) expect(files.has(`references/${key}.md`)).toBe(true);
		expect(files.has("references/cli.md")).toBe(true);
	});

	it("links every synced Markdown page exactly once from its product reference", () => {
		const missing: string[] = [];
		for (const { key } of products) {
			const reference = files.get(`references/${key}.md`) ?? "";
			const dir = join(root, "public/markdown", key);
			for (const name of readdirSync(dir, { recursive: true, encoding: "utf8" })) {
				if (!name.endsWith(".md")) continue;
				const path = markdownPath(`${key}/${name.replaceAll("\\", "/").slice(0, -3)}`);
				if (reference.split(`](${SITE}${path})`).length !== 2) missing.push(path);
			}
		}
		expect(missing).toEqual([]);
	});

	it("pins each reference to the version the docs were synced at", () => {
		expect(files.get("references/track.md")).toMatch(
			/Written against (release v\d|the `main` branch)/,
		);
		expect(files.get("references/backup.md")).toContain("`main` branch");
	});

	it("pins every agent-facing CLI invocation to the documented release", () => {
		const pinned = `gateweave@${CLI_VERSION}`;
		const examples = [
			[
				"SKILL.md",
				[`NO_DNA=1 npx --yes ${pinned} doctor track`, `NO_DNA=1 npx --yes ${pinned} help --json`],
			],
			[
				"references/cli.md",
				[`Run it with \`npx --yes ${pinned}\``, `NO_DNA=1 npx --yes ${pinned} help --json`],
			],
		] as const;
		for (const [file, required] of examples) {
			const text = files.get(file);
			if (text === undefined) throw new Error(`${file} is missing`);
			for (const example of required) expect(text).toContain(example);
			const specs = [...text.matchAll(/npx (?:--yes )?(gateweave(?:@[0-9A-Za-z.-]+)?)/g)].map(
				(match) => match[1],
			);
			expect(specs.length).toBeGreaterThan(0);
			expect(specs).toEqual(Array(specs.length).fill(pinned));
		}
	});

	it("links canonical Markdown twins rather than legacy copies", () => {
		for (const [path, text] of files) {
			expect(text, path).not.toContain(`${SITE}/markdown/`);
		}
		expect(files.get("SKILL.md")).toContain(`${SITE}/track/quickstart.md`);
		expect(files.get("SKILL.md")).toContain(`${SITE}/track.md`);
		expect(files.get("SKILL.md")).toContain("the home page's twin is `/index.md`");
		expect(files.get("references/track.md")).toContain(`](${SITE}/track/quickstart.md)`);
		expect(files.get("references/track.md")).toContain(`](${SITE}/track.md)`);
		expect(files.get("references/cli.md")).toContain(`${SITE}/track/quickstart.md`);
		expect(files.get("references/cli.md")).toContain(`${SITE}/id/quickstart.md`);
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
		writeCanonicalTwins(join(root, "public/markdown"), dist);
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
