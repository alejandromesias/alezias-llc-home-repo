# Imagery

## Components

- Use Astro `Image`/`Picture` for raster assets —
  never a raw `<img>` for content images (optimization, sizing, CLS).
- Icons are inline SVG components (such as `src/components/house/Arrow.astro`),
  currentColor-driven.

## Requirements

- **Every image needs a meaningful `alt`.** Decorative images use `alt=""` +
  `aria-hidden="true"`. `check:kpis` warns on missing `alt`.
- Provide explicit `width`/`height` (or aspect-ratio) to prevent layout shift.
- Prefer SVG/`woff2`; lazy-load below-the-fold media.
- Round corners with `--radius-lg`/`--radius-xl`; respect container width (no overflow).

## OG / social images

- Drawn pictures in `src/assets/house/`: one per language for the company, and a
  page or post may pass its own to `HouseLayout` (`shareImage`).
