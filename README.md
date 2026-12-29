# Alezias

Alezias LLC, a Wyoming company operating in Ecuador, builds online stores, develops AnangkeCMS and runs the Whiskerfolk shirt brand.

The home site of Alezias LLC: a landing page, a page for each brand, a blog and a privacy policy, in English and Spanish. Static Astro, no UI framework, hosted on Cloudflare Workers.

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
| `pnpm run build` | Production build to `dist/` |
| `pnpm run preview` | Serve the production build |
| `pnpm run check` | Every quality gate (lint, types, tests and coverage, architecture, design and content checks) |
| `pnpm run test:e2e` | Playwright end-to-end and CSP tests against `dist/` |
| `pnpm run cf:dev` | Serve `dist/` as Cloudflare does, through wrangler |

## Stack

| Area | Tooling |
| --- | --- |
| Framework | Astro 7 (static output), MDX |
| Styling | Tailwind CSS 4, OKLCH design tokens (`system/globals/`) |
| Quality | Biome (TS, JS, CSS), ESLint for `.astro` markup, `astro check`, Knip, dependency-cruiser, `check:kpis` design guardrails, i18n validator |
| Tests | Vitest (unit, with coverage floors), Playwright (e2e and CSP) |
| Hosting | Cloudflare Workers, static assets (`wrangler.jsonc`) |

## Where things are

- `src/config/*.config.ts`: the site, brands, i18n, navigation and CSP settings, one source of truth each.
- `src/content/`: the page text and pictures, one collection per page in both languages, plus the blog, the privacy policy and the analytics settings.
- `src/components/house` → `src/layouts/HouseLayout.astro` → `src/pages`: the page components, their shell and the routes.
- `src/i18n/`: the interface labels in both languages (navigation, buttons, consent banner, footer).
- `src/lib/`: the logic (SEO, blog, consent, movement), tested next to each module.
- `anangke.json`: what [AnangkeCMS](https://github.com/alezias/AnangkeCMS) needs to know to open the site. A new page file needs its address there, in both languages; a test fails until it has one. A blog post needs none, but the editor opens its page from the list of documents only when it has one.

## Credits

Built from the [astro-cloudflare-starter](https://github.com/milzamsz/astro-cloudflare-starter) by Milzam Shidqi Z (MIT, see [LICENSE-MIT-STARTER](LICENSE-MIT-STARTER)). Its foundations, among them the i18n engine, are the starter's work.

## License

© 2026 Alezias LLC. All rights reserved: see [LICENSE](LICENSE). The starter this site is built from stays under the MIT License: see [LICENSE-MIT-STARTER](LICENSE-MIT-STARTER).
