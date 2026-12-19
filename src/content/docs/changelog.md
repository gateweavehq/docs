---
title: "What's new"
description: "The latest five releases of each Gateweave product, with their dates, links to the releases and upgrade notes."
editUrl: false
---

The latest 5 releases of each Gateweave product, newest first. Under a release, the note for people who run their own copy says what to do when updating. Follow along with the [Atom feed](/changelog.xml).

## Gateweave Track

- 2026-12-19 · [v0.55.4](https://github.com/gateweavehq/track/releases/tag/v0.55.4)
- 2026-12-19 · [v0.55.3](https://github.com/gateweavehq/track/releases/tag/v0.55.3)
- 2026-12-19 · [v0.55.2](https://github.com/gateweavehq/track/releases/tag/v0.55.2)
- 2026-12-18 · [v0.55.1](https://github.com/gateweavehq/track/releases/tag/v0.55.1)
- 2026-12-18 · [v0.55.0](https://github.com/gateweavehq/track/releases/tag/v0.55.0)

[Full Gateweave Track changelog](/track/changelog/)

## Gateweave Agents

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

- 2026-11-26 · [v0.35.1](https://github.com/gateweavehq/agents/releases/tag/v0.35.1)

  - **Update.** There is no migration. If the usage dataset is bound, each run's point gains
    `double10` to `double13` after the existing fields, so queries that name the earlier fields
    keep working. "Usage across workspaces" in `docs/self-hosting.md` has a query that sums the
    counts by workspace and agent.

- 2026-11-26 · [v0.35.0](https://github.com/gateweavehq/agents/releases/tag/v0.35.0)

  - **Update.** `pnpm run deploy` applies the D1 migration (`0013_workspace_deletion`, a new table)
    before the new code goes live. The four registry migrations (`0046` to `0049`: three new tables
    and three nullable columns) are in each workspace's registry and run by themselves when the
    workspace is next used; there is no step for you.
  - **Data left by earlier deletions.** From the first daily run after the update, a workspace
    that is gone but still has a location row is taken as deleted, and its objects are deleted.
  - **`TARGET_RULE` still defaults to `log`.** A call with a destination the agent learned only
    from outside content runs, and the run page counts it. Refusing such calls by default moves to
    a later release; to refuse them now, set `enforce`, as "Tool destinations" in
    `docs/self-hosting.md` says.
  - **`SANDBOX_IDLE_MINUTES`** is optional: unset or mistyped it is 5, and it takes a number above
    0 and up to 300. Set `15` to keep the old behaviour.
  - **Track run reporting** needs a Track that takes run reports, 0.47.0 or later. A report links
    to the run's page only when `BETTER_AUTH_URL` is set.

[Full Gateweave Agents changelog](/agents/changelog/)

## Gateweave ID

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

- 2026-11-18 · [v0.16.2](https://github.com/gateweavehq/id/releases/tag/v0.16.2)

  - **Update.** No database migration, new secret or environment variable is required.

- 2026-11-18 · [v0.16.1](https://github.com/gateweavehq/id/releases/tag/v0.16.1)

  - **Update.** If an app you registered signs in from a development machine, check that its
    callback is registered with the exact host and port it uses.

[Full Gateweave ID changelog](/id/changelog/)

## Gateweave Mail

- 2026-12-18 · [v0.6.0](https://github.com/gateweavehq/mail/releases/tag/v0.6.0)
- 2026-12-09 · [v0.5.1](https://github.com/gateweavehq/mail/releases/tag/v0.5.1)
- 2026-12-05 · [v0.5.0](https://github.com/gateweavehq/mail/releases/tag/v0.5.0)
- 2026-11-27 · [v0.4.1](https://github.com/gateweavehq/mail/releases/tag/v0.4.1)

  No migration, variable or secret. Deploy as usual.

- 2026-11-20 · [v0.4.0](https://github.com/gateweavehq/mail/releases/tag/v0.4.0)

  - **Update.** Two D1 migrations (`0027_agent_any_recipient`, `0028_agent_webhook_hosts`), which
    `pnpm run deploy` applies before the new code goes live. Each mailbox upgrades its own storage
    when it is next used.
  - **Older mailboxes.** A mailbox that holds mail from before Mail indexed every sender checks
    that mail's sender against the stored original before trusting it. While a check cannot
    finish, a send to that sender answers 503 for up to an hour, then the sender counts as unknown.
  - **An agent under "Never" that wrote to addresses outside these three kinds** is refused for
    those addresses from now on; addresses already on its allowed list still work. Add the others
    to its list, or turn on "Allow any recipient and webhook host" for it.

[Full Gateweave Mail changelog](/mail/changelog/)

## Gateweave Guard

- 2026-12-19 · [v0.10.0](https://github.com/gateweavehq/guard/releases/tag/v0.10.0)

  - **One migration applies at deploy.** `0018` adds a nullable `connection.dnssec_outcome` column.
    It is additive and needs no backfill.
  - To turn on the new checks for a self-hosted copy, add the two optional read permissions to the
    Cloudflare token; `docs/self-hosting.md` lists them.

- 2026-12-18 · [v0.9.0](https://github.com/gateweavehq/guard/releases/tag/v0.9.0)
- 2026-12-12 · [v0.8.1](https://github.com/gateweavehq/guard/releases/tag/v0.8.1)

  - No migration, variable or secret. Deploy as usual, with `pnpm install` first so the new
    dependency versions are installed.
  - Nothing in the diff adds or renames a binding, a variable or a secret.

- 2026-12-09 · [v0.8.0](https://github.com/gateweavehq/guard/releases/tag/v0.8.0)

  - **Three migrations apply automatically at deploy.** `0014` adds three tables for the credential
    incident impact feed and **rebuilds the `finding` table** to widen its source check: every column
    is copied and no finding is lost. `0015` adds columns and an index to the impact revision table.
    `0016` adds a nullable `remediation_key` column to `finding`; the previous version runs fine on
    it. Nothing else is needed.
  - **Incident impact updates stay off until you opt in.** After the deploy, a pilot binding and an
    owner or admin's opt-in are required before anything is sent.
  - **No new or renamed variable, secret or binding.** Deploy as usual, with `pnpm install` first so
    the new dependency versions are installed.

- 2026-12-04 · [v0.7.0](https://github.com/gateweavehq/guard/releases/tag/v0.7.0)

  - **Two migrations apply automatically at deploy.** The first adds a nullable column for
    remediation text and preserves every existing finding. The second ends outstanding password
    reset links: links asked for before reset identifiers were hashed cannot be carried over, so
    anyone in the middle of a reset asks for a fresh link after you update. Nothing else is needed.
  - **No new or renamed variable, secret or binding.** Deploy as usual, with `pnpm install` first
    so the new dependency versions are installed.
  - The secrets preflight in Gateweave's own deploy workflow
    ([#70](https://github.com/gateweavehq/guard/pull/70)) and the commit scanning in its CI
    ([#76](https://github.com/gateweavehq/guard/pull/76)) change only those workflows; a self-hosted
    copy needs nothing for them.

[Full Gateweave Guard changelog](/guard/changelog/)

## Gateweave Backup

There is no release yet. [Its changelog](/backup/changelog/) says what changed on `main`.
