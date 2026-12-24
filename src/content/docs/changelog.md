---
title: "What's new"
description: "The latest five releases of each Gateweave product, with their dates, links to the releases and upgrade notes."
editUrl: false
---

The latest 5 releases of each Gateweave product, newest first. Under a release, the note for people who run their own copy says what to do when updating. Follow along with the [Atom feed](/changelog.xml).

## Gateweave Track

- 2026-12-24 · [v0.58.0](https://github.com/gateweavehq/track/releases/tag/v0.58.0)
- 2026-12-24 · [v0.57.1](https://github.com/gateweavehq/track/releases/tag/v0.57.1)
- 2026-12-24 · [v0.57.0](https://github.com/gateweavehq/track/releases/tag/v0.57.0)
- 2026-12-24 · [v0.56.0](https://github.com/gateweavehq/track/releases/tag/v0.56.0)
- 2026-12-24 · [v0.55.5](https://github.com/gateweavehq/track/releases/tag/v0.55.5)

[Full Gateweave Track changelog](/track/changelog/)

## Gateweave Agents

- 2026-12-24 · [v0.39.1](https://github.com/gateweavehq/agents/releases/tag/v0.39.1)
- 2026-12-24 · [v0.39.0](https://github.com/gateweavehq/agents/releases/tag/v0.39.0)
- 2026-12-10 · [v0.38.0](https://github.com/gateweavehq/agents/releases/tag/v0.38.0)
- 2026-12-05 · [v0.37.0](https://github.com/gateweavehq/agents/releases/tag/v0.37.0)
- 2026-11-27 · [v0.36.0](https://github.com/gateweavehq/agents/releases/tag/v0.36.0)

  - **Update.** There is no migration, in D1 or in the workspace registry. The registry records
    each sandbox-minutes alert it sends in its Durable Object's key-value storage, so that each
    goes out once a month.
  - **`SANDBOX_MONTHLY_MINUTES`** is optional. Unset or empty, a workspace has no monthly cap. A
    number of zero or more sets the minutes; any other value, such as a negative number or a word,
    allows none. "Sandboxes" in `docs/self-hosting.md` describes it, and the Settings table in the
    same file lists it.

[Full Gateweave Agents changelog](/agents/changelog/)

## Gateweave ID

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

- 2026-12-09 · [v0.17.1](https://github.com/gateweavehq/id/releases/tag/v0.17.1)

  No migration, variable, secret or binding. Deploy as usual, with `pnpm install` first so the new
  dependency versions are installed.

- 2026-12-04 · [v0.17.0](https://github.com/gateweavehq/id/releases/tag/v0.17.0)

  - **One migration applies automatically at deploy.** It ends outstanding password reset links:
    links asked for before reset identifiers were hashed cannot be carried over, so anyone in the
    middle of a reset asks for a fresh link after you update. Nothing else is needed.
  - **Machine clients stay off unless you opt in.** The upgrade needs no new required setting;
    to use them, set `OIDC_MACHINE_CLIENTS` to `"1"` as a variable. The hosted cloud and staging
    configurations now supply their environment marker (`GATEWEAVE_ENVIRONMENT`), which the
    production Turnstile guard reads; a self-hosted copy needs nothing for it. No secret or binding
    is new, renamed or required.
  - Deploy as usual, with `pnpm install` first so the new dependency versions are installed.

- 2026-11-19 · [v0.16.3](https://github.com/gateweavehq/id/releases/tag/v0.16.3)

  - **Update.** Migrations `0020` and `0021` add the outbox table. A deploy applies them before the
    new code, and the previous version runs fine on them.
  - **A second cron.** The Worker now also runs every five minutes (`*/5 * * * *`), next to the
    daily run. A deployment without the `LOGOUTS` queue keeps its old behavior: a refused handoff
    is logged.

[Full Gateweave ID changelog](/id/changelog/)

## Gateweave Mail

- 2026-12-24 · [v0.8.1](https://github.com/gateweavehq/mail/releases/tag/v0.8.1)
- 2026-12-24 · [v0.8.0](https://github.com/gateweavehq/mail/releases/tag/v0.8.0)
- 2026-12-24 · [v0.7.0](https://github.com/gateweavehq/mail/releases/tag/v0.7.0)
- 2026-12-18 · [v0.6.0](https://github.com/gateweavehq/mail/releases/tag/v0.6.0)
- 2026-12-09 · [v0.5.1](https://github.com/gateweavehq/mail/releases/tag/v0.5.1)

[Full Gateweave Mail changelog](/mail/changelog/)

## Gateweave Guard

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

- 2026-12-24 · [v0.10.1](https://github.com/gateweavehq/guard/releases/tag/v0.10.1)
- 2026-12-19 · [v0.10.0](https://github.com/gateweavehq/guard/releases/tag/v0.10.0)

  - **One migration applies at deploy.** `0018` adds a nullable `connection.dnssec_outcome` column.
    It is additive and needs no backfill.
  - To turn on the new checks for a self-hosted copy, add the two optional read permissions to the
    Cloudflare token; `docs/self-hosting.md` lists them.

[Full Gateweave Guard changelog](/guard/changelog/)

## Gateweave Backup

There is no release yet. [Its changelog](/backup/changelog/) says what changed on `main`.
