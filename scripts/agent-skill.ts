/**
 * The installable Gateweave agent skill, published for the Vercel skills CLI
 * (`npx skills add docs.gateweave.com`).
 *
 * The CLI reads `/.well-known/agent-skills/index.json` (discovery schema 0.2.0; see
 * https://github.com/vercel-labs/skills, src/sources/wellknown.ts). Each entry names an
 * artifact and its SHA-256 digest. Ours is a `.tar.gz` with `SKILL.md` at its root and
 * `references/*.md` beside it. `skills/gateweave/SKILL.md` is hand-written; the references are
 * generated from `products.ts`, `src/generated/sources.json` and the Markdown copies in
 * `public/markdown/`, so they cannot drift from the synced docs.
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { gunzipSync, gzipSync } from "node:zlib";
import { markdownPath } from "../src/markdown-page.ts";
import { products } from "./products.ts";

export const SITE = "https://docs.gateweave.com";
export const SCHEMA = "https://schemas.agentskills.io/discovery/0.2.0/schema.json";
export const SKILL_NAME = "gateweave";
export const WELL_KNOWN = ".well-known/agent-skills";
export const ARCHIVE = `${SKILL_NAME}.tar.gz`;

/** The CLI release the CLI reference was written against (gateweavehq/cli), as an npm version. */
export const CLI_VERSION = "0.3.1";
/** The first CLI release with NO_DNA; a fact about the CLI, not the version the examples pin. */
const NO_DNA_SINCE = "0.3.0";
const CLI_PACKAGE = `gateweave@${CLI_VERSION}`;

export type SkillFiles = Map<string, string>;

interface Source {
	key: string;
	name: string;
	version: string;
}

const sha256 = (data: Uint8Array | string) => createHash("sha256").update(data).digest("hex");

