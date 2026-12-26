// `astro check` runs on TypeScript 6, and only it. It needs the compiler API that TypeScript 7 no longer has:
// `astro check` refuses 7 itself, @astrojs/check asks for `typescript` ^5 || ^6 and Volar under it for <7. The
// project's `typescript` is 7 (`tsc` in `check`); 6 is installed as `typescript-6` and given to this process alone.
// Astro's way to 7 for .astro files, @astrojs/ts-content-mapper, is experimental.
import { registerHooks } from "node:module";
import path from "node:path";

registerHooks({
	resolve: (specifier, context, nextResolve) =>
		nextResolve(specifier === "typescript" ? "typescript-6" : specifier, context),
});

const { check, parseArgsAsCheckConfig } = await import("@astrojs/check");
const flags = parseArgsAsCheckConfig(process.argv);
console.info(`Getting diagnostics for Astro files in ${path.resolve(flags.root ?? ".")}...`);
if (await check(flags)) process.exitCode = 1;
