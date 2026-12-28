// This project's settings for the shared scripts (scripts/check.ts, scripts/worktree.ts, scripts/stryker-*.ts,
// scripts/check-comment-ids.ts). The scripts come from DevTemplate and stay the same in every project; this file is
// the project's own. The types and their meaning: scripts/lib/project-config.ts.
import type { ProjectConfig } from '../scripts/lib/project-config.ts';

const config: ProjectConfig = {
  name: 'alezias-home',
  packageManager: 'pnpm',
  defaultBranch: 'main',
  check: {
    // `pnpm run check` (and `-- --fast`). One after another; a failure does not stop the run.
    // Add a step when its tool has something to check (DevTemplate PLAYBOOK, stage 2).
    fast: [
      { name: 'tsc', command: 'pnpm run typecheck' },
      { name: 'astro check', command: 'pnpm run check:astro' },
      { name: 'eslint astro', command: 'pnpm run lint:astro' },
      { name: 'biome lint', command: 'pnpm run lint' },
      { name: 'biome format', command: 'pnpm run format:check' },
      { name: 'unit tests + coverage', command: 'pnpm run coverage' },
      { name: 'knip', command: 'pnpm run knip' },
      { name: 'depcruise', command: 'pnpm run depcruise' },
      { name: 'comment ids', command: 'pnpm run check:comments' },
      // The starter's own checks, for what the template does not guard: design-token guardrails, i18n key parity
      // between locales and the component catalog (src/registry.json).
      { name: 'design kpis', command: 'pnpm run check:kpis' },
      { name: 'i18n keys', command: 'pnpm run validate:i18n' },
      { name: 'registry', command: 'pnpm run validate:registry' },
      {
        name: 'osv-scanner',
        command: 'pnpm run audit',
        requires: {
          probe: 'osv-scanner --version',
          hint: 'winget install Google.OSVScanner',
        },
      },
    ],
    // `pnpm run check -- --e2e`: the end-to-end and browser suites (PLAYBOOK stage 3).
    // Playwright (src/test/*.spec.ts) runs against the built site (astro preview), so the build comes first, in the
    // same step: a failed build must not leave the specs running against an old dist/.
    e2e: [
      {
        name: 'build + playwright',
        command: 'pnpm run build && pnpm run test:e2e',
      },
    ],
  },
  worktrees: {
    folder: '../alezias-home-wt',
    taskId: '^\\d+\\.\\d+[a-z]$',
  },
  mutation: {
    // off | diff (changed files on each PR) | full (diff plus the nightly whole-repo run). PLAYBOOK stage 2 and 4.
    // The level decides what CI runs by itself; a requested run (mutation-branch.yml, --even-if-off) ignores it.
    level: 'off',
    // First matching prefix wins. Split a group when its nightly shard passes about 60 minutes.
    groups: [{ name: 'app', prefixes: ['src/'] }],
  },
  comments: {
    skip: ['src/content/', 'public/'],
    forbidden: [],
  },
};

export default config;
