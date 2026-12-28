import type { Locale } from '../lib/site-config';
import { SITE_CONFIG } from '../lib/site-config';

/**
 * Get the URL prefix for a given locale.
 * With prefixDefaultLocale: true, all locales get a prefix.
 */
export function localePrefix(locale: Locale): string {
  // When prefixDefaultLocale is false, the default locale has no prefix
  if (locale === SITE_CONFIG.defaultLocale) return '';
  return `/${locale}`;
}

/**
 * Resolve a full localized route path.
 * Example: resolveRoute("en", "/services") → "/services"
 *          resolveRoute("id", "/services") → "/id/services"
 */
export function resolveRoute(locale: Locale, path: string): string {
  const prefix = localePrefix(locale);
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${prefix}${normalized}`;
}

/** Pages that exist in every language, by content path. The other pages are in the default language only. */
const TRANSLATED_PATHS: ReadonlySet<string> = new Set([
  '/',
  '/whiskerfolk',
  '/anangkecms',
  '/zirqi',
  '/blog',
  '/privacy',
]);

/**
 * The languages a page exists in, by its content path (without a locale prefix).
 * Links between languages and hreflang tags use it, so they never point to a page that does not exist.
 */
export function localesFor(contentPath: string): readonly Locale[] {
  // Every post is published in all the languages.
  return TRANSLATED_PATHS.has(contentPath) || contentPath.startsWith('/blog/')
    ? SITE_CONFIG.locales
    : [SITE_CONFIG.defaultLocale];
}

/**
 * Strip locale prefix from a path to get the content key.
 * Example: stripLocale("/en/services") → "/services"
 */
export function stripLocale(path: string): string {
  for (const loc of SITE_CONFIG.locales) {
    const prefix = localePrefix(loc);
    // The default locale has no prefix, and an empty one would match every path.
    if (!prefix) continue;
    if (path === prefix || path === `${prefix}/`) return '/';
    if (path.startsWith(`${prefix}/`)) {
      return path.slice(prefix.length) || '/';
    }
  }
  return path;
}

/**
 * Detect locale from a path. Falls back to defaultLocale.
 */
export function detectLocale(path: string): Locale {
  for (const loc of SITE_CONFIG.locales) {
    const prefix = localePrefix(loc);
    // The default locale has no prefix, and an empty one would match every path.
    if (!prefix) continue;
    if (path === prefix || path.startsWith(`${prefix}/`)) return loc;
  }
  return SITE_CONFIG.defaultLocale;
}
