# Alezias

Alezias. Where online brands are built, housed and scaled.

The home site of Alezias LLC: a landing page, a blog, docs and a page for each product or line. Static Astro, no UI framework, hosted on Cloudflare Pages. English for now; the i18n engine is ready for more languages.

## Develop

Node 26 and git, then:

```sh
pnpm install
git config core.hooksPath .githooks
pnpm run dev
```

Open <http://localhost:4321>. The rules, commands and checks are in [docs/development.md](docs/development.md). Coding agents start at [AGENTS.md](AGENTS.md).

| Command | What it does |
| --- | --- |
| `pnpm run dev` | Dev server |
| `pnpm run build` | Production build to `dist/` (with the Pagefind search index) |
| `pnpm run preview` | Serve the production build |
| `pnpm run check` | Every quality gate (lint, types, tests and coverage, architecture, design and content checks) |
| `pnpm run test:e2e` | Playwright end-to-end and CSP tests against `dist/` |
| `pnpm run cf:dev` | Serve `dist/` with the Pages Functions through wrangler |

## Stack

| Area | Tooling |
| --- | --- |
| Framework | Astro 7 (static output), Starlight docs, MDX |
| Styling | Tailwind CSS 4, OKLCH design tokens (`system/globals/`) |
| Search | Pagefind, built from `dist/` |
| Quality | Biome (TS, JS, CSS), ESLint for `.astro` markup, `astro check`, Knip, dependency-cruiser, `check:kpis` design guardrails, i18n, registry and docs validators |
| Tests | Vitest (unit, with coverage floors), Playwright (e2e and CSP) |
| Hosting | Cloudflare Pages, Pages Functions (`functions/`) |

## Where things are

- `src/config/*.config.ts`: the site, i18n, navigation, docs and CSP settings, one source of truth each.
- `src/content/`: the content collections (blog, services, pages, FAQs, authors, docs, i18n strings).
- `src/components/ui` → `src/components/sections` → `src/pages`: components, sections, pages. `src/registry.json` catalogs them.
- `src/lib/`: the logic (SEO, schema, blog, tags, CSP, content validation), tested next to each module.

## Credits

Built from the [astro-cloudflare-starter](https://github.com/milzamsz/astro-cloudflare-starter) by Milzam Shidqi Z (MIT, see [LICENSE-MIT-STARTER](LICENSE-MIT-STARTER)). Its design system, components, i18n engine and docs setup are the starter's work.

## License

© 2026 Alezias LLC. All rights reserved: see [LICENSE](LICENSE). The starter this site is built from stays under the MIT License: see [LICENSE-MIT-STARTER](LICENSE-MIT-STARTER).
