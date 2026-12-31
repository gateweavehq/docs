# AGENTS.md

Guidance for AI coding agents (and humans) working in this repository. It is the single source
of truth for how the repository works; other tool-specific files only add to it.

## The project

This repository builds [docs.gateweave.com](https://docs.gateweave.com): one
[Starlight](https://starlight.astro.build) site for the docs of Gateweave's six products (Track,
Agents, ID, Mail, Guard and Backup). Every page is prerendered, and a Cloudflare Worker serves
the files as static assets; there is no Worker code.

The docs are not written here. Each product keeps its docs in its own repository under
github.com/gateweavehq, and `bun run sync` copies them in.

## How the sync pulls each product's docs

`scripts/sync.ts` goes through the products listed in `scripts/products.ts`. For each one it:

1. Asks GitHub for the repository's latest release and reads the files at that tag, or at `main`
   while the product has no release.
2. Takes `README.md` (the overview page), `CHANGELOG.md` and every `docs/**/*.md` as pages, and
   every other file under `docs/` (images) as an asset.
3. Passes each page through `scripts/transform.ts`: title, description, and links, so that links
   between products and to copied files stay on this site and links to code point at the
   version read. A final Next section with two qualifying links becomes cards on the site.
4. Writes pages to `src/content/docs/<product>/`, assets to `public/<product>/`, plain Markdown
   copies to `public/markdown/<product>/`, and the versions read and the sidebar to
   `src/generated/`.
5. Builds the What's new page (`src/content/docs/changelog.md`) and its Atom feed
   (`public/changelog.xml`) from each changelog at the version read: the latest five releases per
   product, with date, release link and upgrade note (`scripts/whats-new.ts`). `bun run whats-new`
   rebuilds both from the changelog pages already here, without the network.

It deletes and rewrites each product's folders on every run. The Sync workflow runs it daily and
by hand; when something changed it runs `bun run verify`, commits to `main` and starts the Deploy
workflow.

## What may be edited here, and what may not

| Path | Edit here? |
| --- | --- |
| `src/content/docs/<product>/`, `public/<product>/`, `public/markdown/`, `src/generated/`, `src/content/docs/changelog.md`, `public/changelog.xml` | No. Written by `bun run sync`; a hand edit is lost on the next run. Fix the page in the product's repository. |
| `scripts/products.ts` | Yes: which products, their summaries, and which of their pages go under Concepts, Guides and Reference, in what order and with what labels. A `quickstart` page goes right after Overview without being listed. A page not listed there still appears, at the end of Guides, with a warning from the sync. |
| `scripts/sync.ts`, `scripts/sidebar.ts`, `scripts/transform.ts`, `scripts/whats-new.ts` | Yes, with a test in `scripts/sidebar.test.ts`, `scripts/transform.test.ts` or `scripts/whats-new.test.ts`. |
| `src/content/docs/index.mdx`, `agent-setup.mdx`, `community-rules.md`, `404.md` | Yes: the pages that belong to this site. |
| `src/components/`, `src/styles/`, `src/assets/`, `astro.config.ts` | Yes: the site's look and behavior. |
| `src/pages/og/`, `src/routeData.ts`, `src/social-card.ts`, `src/social-card-image.ts`, `src/footerLinks.ts` | Yes: the social card each page gets (built with astro-og-canvas, text fitted by `social-card-image.ts`, tags added in `routeData.ts`) and the footer links. `bun run build` fails when a page lacks its card or tags (`scripts/social-cards.ts`, tested in `scripts/social-cards.test.ts`). |
| `public/_headers`, `public/robots.txt`, `public/favicon.svg`, `public/apple-touch-icon.png` | Yes. |
| `skills/gateweave/SKILL.md`, `scripts/agent-skill.ts` | Yes: the installable agent skill (`npx skills add docs.gateweave.com`). `SKILL.md` is hand-written; `bun run build` generates `references/*.md` from `products.ts`, `src/generated/sources.json` and `public/markdown/`, packs the skill and writes `dist/.well-known/agent-skills/` (`bun run test:built` checks it). |
| `.github/workflows/`, `wrangler.jsonc` | Yes, carefully: Deploy runs from `main` with the Cloudflare token. |

When a task is "this page says something wrong", find the file the page came from (every page
links to its source and has an edit link to it on GitHub) and change it in that product's
repository.

## Commands

Node.js 26 and Bun 1.5 (`packageManager` in `package.json`). Bun installs the packages and runs the
scripts; Node stays on PATH, because Wrangler and the build scripts run on it.

| Command | Purpose |
| --- | --- |
| `bun install` | Install dependencies |
| `bun run dev` | Run the site on http://localhost:4730 |
| `bun run sync` | Copy the products' docs again (set `GITHUB_TOKEN` to raise GitHub's limit) |
| `bun run whats-new` | Rebuild the What's new page and feed from the changelog pages already here (no network) |
| `bun run check` | Biome lint and format, Oxlint's faults-only rules with types (`.oxlintrc.json`), and Astro's type check (`bun run format` fixes most Biome findings) |
| `bun run test` | Run the tests for `scripts/` |
| `bun run build` | Build the site into `dist/`, then check every page's social card and tags |
| `bun run verify` | Everything CI runs: check, test, build |
| `bun run preview` | Build and serve it as the Worker does, on port 4730 |
| `bun run deploy` | Build and deploy to Cloudflare (CI does this; needs `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`) |

