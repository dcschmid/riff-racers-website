# Riff Racers website

Static Astro site for **Riff Racers**, a music-world arcade kart racer built in Defold. Intended
origin: `https://riff-racers.brimframe.de/`.

This is an independent project. The game and the Brimframe Studio site/devlog are separate
repositories and are not modified from here.

**Status:** pre-alpha scaffold with a brand and design system (work packages A01, A02). The site is an under-construction placeholder,
is marked `noindex`, and has not been deployed.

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
- [Content guide](docs/content.md), [source register](docs/source-register.md) and [templates](docs/content-templates/README.md)
- [Decisions (ADRs)](docs/adr/)
- [Source and asset inventory](docs/inventory.md)
- [Open decisions and blockers](docs/open-decisions.md)
- [Work package reports](docs/workpackages/)

## Ground rules

- Public content is English only; no i18n infrastructure.
- Only verified facts and approved, authentic game assets appear publicly.
- Nothing is published, deployed or pointed at DNS without owner approval.
