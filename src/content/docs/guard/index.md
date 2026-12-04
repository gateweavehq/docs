---
title: "Gateweave Guard"
editUrl: "https://github.com/gateweavehq/guard/edit/main/README.md"
source:
  product: "Gateweave Guard"
  title: "Gateweave Guard"
  version: "v0.7.0"
  updatedAt: "2026-11-28T02:01:57Z"
  url: "https://github.com/gateweavehq/guard/blob/v0.7.0/README.md"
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

To contribute, see [CONTRIBUTING.md](https://github.com/gateweavehq/guard/blob/v0.7.0/CONTRIBUTING.md). Report security problems privately, as
[SECURITY.md](https://github.com/gateweavehq/guard/blob/v0.7.0/SECURITY.md) describes.

Licensed under the GNU Affero General Public License v3.0 only.
