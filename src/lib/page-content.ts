import { type CollectionEntry, getEntry } from 'astro:content';
import type { Locale } from './site-config';
import { SITE_CONFIG } from './site-config';

/** The collections with one file per language, each file named after its collection. */
type PageCollection = 'home' | 'shared';

/** The content of a page in one language. A missing file stops the build instead of publishing an empty page. */
export async function getPageContent<C extends PageCollection>(
  collection: C,
  locale: Locale,
): Promise<CollectionEntry<C>['data']> {
  const id =
    locale === SITE_CONFIG.defaultLocale
      ? collection
      : `${locale}/${collection}`;
  const entry = await getEntry(collection, id);
  if (!entry) {
    throw new Error(
      `Missing content file: src/content/${collection}/${id}.json`,
    );
  }
  return entry.data;
}
