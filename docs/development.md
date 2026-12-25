# Development

How to work on Alezias. Agents read [AGENTS.md](../AGENTS.md) first; it points here.

## The rules in one page

- **Strict TypeScript.** Explicit types where inference does not give them; no `any` outside tests. Infer or import types instead of writing them again.
- **Node runs `.ts` directly** for scripts and tooling (type stripping: no `enum`, no `namespace`, imports use the `.ts` extension). The app is built by Astro; `tsc` only type-checks.
- **LF line endings** in every file. `.gitattributes` and `.editorconfig` enforce it; if a diff shows a whole file changed, check for CRLF first (`git diff --ignore-cr-at-eol --stat`).
- **One test file per source file** (`foo.test.ts` next to `foo.ts`), with Vitest. Glue with top-level side effects is covered end to end and left out of the coverage floors.
- **Pass dependencies in** (`fetch`, a clock, storage, `window`) instead of module mocking.
- **Comments:** brief but thorough, on every exported function and module. Say the reason in words: no task ids or internal document names (`pnpm run check:comments` gates it).
- **Keep changes focused.** The smallest complete change that follows the existing patterns. No unrelated refactoring, no new dependency without a clear benefit.

The detailed rules: [implementation](development/implementation.md) and [testing](development/testing.md). The checks that guard a change: [quality tooling](development/quality-tooling.md) and the [CI pipeline](development/ci-pipeline.md). The reasons behind the design: [decisions](decisions.md).

## Set up

```sh
pnpm install                                 # once
git config core.hooksPath .githooks         # once per clone: pre-commit, pre-push and the test tripwire
winget install Gitleaks.Gitleaks            # the pre-commit hook needs it
winget install Google.OSVScanner            # optional locally; CI installs it
```

Node 26 (`.node-version`) and git.

## Run things

```sh
pnpm run dev                   # the dev server
pnpm run build                 # the production build
pnpm run check                 # the fast quality gates (-- --e2e adds the e2e suites, -- --all adds mutation)
npx vitest run <file>         # the tests of the code you changed: what an agent runs
pnpm run graph                 # module graph: reports/graph/modules.html and deps.txt
```

When you change code, run the tests for that code, not the whole suite.

## Environment notes

- **Windows 11 is the dev machine; CI is Linux.** Linux runs on every change; Windows and macOS get a weekly unit run.
- **Astro detects AI agents** and backgrounds `astro` commands. From an agent, unset the markers: `env -u AI_AGENT -u CLAUDECODE -u CLAUDE_CODE_ENTRYPOINT -u CLAUDE_CODE_CHILD_SESSION -u CLAUDE_AGENT_SDK_VERSION <cmd>`. A person in a terminal does not need it.
- **The build folder must be inside the workspace.** Prerendering resolves packages from `node_modules`; a build in the OS temp folder fails.
- **A host may restore a build cache.** Cloudflare keeps Astro's content cache between builds, so an entry can come back without a field you just added to its schema, and the build fails or renders wrong there only. Read a new field with a fallback (`entry.data.tags ?? []`), or clear the build cache once after the change.
- **Memory can be tight.** Avoid parallel installs and builds. Measure private memory, not working set, because Windows trims the latter.
- **npm 11 blocks install scripts** unless approved (`npm install-scripts approve <pkg>`).
- **`localhost` may resolve to IPv6** for servers started without `HOST=127.0.0.1`. Use matching hosts when polling.
- **PowerShell blocks `npm.ps1`** under some execution policies: use `npm.cmd`.
- **Python** is `py` or `python`; `python3` is the Microsoft Store placeholder. Prefer Node for project scripts.

## Gotchas already hit

Add one line here for every environment or framework surprise that cost more than a few minutes, with the fix.

- **Two `tsc` binaries.** `typescript` (6, pinned: the API the tooling uses) and `typescript-native` (7) both install `tsc`, and which one `node_modules/.bin/tsc` points to is not defined. The scripts call each one by path: `typecheck` runs 6, `type-check:ts` runs 7.
- **Site search found docs only.** Starlight marks its pages with `data-pagefind-body`; Pagefind then indexes only marked pages. `BaseLayout`'s `<main>` carries the mark (`searchable={false}` opts a page out); `src/test/search.spec.ts` guards it.
- **CI installs Chromium only when `playwright` resolves.** With pnpm, `@playwright/test` alone does not make `playwright` resolvable from the root, so the e2e job ran with no browser. `playwright` is a direct dev dependency (same range as `@playwright/test`); keep the two in step.
- **Content dates are UTC midnight.** Format them with `timeZone: 'UTC'` (`formatDate` in `src/lib/utils.ts`), or a build west of UTC shows the day before. Never set `TZ` to hide a date bug.

## Worktrees

One task, one branch `task/<id>-<slug>`, one worktree next to the repo (`../alezias-home-wt/<id>`), with its own packages. The main checkout stays on `main`.

```sh
pnpm run worktree -- new 1.2a my-change      # branch from main, worktree, clean install
pnpm run worktree -- install <dir>           # install the packages of an existing worktree (the folder is required)
pnpm run worktree -- remove <dir> [--force]  # unlink, delete the folder, prune git's record; keeps the branch
```

- **Every worktree has its own install** (`pnpm install --frozen-lockfile --prefer-offline`): one to three minutes and a few hundred MB, mostly from the local cache. Nothing in it links to another checkout, so no install or deletion there can reach the main checkout's packages. Remove a worktree when its branch is merged, to get the space back.
- **A dependency change needs nothing special:** change `package.json` in the worktree and run `pnpm install` there.
- **A worktree from before this rule** has links into the main checkout. `install <dir>` removes the links, without following them, and then installs.
- **Remove a worktree with `remove`,** never with `git worktree remove`, with or without `--force`: on Windows git can stop partway on a full install, and it deletes through a link it meets. `remove` refuses the main checkout, a folder git does not list as a worktree of this repo, and a locked worktree (`git worktree unlock` first). Without `--force` it also refuses uncommitted changes, a merge or rebase in progress, and a submodule.
- If `remove` stops on a locked file, close what holds it and run `remove --force` again: the partly deleted folder counts as uncommitted changes. Links are still removed first. `--force` also skips the check of `internal/`: if it is a real folder, make sure its work is pushed first.
- `internal/` is a separate repo in the main checkout only. A worktree has no such folder: read it by its absolute path.
