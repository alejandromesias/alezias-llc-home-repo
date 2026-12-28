# Spacing & Layout

Tokens in `src/styles/tokens/spacing.css`.

## Scale

Use the spacing scale (`--spacing-*`) and the legacy `--space-*` aliases that map
onto it (`xs`→8px, `sm`→12px, `md`→16px, `lg`→24px, `xl`→32px, `2xl`→48px,
`3xl`→80px).

## Layout and section rhythm

- The pages share their grid and section spacing through the `.alz-*` classes of
  `src/styles/house.css` (`.alz-section`, `.alz-grid`).
- Group related elements with the spacing scale; avoid arbitrary pixel gaps.

## Rules

- No magic numbers — use tokens.
- Keep horizontal padding consistent across sections so content aligns to one grid.
- Cards: consistent internal padding (`--space-lg`+), consistent radius.
