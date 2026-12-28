import type { Locale } from '../lib/site-config';
import { localePrefix, stripLocale } from './routes';

/**
 * The same page in another language: every route exists in every language, so only the prefix changes.
 *
 * Example: getEquivalentPath("/es/blog", "en") → "/blog"
 */
export function getEquivalentPath(
  currentPath: string,
  targetLocale: Locale,
): string {
  return `${localePrefix(targetLocale)}${stripLocale(currentPath)}`;
}
