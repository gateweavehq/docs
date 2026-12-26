---
title: "What's new"
description: "The latest five releases of each Gateweave product, with their dates, links to the releases and upgrade notes."
editUrl: false
---

The latest 5 releases of each Gateweave product, newest first. Under a release, the note for people who run their own copy says what to do when updating. Follow along with the [Atom feed](/changelog.xml).

## Gateweave Track

- 2026-12-26 · [v0.61.0](https://github.com/gateweavehq/track/releases/tag/v0.61.0)

  - The bodies of finished deliveries are gone for good after the update. You can go back to 0.60.0
    without losing anything else.

- 2026-12-26 · [v0.60.0](https://github.com/gateweavehq/track/releases/tag/v0.60.0)
- 2026-12-25 · [v0.59.1](https://github.com/gateweavehq/track/releases/tag/v0.59.1)
- 2026-12-24 · [v0.59.0](https://github.com/gateweavehq/track/releases/tag/v0.59.0)

  - Install [Bun](https://bun.com/docs/installation) 1.5 if you deploy from the command line, then run
    `bun install` and `bun run deploy`. The first `bun install` replaces what pnpm put in
    `node_modules`.
  - **One workspace migration** runs on its own when each workspace wakes:
    `0057_pull_request_revision`, an empty `revision` column on pull requests.
  - There is no D1 migration, and no new variable, secret or binding.

- 2026-12-24 · [v0.58.0](https://github.com/gateweavehq/track/releases/tag/v0.58.0)

[Full Gateweave Track changelog](/track/changelog/)

## Gateweave Agents

- 2026-12-26 · [v0.41.3](https://github.com/gateweavehq/agents/releases/tag/v0.41.3)
- 2026-12-26 · [v0.41.2](https://github.com/gateweavehq/agents/releases/tag/v0.41.2)
- 2026-12-25 · [v0.41.1](https://github.com/gateweavehq/agents/releases/tag/v0.41.1)
- 2026-12-25 · [v0.41.0](https://github.com/gateweavehq/agents/releases/tag/v0.41.0)
- 2026-12-24 · [v0.40.0](https://github.com/gateweavehq/agents/releases/tag/v0.40.0)

[Full Gateweave Agents changelog](/agents/changelog/)

## Gateweave ID

- 2026-12-26 · [v0.20.1](https://github.com/gateweavehq/id/releases/tag/v0.20.1)

  - There is no migration, and no new variable, secret or binding, so you can go back to 0.20.0
    without losing anything.
  - ID is now built and tested with Node.js 26. ([#232](https://github.com/gateweavehq/id/pull/232))
  - When Bun picks a new package version, it must be at least 3 days old, where it was 14. An install
    from the lock file keeps the locked versions.
    ([#233](https://github.com/gateweavehq/id/pull/233))

- 2026-12-25 · [v0.20.0](https://github.com/gateweavehq/id/releases/tag/v0.20.0)

  - There is no migration, and no new variable, secret or binding, so you can go back to 0.19.0
    without losing anything.

- 2026-12-24 · [v0.19.0](https://github.com/gateweavehq/id/releases/tag/v0.19.0)

  - Install [Bun](https://bun.com/docs/installation) 1.5 if you deploy from the command line, then run
    `bun install` and `bun run deploy`. The first `bun install` replaces what pnpm put in
    `node_modules`.
  - There is no migration, and no new variable, secret or binding, so you can go back to 0.18.1 without
    losing anything.

- 2026-12-24 · [v0.18.1](https://github.com/gateweavehq/id/releases/tag/v0.18.1)

  - **Migration 0024** deletes the reset links stored the old way: links that were open when you upgrade
    stop working, so the person asks for a new one. `pnpm run deploy` applies it before the new code goes
    live.
  - The statement in [docs/self-hosting.md](/id/self-hosting/)
    for letting a locked-out owner back in writes the new form; use the current one, not a copy you kept.

- 2026-12-24 · [v0.18.0](https://github.com/gateweavehq/id/releases/tag/v0.18.0)

  - **Migration 0023** adds `session.factor_confirmed_at`, a nullable column. `pnpm run deploy` applies it.
  - **Set `PASSKEY_HANDLE_SECRET`** (at least 32 random bytes, base64url, kept in your password manager)
    with `pnpm wrangler secret put PASSKEY_HANDLE_SECRET`. Without it, nobody can add a passkey. Changing
    it later leaves passkeys signing in, but they must be added again to confirm in place. See
    [docs/self-hosting.md](/id/self-hosting/).
  - Run `pnpm install` first, for the new dependency versions.

[Full Gateweave ID changelog](/id/changelog/)

## Gateweave Mail

- 2026-12-26 · [v0.12.1](https://github.com/gateweavehq/mail/releases/tag/v0.12.1)
- 2026-12-25 · [v0.12.0](https://github.com/gateweavehq/mail/releases/tag/v0.12.0)
- 2026-12-25 · [v0.11.0](https://github.com/gateweavehq/mail/releases/tag/v0.11.0)
- 2026-12-24 · [v0.10.0](https://github.com/gateweavehq/mail/releases/tag/v0.10.0)
- 2026-12-24 · [v0.9.0](https://github.com/gateweavehq/mail/releases/tag/v0.9.0)

[Full Gateweave Mail changelog](/mail/changelog/)

## Gateweave Guard

- 2026-12-26 · [v0.13.2](https://github.com/gateweavehq/guard/releases/tag/v0.13.2)

  - There is no migration, and no new variable, secret or binding, so you can go back to 0.13.1
    without losing anything.
  - To get the first fix, check that the token of your Cloudflare connection has Zone › DNS › Read.

- 2026-12-25 · [v0.13.1](https://github.com/gateweavehq/guard/releases/tag/v0.13.1)

  - There is no migration, and no new variable, secret or binding, so you can go back to 0.13.0
    without losing anything.

- 2026-12-24 · [v0.13.0](https://github.com/gateweavehq/guard/releases/tag/v0.13.0)

  - Install [Bun](https://bun.com/docs/installation) 1.5 if you deploy from the command line, then run
    `bun install` and `bun run deploy`. The first `bun install` replaces what pnpm put in
    `node_modules`.
  - There is no migration, and no new variable, secret or binding, so you can go back to 0.12.0 without
    losing anything.
  - If you take Dependabot's pull requests: it leaves entries out of `bun.lock`. `bun run repair:lock <PR>`
    makes the lock again. ([#135](https://github.com/gateweavehq/guard/pull/135),
    [#136](https://github.com/gateweavehq/guard/pull/136),
    [#138](https://github.com/gateweavehq/guard/pull/138))

- 2026-12-24 · [v0.12.0](https://github.com/gateweavehq/guard/releases/tag/v0.12.0)

  - No migration, variable, secret or binding changes. Update as usual.
  - **Repositories that already use Bun can get new findings** at their next scan, within a day or on
    "Scan now", and the alerts that go with critical and high ones.

- 2026-12-24 · [v0.11.0](https://github.com/gateweavehq/guard/releases/tag/v0.11.0)

  - **Migration `0019_lockfiles_outcome`** adds `connection.lockfiles_outcome`, a nullable text column.
    `pnpm run deploy` applies it. Connections show the new wording after their next scan.
  - **Before updating:** members with an unverified address stop getting alerts and summaries. To see who
    that affects, run
    `SELECT email FROM user WHERE email_verified = 0` on the D1 database. No variable, secret or binding
    changes.

[Full Gateweave Guard changelog](/guard/changelog/)

## Gateweave Backup

There is no release yet. [Its changelog](/backup/changelog/) says what changed on `main`.
