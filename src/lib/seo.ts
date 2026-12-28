import { siteConfig } from '../config/site.config';
import { localePrefix, localesFor, stripLocale } from '../i18n/routes';
import type { Locale } from './site-config';

export interface SeoMeta {
  title: string;
  description: string;
  locale: Locale;
  path: string;
  /** Address of the share picture: absolute, or a path on this site. */
  image?: string;
  /** Size of the picture, when it is not the 1200x630 of the generated ones. */
  imageSize?: { width: number; height: number };
}

/**
 * Generate the canonical URL for a given locale and path.
 * Handles Astro i18n prefix routing (prefixDefaultLocale: false).
 */
export function canonicalUrl(locale: Locale, path: string): string {
  const prefix = localePrefix(locale);
  const normalized = path.replace(/\/$/, '');
  return `${siteConfig.url}${prefix}${normalized || ''}`;
}

/**
 * Generate hreflang link elements for the current page, one per language it exists in.
 * Handles Astro i18n prefix routing.
 */
export function hreflangLinks(path: string): Array<{
  rel: string;
  href: string;
  hreflang: string;
}> {
  // Strip locale prefix to get the content path
  const contentPath = stripLocale(path);

  return localesFor(contentPath).map((loc) => ({
    rel: 'alternate',
    href: canonicalUrl(loc, contentPath),
    hreflang: loc,
  }));
}

/**
 * Build a minimal JSON-LD structured data object.
 */
export function jsonLdWebSite(meta: SeoMeta) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: siteConfig.name,
    url: siteConfig.url,
    description: siteConfig.description,
    inLanguage: meta.locale,
  };
}

/**
 * Generate Open Graph and Twitter meta tags.
 * Now includes og:image and og:image:secure_url, og:image:width, og:image:height
 * when an image URL is provided.
 */
export function ogMeta(meta: SeoMeta) {
  const url = canonicalUrl(meta.locale, meta.path);
  // Crawlers of social networks need the whole address: they do not resolve a path against the page.
  const imageUrl = meta.image
    ? new URL(meta.image, siteConfig.url).href
    : meta.path
      ? canonicalUrl(meta.locale, meta.path)
      : undefined;

  const base: Record<string, string> = {
    'og:title': meta.title,
    'og:description': meta.description,
    'og:url': url,
    'og:locale': meta.locale,
    'og:site_name': siteConfig.name,
    'og:type': 'website',
    'twitter:card': 'summary_large_image',
    'twitter:title': meta.title,
    'twitter:description': meta.description,
  };

  if (imageUrl) {
    // The site is served over HTTPS, so the secure URL is the image URL. The size defaults to the one of the generated pictures.
    base['og:image'] = imageUrl;
    base['og:image:secure_url'] = imageUrl;
    base['og:image:width'] = String(meta.imageSize?.width ?? 1200);
    base['og:image:height'] = String(meta.imageSize?.height ?? 630);
  }

  return base;
}

/**
 * JSON-LD Service schema (service detail pages).
 */
export function jsonLdService(service: {
  name: string;
  description: string;
  locale: string;
  url: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.name,
    description: service.description,
    url: service.url,
    inLanguage: service.locale,
    provider: {
      '@type': 'Organization',
      name: siteConfig.name,
    },
  };
}

/**
 * JSON-LD FAQ schema (FAQ sections).
 */
export function jsonLdFAQ(
  questions: Array<{ question: string; answer: string }>,
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: questions.map((q) => ({
      '@type': 'Question',
      name: q.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: q.answer,
      },
    })),
  };
}
