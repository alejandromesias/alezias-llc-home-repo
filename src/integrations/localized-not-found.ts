/**
 * Astro integration: put the 404 page of each language where Cloudflare looks for it.
 *
 * For an address that does not exist, Cloudflare serves the closest `404.html` up the directory tree. Astro writes the
 * default one to `/404.html`, but the ones of the other languages to `/es/404/index.html`, which it never finds.
 */
import { copyFile, mkdir, rename, rmdir } from 'node:fs/promises';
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

/** Copy `404.html` to `404/index.html`, for a server that only looks for a page at its own address. */
export async function addressNotFoundPage(root: string): Promise<void> {
  await mkdir(join(root, '404'), { recursive: true });
  await copyFile(join(root, '404.html'), join(root, '404', 'index.html'));
}

export default function localizedNotFound(options: {
  /** The languages with a prefix in their addresses. */
  locales: readonly string[];
}): AstroIntegration {
  // The published site is static. A build with a server is the content editor's preview, which shows a page only at
  // its own address: there the pages stay where they are, and the default one gets an address too.
  let hasServer = false;
  return {
    name: 'localized-not-found',
    hooks: {
      'astro:config:done': ({ buildOutput }) => {
        hasServer = buildOutput === 'server';
      },
      'astro:build:done': async ({ dir }) => {
        const root = fileURLToPath(dir);
        if (hasServer) await addressNotFoundPage(root);
        else await moveNotFoundPages(root, options.locales);
      },
    },
  };
}
