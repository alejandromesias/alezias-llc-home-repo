# Colors

Single source of truth for color. Tokens are defined in
`src/styles/tokens/colors.css` and exposed to Tailwind via the `@theme` block in
`src/styles/global.css`. **Never hardcode colors** (no `#hex`, no `bg-blue-500`).
Always use a semantic token.

## System

- **Palette:** the Alezias design system, in `src/styles/tokens/brand.css`: navy on
  white, mist for quiet surfaces, emerald as the one accent. `colors.css` maps it to
  the semantic tokens below.
- **Brand pages:** the pages built from `src/components/house/` use the roles of
  `brand.css` (`--ink`, `--text`, `--band`, `--accent`, …). `data-theme` sets them for
  one brand: `alezias`, `whiskerfolk`, `zirqi`, `anangkecms`.
- **`--accent` means two things:** under `data-theme` it is the brand color (emerald,
  orange, lime or sky), elsewhere the quiet mint highlight of `colors.css`.
- **No dark mode:** each brand has one set of colors.

## Semantic tokens

| Token | Use |
| --- | --- |
| `--background` / `--foreground` | page surface / primary text |
| `--card` / `--card-foreground` | raised surfaces, panels |
| `--popover` / `--popover-foreground` | overlays, menus |
| `--primary` / `--primary-foreground` | primary actions, emphasis (navy) |
| `--secondary` / `--secondary-foreground` | secondary surfaces/buttons |
| `--accent` / `--accent-foreground` | subtle highlights |
| `--muted` / `--muted-foreground` | muted surfaces / secondary text |
| `--border` | hairlines, dividers, card borders |
| `--ring` | focus ring |
| `--surface-invert` / `--surface-invert-foreground` / `--surface-invert-border` | inverted band (e.g. final CTA) |

## Functional status (the only chromatic tokens)

`--destructive`, `--success`, `--warning`, `--info` (+ `-foreground`). Use **only**
for genuine status meaning (errors, validation, score gauges) — never as decoration.

## Usage

```css
/* in a component <style> */
color: var(--foreground);
background: var(--card);
border: 1px solid var(--border);
```


## Rules

- No raw hex/rgb/hsl in components. Hex is allowed only in token files.
- `check:kpis` flags hardcoded Tailwind palette utilities as errors.
