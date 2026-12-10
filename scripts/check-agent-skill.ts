/** Fails a built site when the agent skill index, archive or its links are wrong. */
import { join } from "node:path";
import { checkAgentSkill } from "./agent-skill.ts";

const problems = checkAgentSkill(join(import.meta.dirname, "../dist"));
if (problems.length > 0) {
	console.error(
		`agent skill: ${problems.length} problem(s)\n${problems.map((p) => `  ${p}`).join("\n")}`,
	);
	process.exit(1);
}
console.log("agent skill: index, archive digest, files and Markdown links are valid.");
