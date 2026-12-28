# Effects

## Radius

`--radius-xs … --radius-2xl`, `--radius-full`. Corners are square; only a
pill or a circle stays round (`--radius-full`).

## Shadows

Scale in `colors.css`: `--shadow-sm`, `--shadow-md`, `--shadow-lg`. Neutral black at
low opacity. Prefer subtle shadows and `--border` hairlines over heavy decoration.

## Rules

- One consistent radius family per element type.
- Don't stack multiple heavy shadows; let borders carry structure.
- Decorative layers are `aria-hidden` and `pointer-events: none`.
