---
title: "What's new"
description: "The latest five releases of each Gateweave product, with their dates, links to the releases and upgrade notes."
editUrl: false
---

The latest 5 releases of each Gateweave product, newest first. Under a release, the note for people who run their own copy says what to do when updating. Follow along with the [Atom feed](/changelog.xml).

## Gateweave Track

- 2026-12-09 · [v0.53.0](https://github.com/gateweavehq/track/releases/tag/v0.53.0)

  - **The protocol goes from 33 to 38.** Open tabs ask to be reloaded, then sync again. The local
    copy of each workspace is discarded and fetched fresh. Unsent changes are sent after the reload,
    unless they have waited on the device past the resend window of about four weeks; those are
    refused as expired.
  - **One D1 migration.** `pnpm run deploy` applies it before the new code goes live:
    - `0021_agent-key-expiry`: an `expires_at` column on agent keys.
  - **Five workspace migrations** run on their own when each workspace wakes:
    - `0047_watery_sentinel`: a `reply_key_hash` column and index on requesters.
    - `0048_dark_makkari`: `intake_form_key_hash` and `intake_email_key_hash` columns and unique
      indexes on teams.
    - `0049_great_unicorn`: the `outbound_excluded_issues` table.
    - `0050_feedback_receipts`: the `feedback_grants` and `feedback_receipts` tables.
    - `0051_flows_timeline`: the `flows_release_links` and `flows_transitions` tables.
  - **`SECRETS_KEY` is still optional, but set it before you upgrade if you want the new secrets
    sealed.** Without it, GitHub connection secrets, reply keys and intake keys stay in plaintext as
    before, and nothing else changes. With it (32 random bytes as base64, `openssl rand -base64 32`,
    set as a secret), each workspace seals those rows, with the webhook secrets, the next time it
    wakes. The reply and intake keys are sealed in batches, so a workspace with many rows finishes
    over a few alarms. Existing links keep working: the form link, the intake address and the reply
    addresses are the same, and a GitHub connection keeps the secret it already shares with GitHub.
    See "Sealing stored secrets" in `docs/self-hosting.md` for making, setting and rotating
    the key.
  - **Keep the key.** If it is lost, sealed secrets cannot be opened: replies to an address whose key
    nothing opens are refused, and GitHub deliveries are refused until an admin rotates the
    connection's secret. Request forms and intake addresses keep taking requests, but an admin can
    no longer read their link or address; turning each off and on again makes new ones.
  - **Rolling back after sealing is not supported.** Once a workspace has sealed these secrets, an
    earlier version cannot open them. Under an earlier version, request form links and intake
    addresses stop filing requests, replies are refused and GitHub deliveries fail. Roll forward
    instead.
  - **Staging only: the Flows review and its timeline.** On two configured staging issues, Track
    shows Growth's current Flows approval and keeps the reported delivery states in the issue's own
    workspace. It is off unless the staging settings below are set, and Gateweave Cloud's production
    Worker does not use it.
    ([#499](https://github.com/gateweavehq/track/pull/499),
    [#502](https://github.com/gateweavehq/track/pull/502))
  - **No new variable, secret or binding for your own deployment.** The new settings
    `TRACK_FLOWS_PILOT`, `TRACK_FLOWS_TIMELINE_SOURCES` and `TRACK_FLOWS_GROWTH_CLIENT_ID`, and the
    `GROWTH_FLOWS_REVIEW` service binding in the `staging` environment, are for Gateweave's staging
    only. Leave them unset.

- 2026-12-02 · [v0.52.1](https://github.com/gateweavehq/track/releases/tag/v0.52.1)

  - **The protocol stays at 33**, and there is no workspace or D1 migration.
  - **`SECRETS_KEY` is still optional.** Without it nothing changes: webhook secrets are stored in
    plaintext as before 0.52.0, and deliveries work as usual.
  - **If you set it**, use 32 random bytes as base64 (`openssl rand -base64 32`). A malformed or
    short `SECRETS_KEY` or `SECRETS_KEY_PREVIOUS` now stops sealing with a clear error in the logs,
    instead of keeping plaintext: webhook create and rotate refuse, and deliveries wait until you
    fix the key. Seals made under 0.52.0 still open.
  - **Rotating the key:** put the current key in `SECRETS_KEY_PREVIOUS` before or together with the
    new `SECRETS_KEY` (each `secret put` deploys on its own), wait at least 24 hours so every
    workspace wakes and seals again, then delete `SECRETS_KEY_PREVIOUS`. A lost key means rotating
    every webhook's secret. See "Sealing webhook signing secrets" in `docs/self-hosting.md`.
  - **Rolling back to 0.52.0** works, but there a malformed key counts as unset again.

- 2026-12-02 · [v0.52.0](https://github.com/gateweavehq/track/releases/tag/v0.52.0)

  - **The protocol goes from 31 to 33.** Open tabs reload and sync again. Unsent changes survive
    and are sent after the reload.
  - **Four workspace migrations** run on their own when each workspace wakes:
    - `0043_rules`: the `rules` and `rule_logs` tables.
    - `0044_agent_issue_edits`: the journal of agents' direct edits that an undo reads.
    - `0045_activity_undo`: an `undo` column on activities.
    - `0046_webhook-secret-start`: a `secret_start` column on webhooks, filled from each secret.
  - **Three D1 migrations.** `pnpm run deploy` applies them before the new code goes live:
    - `0018_tired_sandman`: the `machine_client` table of machine readers.
    - `0019_external-mcp-audit`: the `external_mcp_audit` table and its indexes.
    - `0020_external-mcp-audit-prune-index`: an index on `external_mcp_audit` by time.
  - **Check your Turnstile keys before you update.** If `TURNSTILE_SITE_KEY` or
    `TURNSTILE_SECRET_KEY` is one of Cloudflare's published test keys, this version refuses every
    request. Put a real widget's keys there, or remove both, which closes the request forms.
  - **Set `SECRETS_KEY`** (optional; `openssl rand -base64 32`, as a secret) so webhook signing
    secrets are sealed in each workspace's database. Keep a replaced key as `SECRETS_KEY_PREVIOUS`
    until workspaces have woken and been sealed again. Without `SECRETS_KEY`, Track keeps the
    previous plaintext-at-rest behavior. Secrets stored before this change remain in older backups,
    so rotate webhook secrets if those backups are not trusted. Keep the key: if it is lost or
    removed, sealed secrets cannot be opened, and each webhook needs a new secret.
  - **New optional settings**, all off when unset:
    - `ID_ISSUER`: Gateweave ID's issuer; turns on machine readers, with `BETTER_AUTH_URL`.
    - `MCP_CIMD_CLIENT_IDS`, `MCP_CIMD_ADVERTISE` and the `MCP_CIMD_TRANSPORT` binding: the client
      metadata pilot. See `docs/self-hosting.md`.
    - `EXTERNAL_MCP`: `1` serves `/mcp/external`. Leave it unset outside staging.
    - `GATEWEAVE_ENVIRONMENT`: `local` and `staging` allow Turnstile's test keys; anything else,
      including unset, is production. Leave it unset on your own deployment.
  - **The `/mcp/external` grant cleanup** matters only before you turn `EXTERNAL_MCP` on. Review
    the dry run of `scripts/external-grant-cleanup.mjs` first, then run it again with
    `--execute --confirm <env>`. See `docs/mcp.md`.
  - **Rolling back to 0.51.1** works for the database, since it ignores the new tables and columns,
    but rules stop firing and the undo goes away. Once `SECRETS_KEY` has sealed a workspace's
    webhook secrets, 0.51.1 signs deliveries with the sealed text and receivers refuse them; roll
    forward instead, or give each webhook a new secret after rolling back.

- 2026-11-27 · [v0.51.1](https://github.com/gateweavehq/track/releases/tag/v0.51.1)

  No migration, variable or secret. Deploy as usual.

- 2026-11-26 · [v0.51.0](https://github.com/gateweavehq/track/releases/tag/v0.51.0)

  - **The protocol stays at 31.** Open tabs keep their copy.
  - **Two workspace migrations** (`0041` and `0042`) run on their own when each workspace wakes.
    They add the reopen count to signals and the tables that keep panels. There is no D1 migration.
  - **Nothing to set.** Upload addresses are signed with your existing `BETTER_AUTH_SECRET` and the
    files go to the existing `FILES` bucket. Without a `FILES` bucket, `attach_file` answers that
    this Track keeps no files.
  - **Rolling back to 0.50.0** works, since it ignores the new columns and tables. The three panel
    tools and `attach_file` go away, and an open panel is not revealed until you update again.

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

- 2026-11-19 · [v0.3.0](https://github.com/gateweavehq/mail/releases/tag/v0.3.0)

  No migration, variable or secret. Deploy as usual.

[Full Gateweave Mail changelog](/mail/changelog/)

## Gateweave Guard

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

- 2026-11-27 · [v0.6.2](https://github.com/gateweavehq/guard/releases/tag/v0.6.2)

  - No migration, variable or secret. Deploy as usual, with `pnpm install` first so the new
    dependency versions are installed.
  - The dependency updates in [#45](https://github.com/gateweavehq/guard/pull/45) change no setting
    you made. Nothing in the diff adds or renames a binding, a variable or a secret.
  - [#49](https://github.com/gateweavehq/guard/pull/49) makes Gateweave's own CI read the Cloudflare
    account id from a secret instead of a variable. It changes only that workflow, so a self-hosted
    copy needs nothing for it.

- 2026-11-20 · [v0.6.1](https://github.com/gateweavehq/guard/releases/tag/v0.6.1)

  No migration, variable or secret. Deploy as usual. The hourly run logs `reports:` with how many
  connections it reported for and how many events it sent.

- 2026-11-20 · [v0.6.0](https://github.com/gateweavehq/guard/releases/tag/v0.6.0)

  - `pnpm run deploy` applies the D1 migration (`0011_track_connect`).
  - **Connect Track needs Track 0.45.0 or later,** and Guard served over HTTPS. Against an older
    Track, keep pasting source keys.
  - **If you are rotating `SECRETS_KEY`,** wait for a `settled=true` line from this version before
    removing the previous key: a line from an older version does not count.

[Full Gateweave Guard changelog](/guard/changelog/)

## Gateweave Backup

There is no release yet. [Its changelog](/backup/changelog/) says what changed on `main`.
