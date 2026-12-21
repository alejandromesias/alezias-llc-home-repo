// The app's unit tests, with the app's own build setup, so a test sees the same transforms as the build.
// Tests that need a DOM set it per file: `// @vitest-environment happy-dom` on the first line.
// The end-to-end and browser suites have their own configs (vitest.e2e.config.ts, vitest.browser.config.ts) and are
// not listed here; they run from check.e2e in tooling/project.config.ts.
// src/test/*.spec.ts are Playwright specs (check.e2e), not Vitest tests: the include below never matches them.
import { fileURLToPath } from 'node:url';
import { getViteConfig } from 'astro/config';

export default getViteConfig({
  test: {
    name: 'app',
    // functions/ holds the Cloudflare Pages Functions; their tests sit next to them.
    include: ['src/**/*.test.{ts,tsx}', 'functions/**/*.test.ts'],
    // `astro:content` exists only inside an Astro build. The stub lets modules that import it load in a test.
    alias: {
      'astro:content': fileURLToPath(
        new URL('./tooling/vitest/stubs/astro-content.ts', import.meta.url),
      ),
    },
  },
});
