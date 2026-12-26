// The unified unit-test run: every project's unit tests in one Vitest run, with one coverage report and floors
// (`pnpm run coverage`, a step of `pnpm run check`). The projects are shared with tooling/vitest/vitest.mutation.config.ts.
// Vitest reads coverage options only from the root config, so the include, exclusions and floors live here.
import { availableParallelism } from 'node:os';
import { defineConfig } from 'vitest/config';
import { UNIT_PROJECTS } from './vitest.projects.ts';

export default defineConfig({
  test: {
    projects: UNIT_PROJECTS,
    // At most 5 workers, so several agents testing at once do not exhaust memory.
    maxWorkers: Math.max(1, Math.min(5, availableParallelism() - 1)),
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      // reports/ is git-ignored (generated reports).
      reportsDirectory: 'reports/coverage',
      // 80 / 90 / 80 / 80 for every package. With workspaces, one glob per package, so a weak package cannot hide
      // behind strong ones. A file that cannot reasonably meet them is excluded below, only after the user approves.
      thresholds: {
        'src/**': { lines: 80, functions: 90, branches: 80, statements: 80 },
      },
      // Coverage counts the code with logic: src/lib, src/config and src/i18n. Components, layouts, .astro files and
      // the thin route files in src/pages are presentation and are not counted (the user approved this scope on
      // 2026-12-20). Logic a component or route needs goes in a .ts module under src/lib, where it is counted.
      include: ['src/lib/**/*.ts', 'src/config/**/*.ts', 'src/i18n/**/*.ts'],
      exclude: ['**/*.test.{ts,tsx}', '**/*.d.ts'],
    },
  },
});
