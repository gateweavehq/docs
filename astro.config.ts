import starlight from "@astrojs/starlight";
import { defineConfig } from "astro/config";
import mermaid from "astro-mermaid";
import starlightLinksValidator from "starlight-links-validator";
import starlightLlmsTxt from "starlight-llms-txt";
import { entryPointsMarkdown, llmsNotes } from "./scripts/products.ts";
import sidebar from "./src/generated/sidebar.json" with { type: "json" };
import products from "./src/generated/sources.json" with { type: "json" };

const site = "https://docs.gateweave.com";

export default defineConfig({
	site,
	trailingSlash: "always",
	integrations: [
		// Before Starlight, so its code blocks reach the page as diagrams.
		// Dagre keeps flowcharts from downloading Mermaid 12's default ELK layout.
		mermaid({
			autoTheme: true,
			enableLog: false,
			mermaidConfig: { layout: "dagre", flowchart: { useMaxWidth: false } },
		}),
		starlight({
			title: "Gateweave Docs",
			description:
				"Documentation for Gateweave's open-source business tools on Cloudflare: Track, Agents, ID, Mail, Guard and Backup.",
			logo: { src: "./src/assets/logo.svg", alt: "Gateweave" },
			favicon: "/favicon.svg",
			head: [
				{ tag: "link", attrs: { rel: "describedby", href: `${site}/llms.txt` } },
				// Wide code blocks, tables and diagrams: reachable by keyboard, each with its own name.
				{ tag: "script", attrs: { src: "/scroll-regions.js", defer: true } },
				{
					tag: "link",
					attrs: {
						rel: "alternate",
						type: "application/atom+xml",
						title: "Gateweave: what's new",
						href: `${site}/changelog.xml`,
					},
				},
			],
			social: [{ icon: "github", label: "GitHub", href: "https://github.com/gateweavehq" }],
			customCss: [
				"@fontsource-variable/geist",
				"@fontsource-variable/geist-mono",
				"./src/styles/theme.css",
				"./src/styles/home.css",
			],
			components: {
				Footer: "./src/components/Footer.astro",
				Hero: "./src/components/Hero.astro",
				MarkdownContent: "./src/components/MarkdownContent.astro",
				PageTitle: "./src/components/PageTitle.astro",
			},
			// Adds each page's social card to its head (cards are built by `src/pages/og/`).
			routeMiddleware: "./src/routeData.ts",
			sidebar: [
				{ label: "Home", link: "/" },
				{ label: "Agent setup", link: "/agent-setup/" },
				{ label: "Community rules", link: "/community-rules/" },
				{ label: "What's new", link: "/changelog/" },
				...sidebar,
			],
			lastUpdated: false,
			pagination: true,
			plugins: [
				starlightLinksValidator({ sameSitePolicy: "validate", errorOnLocalLinks: false }),
				starlightLlmsTxt({
					projectName: "Gateweave",
					description:
						"Gateweave is a family of open-source business tools that run on Cloudflare: each is one Worker, with Durable Objects and D1, that you can run on your own account or use on Gateweave Cloud.",
					details: [
						products.map((p) => `- ${p.name} (${p.version}): ${p.summary}`).join("\n"),
						entryPointsMarkdown(site),
						llmsNotes,
					].join("\n\n"),
					// The short version is for using the products: changelogs and architecture notes, which make
					// up most of the text, stay in llms-full.txt and in each product's own file. The matcher
					// is anchored, so the root "What's new" page needs its own entry.
					exclude: ["changelog", "*/changelog", "*/architecture", "404"],
					// Preserve the line breaks that separate Markdown list items.
					minify: { whitespace: false },
					customSets: [
						...products.map((p) => ({
							label: p.name,
							paths: [`${p.key}/**`, p.key],
							description: p.summary,
						})),
						{
							label: "Community rules",
							paths: ["community-rules"],
							description:
								"How contributions earn standing, what is never for sale, who decides, and the close reasons with their appeals.",
						},
					],
				}),
			],
		}),
	],
});
