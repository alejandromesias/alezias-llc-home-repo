import type { CollectionEntry } from 'astro:content';
import { getCollection } from 'astro:content';
import { stripLocale } from '../i18n/routes';
import type { Locale } from './site-config';

export type BlogPost = CollectionEntry<'blog'>;

/** The posts of one language, newest first. A production build leaves the drafts out. */
export async function getPosts(locale: Locale): Promise<BlogPost[]> {
  const posts = await getCollection(
    'blog',
    ({ data }) =>
      data.locale === locale && !(import.meta.env.PROD && data.draft),
  );
  return posts.toSorted(
    (a, b) => b.data.publishDate.getTime() - a.data.publishDate.getTime(),
  );
}

/** Path of a post without its locale: both "a-post" and "es/a-post" give "/blog/a-post". */
export function postPath(post: Pick<BlogPost, 'id'>): string {
  return `/blog${stripLocale(`/${post.id}`)}`;
}
