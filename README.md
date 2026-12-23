# Riffcharged Racing website

Static Astro site for **Riffcharged Racing** (formerly Riff Racers), a music-world arcade kart racer built in Defold.
Origin: `https://riffcharged-racing.brimframe.de/`. The former address `https://riff-racers.brimframe.de/` still serves the
same site until it redirects, see [docs/domain-migration.md](docs/domain-migration.md). Repository, service and devlog addresses keep the former name.

This is an independent project. The game and the Brimframe Studio site/devlog are separate
repositories and are not modified from here.

**Status:** live at `https://riffcharged-racing.brimframe.de/` and open to search engines (opened 2026-11-29). It says plainly that no build can be downloaded yet.

## Quick start

Requires Node.js >= 22.23.4 (even majors only; see `.nvmrc`) and pnpm 12.14.0 (pinned in `package.json`).

```bash
pnpm install --frozen-lockfile
pnpm dev          # http://localhost:4321/
pnpm run verify   # check, lint, format check, tests, build
```

All commands, the pinned dependency table and CI details: [docs/development.md](docs/development.md).

## Documentation

- [Architecture](docs/architecture.md) and [route plan](docs/routes.md) (ready and planned pages)
- [Design system](docs/design-system.md) (tokens, components, worlds, visual QA)
- [Roadmap maintenance](docs/roadmap.md): sprints, statuses, releases
- [Content guide](docs/content.md), [source register](docs/source-register.md) and [templates](docs/content-templates/README.md)
- [Decisions (ADRs)](docs/adr/)
- [Domain migration](docs/domain-migration.md) to the new address
- [Source and asset inventory](docs/inventory.md)
- [Open decisions and blockers](docs/open-decisions.md)
- [Work package reports](docs/workpackages/)

## Ground rules

- Public content is English only; no i18n infrastructure.
- Only verified facts and approved, authentic game assets appear publicly.
- Nothing is published, deployed or pointed at DNS without owner approval.
