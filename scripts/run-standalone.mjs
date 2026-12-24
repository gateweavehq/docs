// Both runtimes must run exactly the same standalone files. The Vitest suites stay with Vitest.
import { spawnSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const runtime = process.argv[2];
if (runtime !== "node" && runtime !== "bun") throw new Error("Expected node or bun");

const files = readdirSync(new URL("./", import.meta.url), { recursive: true })
	.filter((name) => /\.node-test\.mjs$/.test(name))
	.map((name) => `./scripts/${name.replaceAll("\\", "/")}`)
	.sort();
for (const required of [
	"./scripts/check-dependency-audit.node-test.mjs",
	"./scripts/dependabot-policy.node-test.mjs",
	"./scripts/install-policy.node-test.mjs",
	"./scripts/repair-lock.node-test.mjs",
	"./scripts/test-files.node-test.mjs",
]) {
	if (!files.includes(required)) throw new Error(`${required} is missing`);
}

const child = spawnSync(
	runtime === "node" ? process.execPath : "bun",
	[runtime === "node" ? "--test" : "test", ...files],
	{ cwd: root, stdio: "inherit" },
);
if (child.error) throw child.error;
process.exitCode = child.status ?? 1;
