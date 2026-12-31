---
title: "What's new"
description: "The latest five releases of each Gateweave product, with their dates, links to the releases and upgrade notes."
editUrl: false
---

The latest 5 releases of each Gateweave product, newest first. Under a release, the note for people who run their own copy says what to do when updating. Follow along with the [Atom feed](/changelog.xml).

## Gateweave Track

- 2026-12-31 · [v0.65.0](https://github.com/gateweavehq/track/releases/tag/v0.65.0)

  - One migration of each workspace adds three empty columns and runs by itself. It deletes and rewrites nothing.
  - Open tabs on the old version are asked to reload, and keep what was not yet sent.
  - A production release stops when the Turnstile keys are missing or are test keys.
    ([#643](https://github.com/gateweavehq/track/pull/643))
  - If you go back to 0.64.2, the new columns stay unused and every comment is kept.

- 2026-12-31 · [v0.64.2](https://github.com/gateweavehq/track/releases/tag/v0.64.2)

  - There is no migration, and no new variable, secret or binding, so you can go back to 0.64.1
    without losing anything.

- 2026-12-30 · [v0.64.1](https://github.com/gateweavehq/track/releases/tag/v0.64.1)

  - There is no migration, and no new variable, secret or binding, so you can go back to 0.64.0
    without losing anything.

- 2026-12-27 · [v0.64.0](https://github.com/gateweavehq/track/releases/tag/v0.64.0)

  - The usage figures need `POSTHOG_MCP_PROJECT_TOKEN`, `POSTHOG_MCP_HOST` and `POSTHOG_MCP_WORKSPACE`.
    Leave them out and nothing changes.
  - You can go back to 0.63.0 without losing anything.

- 2026-12-26 · [v0.63.0](https://github.com/gateweavehq/track/releases/tag/v0.63.0)

  - You can go back to 0.62.0 without losing anything.

[Full Gateweave Track changelog](/track/changelog/)

## Gateweave Agents

- 2026-12-31 · [v0.47.0](https://github.com/gateweavehq/agents/releases/tag/v0.47.0)

  - The new migrations run by themselves and only add.
  - You can go back to 0.46.0. Saved cases stay, but they cannot be run again there.

- 2026-12-31 · [v0.46.0](https://github.com/gateweavehq/agents/releases/tag/v0.46.0)

  - Migration 0079 adds two tables and one column to each workspace's registry. It runs by itself.
  - You can go back to 0.45.0, but it does not know daily limits: those rules stop working there.

- 2026-12-31 · [v0.45.0](https://github.com/gateweavehq/agents/releases/tag/v0.45.0)

  - There is no migration, and no new variable, secret or binding.
  - You can go back to 0.44.1, but it does not know Junie: its next scan removes the Junie agents and
    their access to code. After another update the agents come back, and a member has to give them that
    access again.

- 2026-12-30 · [v0.44.1](https://github.com/gateweavehq/agents/releases/tag/v0.44.1)

  - There is no migration, and no new variable, secret or binding, so you can go back to 0.44.0
    without losing anything.

- 2026-12-27 · [v0.44.0](https://github.com/gateweavehq/agents/releases/tag/v0.44.0)

[Full Gateweave Agents changelog](/agents/changelog/)

## Gateweave ID

- 2026-12-31 · [v0.21.0](https://github.com/gateweavehq/id/releases/tag/v0.21.0)

  - The change is offered only where your server sends email and has `BETTER_AUTH_URL`.
  - `ws` is 8.23.4 and `js-yaml` 4.3.3, which close published advisories.
    ([#263](https://github.com/gateweavehq/id/pull/263))
  - There is no migration, and no new variable, secret or binding, so you can go back to 0.20.5 and
    keep every account and address. There, a change still waiting for its code cannot be finished, and the
    activity list shows changes of address by their internal name.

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

[Full Gateweave ID changelog](/id/changelog/)

## Gateweave Mail

- 2026-12-31 · [v0.13.0](https://github.com/gateweavehq/mail/releases/tag/v0.13.0)
- 2026-12-30 · [v0.12.3](https://github.com/gateweavehq/mail/releases/tag/v0.12.3)
- 2026-12-26 · [v0.12.2](https://github.com/gateweavehq/mail/releases/tag/v0.12.2)
- 2026-12-26 · [v0.12.1](https://github.com/gateweavehq/mail/releases/tag/v0.12.1)
- 2026-12-25 · [v0.12.0](https://github.com/gateweavehq/mail/releases/tag/v0.12.0)

[Full Gateweave Mail changelog](/mail/changelog/)

## Gateweave Guard

- 2026-12-31 · [v0.19.0](https://github.com/gateweavehq/guard/releases/tag/v0.19.0)
- 2026-12-31 · [v0.18.0](https://github.com/gateweavehq/guard/releases/tag/v0.18.0)
- 2026-12-31 · [v0.17.0](https://github.com/gateweavehq/guard/releases/tag/v0.17.0)
- 2026-12-31 · [v0.16.2](https://github.com/gateweavehq/guard/releases/tag/v0.16.2)
- 2026-12-31 · [v0.16.1](https://github.com/gateweavehq/guard/releases/tag/v0.16.1)

[Full Gateweave Guard changelog](/guard/changelog/)

## Gateweave Backup

There is no release yet. [Its changelog](/backup/changelog/) says what changed on `main`.
