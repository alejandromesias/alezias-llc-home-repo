import { type CollectionEntry, getEntry } from 'astro:content';
import type { PageCollection } from '../content/schemas';
import type { Locale } from './site-config';
import { SITE_CONFIG } from './site-config';

/** The content of a page in one language. A missing file stops the build instead of publishing an empty page. */
export async function getPageContent<C extends PageCollection>(
  collection: C,
  locale: Locale,
): Promise<CollectionEntry<C>['data']> {
  const file =
    locale === SITE_CONFIG.defaultLocale
      ? collection
      : `${locale}/${collection}`;
  // The id the loader gives a file is its path in small letters.
  const entry = await getEntry(collection, file.toLowerCase());
  if (!entry) {
    throw new Error(
      `Missing content file: src/content/${collection}/${file}.json`,
    );
  }
  return entry.data;
}
