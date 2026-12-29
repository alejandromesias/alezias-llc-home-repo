# Decisions

The decisions that shape Alezias, each with its reason. A code comment may cite one as `D<n>` (`pnpm run check:comments` allows a label only when its number is an entry of this list). Add an entry when a choice would surprise a new reader; never renumber.

1. **Built from DevTemplate.** The development environment (quality gates, CI, hooks, agent roles, docs layout) comes from DevTemplate, recorded in `.devtemplate.json`. Template-owned files are updated from the template, not edited here; a fix to one goes back to the template first.
2. **The public pages have no dark mode.** The Alezias design system gives each brand one set of colors, and a dark version would compete with that. The site has no theme switch.
3. **Spanish browsers go from `/` to `/es` before the page is drawn.** This is the only `is:inline` script on the site (`src/components/layout/LanguageRedirect.astro`): a script that ran after the page loaded would show the English page first. Its hash is in the content security policy. A language picked in the switcher is kept in localStorage and wins over the browser, and a visit from another page of the site never redirects.