function titleOf(root: string, path: string): string {
	const text = readFileSync(join(root, "public/markdown", path), "utf8");
	const heading = text.match(/^# (.+)$/m);
	return heading?.[1]?.trim() ?? path;
}

const url = (path: string) => `${SITE}${markdownPath(path.slice(0, -".md".length))}`;

/** Page paths under `public/markdown/<key>/` in the order a reader wants them. */
function pagesOf(root: string, key: string): string[] {
	const product = products.find((p) => p.key === key);
	if (!product) return [];
	const dir = join(root, "public/markdown", key);
	const slugs = [
		"quickstart",
		"index",
		...(product.groups.concepts ?? []),
		...(product.groups.guides ?? []),
		...(product.groups.reference ?? []),
		"changelog",
	];
	const files = readdirSync(dir, { recursive: true, encoding: "utf8" })
		.filter((name) => name.endsWith(".md"))
		.map((name) => name.replaceAll("\\", "/"))
		.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
	// Keep the curated order, then include new pages before the sidebar has grouped them.
	const pages = new Set<string>();
	for (const slug of slugs) {
		for (const file of files) {
			if (file === `${slug}.md` || file.startsWith(`${slug}/`)) pages.add(file);
		}
	}
	for (const file of files) pages.add(file);
	return [...pages].map((file) => `${key}/${file}`);
}

function productReference(root: string, source: Source): string {
	const product = products.find((p) => p.key === source.key);
	if (!product) throw new Error(`unknown product ${source.key}`);
	const pages = pagesOf(root, source.key);
	const has = (page: string) => pages.includes(`${source.key}/${page}.md`);
	const pinned =
		source.version === "main"
			? "the `main` branch (the product has no release yet)"
			: `release ${source.version}`;
	const lines = [
		`# ${source.name}`,
		"",
		`Written against ${pinned}, as synced to docs.gateweave.com. If the product's own docs say something different, they win.`,
		"",
		product.summary,
		"",
		`Source: https://github.com/gateweavehq/${product.repo}. Read its \`AGENTS.md\` before changing code.`,
		"",
		"## Entry points",
		"",
	];
	if (has("quickstart")) {
		lines.push(
			`- Quickstart: [${titleOf(root, `${source.key}/quickstart.md`)}](${url(`${source.key}/quickstart.md`)})`,
		);
	}
	lines.push(
		`- Overview: [${titleOf(root, `${source.key}/index.md`)}](${url(`${source.key}/index.md`)})`,
	);
	if (has("mcp")) {
		const mcpPage = readFileSync(join(root, "public/markdown", source.key, "mcp.md"), "utf8");
		const endpoint = mcpPage.match(/https:\/\/[a-z]+\.gateweave\.com\/mcp/)?.[0];
		lines.push(
			`- MCP server${endpoint ? ` (${endpoint}; a self-hosted copy serves it at \`/mcp\`)` : ""}: [${titleOf(root, `${source.key}/mcp.md`)}](${url(`${source.key}/mcp.md`)}). Sign in through the product's normal flow; the agent has the signed-in person's permissions.`,
		);
	} else {
		lines.push("- MCP: the product docs do not describe an MCP server.");
	}
	lines.push("", "## Key pages", "");
	for (const page of pages) {
		if (
			page === `${source.key}/index.md` ||
			page === `${source.key}/quickstart.md` ||
			page === `${source.key}/mcp.md`
		)
			continue;
		lines.push(`- [${titleOf(root, page)}](${url(page)})`);
	}
	lines.push("");
	return lines.join("\n");
}

function cliReference(): string {
	return [
		"# Gateweave CLI",
		"",
		`Written against gateweavehq/cli release v${CLI_VERSION}. The CLI is not part of the synced product docs; its README is the reference.`,
		"",
		`One command line for Gateweave: deploy a product into your own Cloudflare account, update it, connect products and check a deployment. Run it with \`npx --yes ${CLI_PACKAGE}\` (Node 22 or newer; Wrangler signed in or \`CLOUDFLARE_API_TOKEN\` set).`,
		"",
		"- README and command reference: https://github.com/gateweavehq/cli#readme",
		"- Commands: `deploy track|id`, `doctor track|id`, `update track|id`, `connect id track`.",
		`- Run it as an agent: prefix \`NO_DNA=1\`, read the JSON, and never pass \`--yes\` before the human has seen the plan. A missing yes stops with exit 7 and \`needs-confirmation\`. See https://no-dna.org and the CLI's "For AI agents (NO_DNA)" section. NO_DNA support needs CLI ${NO_DNA_SINCE} or newer. These examples pin exactly ${CLI_VERSION}; if you deliberately run another version, check its contract first. With an older release, use \`--json\` and an explicit \`--yes\` after approval.`,
		`- Command catalogue: \`NO_DNA=1 npx --yes ${CLI_PACKAGE} help --json\` (same release).`,
		"- Recorded deployments live in the CLI's config folder (`deployments.json`); it holds no secrets.",
		`- Product quickstarts for the same deployments: ${products
			.filter((p) => ["track", "id"].includes(p.key))
			.map((p) => url(`${p.key}/quickstart.md`))
			.join(", ")}`,
		"",
	].join("\n");
}

/** Every file of the skill by archive path: the hand-written SKILL.md plus generated references. */
export function skillFiles(root: string): SkillFiles {
	const files: SkillFiles = new Map();
	files.set("SKILL.md", readFileSync(join(root, "skills", SKILL_NAME, "SKILL.md"), "utf8"));
	const sources = JSON.parse(
		readFileSync(join(root, "src/generated/sources.json"), "utf8"),
	) as Source[];
	for (const source of sources) {
		files.set(`references/${source.key}.md`, productReference(root, source));
	}
	files.set("references/cli.md", cliReference());
	return files;
}

const octal = (n: number, width: number) => `${n.toString(8).padStart(width - 1, "0")}\0`;

/** A deterministic ustar archive: sorted entries, fixed mode, owner and time. */
export function tar(files: SkillFiles): Buffer {
	const blocks: Buffer[] = [];
	const names = [...files.keys()].sort((a, b) =>
		a === "SKILL.md" ? -1 : b === "SKILL.md" ? 1 : a.localeCompare(b),
	);
	for (const name of names) {
		const body = Buffer.from(files.get(name) as string, "utf8");
		if (Buffer.byteLength(name) > 100) throw new Error(`path too long for tar: ${name}`);
		const header = Buffer.alloc(512);
		header.write(name, 0, "utf8");
		header.write(octal(0o644, 8), 100);
		header.write(octal(0, 8), 108);
		header.write(octal(0, 8), 116);
		header.write(octal(body.length, 12), 124);
		header.write(octal(0, 12), 136);
		header.fill(" ", 148, 156);
		header.write("0", 156);
		header.write("ustar\0", 257);
		header.write("00", 263);
		const sum = header.reduce((total, byte) => total + byte, 0);
		header.write(`${sum.toString(8).padStart(6, "0")}\0 `, 148);
		blocks.push(header, body, Buffer.alloc((512 - (body.length % 512)) % 512));
	}
	blocks.push(Buffer.alloc(1024));
	return Buffer.concat(blocks);
}

/** Gzip with the header fixed (no time, Unix OS byte) so the digest is the same on every machine. */
export function pack(files: SkillFiles): Buffer {
	const gz = gzipSync(tar(files), { level: 9 });
	gz.fill(0, 4, 8);
	gz[9] = 3;
	return gz;
}

export interface SkillIndex {
	$schema: string;
	skills: { name: string; type: "archive"; description: string; url: string; digest: string }[];
}

export function descriptionOf(skillMd: string): string {
	const front = skillMd.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? "";
	return front.match(/^description:\s*(.+)$/m)?.[1]?.trim() ?? "";
}

export function buildIndex(files: SkillFiles, archive: Buffer): SkillIndex {
	return {
		$schema: SCHEMA,
		skills: [
			{
				name: SKILL_NAME,
				type: "archive",
				description: descriptionOf(files.get("SKILL.md") as string),
				url: ARCHIVE,
				digest: `sha256:${sha256(archive)}`,
			},
		],
	};
}

/** Writes index.json, the archive and each file loose (for browsing) under `dist`. */
export function writeAgentSkill(root: string, dist: string): void {
	const files = skillFiles(root);
	const archive = pack(files);
	const base = join(dist, WELL_KNOWN);
	const put = (path: string, data: string | Buffer) => {
		mkdirSync(dirname(path), { recursive: true });
		writeFileSync(path, data);
	};
	put(join(base, ARCHIVE), archive);
	put(join(base, "index.json"), `${JSON.stringify(buildIndex(files, archive), null, "\t")}\n`);
	for (const [name, text] of files) put(join(base, SKILL_NAME, name), text);
}

/** Reads a `.tar.gz` the way the skills CLI does (regular files only, safe paths). */
export function untar(archive: Uint8Array): SkillFiles {
	const data = gunzipSync(archive);
	const files: SkillFiles = new Map();
	for (let offset = 0; offset + 512 <= data.length; ) {
		const header = data.subarray(offset, offset + 512);
		if (header.every((byte) => byte === 0)) break;
		const field = (start: number, length: number) =>
			Buffer.from(header.subarray(start, start + length))
				.toString("utf8")
				.split("\0")[0] ?? "";
		const name = field(0, 100);
		const size = Number.parseInt(field(124, 12).trim() || "0", 8);
		const type = header[156];
		offset += 512;
		if (type === 0 || type === 0x30) {
			files.set(name, Buffer.from(data.subarray(offset, offset + size)).toString("utf8"));
		}
		offset += Math.ceil(size / 512) * 512;
	}
	return files;
}

const NAME = /^(?!.*--)[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$/;

/** Problems in a built `dist`: the index shape the skills CLI accepts, digests, files and links. */
export function checkAgentSkill(dist: string): string[] {
	const problems: string[] = [];
	const base = join(dist, WELL_KNOWN);
	const indexPath = join(base, "index.json");
	if (!existsSync(indexPath)) return [`${WELL_KNOWN}/index.json: missing from the build`];
	let index: SkillIndex;
	try {
		index = JSON.parse(readFileSync(indexPath, "utf8"));
	} catch {
		return [`${WELL_KNOWN}/index.json: not valid JSON`];
	}
	if (index.$schema !== SCHEMA) problems.push(`index.json: $schema must be ${SCHEMA}`);
	if (!Array.isArray(index.skills) || index.skills.length === 0) {
		return [...problems, "index.json: skills must be a non-empty array"];
	}
	const names = new Set<string>();
	for (const entry of index.skills) {
		const label = `index.json skill "${entry.name}"`;
		if (!NAME.test(entry.name ?? "")) problems.push(`${label}: invalid name`);
		if (names.has(entry.name)) problems.push(`${label}: duplicate name`);
		names.add(entry.name);
		if (!entry.description || entry.description.length > 1024) {
			problems.push(`${label}: description must be 1 to 1024 characters`);
		}
		if (entry.type !== "archive" && entry.type !== "skill-md") problems.push(`${label}: bad type`);
		if (!/^sha256:[a-f0-9]{64}$/.test(entry.digest ?? "")) {
			problems.push(`${label}: digest must be sha256:<64 hex>`);
		}
		if (!entry.url || /^[a-z]+:/i.test(entry.url) || entry.url.startsWith("/")) {
			problems.push(`${label}: url must be relative to index.json`);
			continue;
		}
		const artifact = join(base, entry.url);
		if (!existsSync(artifact)) {
			problems.push(`${label}: artifact is missing: ${entry.url}`);
			continue;
		}
		const bytes = readFileSync(artifact);
		if (`sha256:${sha256(bytes)}` !== entry.digest)
			problems.push(`${label}: digest does not match ${entry.url}`);
		if (entry.type !== "archive") continue;
		let files: SkillFiles;
		try {
			files = untar(bytes);
		} catch {
			problems.push(`${label}: ${entry.url} is not a readable tar.gz`);
			continue;
		}
		const skillMd = files.get("SKILL.md");
		if (!skillMd) {
			problems.push(`${label}: SKILL.md is not at the archive root`);
			continue;
		}
		const front = skillMd.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? "";
		if (front.match(/^name:\s*(.+)$/m)?.[1]?.trim() !== entry.name) {
			problems.push(`${label}: SKILL.md front matter name must equal the index name`);
		}
		if (!front.match(/^description:\s*\S/m)) problems.push(`${label}: SKILL.md has no description`);
		if (descriptionOf(skillMd) !== entry.description) {
			problems.push(`${label}: index description differs from SKILL.md`);
		}
		for (const [path, text] of files) {
			const loose = join(base, entry.name, path);
			if (!existsSync(loose) || readFileSync(loose, "utf8") !== text) {
				problems.push(`${label}: loose copy of ${path} is missing or differs from the archive`);
			}
			for (const target of text.matchAll(
				/\]\(([^)\s]+)\)|(?<![(\w])(https:\/\/docs\.gateweave\.com\/[^\s)`<>,;]+)/g,
			)) {
				const link = (target[1] ?? target[2] ?? "").replace(/[.:]+$/, "");
				if (link.startsWith(`${SITE}/markdown/`)) {
					problems.push(`${path}: linked Markdown copy is not the canonical twin: ${link}`);
				} else if (link.startsWith(`${SITE}/`) && link.endsWith(".md")) {
					const file = join(dist, new URL(link).pathname);
					if (!existsSync(file) || statSync(file).size === 0) {
						problems.push(`${path}: linked Markdown twin does not exist: ${link}`);
					}
				} else if (!/^[a-z]+:/i.test(link) && !link.startsWith("#")) {
					if (!files.has(link))
						problems.push(`${path}: relative link does not exist in the skill: ${link}`);
				}
			}
		}
		for (const key of products.map((p) => p.key)) {
			if (!files.has(`references/${key}.md`))
				problems.push(`${label}: missing references/${key}.md`);
		}
		if (!files.has("references/cli.md")) problems.push(`${label}: missing references/cli.md`);
	}
	return problems;
}
