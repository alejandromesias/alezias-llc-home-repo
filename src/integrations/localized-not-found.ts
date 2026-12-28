/**
 * Astro integration: put the 404 page of each language where Cloudflare Pages looks for it.
 *
 * For an address that does not exist, Pages serves the closest `404.html` up the directory tree. Astro writes the
 * default one to `/404.html`, but the ones of the other languages to `/es/404/index.html`, which Pages never finds.
 */
import { rename, rmdir } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { AstroIntegration } from 'astro';

/** Turn `<locale>/404/index.html` into `<locale>/404.html`. */
export async function moveNotFoundPages(
  root: string,
  locales: readonly string[],
): Promise<void> {
  for (const locale of locales) {
    const folder = join(root, locale, '404');
    await rename(join(folder, 'index.html'), join(root, locale, '404.html'));
    await rmdir(folder);
  }
}

export default function localizedNotFound(options: {
  /** The languages with a prefix in their addresses. */
  locales: readonly string[];
}): AstroIntegration {
  return {
    name: 'localized-not-found',
    hooks: {
      'astro:build:done': ({ dir }) =>
        moveNotFoundPages(fileURLToPath(dir), options.locales),
    },
  };
}