Run `bun run verify` before you consider a change done. `bun run sync` needs network access to GitHub
and changes many files; do not run it as part of an unrelated change.

## Conventions

- `wrangler.jsonc` holds no account id. Wrangler reads `CLOUDFLARE_ACCOUNT_ID` from the
  environment; the Deploy workflow sets it from the repository's `CLOUDFLARE_ACCOUNT_ID` Actions
  secret, and locally you set it yourself or log in with `wrangler login`.
- Never commit a secret, token or `.dev.vars`/`.env` file.
- Dependencies are pinned to exact versions in `package.json` and locked in `bun.lock`.
  `bunfig.toml` refuses a version younger than 3 days when Bun resolves a new one; a frozen
  install reuses what the lock already holds, so review newly locked versions in the pull
  request. A fix for a known security hole does not wait: its package goes into
  `minimumReleaseAgeExcludes` with the GHSA or CVE id in a comment, until that version is 3 days
  old. Only `trustedDependencies` (esbuild, sharp, workerd) may run install scripts.
  `bun run test` and `bun run test:node` run the same Vitest suites and the same
  `scripts/*.node-test.mjs` files, under Bun and under Node.
- Dependabot's updates drop the fields of `bun.lock` that choose the right Linux binary, and
  `scripts/install-policy.node-test.mjs` fails on them. Start a branch from the latest `main` and
  run `bun run repair:lock <number>` with the pull request's number. It makes the lock again from
  `main`'s and stops at a version or hash that neither the pull request nor `main` has. Open the
  result as a pull request of its own.
- `overrides` in `package.json` keep transitive dependencies on patched versions:
  `ws` 8.23.0 for GHSA-37g9-w4hg-h9qr; `domutils` 4.1.2 under `css-select`, because css-select 6
  asks for domutils 3 and the fix for GHSA-42h4-gpjh-8xhf and GHSA-67qx-9g9r-35qr is only in 4.1;
  `dompurify` 3.5.0 for GHSA-hrxw-jjj6-2g2j.
- Commits, pull requests and comments carry no AI attribution: no `Co-authored-by` trailer naming an AI and no "Generated with" line.
- Commits follow [Conventional Commits](https://www.conventionalcommits.org). The sync's own
  commits are `docs: sync from the products' repositories`.
- Pull requests are reviewed and merged by a maintainer; the repository's CLA applies (see
  [CONTRIBUTING.md](CONTRIBUTING.md)).
