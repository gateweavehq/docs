---
title: "Gateweave Guard"
editUrl: "https://github.com/gateweavehq/guard/edit/main/README.md"
source:
  product: "Gateweave Guard"
  title: "Gateweave Guard"
  version: "v0.10.0"
  updatedAt: "2026-12-05T10:08:04Z"
  url: "https://github.com/gateweavehq/guard/blob/v0.10.0/README.md"
  markdownUrl: "/markdown/guard/index.md"
---
Security in one place for teams on Cloudflare. Guard reads your account's Security Insights, your
zones' WAF and bot activity, and the lockfiles of your repositories, and shows what is wrong in one
list. A finding becomes a Gateweave Track issue, or a fix pull request from Gateweave Agents.

Guard only reads. It never changes a Cloudflare setting or a repository by itself.

To run Guard on your own Cloudflare account, from a fresh clone to a connected account, follow the
[quickstart](/guard/quickstart/).

Your AI assistant can ask it what is wrong: paste `https://<your-guard>/mcp` into Claude Code or any
MCP client and sign in. See [docs/self-hosting.md](/guard/self-hosting/).

> **Status: early.** It works end to end and Gateweave runs it for its own account, but it is new:
> expect changes, and read [docs/architecture.md](/guard/architecture/) before you rely on it.

## Getting started

Requirements: Node.js 24 (22+ works) and pnpm 12.

```sh
pnpm install
pnpm doctor      # checks your toolchain and setup, and explains how to fix anything missing
pnpm dev:setup   # one-time: creates .dev.vars and migrates the local D1 database
pnpm dev         # http://localhost:4760
```

The app runs on http://localhost:4760, with Workers, D1 and Durable Objects local. To run Guard on
your own Cloudflare account instead, see [docs/self-hosting.md](/guard/self-hosting/).

## Scripts

| Command          | What it does                                             |
| ---------------- | -------------------------------------------------------- |
| `pnpm dev`       | Run the app locally with Workers, D1 and Durable Objects |
| `pnpm doctor`    | Check the local toolchain and setup                      |
| `pnpm check`     | Lint and format check (Biome)                            |
| `pnpm format`    | Apply formatting and safe lint fixes                     |
| `pnpm typecheck` | Type-check every package                                 |
| `pnpm test`      | Run every test suite                                     |
| `pnpm build`     | Production build                                         |
| `pnpm verify`    | Everything CI runs: check, typecheck, test and build     |

To contribute, see [CONTRIBUTING.md](https://github.com/gateweavehq/guard/blob/v0.10.0/CONTRIBUTING.md). Report security problems privately, as
[SECURITY.md](https://github.com/gateweavehq/guard/blob/v0.10.0/SECURITY.md) describes.

Licensed under the GNU Affero General Public License v3.0 only.
