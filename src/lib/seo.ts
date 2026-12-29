import { COMPANY } from '../config/brands.config';
import { i18nConfig } from '../config/i18n.config';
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
  /** Off for a page that search engines leave out: it names no address and no other language. */
  searchable?: boolean;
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
 * Generate hreflang link elements for the current page, one per language it exists in,
 * and x-default, which names the English page for every other language.
 * Handles Astro i18n prefix routing.
 */
export function hreflangLinks(path: string): Array<{
  rel: string;
  href: string;
  hreflang: string;
}> {
  // Strip locale prefix to get the content path
  const contentPath = stripLocale(path);

  const links = localesFor(contentPath).map((loc) => ({
    rel: 'alternate',
    href: canonicalUrl(loc, contentPath),
    hreflang: i18nConfig.localeTags[loc],
  }));
  return [
    ...links,
    {
      rel: 'alternate',
      href: canonicalUrl(i18nConfig.defaultLocale, contentPath),
      hreflang: 'x-default',
    },
  ];
}

/**
 * Build the JSON-LD that describes the website. The description is the home page's, in the language of the page.
 */
export function jsonLdWebSite(meta: Pick<SeoMeta, 'locale' | 'description'>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: siteConfig.name,
    url: siteConfig.url,
    description: meta.description,
    inLanguage: meta.locale,
  };
}

/**
 * Build the JSON-LD that describes the company behind the site. It states only facts the site already publishes.
 */
export function jsonLdOrganization(description: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: siteConfig.name,
    legalName: COMPANY.legalName,
    url: siteConfig.url,
    description,
    email: siteConfig.email,
    telephone: COMPANY.phone,
    address: { '@type': 'PostalAddress', ...COMPANY.address },
    founder: {
      '@type': 'Person',
      name: COMPANY.founder,
      sameAs: COMPANY.founderProfile,
    },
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
    'og:locale': i18nConfig.ogLocales[meta.locale],
    'og:site_name': siteConfig.name,
    'og:type': 'website',
    'twitter:card': 'summary_large_image',
    'twitter:title': meta.title,
    'twitter:description': meta.description,
  };

  if (meta.searchable !== false) {
    base['og:url'] = url;
    // The site has two languages, so a page has at most one other language to name.
    const other = localesFor(stripLocale(meta.path)).find(
      (loc) => loc !== meta.locale,
    );
    if (other) base['og:locale:alternate'] = i18nConfig.ogLocales[other];
  }

  if (imageUrl) {
    // The site is served over HTTPS, so the secure URL is the image URL. The size defaults to the one of the generated pictures.
    base['og:image'] = imageUrl;
    base['og:image:secure_url'] = imageUrl;
    base['og:image:width'] = String(meta.imageSize?.width ?? 1200);
    base['og:image:height'] = String(meta.imageSize?.height ?? 630);
  }

  return base;
}
