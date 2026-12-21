import { i18nConfig, type Locale } from '../config/i18n.config';
import { siteConfig } from '../config/site.config';

// Locales are defined once in src/config/i18n.config.ts.
export type { Locale };

export const SITE_CONFIG = {
  // Name, URL and description come from src/config/site.config.ts, the one source of truth.
  url: siteConfig.url,
  /** Default locale for fallback. */
  defaultLocale: i18nConfig.defaultLocale,
  /** Supported locales. */
  locales: i18nConfig.locales,
  /** Human-readable locale labels. */
  localeLabels: i18nConfig.localeLabels,
  /** Short locale codes for URL prefixes. */
  localePrefixes: Object.fromEntries(
    i18nConfig.locales.map((locale) => [locale, locale]),
  ) as Record<Locale, string>,
  /** Site name for metadata and JSON-LD. */
  name: siteConfig.name,
  /** Short description for metadata. */
  description: siteConfig.description,
} as const;
