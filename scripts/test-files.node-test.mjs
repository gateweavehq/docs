import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";

// A test file that is renamed out of its runner's pattern must fail here, not quietly stop
// running. Vitest finds `*.test.ts`; the standalone runner finds `*.node-test.mjs`.
const roots = ["scripts", "src"];
const files = roots.flatMap((dir) =>
	readdirSync(new URL(`../${dir}/`, import.meta.url), { recursive: true })
		.map((name) => `${dir}/${name.replaceAll("\\", "/")}`)
		.filter((name) => /\.[cm]?[jt]sx?$/.test(name)),
);
const source = (name) => readFileSync(new URL(`../${name}`, import.meta.url), "utf8");
const imports = (name, module) => new RegExp(`from\\s+["']${module}["']`).test(source(name));

test("every file that uses Vitest is found by Vitest", () => {
	const stray = files.filter((name) => imports(name, "vitest") && !/\.test\.ts$/.test(name));
	assert.deepEqual(stray, []);
});

test("every file that uses node:test is found by the standalone runner", () => {
	const stray = files.filter(
		(name) => imports(name, "node:test") && !/\.node-test\.mjs$/.test(name),
	);
	assert.deepEqual(stray, []);
});

test("each runner's files use that runner", () => {
	for (const name of files) {
		if (/\.node-test\.mjs$/.test(name)) assert.ok(imports(name, "node:test"), name);
		else if (/\.test\.ts$/.test(name)) assert.ok(imports(name, "vitest"), name);
	}
});

test("no script reads a file URL's pathname as a path", () => {
	// On Windows the pathname of file:///C:/x is /C:/x, which joins into C:\C:\x.
	// fileURLToPath gives a path on every system.
	const stray = files.filter((name) => /import\.meta\.url\)\.pathname/.test(source(name)));
	assert.deepEqual(stray, []);
});
