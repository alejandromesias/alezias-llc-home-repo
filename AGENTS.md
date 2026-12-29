# AGENTS.md

Guidance for coding agents and human reviewers. Any agent that follows the `AGENTS.md` convention reads it; `CLAUDE.md` imports it for Claude Code. The full rules are in [docs/development.md](docs/development.md).

## Rules

- **Keep changes focused.** The smallest complete change that follows the existing patterns. No unrelated refactoring, no new dependency without a clear benefit.
- **No task ids in comments.** Do not write task numbers, workplan names or internal design names in code comments; say the reason in words.
- **Strict TypeScript.** Explicit types. No `any`, except in tests when needed. Infer or import types instead of writing them again.
- **Edit, do not rewrite.** Change the lines that need it; do not rewrite whole files. In an `.astro` or UI component, change only the script (frontmatter) or only the template when only one needs to change.
- **Run targeted checks.** Run the tests of the code you changed (`npx vitest run <file>`), not the whole suite. When a test fails, read the failing assertion, not the whole stack trace.
- **LF line endings** in every file, never CRLF. If a diff shows a whole file changed, check for CRLF first (`git diff --ignore-cr-at-eol --stat`).
- **Never commit to `main`.** One task, one branch, one worktree, one pull request ([docs/development.md](docs/development.md), "Worktrees"). Never bypass a hook with `--no-verify`.
- **Never run `npx stryker run`.** Mutation testing runs in CI ([testing.md](docs/development/testing.md), "Mutation testing (Stryker)").

Before implementing code, read [docs/development/implementation.md](docs/development/implementation.md). Before writing or changing tests, read [docs/development/testing.md](docs/development/testing.md).

Planning, designs, work plans, role files and handoffs are in [internal/](internal/README.md). A thread or agent with a role (Lead, Architect, Reviewer, Foundation, Builder) follows its file in `internal/Roles/`, then `internal/Roles/local/<Role>.md` (this project's additions; they win).

## What to review

Our own code, in rough priority order. Keep this table in step with the code: add a row when a folder starts to matter.

| Path | Why it is worth reviewing |
| --- | --- |
| `src/` | The product |
| `**/test/e2e/`, `**/*.browser.test.ts` | End-to-end and browser tests. Look for flaky or weakened assertions |
| `scripts/`, `.githooks/` | The quality-check runner, the worktree and mutation scripts, the git hooks |

Config that sets the quality bar (review when it changes, since a loosened rule silently weakens every other review): `biome.json`, `knip.json`, `tsconfig*.json`, `tooling/project.config.ts`, `tooling/dependency-cruiser/dependency-cruiser.cjs`, `tooling/stryker/stryker.config.json`, `tooling/mutation-waivers.json`, `tooling/security/*`, `vitest.config.ts` (coverage floors), `.github/workflows/*`, `package.json`.

Docs worth a read when behavior changes: `docs/`. Check that the doc and the code still agree.

## Ignore these

- `node_modules/`, `dist/`, `.astro/`, `reports/`, `.vitest/`, `.stryker-tmp/`: generated.
- The lockfile: review only for unexpected dependency additions, never line by line.
- `**/test/fixtures/`: deliberately odd inputs; lint rules do not apply.
- `internal/Handoffs/`, `internal/Historic/`: session notes and history, never edited afterwards.

## Framework notes

From the astro-cloudflare-starter this site is built on. They apply on top of the rules above.

**Read before editing UI or design:**

- `system/globals/`: the design knowledge (colors, typography, spacing, interaction, imagery, effects, responsiveness, accessibility).
- `src/config/site.config.ts`: name, URL and contact address. `src/config/brands.config.ts`: the brands and the company facts.
- `src/config/i18n.config.ts`: the only place locales are defined.

**Architecture:** the routes in `src/pages/**` are thin: each renders a page component from `src/components/house/**`, and every page uses `src/layouts/HouseLayout.astro`. Shared page styles are in `src/styles/house.css`, tokens in `src/styles/tokens/`.

**Hard rules:**

- Colors, spacing and typography come from design tokens only. No hardcoded hex or rgb and no Tailwind palette utilities (`bg-blue-500`). Use the tokens (`var(--accent)`, `var(--muted-foreground)`). A `style` attribute may only set CSS custom properties (`style={{ "--x": value }}`).
- One set of colors per brand and no dark mode ([docs/decisions.md](docs/decisions.md)).
- No UI-framework runtime. Interactivity is a bundled `<script>` or a custom element; its logic goes in a `.ts` module under `src/` so tests reach it (see `src/lib/reveal.ts`).
- CSP stays strict: no inline event handlers and no `is:inline` scripts, except the Spanish redirect in the head of the English home page, which must run before the page is drawn and whose hash is in the policy (`src/components/layout/LanguageRedirect.astro`). Third-party origins go in `src/config/csp.config.ts`.
- Preserve i18n routing (English default at `/`), Cloudflare Workers, SEO, OG, RSS, sitemap and `llms.txt`.
- Links go through `resolveRoute(locale, path)`. Page text, pictures and link lists live in `src/content/<collection>/` (both languages, one schema each). Interface labels go through `t(locale, key)` and live in `src/i18n/`. Every route exists in both languages: `src/pages/x.astro` and `src/pages/[locale]/x.astro`.

**Verify before done:** `pnpm run check` (it includes `check:kpis`, the source of truth for design conventions, and the i18n validator), `pnpm run build`, and `pnpm run test:e2e` for UI changes.

**Portable self-audit prompts:** `system/prompts/`.
