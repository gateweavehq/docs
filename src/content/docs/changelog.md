---
title: "What's new"
description: "The latest five releases of each Gateweave product, with their dates, links to the releases and upgrade notes."
editUrl: false
---

The latest 5 releases of each Gateweave product, newest first. Under a release, the note for people who run their own copy says what to do when updating. Follow along with the [Atom feed](/changelog.xml).

## Gateweave Track

- 2026-12-30 · [v0.64.1](https://github.com/gateweavehq/track/releases/tag/v0.64.1)

  - There is no migration, and no new variable, secret or binding, so you can go back to 0.64.0
    without losing anything.

- 2026-12-27 · [v0.64.0](https://github.com/gateweavehq/track/releases/tag/v0.64.0)

  - The usage figures need `POSTHOG_MCP_PROJECT_TOKEN`, `POSTHOG_MCP_HOST` and `POSTHOG_MCP_WORKSPACE`.
    Leave them out and nothing changes.
  - You can go back to 0.63.0 without losing anything.

- 2026-12-26 · [v0.63.0](https://github.com/gateweavehq/track/releases/tag/v0.63.0)

  - You can go back to 0.62.0 without losing anything.

- 2026-12-26 · [v0.62.0](https://github.com/gateweavehq/track/releases/tag/v0.62.0)

  - You can go back to 0.61.0 without losing anything.

- 2026-12-26 · [v0.61.0](https://github.com/gateweavehq/track/releases/tag/v0.61.0)

  - The bodies of finished deliveries are gone for good after the update. You can go back to 0.60.0
    without losing anything else.

[Full Gateweave Track changelog](/track/changelog/)

## Gateweave Agents

- 2026-12-30 · [v0.44.1](https://github.com/gateweavehq/agents/releases/tag/v0.44.1)

  - There is no migration, and no new variable, secret or binding, so you can go back to 0.44.0
    without losing anything.

- 2026-12-27 · [v0.44.0](https://github.com/gateweavehq/agents/releases/tag/v0.44.0)
- 2026-12-27 · [v0.43.1](https://github.com/gateweavehq/agents/releases/tag/v0.43.1)
- 2026-12-27 · [v0.43.0](https://github.com/gateweavehq/agents/releases/tag/v0.43.0)
- 2026-12-26 · [v0.42.0](https://github.com/gateweavehq/agents/releases/tag/v0.42.0)

[Full Gateweave Agents changelog](/agents/changelog/)

## Gateweave ID

- 2026-12-30 · [v0.20.5](https://github.com/gateweavehq/id/releases/tag/v0.20.5)

  - Better Auth is now 1.7.32. ([#255](https://github.com/gateweavehq/id/pull/255))
  - The settings table in docs/self-hosting.md now lists machine clients.
    ([#258](https://github.com/gateweavehq/id/pull/258))
  - There is no migration, and no new variable, secret or binding, so you can go back to 0.20.4
    without losing anything.

- 2026-12-30 · [v0.20.4](https://github.com/gateweavehq/id/releases/tag/v0.20.4)

  - There is no migration, and no new variable, secret or binding, so you can go back to 0.20.3
    without losing anything.

- 2026-12-26 · [v0.20.3](https://github.com/gateweavehq/id/releases/tag/v0.20.3)

  - There is no migration, and no new variable, secret or binding, so you can go back to 0.20.2
    without losing anything.

- 2026-12-26 · [v0.20.2](https://github.com/gateweavehq/id/releases/tag/v0.20.2)

  - There is no migration, and no new variable, secret or binding, so you can go back to 0.20.1
    without losing anything.

- 2026-12-26 · [v0.20.1](https://github.com/gateweavehq/id/releases/tag/v0.20.1)

  - There is no migration, and no new variable, secret or binding, so you can go back to 0.20.0
    without losing anything.
  - ID is now built and tested with Node.js 26. ([#232](https://github.com/gateweavehq/id/pull/232))
  - When Bun picks a new package version, it must be at least 3 days old, where it was 14. An install
    from the lock file keeps the locked versions.
    ([#233](https://github.com/gateweavehq/id/pull/233))

[Full Gateweave ID changelog](/id/changelog/)

## Gateweave Mail

- 2026-12-30 · [v0.12.3](https://github.com/gateweavehq/mail/releases/tag/v0.12.3)
- 2026-12-26 · [v0.12.2](https://github.com/gateweavehq/mail/releases/tag/v0.12.2)
- 2026-12-26 · [v0.12.1](https://github.com/gateweavehq/mail/releases/tag/v0.12.1)
- 2026-12-25 · [v0.12.0](https://github.com/gateweavehq/mail/releases/tag/v0.12.0)
- 2026-12-25 · [v0.11.0](https://github.com/gateweavehq/mail/releases/tag/v0.11.0)

[Full Gateweave Mail changelog](/mail/changelog/)

## Gateweave Guard

- 2026-12-30 · [v0.16.0](https://github.com/gateweavehq/guard/releases/tag/v0.16.0)

  - One database migration, `0020`, adds an empty column to `finding`. `bun run deploy` applies it. You
    can go back to 0.15.1, which ignores the column.

- 2026-12-30 · [v0.15.1](https://github.com/gateweavehq/guard/releases/tag/v0.15.1)

  - No database migration or configuration changes are needed. You can go back to 0.15.0.

- 2026-12-26 · [v0.15.0](https://github.com/gateweavehq/guard/releases/tag/v0.15.0)

  - There is no migration, and no new variable, secret or binding, so you can go back to 0.14.1
    without losing anything.

- 2026-12-26 · [v0.14.1](https://github.com/gateweavehq/guard/releases/tag/v0.14.1)

  - There is no migration, and no new variable, secret or binding, so you can go back to 0.14.0
    without losing anything.

- 2026-12-26 · [v0.14.0](https://github.com/gateweavehq/guard/releases/tag/v0.14.0)

  - There is no migration, and no new variable, secret or binding, so you can go back to 0.13.2
    without losing anything.

[Full Gateweave Guard changelog](/guard/changelog/)

## Gateweave Backup

There is no release yet. [Its changelog](/backup/changelog/) says what changed on `main`.
