/** Writes the agent skill and its well-known index into the built site (`dist/`). */
import { join } from "node:path";
import { writeAgentSkill } from "./agent-skill.ts";

const root = join(import.meta.dirname, "..");
writeAgentSkill(root, join(root, "dist"));
console.log("agent skill: wrote dist/.well-known/agent-skills/");
