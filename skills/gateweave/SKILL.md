---
name: gateweave
description: Use when working with any Gateweave product (Track, Agents, ID, Mail, Guard, Backup), deploying or updating one with the `gateweave` CLI, connecting a product's MCP server to an agent, or contributing to a Gateweave repository. Routes to the right documentation page instead of loading everything.
---

# Gateweave

Gateweave is a set of open-source products that each run on one Cloudflare Worker in your own
account: Track (issues), Agents (coding agents and repository wikis), ID (sign-in), Mail
(mailboxes), Guard (security findings) and Backup (encrypted backups). The `gateweave` CLI deploys
and connects them, and every product has an MCP server for agents.

The documentation is at https://docs.gateweave.com and is written for agents too. This skill
only routes you; the pages are the source of truth.

## Which product, which page

| Task | Product | Start with |
| --- | --- | --- |
| Track issues, projects, planning; let an agent triage or update work | Track | [references/track.md](references/track.md) |
| See or run coding agents, repository wikis, agent pull requests | Agents | [references/agents.md](references/agents.md) |
| Add sign-in, passkeys, OpenID Connect to an app | ID | [references/id.md](references/id.md) |
| Give a person or an agent a mailbox; read or send mail | Mail | [references/mail.md](references/mail.md) |
| Look at Cloudflare or repository security findings | Guard | [references/guard.md](references/guard.md) |
| Back up Cloudflare data or test a restore | Backup | [references/backup.md](references/backup.md) |
| Deploy, update, connect or diagnose a product | `gateweave` CLI | [references/cli.md](references/cli.md) |
| Contribute an open task | Gateweave Together | https://gateweave.com/together/llms.txt |

Each reference says what the product is, which version it was written against, and links its
quickstart, MCP page and key pages.

## Read the docs the cheap way

1. Fetch https://docs.gateweave.com/llms.txt. It is the index and lists recommended entry points.
2. Open only the Markdown pages the task needs, as absolute URLs of the form
   `https://docs.gateweave.com/markdown/<product>/<page>.md`. For example
   https://docs.gateweave.com/markdown/track/quickstart.md.
3. Use `https://docs.gateweave.com/llms-small.txt` for a compact tour, and
   `https://docs.gateweave.com/llms-full.txt` only when the answer needs changelogs or
   architecture notes.
4. Each page shows the product version it describes. Before changing a product's code, read that
   repository's `AGENTS.md` and check the version matches.

## Running the `gateweave` CLI as an agent

Always set `NO_DNA=1` ([no-dna.org](https://no-dna.org)) on the command, for example
`NO_DNA=1 npx --yes gateweave doctor track`.

- Expect JSON on stdout and read it instead of scraping text. Errors are JSON too, with a `code`.
- The CLI never prompts you. A step that needs a yes stops with exit code 7 and code
  `needs-confirmation`, and carries the plan.
- Never pass `--yes` until you have shown the plan (account, release, what will be created) to the
  human and they approved it. `NO_DNA` is never a yes.
- `NO_DNA=1 npx --yes gateweave help --json` prints the command catalogue: commands, options,
  exit codes. Prefer it to guessing flags.
- NO_DNA support arrives with the CLI release that includes gateweavehq/cli#33. Until you have
  that release, use `--json` on every command instead; a command that would ask for a yes then
  stops without a terminal, and you pass an explicit `--yes` only after the human approved the
  plan. Check `npx --yes gateweave --version` and the CLI's release notes if unsure.

## Safety

- Secrets (passwords, API keys, tokens, recovery codes, `BETTER_AUTH_SECRET`) never go into
  prompts, issues, commits or files. If a command prints one, do not repeat it.
- Connect product MCP servers through the product's normal sign-in. The agent then acts with the
  signed-in person's permissions; do not mint a broader token to get around a refusal.
- Least privilege: ask for the narrowest workspace, mailbox or scope the task needs. In Mail, an
  agent sees zero mailboxes until an owner grants it one; keep sending behind approval.
- Read-only documentation needs no login. If a task needs access you do not have, say so and ask
  the person instead of working around it.
- Destructive or account-wide actions (deleting, restoring over data, changing admins) wait for
  the human's explicit go-ahead.
