# Decisions

The decisions that shape Alezias, each with its reason. A code comment may cite one as `D<n>` (`pnpm run check:comments` allows a label only when its number is an entry of this list). Add an entry when a choice would surprise a new reader; never renumber.

1. **Built from DevTemplate.** The development environment (quality gates, CI, hooks, agent roles, docs layout) comes from DevTemplate, recorded in `.devtemplate.json`. Template-owned files are updated from the template, not edited here; a fix to one goes back to the template first.
2. **The public pages have no dark mode.** The Alezias design system gives each brand one set of colors, and a dark version would compete with that. `HouseLayout` leaves out the theme switch; the starter's own pages keep it.
